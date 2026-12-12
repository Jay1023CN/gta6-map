import { StrictMode, useEffect, useEffectEvent, useMemo, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Check, ChevronRight, CirclePlus, Compass, Crosshair, Globe, Layers3, Link2, List, LocateFixed, MapPin, Maximize, Minus, Mountain, Plus, RotateCw, Ruler, Search, X } from 'lucide-react'
import AtlasMap, { type MapControls } from './AtlasMap'
import type { TerrainControls } from './TerrainMap'
import TerrainMode from './TerrainMode'
import GameMode, { gameModeName } from './GameMode'
import Modal from './Modal'
import { haptic } from './feel'
import { useExit } from './motion'
import MapReference, { mapReferenceText, type ReferencePanel } from './MapReference'
import { personalPinColor } from './personalPins'
import { useExploration } from './exploration'
import { collectionRoutes } from './data/routes'
import { sourceName } from './data/sources'
import { copy, detectLanguage, isLanguage, languageTag, languages, loadLanguage, placeArea, placeDescription, placeName, placeTip, type Language } from './i18n'
import { categories, categoryKeys, creditsUrl, inNorth, licenseUrl, markers, sourceUrl, type BaseMap, type Category, type Point } from './data/map'
import { discoveryStops } from './data/discovery'
import { indexLocations } from './data/mapSearch'
import './style.css'

type Marker = typeof markers[number]

function viewParam(key: string) {
  const params = new URLSearchParams(window.location.search)
  return params.get(key)
}

function linkedView() {
  const id = viewParam('pin') ?? viewParam('place')
  const marker = markers.find((location) => location.id === id) ?? null
  const region = viewParam('region')
  const north = region === 'north' && (!marker || inNorth(marker))
  return { marker, north, terrain: viewParam('view') === '3d' }
}

// Holds only a language the visitor picked themselves; v1 also stored auto-detected ones.
const languageKey = 'leonida-atlas-language-v2'

function initialLanguage(): Language {
  const fromUrl = viewParam('lang')
  if (isLanguage(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(languageKey)
    if (isLanguage(saved)) return saved
  } catch { /* storage unavailable */ }
  return detectLanguage(navigator.languages)
}

type Snap = 'peek' | 'half' | 'full'
const peekHeight = 60
const snapRatio: Record<Snap, number> = { peek: 0, half: 0.56, full: 0.88 }
const snaps: Snap[] = ['peek', 'half', 'full']

function useMobile() {
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const query = matchMedia('(max-width: 767px)')
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return mobile
}

function App() {
  const sync = useExploration()
  const [initialView] = useState(linkedView)
  const [language, setLanguage] = useState<Language>(() => startLanguage)
  const [languageError, setLanguageError] = useState(false)
  const [localCategories, setLocalCategories] = useState<Category[]>(categoryKeys)
  const [query, setQuery] = useState('')
  const [route, setRoute] = useState('')
  const [selected, setSelected] = useState<Marker | null>(initialView.marker)
  const [regionOverride, setRegionOverride] = useState(initialView.north)
  const baseMap: BaseMap = 'community'
  const [terrain, setTerrain] = useState(initialView.terrain)
  const [gameMode, setGameMode] = useState<'opening' | 'fullscreen' | 'window' | null>(null)
  const [fullscreenError, setFullscreenError] = useState<'enter' | 'exit' | null>(null)
  const app = useRef<HTMLDivElement>(null)
  const gameModeEntry = useRef<HTMLButtonElement>(null)
  const restoreGameModeFocus = useRef(false)
  const playing = gameMode !== null
  const [localRemaining, setLocalRemaining] = useState(false)
  const [milestone, setMilestone] = useState(0)
  const [shareStatus, setShareStatus] = useState<{ id: string; copied: boolean } | null>(null)
  const [showPersonal, setShowPersonal] = useState(true)
  const [selectedPersonal, setSelectedPersonal] = useState<string | null>(null)
  const [addingPin, setAddingPin] = useState(false)
  const [pinDraft, setPinDraft] = useState<(Point & { id: string }) | null>(null)
  const [pinTitle, setPinTitle] = useState('')
  const [reference, setReference] = useState<ReferencePanel | null>(null)
  const milestoneToast = useExit(milestone > 0 ? milestone : null)
  const mobile = useMobile()
  const [snap, setSnap] = useState<Snap>('peek')
  // A light tick whenever the sheet settles somewhere new.
  const snapSeen = useRef(snap)
  useEffect(() => {
    if (snapSeen.current === snap) return
    snapSeen.current = snap
    haptic('light')
  }, [snap])
  const [dragY, setDragY] = useState<number | null>(null)
  const [sheetHeight, setSheetHeight] = useState(0)
  const drag = useRef<{ startY: number; startVisible: number; lastY: number; lastT: number; velocity: number; moved: boolean } | null>(null)
  const handleDragged = useRef(false)
  const sidebar = useRef<HTMLElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const drawer = mobile && snap !== 'peek'
  const [picking, setPicking] = useState(false)
  const [measurement, setMeasurement] = useState<Point[] | null>(null)
  const measuring = measurement !== null
  const [picked, setPicked] = useState('')
  const [clipboard, setClipboard] = useState<'copied' | 'failed' | null>(null)
  const flatControls = useRef<MapControls>(null)
  const terrainControls = useRef<TerrainControls>(null)
  const mapControls = () => (terrain ? terrainControls.current : null) ?? flatControls.current
  const search = useRef<HTMLInputElement>(null)
  const browse = useRef<HTMLButtonElement>(null)
  const north = regionOverride
  const active = localCategories
  const allCategoriesVisible = active.length === categoryKeys.length
  const remaining = localRemaining
  const t = copy[language]
  const referenceText = mapReferenceText(language)
  const normalized = query.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
  const northernMarkers = useMemo(() => markers.filter(inNorth), [])
  const routes = useMemo(() => north ? collectionRoutes.filter(item => item.markers.every(id => northernMarkers.some(marker => marker.id === id))) : collectionRoutes, [north, northernMarkers])
  const routeStops = useMemo(() => {
    const selectedRoute = routes.find((item) => item.id === route)
    return selectedRoute?.markers.flatMap((id) => {
      const marker = markers.find((item) => item.id === id)
      return marker ? [marker] : []
    })
  }, [route, routes])
  const locations = north ? northernMarkers : markers
  const completed = useMemo(() => new Set(sync.completed), [sync.completed])
  const counts = useMemo(() => {
    const totals = new Map<Category, number>()
    for (const { category } of locations) totals.set(category, (totals.get(category) ?? 0) + 1)
    return totals
  }, [locations])
  const scope = useMemo(() => (routeStops ?? locations).filter((marker) =>
    (!north || inNorth(marker)) && active.includes(marker.category)), [routeStops, locations, north, active])
  const available = useMemo(() => remaining ? scope.filter((marker) => !completed.has(marker.id)) : scope, [scope, remaining, completed])
  const searchLocations = useMemo(() => indexLocations(markers, language), [language])
  const visible = useMemo(() => normalized ? searchLocations(available, normalized) : available, [available, searchLocations, normalized])
  const details = visible.find((marker) => marker.id === selected?.id)
  // The card outlives the selection by the length of its exit, so it reads from `shown`, not `details`.
  const { shown, leaving: cardLeaving } = useExit(details ?? null)
  const stops = useMemo(() => shown && discoveryStops(shown, scope, available, completed), [shown, scope, available, completed])
  const visiblePersonal = useMemo(() => showPersonal ? sync.pins : [], [showPersonal, sync.pins])
  const personalDetail = visiblePersonal.find((pin) => pin.id === selectedPersonal)
  const ruler = language === 'zh'
    ? { title: '直线测距', start: '在地图上点选起点 A', end: '点选终点 B', estimate: '按社区地图比例估算', reset: '重测' }
    : { title: 'Measure distance', start: 'Pick a starting point A', end: 'Pick an end point B', estimate: 'Estimated from the community map scale', reset: 'Measure again' }
  const [start, end] = measurement ?? []
  // The Yanis V17 scale bar spans about 500 base-map pixels per kilometre.
  const formatDistance = useMemo(() => {
    const formatter = (unit: string, maximumFractionDigits: number) =>
      new Intl.NumberFormat(languageTag(language), { style: 'unit', unit, maximumFractionDigits })
    const metres = formatter('meter', 0)
    const kilometres = formatter('kilometer', 2)
    return (pixels: number) => pixels >= 500 ? kilometres.format(pixels / 500) : metres.format(pixels * 2)
  }, [language])
  const distance = end && formatDistance(Math.hypot(end.x - start.x, end.y - start.y))
  const mapProps = {
    visible, personal: visiblePersonal, completed, selectedId: details?.id ?? personalDetail?.id,
    language, baseMap, picking: picking || (measuring && !end), addingPin, measurement,
    onPick: measuring ? measurePoint : pickPoint, onAddPin: beginPin,
    onSelect: (marker: Marker) => {
      if (measuring) return measurePoint(marker)
      if (drawer) closeDrawer(false)
      selectMarker(marker)
    },
    onSelectPin: (id: string) => {
      if (measuring) return measurePoint(visiblePersonal.find((pin) => pin.id === id)!)
      if (drawer) closeDrawer(false)
      selectPersonal(id)
    },
  }

  function measurePoint({ x, y }: Point) {
    setMeasurement((points) => points && points.length < 2 ? [...points, { x, y }] : points)
  }

  useEffect(() => {
    if (!measuring) return
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setMeasurement(null)
    }
    document.addEventListener('keydown', cancel)
    return () => document.removeEventListener('keydown', cancel)
  }, [measuring])

  // "/" jumps to the search box, as on most documentation sites.
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      if (document.querySelector('dialog[open]')) return
      const field = search.current
      if (!field || field.offsetParent === null) return
      event.preventDefault()
      field.focus()
      field.select()
    }
    document.addEventListener('keydown', focusSearch)
    return () => document.removeEventListener('keydown', focusSearch)
  }, [])

  function selectMarker(marker: Marker) {
    setSelectedPersonal(null)
    setSelected(marker)
  }

  function selectPersonal(id: string) {
    setSelected(null)
    setSelectedPersonal(id)
  }

  function beginPin(point: Point) {
    setAddingPin(false)
    setPicking(false)
    setPinTitle('')
    setPinDraft({ ...point, id: crypto.randomUUID() })
  }

  useEffect(() => {
    const element = sidebar.current?.parentElement
    if (!element) return
    const measure = () => setSheetHeight(Math.round(element.clientHeight * snapRatio.full))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [mobile])

  useEffect(() => {
    if (playing) restoreGameModeFocus.current = true
    else if (restoreGameModeFocus.current) {
      restoreGameModeFocus.current = false
      gameModeEntry.current?.focus({ preventScroll: true })
    }
  }, [playing])

  useEffect(() => {
    if (gameMode !== 'fullscreen') return
    const fullscreenChanged = () => {
      if (document.fullscreenElement !== app.current) setGameMode(null)
    }
    document.addEventListener('fullscreenchange', fullscreenChanged)
    fullscreenChanged()
    return () => document.removeEventListener('fullscreenchange', fullscreenChanged)
  }, [gameMode])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', language)
      history.replaceState(null, '', url)
    }
  }, [language])

  useEffect(() => {
    document.documentElement.lang = languageTag(language)
    document.title = `${t.title} · ${t.region}`
  }, [language, t])

  function applyLinkedView() {
    setMeasurement(null)
    const view = linkedView()
    setRegionOverride(view.north)
    setTerrain(view.terrain)
    setSelected(view.marker)
    setSelectedPersonal(null)
    setShareStatus(null)
    setQuery('')
    setRoute('')
    setLocalRemaining(false)
    setLocalCategories(categoryKeys)
    setDrawerSnap('peek')
    const showNorth = view.north
    resetMap(showNorth, view.terrain)
    if (view.marker) {
      flatControls.current?.focus(view.marker, !view.terrain)
      if (view.terrain) terrainControls.current?.focus(view.marker)
    }
  }

  const onLinkedView = useEffectEvent(applyLinkedView)
  useEffect(() => {
    const applyView = () => onLinkedView()
    applyView()
    window.addEventListener('popstate', applyView)
    return () => window.removeEventListener('popstate', applyView)
  }, [])

  useEffect(() => {
    if (!milestone) return
    const timer = window.setTimeout(() => setMilestone(0), 4000)
    return () => window.clearTimeout(timer)
  }, [milestone])

  function toggleCategory(category: Category) {
    haptic('light')
    changeCategories(active.includes(category)
      ? active.filter((key) => key !== category)
      : [...active, category])
  }

  function changeCategories(next: Category[]) {
    setLocalCategories(next)
  }

  function changeRemaining(next: boolean) {
    setLocalRemaining(next)
  }

  function toggleComplete(id: string) {
    const done = !completed.has(id)
    const saved = sync.mutate({ action: 'complete', id, done })
    if (saved) haptic(done ? 'success' : 'light')
    if (saved && done) {
      const collected = markers.filter((marker) => marker.category === 'collectible' && (marker.id === id || completed.has(marker.id))).length
      if (collected > 0 && collected % 5 === 0 && markers.find((marker) => marker.id === id)?.category === 'collectible') {
        setMilestone(collected)
      }
    }
  }

  async function copyPoint(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setClipboard('copied')
    } catch (error) {
      console.error('Could not copy coordinates:', error)
      setClipboard('failed')
    }
  }

  function pickPoint(point: Point) {
    const value = JSON.stringify(point)
    setPicked(value)
    setClipboard(null)
    void copyPoint(value)
  }

  async function shareView(marker?: Marker) {
    const url = new URL(window.location.pathname, window.location.origin)
    if (north) url.searchParams.set('region', 'north')
    if (marker) url.searchParams.set('pin', marker.id)
    url.searchParams.set('lang', language)
    if (terrain) url.searchParams.set('view', '3d')
    const id = marker?.id ?? 'north'
    try {
      await navigator.clipboard.writeText(url.href)
      setShareStatus({ id, copied: true })
    } catch (error) {
      console.error('Could not copy map link:', error)
      setShareStatus({ id, copied: false })
    }
  }

  function changeRegion(showNorth: boolean, marker?: Marker) {
    haptic('light')
    const url = new URL(window.location.href)
    if (showNorth) url.searchParams.set('region', 'north')
    else url.searchParams.delete('region')
    if (marker) url.searchParams.set('pin', marker.id)
    else url.searchParams.delete('pin')
    url.searchParams.delete('place')
    url.searchParams.set('lang', language)
    history.pushState(null, '', url)
    applyLinkedView()
  }

  function resetMap(northern = north, inTerrain = terrain) {
    const flat = flatControls.current
    if (northern) flat?.focusNorth()
    else flat?.reset()
    if (inTerrain && flat) terrainControls.current?.setView(flat.getView())
  }

  function changeTerrain(showTerrain: boolean) {
    haptic('light')
    const url = new URL(window.location.href)
    if (showTerrain) url.searchParams.set('view', '3d')
    else {
      url.searchParams.delete('view')
      const view = terrainControls.current?.getView()
      if (view) flatControls.current?.setView(view)
    }
    history.replaceState(null, '', url)
    setTerrain(showTerrain)
  }

  async function enterGameMode() {
    closeDrawer(false)
    setFullscreenError(null)
    if (!document.fullscreenEnabled) {
      setGameMode('window')
      return
    }
    setGameMode('opening')
    try {
      await app.current!.requestFullscreen()
      setGameMode('fullscreen')
    } catch (error) {
      console.error('Could not open browser fullscreen:', error)
      setFullscreenError('enter')
      setGameMode('window')
    }
  }

  async function exitGameMode() {
    if (gameMode === 'opening') return
    if (document.fullscreenElement !== app.current) {
      setGameMode(null)
      return
    }
    try {
      await document.exitFullscreen()
    } catch (error) {
      console.error('Could not exit browser fullscreen:', error)
      setFullscreenError('exit')
    }
  }

  function openSearch() {
    flushSync(() => {
      setSnap('full')
    })
    search.current?.focus({ preventScroll: true })
  }

  function updateSearch(value: string) {
    setQuery(value)
    if (scroll.current) scroll.current.scrollTop = 0
  }

  function setDrawerSnap(target: Snap) {
    setSnap(target)
  }

  const visibleHeight = (target: Snap) => target === 'peek' ? peekHeight : Math.round((sheetHeight / snapRatio.full) * snapRatio[target])

  function closeDrawer(restoreFocus = true) {
    setDrawerSnap('peek')
    search.current?.blur()
    if (restoreFocus) browse.current?.focus({ preventScroll: true })
  }

  function handleAppClick(event: MouseEvent<HTMLDivElement>) {
    if (!drawer || event.defaultPrevented) return
    const target = event.target as Element
    if (target.closest('.sidebar, dialog, button, a, input, select, textarea, label, summary, .atlas-pin')) return
    if (target.closest('.map-stage, .topbar')) closeDrawer(false)
  }

  function onHandleDown(event: ReactPointerEvent<HTMLButtonElement>) {
    handleDragged.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, startVisible: visibleHeight(snap), lastY: event.clientY, lastT: event.timeStamp, velocity: 0, moved: false }
  }

  function onHandleMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const state = drag.current
    if (!state) return
    const delta = state.startY - event.clientY
    if (Math.abs(delta) > 4) state.moved = true
    const dt = Math.max(1, event.timeStamp - state.lastT)
    state.velocity = (state.lastY - event.clientY) / dt
    state.lastY = event.clientY
    state.lastT = event.timeStamp
    if (state.moved) setDragY(Math.min(sheetHeight, Math.max(peekHeight, state.startVisible + delta)))
  }

  function onHandleUp() {
    const state = drag.current
    drag.current = null
    if (!state?.moved) return
    handleDragged.current = true
    const projected = (dragY ?? state.startVisible) + state.velocity * 180
    const nearest = snaps.reduce((best, item) => (
      Math.abs(visibleHeight(item) - projected) < Math.abs(visibleHeight(best) - projected) ? item : best
    ))
    setDragY(null)
    setDrawerSnap(nearest)
  }

  function onHandleKey(event: React.KeyboardEvent<HTMLButtonElement>) {
    const index = snaps.indexOf(snap)
    if (event.key === 'ArrowUp') setDrawerSnap(snaps[Math.min(2, index + 1)])
    else if (event.key === 'ArrowDown') setDrawerSnap(snaps[Math.max(0, index - 1)])
    else return
    event.preventDefault()
  }

  const sheetOffset = mobile && sheetHeight ? sheetHeight - (dragY ?? visibleHeight(snap)) : 0

  function stopList(title: string, items: { marker: Marker; distance: number }[], count: string | number) {
    return <details className="nearby" key={title}>
      <summary><span>{title} · {count}</span><ChevronRight size={15} aria-hidden /></summary>
      <ul>{items.map(({ marker, distance }) => {
        const { icon: Icon, color } = categories[marker.category]
        return <li key={marker.id}><button onClick={() => {
          flushSync(() => {
            if (!visible.includes(marker)) setQuery('')
            selectMarker(marker)
          })
          document.getElementById('location-title')?.focus({ preventScroll: true })
          mapControls()?.focus(marker)
        }}>
          <Icon size={15} color={color} aria-hidden /><span>{placeName(marker, language)}</span>
          <small>≈ {formatDistance(distance)}</small>
        </button></li>
      })}</ul>
    </details>
  }

  const results = (
    <section className="results">
      <div className="section-heading">
        <h2>{t.locations} <span className="count">{visible.length}</span></h2>
        <button aria-pressed={remaining} onClick={() => changeRemaining(!remaining)}>{remaining ? t.all : t.remaining}</button>
      </div>
      {visible.length === 0 && <p className="empty">{t.empty}{north && normalized && <> <button onClick={() => {
        const queryToKeep = query
        changeRegion(false)
        setQuery(queryToKeep)
        if (mobile) openSearch()
        else search.current?.focus({ preventScroll: true })
      }}>{t.discovery.fullMap}</button></>}</p>}
      <ul>
        {visible.map((marker, index) => {
          const { icon: Icon, color } = categories[marker.category]
          const done = completed.has(marker.id)
          return <li key={marker.id} style={{ '--i': Math.min(index, 12) } as React.CSSProperties}>
            <button className={`result${done ? ' is-done' : ''}`} style={{ '--tone': color } as React.CSSProperties} aria-current={details?.id === marker.id ? 'true' : undefined} onClick={() => {
              selectMarker(marker)
              if (drawer) {
                setQuery('')
                closeDrawer()
              }
              mapControls()?.focus(marker)
            }}>
              <span className="result-icon">{done ? <Check size={16} aria-label={t.done} /> : <Icon size={16} aria-hidden />}</span>
              <span className="result-text"><strong>{routeStops ? `${routeStops.indexOf(marker) + 1}. ` : ''}{placeName(marker, language)}</strong><small>{placeArea(marker, language)} · {marker.category === 'region' ? t.regionLocation : t[marker.status]}</small></span>
              <ChevronRight className="result-go" size={15} aria-hidden />
            </button>
          </li>
        })}
      </ul>
    </section>
  )

  const northIndicator = !terrain && <div className="north" aria-label={t.north}><span>{t.northShort}</span><span aria-hidden>▲</span></div>

  const languageControl = (
    <label className="language">
      <Globe size={15} aria-hidden /><span aria-hidden>{language.toUpperCase()}</span>
      <select aria-label={t.languageLabel} value={language} onChange={(event) => {
        const next = event.target.value as Language
        haptic('light')
        // Switch only once the translation is in; if it cannot be fetched, stay in the current language.
        void loadLanguage(next).then((ready) => {
          setLanguageError(!ready)
          if (!ready) return
          setLanguage(next)
          try { localStorage.setItem(languageKey, next) } catch { /* storage unavailable */ }
        })
      }}>
        {languages.map((item) => <option key={item.code} value={item.code} lang={item.tag}>{item.label}</option>)}
      </select>
      {languageError && <span className="language-error" role="alert">语言加载失败 / Could not load language</span>}
    </label>
  )

  return (
    <div className={`app${playing ? ' is-game-mode' : ''}`} ref={app} onClick={handleAppClick} onKeyDown={(event) => {
      if (event.key !== 'Escape' || measuring) return
      if (pinDraft || reference) return
      if (playing) void exitGameMode()
      else if (drawer) closeDrawer()
      else {
        setSelected(null)
        setSelectedPersonal(null)
        setAddingPin(false)
      }
    }}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon"><Compass size={23} aria-hidden /></span>
          <div><h1><span className="title-full">{t.title}</span><span className="title-short">{t.titleShort}</span></h1><span>{t.region}</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="browse" ref={browse} aria-controls="location-sidebar" aria-expanded={drawer} onClick={() => drawer ? closeDrawer() : setSnap('half')}>
            <Layers3 size={17} aria-hidden />{t.open}
          </button>
          {languageControl}
        </div>
      </header>

      <div className="workspace">
        <aside id="location-sidebar" ref={sidebar} aria-label={t.sheetLabel}
          className={`sidebar${drawer ? ' is-open' : ''}${dragY !== null ? ' is-dragging' : ''}`}
          style={mobile ? { height: sheetHeight ? sheetHeight - sheetOffset : peekHeight } : undefined}>
          <button className="sheet-handle" aria-expanded={drawer} aria-controls="location-sidebar"
            aria-label={snap === 'full' ? t.collapseSheet : t.expandSheet}
            onPointerDown={onHandleDown} onPointerMove={onHandleMove} onPointerUp={onHandleUp} onPointerCancel={onHandleUp} onKeyDown={onHandleKey}
            onClick={(event) => {
              if (event.detail === 0 || !handleDragged.current) setDrawerSnap(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'peek')
            }}>
            <span className="grabber" aria-hidden />
            <span className="sheet-title">{t.open} · {visible.length}</span>
          </button>
          <div className="panel-body">
          <div className="sidebar-top">
            <div className="search">
              <Search size={17} aria-hidden />
              <input ref={search} type="search" aria-label={t.search} placeholder={t.placeholder} value={query}
                onChange={(event) => updateSearch(event.target.value)} />
              {query && <button aria-label={t.clear} onClick={() => { updateSearch(''); search.current?.focus({ preventScroll: true }) }}><X size={16} /></button>}
            </div>
          </div>

          <div className="sidebar-scroll" ref={scroll}>
            {normalized && results}
            <section className="filters">
              <div className="section-heading"><h2>{t.categories}</h2><button onClick={() => changeCategories(allCategoriesVisible ? [] : categoryKeys)}>{allCategoriesVisible ? t.hide : t.show}</button></div>
              <div className="category-list">
                {categoryKeys.map((key) => {
                  const { icon: Icon, color } = categories[key]
                  return <button key={key} className="category" style={{ '--tone': color } as React.CSSProperties} aria-pressed={active.includes(key)} onClick={() => toggleCategory(key)}>
                    <Icon size={15} aria-hidden />
                    <span>{t.categoryNames[key]}</span>
                    <span className="count">{counts.get(key) ?? 0}</span>
                  </button>
                })}
                <button className="category" style={{ '--tone': personalPinColor } as React.CSSProperties} aria-pressed={showPersonal} onClick={() => {
                  setShowPersonal(!showPersonal)
                }}>
                  <MapPin size={15} aria-hidden />
                  <span>{t.personal}</span><span className="count">{sync.pins.length}</span>
                </button>
              </div>
            </section>

            {routes.length > 0 && <section className="route-picker">
              <label>{t.routes} <select value={route} onChange={(event) => {
                setRoute(event.target.value)
                setQuery('')
                setLocalCategories(categoryKeys)
                setLocalRemaining(false)
              }}>
                <option value="">{t.all}</option>
                {routes.map((item) => <option key={item.id} value={item.id}>{language === 'zh' ? item.zh : item.en}</option>)}
              </select></label>
              {routeStops && <small>{routeStops.filter((stop) => completed.has(stop.id)).length} / {routeStops.length} {t.done}</small>}
            </section>}
            {!normalized && results}

          </div>

          <div className="sidebar-footer">
            <label htmlFor="progress">{t.progress}</label>
            <progress id="progress" max={markers.length} value={sync.completed.length} />
            <span className="count">{sync.completed.length} / {markers.length}</span>
            {sync.cacheError && <p className="error" role="alert">{t.storageError}</p>}
          </div>
          </div>
        </aside>

        <main className={`map-stage${terrain ? ' terrain-active' : ''}`}>
          <div className="flat-map" inert={terrain}>
            <AtlasMap {...mapProps} controls={flatControls} northern={north} />
          </div>
          {terrain && <TerrainMode {...mapProps} controls={terrainControls} flatControls={flatControls} onFlat={() => changeTerrain(false)} />}
          {playing && <GameMode language={language} opening={gameMode === 'opening'} fullscreenError={fullscreenError} onExit={() => void exitGameMode()} />}
          {milestoneToast.shown !== null && <p className={`milestone${milestoneToast.leaving ? ' is-leaving' : ''}`} role="status">{t.milestone(milestoneToast.shown)}</p>}
          <div className="discovery">
            <button className="quick-search" aria-controls="location-sidebar" aria-expanded={drawer} onClick={openSearch}>
              <Search size={16} aria-hidden /><span>{t.placeholder}</span>
            </button>
            <div className="discovery-actions">
              <button type="button" className="game-mode-entry" ref={gameModeEntry} onClick={() => void enterGameMode()}>
                <Maximize size={15} aria-hidden />{gameModeName(language)}
              </button>
              {north
                ? <button className="region-action is-active" onClick={() => changeRegion(false)}><Layers3 size={16} aria-hidden />{t.discovery.fullMap}</button>
                : <button className="region-action" onClick={() => changeRegion(true)}><Mountain size={16} aria-hidden />{t.discovery.north}</button>}
              <button className="dimension-action" aria-label={terrain ? t.terrain.openFlat : t.terrain.open}
                onClick={() => changeTerrain(!terrain)}>{terrain ? '2D' : '3D'}</button>
              <button type="button" aria-haspopup="dialog" onClick={() => setReference('legend')}>
                <List size={15} aria-hidden />{referenceText.legend}
              </button>
              <button type="button" aria-haspopup="dialog" onClick={() => setReference('north')}>
                <MapPin size={15} aria-hidden />{referenceText.northIndex}
              </button>
            </div>
            <div className="preview-card">
              <strong>{terrain ? t.terrain.label : t.preview}</strong>
              <p>{t.previewNote}</p>
              {!measuring && <p className="pin-hint">{terrain ? t.terrain.hint : t.pinHint}</p>}
            </div>
          </div>
          {northIndicator}
          <div className="map-actions">
            <button aria-label={t.zoomIn} title={t.zoomIn} onClick={() => mapControls()?.zoomIn()}><Plus size={19} /></button>
            <button aria-label={t.zoomOut} title={t.zoomOut} onClick={() => mapControls()?.zoomOut()}><Minus size={19} /></button>
            <button aria-label={t.reset} title={t.reset} onClick={() => resetMap()}><LocateFixed size={18} /></button>
            {terrain && <>
              <button aria-label={t.terrain.rotate} title={t.terrain.rotate} onClick={() => terrainControls.current?.rotate()}><RotateCw size={18} /></button>
              <button aria-label={t.terrain.tilt} title={t.terrain.tilt} onClick={() => terrainControls.current?.tilt()}><Layers3 size={18} /></button>
            </>}
            <button aria-label={ruler.title} title={ruler.title} aria-pressed={measuring} onClick={() => {
              setMeasurement(measurement ? null : [])
              setPicking(false)
              setAddingPin(false)
              setSelected(null)
              setSelectedPersonal(null)
            }}><Ruler size={18} /></button>
            <button aria-label={t.pick} title={t.pick} aria-pressed={picking} onClick={() => {
              setMeasurement(null)
              setPicking(!picking)
              setAddingPin(false)
              setSelectedPersonal(null)
              setSelected(null)
              setPicked('')
              setClipboard(null)
            }}><Crosshair size={18} /></button>
            <button aria-label={t.addPin} title={t.addPin} aria-pressed={addingPin} onClick={() => {
              setMeasurement(null)
              setAddingPin(!addingPin)
              setPicking(false)
            }}><CirclePlus size={18} /></button>
          </div>
          {measurement && <section className="pick-panel measurement-panel" aria-label={ruler.title}>
            <div className="measurement-heading">
              <strong>{ruler.title}</strong>
              <button aria-label={t.close} onClick={() => setMeasurement(null)}><X size={16} /></button>
            </div>
            <div role="status">{distance ? <><output>{distance}</output><small>{ruler.estimate}</small></> : start ? ruler.end : ruler.start}</div>
            {start && <button className="measurement-reset" onClick={() => setMeasurement([])}>{ruler.reset}</button>}
          </section>}
          {addingPin && <div className="pick-panel" role="status">{t.addHint}</div>}
          {picking && <div className="pick-panel" role="status">
            {picked ? <><code>{picked}</code><small>{clipboard === 'failed' ? t.clipboardError : clipboard === 'copied' ? t.copied : ''}</small></> : t.pickHint}
          </div>}

          {shown && <section key={shown.id} className={`detail${cardLeaving ? ' is-leaving' : ''}`} aria-labelledby="location-title" style={{ '--accent': categories[shown.category].color } as React.CSSProperties}>
            <header>
              <span style={{ color: categories[shown.category].color }}>{t.categoryNames[shown.category]}</span>
              <button aria-label={t.close} onClick={() => setSelected(null)}><X size={19} /></button>
            </header>
            <h2 id="location-title" tabIndex={-1}>{placeName(shown, language)}</h2>
            <p className="location"><MapPin size={15} aria-hidden />{placeArea(shown, language)}</p>
            <p>{shown.category === 'region' ? t.regionLocation : t[shown.status]} · {t.source} · {sourceName(shown.source)}</p>
            {shown.description && <p>{placeDescription(shown, language)}</p>}
            {shown.tip && <p className="finding-tip"><strong>{t.discovery.find}</strong>{placeTip(shown, language)}</p>}
            {shown.credit && <p>{t.submittedBy} · {shown.credit}</p>}
            <div className="detail-actions">
              <button className="complete" aria-pressed={completed.has(shown.id)} onClick={() => void toggleComplete(shown.id)}>
                <Check size={16} aria-hidden />{completed.has(shown.id) ? t.undo : t.complete}
              </button>
              <button className="tool-button" onClick={() => void shareView(shown)}>{t.share}</button>
            </div>
            {shareStatus?.id === shown.id && <p role="status">{shareStatus.copied ? t.shareCopied : t.shareError}</p>}
            {stops && stops.total > 1 && (stops.next.length
              ? stopList(t.discovery.setProgress, stops.next, `${stops.done} / ${stops.total}`)
              : <p>{t.discovery.setProgress} · {stops.done} / {stops.total}</p>)}
            {stops && stops.nearby.length > 0 && stopList(t.discovery.nearby, stops.nearby, stops.nearby.length)}
          </section>}

          {personalDetail && <section key={personalDetail.id} className="detail" aria-labelledby="private-pin-title" style={{ '--accent': personalPinColor } as React.CSSProperties}>
            <header>
              <span style={{ color: personalPinColor }}>{t.personal}</span>
              <button aria-label={t.close} onClick={() => setSelectedPersonal(null)}><X size={19} /></button>
            </header>
            <h2 id="private-pin-title">{personalDetail.title}</h2>
            <p className="pin-note">{personalDetail.note}</p>
            <button className="tool-button" onClick={() => {
              if (sync.mutate({ action: 'delete', id: personalDetail.id })) setSelectedPersonal(null)
            }}>{t.deletePin}</button>
          </section>}

          {/* The coordinate hint and, on phones, the location panel use the same corner. */}
          <footer className="map-footer">
            <div className="map-credit" aria-label={t.fan}>
              <a href={sourceUrl} target="_blank" rel="noreferrer">GTADB.ORG &amp; contributors</a>
              <a href={licenseUrl} target="_blank" rel="noreferrer">CC BY 4.0</a>
              <a href={creditsUrl} target="_blank" rel="noreferrer">{t.credits}</a>
              {terrain && <a href="/terrain/credits.html" target="_blank" rel="noreferrer">{t.terrain.credits}</a>}
            </div>
            <a href="https://github.com/Jay1023CN/gta6-map" target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={14} aria-hidden /></a>
          </footer>
        </main>
      </div>
      {reference && <MapReference panel={reference} language={language} onClose={() => setReference(null)}
        onLocate={(marker) => {
          setReference(null)
          changeRegion(reference === 'north' || (north && inNorth(marker)), marker)
        }}
        northActions={north && <>
          <div className="north-index-share">
            <button type="button" className="tool-button" onClick={() => void shareView()}>
              {<Link2 size={15} aria-hidden />}
              {t.discovery.share}
            </button>
          </div>
          {shareStatus?.id === 'north' && <p role="status">{shareStatus.copied ? t.discovery.copied : t.shareError}</p>}
        </>} />}
      {pinDraft && <Modal title={t.addPin} closeLabel={t.close} onClose={() => setPinDraft(null)}>
        <form className="pin-form" onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const pin = { ...pinDraft, title: pinTitle.trim(), note: String(data.get('note')).trim() }
          if (sync.mutate({ action: 'pin', pin })) {
            setShowPersonal(true)
            selectPersonal(pin.id)
            setPinDraft(null)
          }
        }}>
          <label>{t.pinTitle}<input name="title" autoFocus required maxLength={80} value={pinTitle} onChange={(event) => setPinTitle(event.target.value)} /></label>
          <label>{t.pinNote}<textarea name="note" rows={3} maxLength={600} /></label>
          {sync.cacheError && <p className="error" role="alert">{t.storageError}</p>}
          <button className="complete" disabled={!pinTitle.trim()}>{t.savePin}</button>
        </form>
      </Modal>}
    </div>
  )
}

let startLanguage: Language = 'en'
async function start() {
  const root = document.getElementById('root')!
  const wanted = initialLanguage()
  try {
    const ready = await loadLanguage(wanted)
    if (ready) startLanguage = wanted
    createRoot(root).render(<StrictMode><App /></StrictMode>)
  } catch (error) {
    console.error('Could not start Leonida Atlas:', error)
    const message = document.createElement('p')
    message.className = 'boot-status'
    message.setAttribute('role', 'alert')
    message.textContent = '地图加载失败，请重新打开。 / Could not load the map. Reopen the app to try again.'
    root.replaceChildren(message)
  }
}

void start()
