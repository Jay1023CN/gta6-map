import type { Marker } from './data/map'
import { en, type Places, type Ui } from './locales/en'
import { zh } from './locales/zh'

export const languages = [
  { code: 'en', label: 'English', tag: 'en' },
  { code: 'zh', label: '简体中文', tag: 'zh-CN' },
  { code: 'es', label: 'Español', tag: 'es' },
  { code: 'pt', label: 'Português', tag: 'pt-BR' },
  { code: 'fr', label: 'Français', tag: 'fr' },
  { code: 'de', label: 'Deutsch', tag: 'de' },
  { code: 'ja', label: '日本語', tag: 'ja' },
  { code: 'ko', label: '한국어', tag: 'ko' },
  { code: 'ru', label: 'Русский', tag: 'ru' },
] as const

export type Language = typeof languages[number]['code']

// English and Chinese ship with the page. The other seven load the first time they are needed.
const loaders = {
  es: () => import('./locales/es').then((m) => ({ ui: m.es, places: m.esPlaces })),
  pt: () => import('./locales/pt').then((m) => ({ ui: m.pt, places: m.ptPlaces })),
  fr: () => import('./locales/fr').then((m) => ({ ui: m.fr, places: m.frPlaces })),
  de: () => import('./locales/de').then((m) => ({ ui: m.de, places: m.dePlaces })),
  ja: () => import('./locales/ja').then((m) => ({ ui: m.ja, places: m.jaPlaces })),
  ko: () => import('./locales/ko').then((m) => ({ ui: m.ko, places: m.koPlaces })),
  ru: () => import('./locales/ru').then((m) => ({ ui: m.ru, places: m.ruPlaces })),
} satisfies Partial<Record<Language, () => Promise<{ ui: Ui; places: Places }>>>

const loaded: Partial<Record<Language, Ui>> = { en, zh }
const places: Partial<Record<Language, Places>> = {}
const pending = new Map<Language, Promise<boolean>>()

// A language that has not loaded reads as English rather than crashing; callers wait for loadLanguage first.
export const copy = new Proxy(loaded, { get: (table, code) => table[code as Language] ?? en }) as Record<Language, Ui>

/** Resolves true once `code` is ready to use, false if its file could not be fetched. */
export function loadLanguage(code: Language): Promise<boolean> {
  if (loaded[code]) return Promise.resolve(true)
  let request = pending.get(code)
  if (!request) {
    const load = loaders[code as keyof typeof loaders]()
    request = load.then(({ ui, places: names }) => {
      loaded[code] = ui
      places[code] = names
      return true
    }, (error) => {
      console.error(`Could not load the ${code} translation:`, error)
      pending.delete(code)
      return false
    })
    pending.set(code, request)
  }
  return request
}

export const languageTag = (language: Language) => languages.find((item) => item.code === language)!.tag

export function isLanguage(value: unknown): value is Language {
  return languages.some((item) => item.code === value)
}

export function detectLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const code = tag.toLowerCase().split('-')[0]
    if (isLanguage(code)) return code
  }
  return 'en'
}

// markers.json carries English and Chinese; other languages come from the locale files and fall back to English.
export const placeName = (marker: Marker, language: Language) =>
  language === 'zh' ? marker.zh : places[language]?.[marker.id]?.[0] ?? marker.en
export const placeArea = (marker: Marker, language: Language) => language === 'zh' ? marker.areaZh : marker.area
export const placeDescription = (marker: Marker, language: Language) =>
  language === 'zh' ? marker.description?.zh : places[language]?.[marker.id]?.[1] ?? marker.description?.en
export const placeTip = (marker: Marker, language: Language) => language === 'zh' ? marker.tip?.zh : marker.tip?.en
