import { useState, type ReactNode } from 'react'
import { ChevronRight, Search } from 'lucide-react'
import Modal from './Modal'
import { copy, placeName, type Language } from './i18n'
import { categories, categoryKeys, inNorth, markers, type Marker } from './data/map'
import { personalPinColor } from './personalPins'

export type ReferencePanel = 'legend' | 'north'

export const mapReferenceText = (language: Language) => copy[language].reference

export default function MapReference({ panel, language, onClose, onLocate, northActions, covered = false }: {
  panel: ReferencePanel
  language: Language
  onClose: () => void
  onLocate: (marker: Marker) => void
  northActions?: ReactNode
  covered?: boolean
}) {
  const [query, setQuery] = useState('')
  const t = copy[language]
  const labels = mapReferenceText(language)


  if (panel === 'legend') {
    const collectibleCount = markers.filter(({ category, status }) => category === 'collectible' && status === 'verified').length
    const keys = categoryKeys.map((key) => ({ ...categories[key], label: t.categoryNames[key] }))
    keys.push({ ...categories.landmark, color: personalPinColor, symbol: '📍', label: t.personal })
    keys.push({ ...categories.landmark, symbol: '✓', label: t.done })
    return <Modal title={labels.legend} closeLabel={t.close} onClose={onClose} className="map-guide-dialog">
      <ul className="map-key" aria-label={t.categories}>
        {keys.map(({ color, symbol, label }) => <li key={label}>
          <span className="map-key-glyph" style={{ '--key-tone': color } as React.CSSProperties} aria-hidden>{symbol}</span>
          <span>{label}</span>
        </li>)}
      </ul>
      <p className="map-key-cluster"><span className="map-key-glyph" aria-hidden>3</span>{labels.cluster}</p>
      {collectibleCount > 0 && <p className="map-key-count">{labels.collectibles(collectibleCount)}</p>}
    </Modal>
  }

  const keyword = query.trim().toLowerCase()
  const onMap = markers.filter((marker) => {
    return inNorth(marker) && [marker.en, marker.zh, placeName(marker, language)].some((value) => value.toLowerCase().includes(keyword))
  })
  return <Modal title={labels.northIndex} closeLabel={t.close} onClose={onClose}
    className={`map-guide-dialog${covered ? ' is-covered' : ''}`}>
    <div className="north-index-search search">
      <Search size={17} aria-hidden />
      <input type="search" aria-label={labels.search} placeholder={labels.search} value={query}
        onChange={(event) => setQuery(event.target.value)} />
    </div>
    {onMap.length > 0 && <section className="north-index-group">
      <h3>{labels.mapped}</h3>
      <ul>{onMap.map((marker) => <li key={marker.id}>
        <button type="button" className="north-index-locate" onClick={() => onLocate(marker)}>
          <span className="map-key-glyph" style={{ '--key-tone': categories[marker.category].color } as React.CSSProperties} aria-hidden>{categories[marker.category].symbol}</span>
          <span><strong>{placeName(marker, language)}</strong>{language === 'zh' && <small>{marker.en}</small>}</span>
          <ChevronRight size={16} aria-hidden />
        </button>
      </li>)}</ul>
    </section>}
    {!onMap.length && <p role="status">{t.empty}</p>}
    {northActions}
  </Modal>
}
