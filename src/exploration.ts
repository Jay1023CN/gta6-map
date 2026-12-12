import { useState } from 'react'
import { markers, progressKey } from './data/map'
import { personalPinKey, readPersonalPins, type PersonalPin } from './personalPins'

type Edit = { action: 'complete'; id: string; done: boolean }
  | { action: 'pin'; pin: PersonalPin }
  | { action: 'delete'; id: string }

function readProgress() {
  const { items: pins, error } = readPersonalPins()
  try {
    const saved = new Set<string>(JSON.parse(localStorage.getItem(progressKey) ?? '[]'))
    const completed = markers.filter(({ id }) => saved.has(id)).map(({ id }) => id)
    return { completed, pins, cacheError: error }
  } catch {
    return { completed: [] as string[], pins, cacheError: true }
  }
}

export function useExploration() {
  const [state, setState] = useState(readProgress)
  function mutate(edit: Edit) {
    const next = { ...state, cacheError: false }
    try {
      if (edit.action === 'complete') {
        next.completed = edit.done ? [...state.completed, edit.id] : state.completed.filter(id => id !== edit.id)
        localStorage.setItem(progressKey, JSON.stringify(next.completed))
      } else {
        next.pins = edit.action === 'pin' ? [...state.pins, edit.pin] : state.pins.filter(pin => pin.id !== edit.id)
        localStorage.setItem(personalPinKey, JSON.stringify(next.pins))
      }
      setState(next)
      return true
    } catch {
      setState({ ...state, cacheError: true })
      return false
    }
  }
  return { ...state, mutate }
}
