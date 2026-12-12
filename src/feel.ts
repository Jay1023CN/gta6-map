import { reducedMotion } from './motion'

// A short vibration on touch devices that support it (Android browsers; iOS Safari has no such API).
// Light taps confirm a toggle or a selection, `success` marks something finished.
const patterns = { light: 6, medium: 12, success: [10, 40, 16] } as const

export function haptic(kind: keyof typeof patterns = 'light') {
  if (reducedMotion() || typeof navigator === 'undefined' || !('vibrate' in navigator)) return
  try { navigator.vibrate(patterns[kind] as number | number[]) } catch { /* not allowed here */ }
}
