import { height, width, type Point } from './data/map'

export type PersonalPin = Point & { id: string; title: string; note: string }
export const personalPinColor = '#c7a7fb'
export const personalPinKey = 'leonida-atlas-personal-pins-v1'

function isPersonalPin(value: unknown): value is PersonalPin {
  if (!value || typeof value !== 'object') return false
  const { id, title, note, x, y } = value as Partial<PersonalPin>
  return typeof id === 'string' && typeof title === 'string' && title.trim().length > 0 &&
    typeof note === 'string' && typeof x === 'number' && x >= 0 && x < width &&
    typeof y === 'number' && y >= 0 && y < height
}

export function readPersonalPins(key = personalPinKey) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(saved) || !saved.every(isPersonalPin)) throw new Error('Invalid personal pins')
    return { items: saved, error: false }
  } catch (error) {
    console.error('Could not load personal pins:', error)
    return { items: [] as PersonalPin[], error: true }
  }
}
