import { placeDescription, placeName, type Language } from '../i18n'
import type { Marker } from './map'
export function indexLocations(markers: Marker[], language: Language) {
  const fold = (fields: (string | undefined)[]) => fields.join('\n').normalize('NFKC').toLowerCase()
  const translated = language !== 'zh' && language !== 'en'
  const index = new Map(markers.map((marker) => {
    const names = [marker.en, marker.zh]
    if (translated) names.push(placeName(marker, language))
    const name = fold([...names, marker.area, marker.areaZh])
    const text = fold([...Object.values(marker.description ?? {}), translated ? placeDescription(marker, language) : '', ...Object.values(marker.tip ?? {})])
    return [marker, { name, text }]
  }))
  return (available: Marker[], query: string) => {
    const terms = query.split(' ')
    return available.filter((marker) => {
      const { name, text } = index.get(marker)!
      return terms.every((term) => name.includes(term) || text.includes(term))
    })
  }
}
