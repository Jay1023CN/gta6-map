import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import type { BaseMap, Point } from './data/map'
import { clusterLevels, clusterStepsPerZoom } from './clusters'
import { copy, placeName, type Language } from './i18n'
import { baseMaps, categories, height, maxZoom, minDetailedZoom, northBounds, overviewPlaces, markers, width } from './data/map'
import { personalPinColor, type PersonalPin } from './personalPins'
import { haptic } from './feel'
import { animationBudget, movingFlag, sampleFrames } from './motion'
import { celebrate, enter, leave, settleMs, type Pose } from './mapMotion'
import 'leaflet/dist/leaflet.css'

// Leaflet also accepts an existing image element and moves it into the overlay pane.
declare module 'leaflet' {
  function imageOverlay(image: string | HTMLImageElement, bounds: LatLngBoundsExpression, options?: ImageOverlayOptions): ImageOverlay
}

type Location = typeof markers[number]
const bounds = L.latLngBounds([-height, 0], [0, width])
const northernBounds = L.latLngBounds([-northBounds.bottom, northBounds.west], [-northBounds.top, northBounds.east])
const coordinates = ({ x, y }: Point): L.LatLngTuple => [-y, x]
const mapTiles = ({ tileUrl, maxNativeZoom }: typeof baseMaps[BaseMap]) =>
  L.tileLayer(tileUrl, { bounds, noWrap: true, minZoom: minDetailedZoom, maxNativeZoom, zIndex: 1 })
    .on('tileerror', (event) => console.error('Map tile failed to load:', event.tile.src))
// Pins closer than this many screen pixels merge into one numbered badge until the map is zoomed in.
const clusterRadius = 40
const firstClusterStep = Math.floor(Math.log2(clusterRadius / Math.hypot(width, height))) * clusterStepsPerZoom
const lastClusterStep = maxZoom * clusterStepsPerZoom
type PlaceLabel = { element: HTMLSpanElement; offset: L.PointTuple }
// The most pins that ease in or out in one layout; the rest simply take their place.
const maxAnimated = 22

// A donut of the category colours inside a cluster, sized by how many pins each colour has.
function categoryRing(colors: string[]) {
  const counts = new Map<string, number>()
  for (const color of colors) counts.set(color, (counts.get(color) ?? 0) + 1)
  if (counts.size === 1) return colors[0]
  let at = 0
  const stops: string[] = []
  for (const [color, count] of counts) {
    const end = at + (count / colors.length) * 360
    stops.push(`${color} ${at + 2}deg ${end - 2}deg`, `transparent ${end - 2}deg ${end + 2}deg`)
    at = end
  }
  return `conic-gradient(${stops.join(', ')})`
}

type PinEntry = { key: string; kind: 'pin' | 'cluster' | 'personal'; marker: L.Marker; glyph: HTMLElement; sig: string; at: L.LatLngTuple; members: string[] }

// Leaflet 1.9 lets a pin take keyboard focus but does not turn Enter or Space into a click.
function clickOnKey(pin: L.Marker) {
  pin.getElement()!.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    pin.fire('click')
  })
}

export type MapView = { center: Point; span: number }

export type MapControls = {
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
  focusNorth: () => void
  focus: (point: Point, animate?: boolean) => void
  getView: () => MapView
  setView: (view: MapView) => void
}

export type MapProps = {
  controls: { current: MapControls | null }
  visible: Location[]
  personal: PersonalPin[]
  completed: ReadonlySet<string>
  northern: boolean
  baseMap: BaseMap
  selectedId?: string
  language: Language
  picking: boolean
  addingPin: boolean
  measurement: Point[] | null
  onSelect: (marker: Location) => void
  onPick: (point: Point) => void
  onAddPin: (point: Point) => void
  onSelectPin: (id: string) => void
}

export default function AtlasMap({ controls, visible, personal, completed, northern, baseMap, selectedId, language, picking, addingPin, measurement, onPick, onSelect, onAddPin, onSelectPin }: MapProps) {
  const container = useRef<HTMLDivElement>(null)
  const layer = useRef<L.LayerGroup>(null)
  const labelLayer = useRef<L.LayerGroup>(null)
  const placeLabels = useRef(new Map<string, PlaceLabel>())
  const mapRef = useRef<L.Map | null>(null)
  const initialBase = useEffectEvent(() => baseMap)
  // What is on the map between layouts, so a layout only touches what changed.
  const pinEntries = useRef(new Map<string, PinEntry>())
  const timers = useRef(new Set<number>())
  const firstLayout = useRef(true)
  const [zoomStep, setZoomStep] = useState<number | null>(null)
  const levels = useMemo(() => clusterLevels(visible, clusterRadius, firstClusterStep, lastClusterStep, selectedId), [visible, selectedId])
  const fromMap = ({ latlng }: L.LeafletMouseEvent) => ({
    x: Math.min(width - 1, Math.round(latlng.lng)),
    y: Math.min(height - 1, Math.round(-latlng.lat)),
  })
  const add = useEffectEvent((event: L.LeafletMouseEvent) => {
    if (!measurement && bounds.contains(event.latlng)) onAddPin(fromMap(event))
  })
  const pick = useEffectEvent((event: L.LeafletMouseEvent) => {
    if (!bounds.contains(event.latlng)) return
    if (addingPin) onAddPin(fromMap(event))
    else if (picking) onPick(fromMap(event))
  })
  const select = useEffectEvent((marker: Location) => onSelect(marker))

  const selectPin = useEffectEvent((id: string) => onSelectPin(id))
  const measureCluster = useEffectEvent((latlng: L.LatLng) => {
    if (measurement) onPick({ x: latlng.lng, y: -latlng.lat })
    return measurement !== null
  })
  const selectedPoint = useEffectEvent(() =>
    visible.find(({ id }) => id === selectedId) ?? personal.find(({ id }) => id === selectedId))

  useEffect(() => {
    const element = container.current!
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const map = L.map(element, {
      crs: L.CRS.Simple,
      zoomControl: false,
      attributionControl: false,
      maxZoom,
      zoomSnap: 0,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 90,
      maxBounds: bounds.pad(0.62),
    })
    let requestedZoom: number | undefined
    const clearRequestedZoom = () => { requestedZoom = undefined }
    map.on('zoomstart zoomend dragstart', clearRequestedZoom)
    const zoomBy = (delta: number) => {
      const target = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), (requestedZoom ?? map.getZoom()) + delta))
      const selected = selectedPoint()
      let center = map.getCenter()
      if (selected && map.getBounds().contains(coordinates(selected))) {
        // Keep the focused pin in place above the details panel when zooming in.
        const point = coordinates(selected)
        const offset = map.latLngToContainerPoint(point).subtract(map.getSize().divideBy(2))
        center = map.unproject(map.project(point, target).subtract(offset), target)
      }
      if (reducedMotion.matches || target === map.getZoom()) {
        clearRequestedZoom()
        map.setView(center, target, { animate: false })
        return
      }
      map.flyTo(center, target, { duration: 0.24 })
      requestedZoom = target
    }
    const reset = () => {
      map.setMinZoom(-Infinity)
      const fit = map.getBoundsZoom(bounds, false, L.point(24, 24))
      map.setMinZoom(fit)
      map.setView(bounds.getCenter(), fit, { animate: false })
    }
    reset()
    mapRef.current = map
    map.createPane('measurement').style.zIndex = '625'
    // While the camera moves, the frosted panels over the map stop blurring (see .is-moving), which keeps panning smooth.
    const moving = movingFlag(element.closest('.map-stage'))
    map.on('move zoom', moving.stir)
    map.on('move zoom', sampleFrames)
    const initial = initialBase()
    const style = baseMaps[initial]
    const overview = L.imageOverlay(style.overviewUrl, bounds, { pane: 'tilePane', zIndex: 0 })
      .on('error', () => console.error('Could not load the Leonida map overview'))
    function updateZoom() {
      const next = map.getZoom()
      // Keep the overview below the tiles while zooming in.
      if (next < minDetailedZoom && !map.hasLayer(overview)) overview.addTo(map)
      // Rebuild pin groups at quarter-step intervals while the camera moves.
      setZoomStep(Math.max(firstClusterStep, Math.min(lastClusterStep, Math.floor(next * clusterStepsPerZoom))))
    }
    updateZoom()
    map.on('zoom zoomend', updateZoom)
    mapTiles(style).addTo(map)
    const labels = map.createPane('placeLabels')
    labels.style.zIndex = '590'
    labels.style.pointerEvents = 'none'
    labels.setAttribute('aria-hidden', 'true')
    const regions = map.createPane('regionLabels')
    regions.style.zIndex = '610'
    regions.style.pointerEvents = 'none'
    regions.setAttribute('aria-hidden', 'true')
    labelLayer.current = L.layerGroup().addTo(map)
    layer.current = L.layerGroup().addTo(map)
    map.on('click', pick)
    map.on('contextmenu', add)
    // iOS Safari never fires contextmenu on long-press, so detect it ourselves.
    let press: { timer: number; x: number; y: number } | null = null
    const cancelPress = () => { if (press) window.clearTimeout(press.timer); press = null }
    const onDown = (event: PointerEvent) => {
      cancelPress()
      if (event.pointerType !== 'touch' || !event.isPrimary || (event.target as Element).closest('.atlas-pin')) return
      const { clientX, clientY } = event
      press = {
        x: clientX, y: clientY,
        timer: window.setTimeout(() => {
          press = null
          const latlng = map.mouseEventToLatLng({ clientX, clientY } as MouseEvent)
          navigator.vibrate?.(15)
          add({ latlng } as L.LeafletMouseEvent)
        }, 550),
      }
    }
    const onMove = (event: PointerEvent) => {
      if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) cancelPress()
    }
    element.addEventListener('pointerdown', onDown)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerup', cancelPress)
    element.addEventListener('pointercancel', cancelPress)
    const resize = new ResizeObserver(() => map.invalidateSize({ pan: true, debounceMoveend: true }))
    resize.observe(element)
    controls.current = {
      zoomIn: () => zoomBy(0.5),
      zoomOut: () => zoomBy(-0.5),
      reset,
      getView: () => {
        const { lat, lng } = map.getCenter()
        return { center: { x: lng, y: -lat }, span: map.getSize().y / 2 ** map.getZoom() }
      },
      setView: ({ center, span }) => {
        map.setView(coordinates(center), Math.log2(map.getSize().y / span), { animate: false })
      },
      focusNorth: () => map.fitBounds(northernBounds, {
        paddingTopLeft: [38, 118], paddingBottomRight: [38, 138], maxZoom: -1, animate: false,
      }),
      focus: (point, animate = true) => {
        const target = coordinates(point)
        const zoom = Math.max(map.getZoom(), map.getMinZoom() + 2)
        const offset = matchMedia('(max-width: 767px)').matches ? Math.round(map.getSize().y * 0.2) : 0
        const center = map.unproject(map.project(target, zoom).add([0, offset]), zoom)
        if (animate && !reducedMotion.matches) {
          map.flyTo(center, zoom, { duration: 0.45 })
        } else {
          map.setView(center, zoom, { animate: false })
        }
      },
    }

    return () => {
      cancelPress()
      element.removeEventListener('pointerdown', onDown)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', cancelPress)
      element.removeEventListener('pointercancel', cancelPress)
      resize.disconnect()
      map.off('move zoom', moving.stir)
      map.off('move zoom', sampleFrames)
      moving.stop()
      map.remove()
      for (const id of timers.current) window.clearTimeout(id)
      timers.current.clear()
      pinEntries.current.clear()
      firstLayout.current = true
      placeLabels.current.clear()
      layer.current = null
      labelLayer.current = null
      mapRef.current = null
      controls.current = null
    }
  }, [controls])

  useEffect(() => {
    if (!measurement?.length) return
    const group = L.layerGroup().addTo(mapRef.current!)
    const points = measurement.map(coordinates)
    if (points.length === 2) {
      L.polyline(points, { pane: 'measurement', className: 'measure-line', color: '#ffda9b', weight: 2, opacity: 1, dashArray: '5 4', interactive: false }).addTo(group)
    }
    points.forEach((point, index) => L.marker(point, {
      pane: 'measurement', interactive: false, keyboard: false,
      icon: L.divIcon({ className: 'measure-endpoint', html: index === 0 ? 'A' : 'B', iconSize: [22, 22], iconAnchor: [11, 11] }),
    }).addTo(group))
    return () => { group.remove() }
  }, [controls, measurement])

  useEffect(() => {
    const group = layer.current!
    const map = mapRef.current
    if (!map || zoomStep === null) return
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    const later = (run: () => void, ms: number) => {
      const id = window.setTimeout(() => { timers.current.delete(id); run() }, ms)
      timers.current.add(id)
      return id
    }
    const zoom = zoomStep / clusterStepsPerZoom
    const grouped = levels[zoomStep - firstClusterStep]
    const individuals = new Set(grouped.filter(({ members }) => members.length === 1).map(({ members }) => members[0].id))
    const labels = labelLayer.current!
    const cached = placeLabels.current
    const isShown = (id: string) => cached.get(id)?.element.classList.contains('is-visible') ?? false
    const measure = document.createElement('canvas').getContext('2d')!
    const layoutLabels = () => {
      const font = getComputedStyle(map.getContainer()).fontFamily
      const overviewLabel = (marker: Location) => language === 'zh' &&
        (marker.category === 'region' || ((northern || zoom >= -3) && overviewPlaces.has(marker.id)))
      const named = visible.filter(marker => overviewLabel(marker) || individuals.has(marker.id))
        .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId)
          || Number(isShown(b.id)) - Number(isShown(a.id))
          || Number(b.category === 'region') - Number(a.category === 'region'))
      const shown = new Set<string>()
      const pinAreas = grouped.map((point) => {
        const p = map.latLngToContainerPoint(coordinates(point))
        const radius = point.members.length > 1 ? 23 : point.members[0].id === selectedId ? 22 : 16
        return L.bounds(p.subtract([radius, radius]), p.add([radius, radius]))
      })
      const size = map.getSize()
      const viewport = L.bounds([6, 6], size.subtract([6, 6]))
      const labelAreas: L.Bounds[] = []
      for (const marker of named) {
        const previous = cached.get(marker.id)
        const anchor = map.latLngToContainerPoint(coordinates(marker))
        if (!viewport.contains(anchor)) continue
        const { x, y } = anchor
        const label = placeName(marker, language)
        measure.font = `650 ${marker.category === 'region' ? 12 : 11}px ${font}`
        const width = Math.min(188, Math.ceil(measure.measureText(label).width) + 16)
        // Short labels can fit sooner; longer names enter as the space between points increases.
        if (marker.id !== selectedId && !overviewLabel(marker) && zoom < -2.9 + width / 140) continue
        const gap = 25
        const centered = Math.max(8 - x, Math.min(-width / 2, size.x - x - width - 8))
        const candidates: L.PointTuple[] = [
          [gap, -11], [centered, gap], [-width - gap, -11], [centered, -gap - 22],
          [centered, gap + 15], [centered, -gap - 37],
        ]
        if (previous) candidates.unshift(previous.offset)
        const boundsFor = ([dx, dy]: L.PointTuple) =>
          L.bounds([x + dx - 2, y + dy - 2], [x + dx + width + 2, y + dy + 24])
        const available = candidates.filter((candidate) => {
          const area = boundsFor(candidate)
          return viewport.contains(area) && labelAreas.every((other) => !area.overlaps(other))
        })
        const offset = available.find((candidate) => {
          const area = boundsFor(candidate)
          return pinAreas.every((pin) => !area.overlaps(pin))
        })
        if (!offset) continue
        labelAreas.push(boundsFor(offset))
        const element = previous?.element ?? document.createElement('span')
        if (element.textContent !== label) element.textContent = label
        element.style.width = `${width}px`
        element.style.translate = `${offset[0]}px ${offset[1]}px`
        if (!previous) {
          L.marker(coordinates(marker), {
            pane: marker.category === 'region' ? 'regionLabels' : 'placeLabels',
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: `place-label${marker.category === 'region' ? ' is-region' : ''}`,
              iconSize: [0, 0], iconAnchor: [0, 0], html: element,
            }),
          }).addTo(labels)
        }
        cached.set(marker.id, { element, offset })
        shown.add(marker.id)
      }
      for (const [id, { element }] of cached) element.classList.toggle('is-visible', shown.has(id))
    }
    layoutLabels()
    map.on('moveend', layoutLabels)
    document.fonts.addEventListener('loadingdone', layoutLabels)

    // ---- Pins and clusters. What stays is left alone (a selection or a finished mark only changes its classes, so
    // it eases between states); what is new eases in; what is gone eases out. A cluster that opens lets its pins
    // fly out of it, and pins that join a cluster fly into it.
    type Spec = { key: string; kind: PinEntry['kind']; at: L.LatLngTuple; members: string[]; sig: string; build: () => Pick<PinEntry, 'marker' | 'glyph'>; patch: (entry: PinEntry) => void }
    const specs: Spec[] = []
    for (const { x, y, members } of grouped) {
      const at = coordinates({ x, y })
      const ids = members.map((member) => member.id)
      if (members.length > 1) {
        const label = copy[language].cluster(members.length)
        specs.push({
          key: `c:${[...ids].sort().join(',')}`, kind: 'cluster', at, members: ids, sig: label,
          build() {
            const glyph = document.createElement('span')
            glyph.textContent = String(members.length)
            glyph.className = 'pin-glyph is-cluster'
            glyph.style.setProperty('--ring', categoryRing(members.map((member) => categories[member.category].color)))
            const marker = L.marker(at, {
              icon: L.divIcon({ className: 'atlas-pin', html: glyph, iconSize: [34, 34], iconAnchor: [17, 17] }),
              title: label,
              zIndexOffset: 500,
            }).on('click', () => {
              haptic('light')
              if (measureCluster(marker.getLatLng())) return
              map.fitBounds(L.latLngBounds(members.map(coordinates)), {
                padding: [72, 72], maxZoom: map.getMaxZoom(), animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
              })
            }).addTo(group)
            marker.getElement()!.setAttribute('aria-label', label)
            clickOnKey(marker)
            return { marker, glyph }
          },
          patch(entry) {
            const element = entry.marker.getElement()!
            element.title = label
            element.setAttribute('aria-label', label)
          },
        })
        continue
      }
      const marker = members[0]
      const category = categories[marker.category]
      const done = completed.has(marker.id)
      const selected = marker.id === selectedId
      const name = placeName(marker, language)
      const state = () => `pin-glyph${selected ? ' is-selected' : ''}${done ? ' is-done' : ''}`
      specs.push({
        key: `m:${marker.id}`, kind: 'pin', at, members: ids, sig: `${done}|${selected}|${name}`,
        build() {
          const glyph = document.createElement('span')
          glyph.textContent = done ? '✓' : category.symbol
          glyph.style.setProperty('--pin', category.color)
          glyph.className = state()
          const pin = L.marker(at, {
            icon: L.divIcon({ className: 'atlas-pin', html: glyph, iconSize: [32, 32], iconAnchor: [16, 16] }),
            title: name,
            zIndexOffset: selected ? 1000 : 0,
          }).on('click', () => { haptic('light'); select(marker) }).addTo(group)
          pin.getElement()!.setAttribute('aria-label', name)
          clickOnKey(pin)
          return { marker: pin, glyph }
        },
        patch(entry) {
          const wasDone = entry.glyph.classList.contains('is-done')
          entry.glyph.textContent = done ? '✓' : category.symbol
          entry.glyph.className = state()
          if (done && !wasDone && !quiet) celebrate(entry.glyph)
          entry.marker.setZIndexOffset(selected ? 1000 : 0)
          const element = entry.marker.getElement()!
          element.title = name
          element.setAttribute('aria-label', name)
        },
      })
    }
    for (const marker of personal) {
      const selected = marker.id === selectedId
      specs.push({
        key: `p:${marker.id}`, kind: 'personal', at: coordinates(marker), members: [marker.id], sig: `${selected}|${marker.title}`,
        build() {
          const glyph = document.createElement('span')
          glyph.className = `pin-glyph${selected ? ' is-selected' : ''}`
          glyph.textContent = '📍'
          glyph.style.setProperty('--pin', personalPinColor)
          const pin = L.marker(coordinates(marker), {
            icon: L.divIcon({ className: 'atlas-pin personal-pin', html: glyph, iconSize: [32, 32], iconAnchor: [16, 16] }),
            title: marker.title,
            zIndexOffset: 1100,
          }).on('click', () => { haptic('light'); selectPin(marker.id) }).addTo(group)
          pin.getElement()!.setAttribute('aria-label', marker.title)
          clickOnKey(pin)
          return { marker: pin, glyph }
        },
        patch(entry) {
          entry.glyph.className = `pin-glyph${selected ? ' is-selected' : ''}`
          const element = entry.marker.getElement()!
          element.title = marker.title
          element.setAttribute('aria-label', marker.title)
        },
      })
    }

    const kept = pinEntries.current
    const wanted = new Set(specs.map((spec) => spec.key))
    const foldingInto = new Map<string, Spec>()
    for (const spec of specs) if (spec.kind === 'cluster' && !kept.has(spec.key)) for (const id of spec.members) foldingInto.set(id, spec)
    const openingFrom = new Map<string, PinEntry>()
    for (const entry of kept.values()) if (entry.kind === 'cluster' && !wanted.has(entry.key)) for (const id of entry.members) openingFrom.set(id, entry)
    const towards = (from: L.LatLngTuple, to: L.LatLngTuple): Pose => {
      const a = map.latLngToContainerPoint(from)
      const b = map.latLngToContainerPoint(to)
      return { dx: b.x - a.x, dy: b.y - a.y }
    }

    // Only what can be seen is animated, and only so many at a time: a pin off screen has no audience, and a phone
    // cannot ease dozens of elements at once without dropping frames.
    const view = L.bounds([-30, -30], map.getSize().add([30, 30]))
    const visibleNow = (point: L.LatLngTuple) => view.contains(map.latLngToContainerPoint(point))
    let budget = animationBudget(maxAnimated)
    for (const [key, entry] of [...kept]) {
      if (wanted.has(key)) continue
      kept.delete(key)
      const element = entry.marker.getElement()
      if (element) { element.style.pointerEvents = 'none'; element.setAttribute('tabindex', '-1') }
      if (quiet || budget <= 0 || !visibleNow(entry.at)) { group.removeLayer(entry.marker); continue }
      budget--
      const into = entry.kind === 'pin' ? foldingInto.get(entry.members[0]) : undefined
      leave(entry.glyph, into ? towards(entry.at, into.at) : {}, () => group.removeLayer(entry.marker))
      later(() => group.removeLayer(entry.marker), settleMs + 400) // in case the animation never finishes (a hidden tab)
    }
    const arrivals: Array<{ glyph: HTMLElement; pose: Pose }> = []
    const centre = map.getSize().divideBy(2)
    const fresh: Array<{ glyph: HTMLElement; spec: Spec }> = []
    for (const spec of specs) {
      const found = kept.get(spec.key)
      if (found) {
        if (found.sig !== spec.sig) { spec.patch(found); found.sig = spec.sig }
        found.at = spec.at
        continue
      }
      const built = spec.build()
      kept.set(spec.key, { ...built, key: spec.key, kind: spec.kind, sig: spec.sig, at: spec.at, members: spec.members })
      fresh.push({ glyph: built.glyph, spec })
    }
    if (!quiet) {
      // On the first paint the pins arrive from the middle outwards; later, a pin leaving a cluster starts from it.
      const firstPaint = firstLayout.current
      fresh.sort((a, b) => map.latLngToContainerPoint(a.spec.at).distanceTo(centre) - map.latLngToContainerPoint(b.spec.at).distanceTo(centre))
      fresh.forEach(({ glyph, spec }, index) => {
        if (budget <= 0 || !visibleNow(spec.at)) return
        budget--
        const from = spec.kind === 'pin' ? openingFrom.get(spec.members[0]) : undefined
        arrivals.push({ glyph, pose: { ...(from ? towards(spec.at, from.at) : {}), delay: firstPaint ? Math.min(index * 12, 420) : 0 } })
      })
      enter(arrivals)
    }
    firstLayout.current = false
    return () => {
      map.off('moveend', layoutLabels)
      document.fonts.removeEventListener('loadingdone', layoutLabels)
    }
  }, [visible, personal, completed, northern, baseMap, selectedId, language, zoomStep, levels])

  return <div data-base-map={baseMap} className={`map-surface${picking || addingPin ? ' is-picking' : ''}`}><div ref={container} className="map-canvas" style={{ backgroundColor: baseMaps[baseMap].water }} /></div>
}
