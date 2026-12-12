import { Compass, Crosshair, Gem, House, MapPin, Mountain, Package, Sparkles, Store, TrainFront } from 'lucide-react'
import locations from './markers.json'

export const categories = {
  region: { color: '#ffc781', icon: Compass, symbol: '✥' },
  landmark: { color: '#fb91b9', icon: MapPin, symbol: '✦' },
  nature: { color: '#a8e5a4', icon: Mountain, symbol: '▲' },
  transport: { color: '#72ded3', icon: TrainFront, symbol: '↔' },
  venue: { color: '#f8bd77', icon: Store, symbol: '▣' },
  mission: { color: '#fb91b9', icon: Crosshair, symbol: '◎' },
  collectible: { color: '#72ded3', icon: Gem, symbol: '◆' },
  weapon: { color: '#f8bd77', icon: Package, symbol: '▣' },
  safehouse: { color: '#a8e5a4', icon: House, symbol: '⌂' },
  easter_egg: { color: '#c7a7fb', icon: Sparkles, symbol: '✦' },
}

export type Category = keyof typeof categories
export type Point = { x: number; y: number }
export type Marker = Point & {
  id: string
  category: Category
  en: string
  zh: string
  area: string
  areaZh: string
  status: 'community' | 'verified'
  source: string
  credit?: string
  screenshot?: string
  referenceImage?: string
  description?: { en: string; zh: string }
  tip?: { en: string; zh: string }
}

export const markers: Marker[] = locations as Marker[]
export const categoryKeys = markerCategories()

function markerCategories() {
  return Array.from(new Set(markers.map((marker) => marker.category)))
}

export const overviewPlaces = new Set([
  'gtadb-l530', 'gtadb-l1000', 'v17-yorktown', 'v17-redhill', 'v17-millport', 'v17-hyde-island', 'v17-frampton-islands',
])
export const northBounds = { west: 2180, east: 4810, top: 450, bottom: 3050 }
export function inNorth({ x, y }: Point) {
  return x >= northBounds.west && x <= northBounds.east && y >= northBounds.top && y <= northBounds.bottom
}
export const width = 6656
export const height = 9216
// Leaflet starts choosing level -3 tiles at view zoom -3.5.
export const minDetailedZoom = -3.5
export const maxZoom = 1
export const tileUrl = '/map/yanis-v17/{z}/{x}-{y}.webp?v=dusk4'
export const baseMaps = {
  community: {
    tileUrl, overviewUrl: '/leonida-overview-v17.webp?v=dusk4',
    terrainUrl: '/terrain/leonida-relief-v1.webp?v=dusk4',
    water: '#183889', terrainBackground: '#1a4588', maxNativeZoom: 1,
  },
}
export type BaseMap = keyof typeof baseMaps
export const progressKey = 'leonida-atlas-local-v1'
export const sourceUrl = 'https://map.gtadb.org/#VI'
export const licenseUrl = 'https://creativecommons.org/licenses/by/4.0/'
export const creditsUrl = 'https://gta6-map.com/map-credits.html'
