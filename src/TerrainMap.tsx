import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  AmbientLight, Color, DirectionalLight, Mesh, MeshLambertMaterial, MOUSE, PerspectiveCamera, PlaneGeometry,
  Raycaster, Scene, Spherical, SRGBColorSpace, Texture, TOUCH, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { MapControls, MapProps, MapView } from './AtlasMap'
import { categories, height, overviewPlaces, width, type Point } from './data/map'
import { placeName } from './i18n'
import { personalPinColor } from './personalPins'
import { movingFlag } from './motion'

export type TerrainControls = Omit<MapControls, 'reset' | 'focusNorth'> & { rotate: () => void; tilt: () => void }
export type TerrainProps = Omit<MapProps, 'controls' | 'northern'> & {
  controls: { current: TerrainControls | null }
  flatControls: { current: MapControls | null }
}
type Props = TerrainProps & { elevation: ArrayBuffer; surface: HTMLImageElement; background: string; onFailure: () => void }

const defaultPitch = Math.PI * 0.28
// Pins closer than this many screen pixels fold into the one that stays, which shows how many it holds.
const pinSpacing = 30
const cameraTransitionMs = 220
const overheadPitch = 0.05
// The V17 crop uses one pixel for two world metres. Amplify relief 1.65× for the overview.
const heightScale = 1.65 / 2 / 10

function readGrid(elevation: ArrayBuffer) {
  const data = new DataView(elevation)
  if (data.byteLength < 4) throw new Error('Missing elevation grid header')
  const columns = data.getUint16(0, true)
  const rows = data.getUint16(2, true)
  if (columns < 2 || rows < 2 || data.byteLength !== 4 + columns * rows * 2) {
    throw new Error('Unexpected elevation grid dimensions')
  }
  const value = (column: number, row: number) => data.getUint16(4 + (row * columns + column) * 2, true) * heightScale
  const sample = ({ x, y }: Point) => {
    const sx = Math.max(0, Math.min(columns - 1, x / width * (columns - 1)))
    const sy = Math.max(0, Math.min(rows - 1, y / height * (rows - 1)))
    const col = Math.min(Math.floor(sx), columns - 2)
    const row = Math.min(Math.floor(sy), rows - 2)
    const fx = sx - col
    const fy = sy - row
    const top = value(col, row) * (1 - fx) + value(col + 1, row) * fx
    const bottom = value(col, row + 1) * (1 - fx) + value(col + 1, row + 1) * fx
    return top * (1 - fy) + bottom * fy
  }
  return { columns, rows, value, sample }
}

export default function TerrainMap({ controls, flatControls, onFailure, visible, personal, completed, selectedId,
  language, picking, addingPin, measurement, onSelect, onPick, onAddPin, onSelectPin, elevation, surface, background }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const pins = useRef<HTMLDivElement>(null)
  const measureLayer = useRef<HTMLDivElement>(null)
  const measureLine = useRef<HTMLSpanElement>(null)
  const measureStart = useRef<HTMLSpanElement>(null)
  const measureEnd = useRef<HTMLSpanElement>(null)
  const redraw = useRef<() => void>(null)
  const updateSurface = useRef<(image: HTMLImageElement, color: string) => void>(null)
  const initialSurface = useEffectEvent(() => ({ image: surface, color: background }))
  const [ready, setReady] = useState(false)
  const reportFailure = useEffectEvent(onFailure)
  const pick = useEffectEvent((point: Point, context: boolean) => {
    if (context && measurement) return
    if (context || addingPin) onAddPin(point)
    else if (picking) onPick(point)
  })
  const isPicking = useEffectEvent(() => picking || addingPin)
  const measurePoints = useEffectEvent(() => measurement)

  useEffect(() => {
    const element = root.current!
    const pinLayer = pins.current!
    const canvas = document.createElement('canvas')
    let teardown: (() => void) | undefined

    function start() {
      const grid = readGrid(elevation)
      const renderer = new WebGLRenderer({ canvas, antialias: true })
      const initial = initialSurface()
      function makeTexture(image: HTMLImageElement) {
        const surfaceTexture = new Texture(image)
        surfaceTexture.colorSpace = SRGBColorSpace
        surfaceTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        surfaceTexture.needsUpdate = true
        return surfaceTexture
      }
      let texture = makeTexture(initial.image)
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
      canvas.setAttribute('aria-hidden', 'true')
      element.prepend(canvas)

      const scene = new Scene()
      scene.background = new Color(initial.color)
      const geometry = new PlaneGeometry(width, height, grid.columns - 1, grid.rows - 1)
      geometry.rotateX(-Math.PI / 2)
      const positions = geometry.attributes.position
      for (let row = 0; row < grid.rows; row++) {
        for (let col = 0; col < grid.columns; col++) {
          positions.setY(row * grid.columns + col, grid.value(col, row))
        }
      }
      geometry.computeVertexNormals()
      const land = new Mesh(geometry, new MeshLambertMaterial({ map: texture }))
      const sun = new DirectionalLight(0xfff3dc, 2.4)
      sun.position.set(-2800, 5600, -3200)
      scene.add(land, sun, new AmbientLight(0xe5efff, 1.05))

      const camera = new PerspectiveCamera(48, 1, 12, 60000)
      const orbit = new OrbitControls(camera, canvas)
      orbit.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.ROTATE }
      orbit.touches = { ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_ROTATE }
      orbit.screenSpacePanning = false
      orbit.minDistance = 210
      orbit.maxDistance = 28000
      orbit.minPolarAngle = overheadPitch
      orbit.maxPolarAngle = Math.PI * 0.41
      orbit.maxTargetRadius = Math.hypot(width, height) * 0.57
      const spanPerDistance = 2 * Math.tan(camera.fov * Math.PI / 360)
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
      const projection = new Vector3()
      const spherical = new Spherical()
      let cameraMotion: { from: Spherical; to: Spherical; start: number } | null = null
      let frame = 0

      function render(now: number) {
        frame = 0
        if (cameraMotion) {
          const { from, to, start } = cameraMotion
          const progress = Math.max(0, Math.min(1, (now - start) / cameraTransitionMs))
          const eased = 1 - (1 - progress) ** 3
          if (progress === 1) cancelCameraMotion()
          placeCamera(
            from.radius + (to.radius - from.radius) * eased,
            from.phi + (to.phi - from.phi) * eased,
            from.theta + (to.theta - from.theta) * eased,
          )
        }
        renderer.render(scene, camera)
        const viewportWidth = element.clientWidth
        const viewportHeight = element.clientHeight
        const points = measurePoints()
        if (points?.length) {
          const projected = points.map((point, index) => {
            projection.set(point.x - width / 2, grid.sample(point) + 8, point.y - height / 2).project(camera)
            const x = (projection.x + 1) * viewportWidth / 2
            const y = (1 - projection.y) * viewportHeight / 2
            const endpoint = (index === 0 ? measureStart : measureEnd).current!
            endpoint.style.transform = `translate(${x - 11}px, ${y - 11}px)`
            endpoint.hidden = projection.z < -1 || projection.z > 1
            return { x, y, visible: !endpoint.hidden }
          })
          const [a, b] = projected
          if (b) {
            const line = measureLine.current!
            line.hidden = !a.visible || !b.visible
            const dx = b.x - a.x
            const dy = b.y - a.y
            line.style.width = `${Math.hypot(dx, dy)}px`
            line.style.transform = `translate(${a.x}px, ${a.y - 1}px) rotate(${Math.atan2(dy, dx)}rad)`
          }
          measureLayer.current!.style.visibility = 'visible'
        }
        const unitsPerPixel = camera.position.distanceTo(orbit.target) * spanPerDistance / viewportHeight
        // Project every pin, then thin out the ones that would sit on top of each other on screen.
        type Placed = { pin: HTMLButtonElement; label: HTMLSpanElement | null; sx: number; sy: number; z: number; priority: number; keep: boolean; more: number }
        const placed: Placed[] = []
        for (const pin of pinLayer.children as HTMLCollectionOf<HTMLButtonElement>) {
          const point = { x: Number(pin.dataset.x), y: Number(pin.dataset.y) }
          projection.set(point.x - width / 2, grid.sample(point) + 8, point.y - height / 2).project(camera)
          const { x, y, z } = projection
          const label = pin.querySelector<HTMLSpanElement>('.terrain-label')
          pin.hidden = z < -1 || z > 1 || Math.abs(x) > 1 || Math.abs(y) > 1
          pin.style.left = `${(x + 1) * 50}%`
          pin.style.top = `${(1 - y) * 50}%`
          pin.style.zIndex = pin.getAttribute('aria-current') ? '100000' : String(Math.round((1 - z) * 10000))
          delete pin.dataset.more
          if (pin.hidden) {
            label?.classList.remove('is-visible')
            continue
          }
          placed.push({
            pin, label, z, more: 0,
            sx: (x + 1) * viewportWidth / 2, sy: (1 - y) * viewportHeight / 2,
            priority: label ? Number(label.dataset.priority) : -1,
            keep: pin.getAttribute('aria-current') === 'true' || pin.dataset.keep === 'true',
          })
        }
        // Keep selected pins and visible names steady through small camera movements.
        const wasShown = (label: HTMLSpanElement | null) => Number(label?.classList.contains('is-visible') ?? false)
        const kept: Placed[] = []
        for (const item of placed.sort((a, b) => Number(b.keep) - Number(a.keep)
          || wasShown(b.label) - wasShown(a.label) || b.priority - a.priority || a.z - b.z)) {
          const over = item.keep ? undefined : kept.find((other) => Math.hypot(other.sx - item.sx, other.sy - item.sy) < pinSpacing)
          if (over) {
            over.more += 1
            item.pin.hidden = true
          } else kept.push(item)
        }
        const labels: { element: HTMLSpanElement; x: number; y: number; width: number; priority: number }[] = []
        for (const { pin, label, sx, sy, more, priority } of kept) {
          if (more) pin.dataset.more = String(more)
          if (!label) continue
          const width = Math.min(188, 18 + [...label.textContent!].reduce((length, character) => length + (/\p{Script=Han}|\p{Script=Hangul}|\p{Script=Hiragana}|\p{Script=Katakana}/u.test(character) ? 13 : 7), 0))
          if (priority < 0 && unitsPerPixel > 6 - width / 75) continue
          labels.push({ element: label, x: sx - width / 2, y: sy + 16, width, priority })
        }
        const occupied: typeof labels = []
        const shown = new Set<HTMLSpanElement>()
        for (const label of labels.sort((a, b) => wasShown(b.element) - wasShown(a.element) || b.priority - a.priority)) {
          if (label.x < 8 || label.x + label.width > viewportWidth - 8 || label.y + 24 > viewportHeight - 8) continue
          if (occupied.some((other) => label.x < other.x + other.width && label.x + label.width > other.x && Math.abs(label.y - other.y) < 25)) continue
          shown.add(label.element)
          occupied.push(label)
        }
        for (const { label } of placed) {
          if (label) label.classList.toggle('is-visible', shown.has(label))
        }
      }

      function requestRender() {
        if (!frame) frame = requestAnimationFrame(render)
      }

      function resize() {
        const { clientWidth: w, clientHeight: h } = element
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
        requestRender()
      }

      function placeCamera(radius: number, pitch: number, angle: number) {
        spherical.set(radius, pitch, angle)
        camera.position.setFromSpherical(spherical).add(orbit.target)
        orbit.update()
        requestRender()
      }

      function setView({ center, span }: MapView, pitch = defaultPitch, angle = 0) {
        cancelCameraMotion()
        orbit.target.set(center.x - width / 2, grid.sample(center), center.y - height / 2)
        placeCamera(span / spanPerDistance, pitch, angle)
      }

      function getView(): MapView {
        return {
          center: { x: orbit.target.x + width / 2, y: orbit.target.z + height / 2 },
          span: camera.position.distanceTo(orbit.target) * spanPerDistance,
        }
      }

      function cancelCameraMotion() {
        cameraMotion = null
      }

      function moveCamera(scale: number, pitch?: number, angle?: number) {
        const from = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target))
        const target = cameraMotion?.to ?? from
        const radius = Math.min(orbit.maxDistance, Math.max(orbit.minDistance, target.radius * scale))
        const phi = pitch ?? target.phi
        const delta = (angle ?? target.theta) - from.theta
        const theta = from.theta + Math.atan2(Math.sin(delta), Math.cos(delta))
        if (reducedMotion.matches) {
          cancelCameraMotion()
          placeCamera(radius, phi, theta)
          return
        }
        cameraMotion = { from, to: new Spherical(radius, phi, theta), start: performance.now() }
        requestRender()
      }

      function focus(point: Point) {
        const { span } = getView()
        const focusSpan = Math.min(span, 2400)
        const angle = orbit.getAzimuthalAngle()
        const offset = matchMedia('(max-width: 767px)').matches ? focusSpan * 0.23 : 0
        setView({ center: { x: point.x + Math.sin(angle) * offset, y: point.y + Math.cos(angle) * offset }, span: focusSpan },
          orbit.getPolarAngle(), angle)
      }

      const flatView = () => flatControls.current!.getView()
      controls.current = {
        getView,
        setView,
        focus,
        zoomIn: () => moveCamera(1 / Math.SQRT2),
        zoomOut: () => moveCamera(Math.SQRT2),
        rotate: () => moveCamera(1, undefined, (cameraMotion?.to.theta ?? orbit.getAzimuthalAngle()) + Math.PI / 4),
        tilt: () => moveCamera(1, (cameraMotion?.to.phi ?? orbit.getPolarAngle()) < 0.15 ? defaultPitch : overheadPitch),
      }
      const ray = new Raycaster()
      const pointer = new Vector2()
      let press: PointerEvent | null = null
      const down = (event: PointerEvent) => { press = event.isPrimary ? event : null }
      const cancel = () => { press = null }
      const move = (event: PointerEvent) => {
        if (press && Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > 8) cancel()
      }
      const up = (event: PointerEvent) => {
        const start = press
        cancel()
        if (!start || start.pointerId !== event.pointerId ||
            Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 8) return
        const context = event.button === 2 || (event.pointerType === 'touch' && event.timeStamp - start.timeStamp > 550)
        if (!context && !isPicking()) return
        const box = canvas.getBoundingClientRect()
        pointer.set((event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2)
        ray.setFromCamera(pointer, camera)
        const hit = ray.intersectObject(land, false)[0]
        if (hit) pick({ x: Math.min(width - 1, Math.round(hit.point.x + width / 2)),
          y: Math.min(height - 1, Math.round(hit.point.z + height / 2)) }, context)
      }
      const lostContext = (event: Event) => {
        event.preventDefault()
        console.error('The 3D map lost its WebGL context')
        reportFailure()
      }
      canvas.addEventListener('pointerdown', down)
      canvas.addEventListener('pointermove', move)
      canvas.addEventListener('pointerup', up)
      canvas.addEventListener('pointercancel', cancel)
      canvas.addEventListener('webglcontextlost', lostContext)
      orbit.addEventListener('start', cancelCameraMotion)
      orbit.addEventListener('change', requestRender)
      const moving = movingFlag(element.closest('.map-stage'))
      orbit.addEventListener('change', moving.stir)
      const observer = new ResizeObserver(resize)
      observer.observe(element)
      redraw.current = requestRender
      updateSurface.current = (image, color) => {
        if (texture.image === image) return
        texture.dispose()
        texture = makeTexture(image)
        land.material.map = texture
        scene.background = new Color(color)
        requestRender()
      }
      teardown = () => {
        controls.current = null
        redraw.current = null
        updateSurface.current = null
        observer.disconnect()
        cancelAnimationFrame(frame)
        orbit.dispose()
        canvas.removeEventListener('webglcontextlost', lostContext)
        orbit.removeEventListener('start', cancelCameraMotion)
        orbit.removeEventListener('change', moving.stir)
        moving.stop()
        canvas.remove()
        geometry.dispose()
        land.material.dispose()
        texture.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
      }
      resize()
      setView(flatView())
      setReady(true)
    }

    try {
      start()
    } catch (error) {
      console.error('Could not open the 3D terrain', error)
      reportFailure()
    }
    return () => teardown?.()
  }, [controls, flatControls, elevation])

  useEffect(() => { updateSurface.current?.(surface, background) }, [surface, background])

  useEffect(() => redraw.current?.(), [visible, personal, selectedId, ready, measurement])

  return <div className={`terrain-map${picking || addingPin ? ' is-picking' : ''}`} ref={root}>
    <div className="terrain-pins" ref={pins}>
      {ready && visible.map((marker) => (
        <button key={marker.id} className="terrain-pin" data-x={marker.x} data-y={marker.y}
          style={{ '--pin': categories[marker.category].color } as React.CSSProperties}
          aria-current={marker.id === selectedId ? 'true' : undefined}
          aria-label={placeName(marker, language)} title={placeName(marker, language)} onClick={() => onSelect(marker)}>
          {completed.has(marker.id) ? '✓' : categories[marker.category].symbol}
          <span className="terrain-label" aria-hidden="true"
            data-priority={marker.id === selectedId ? 2 : marker.category === 'region' ? 1 : overviewPlaces.has(marker.id) ? 0 : -1}>{placeName(marker, language)}</span>
        </button>
      ))}
      {ready && personal.map((pin) => (
        <button key={pin.id} className="terrain-pin" data-x={pin.x} data-y={pin.y} data-keep="true"
          style={{ '--pin': personalPinColor } as React.CSSProperties}
          aria-label={pin.title} title={pin.title} aria-current={pin.id === selectedId ? 'true' : undefined}
          onClick={() => onSelectPin(pin.id)}>📍</button>
      ))}
    </div>
    {measurement && measurement.length > 0 && <div className="terrain-measurement" ref={measureLayer} aria-hidden>
      {measurement.length === 2 && <span className="measure-line" ref={measureLine} />}
      <span className="measure-endpoint" ref={measureStart}>A</span>
      {measurement.length === 2 && <span className="measure-endpoint" ref={measureEnd}>B</span>}
    </div>}
  </div>
}
