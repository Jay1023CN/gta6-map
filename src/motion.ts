import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const quiet = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
export const reducedMotion = () => Boolean(quiet?.matches)

/** How long a leaving element stays on screen to play its exit; matches --dur-exit in style.css. */
export const exitMs = 160

/**
 * Keeps showing the last non-null `value` for `ms` after it becomes null, so it can play an exit.
 * Switching straight from one value to another swaps at once: only a real close lingers.
 */
export function useExit<T>(value: T | null, ms = exitMs): { shown: T | null; leaving: boolean } {
  const last = useRef<T | null>(null)
  const [lingering, setLingering] = useState<T | null>(null)
  // A layout effect, so the lingering copy is in place before the browser paints the missing one.
  useLayoutEffect(() => {
    if (value) {
      last.current = value
      setLingering(null)
      return undefined
    }
    const gone = last.current
    last.current = null
    if (!gone || reducedMotion()) return undefined
    setLingering(gone)
    const timer = window.setTimeout(() => setLingering(null), ms)
    return () => window.clearTimeout(timer)
  }, [value, ms])
  return { shown: value ?? lingering, leaving: !value && lingering !== null }
}

/** Counts from 0 up to `target` once, easing out, then holds the exact value. */
export function useCountUp(target: number, ms = 900): number {
  const [shown, setShown] = useState(() => (reducedMotion() ? target : 0))
  useEffect(() => {
    if (reducedMotion()) {
      setShown(target)
      return undefined
    }
    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / ms)
      setShown(t === 1 ? target : Math.round(target * (1 - 2 ** (-10 * t))))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])
  return shown
}

/** Marks `element` as moving while `stir()` keeps being called, and settled `idle` ms after the last call. */
export function movingFlag(element: Element | null, idle = 220) {
  let timer = 0
  return {
    stir() {
      element?.classList.add('is-moving')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => element?.classList.remove('is-moving'), idle)
    },
    stop() {
      window.clearTimeout(timer)
      element?.classList.remove('is-moving')
    },
  }
}

// How much animation the device can afford. While the map moves, the gaps between frames are sampled; when they
// stretch, fewer pins ease in and out at once, and on a device that is struggling none do.
let frameGap = 16.7
let lastFrame = 0
let sampleUntil = 0
let sampler = 0
let lastStir = 0

function sample(now: number) {
  if (lastFrame) frameGap += (Math.min(now - lastFrame, 100) - frameGap) * 0.15
  lastFrame = now
  if (now < sampleUntil) sampler = requestAnimationFrame(sample)
  else { sampler = 0; lastFrame = 0 }
}

/** Call while the camera moves. */
export function sampleFrames() {
  const now = performance.now()
  if (now - lastStir > 4000) frameGap = 16.7 + (frameGap - 16.7) * 0.5 // an old slow patch should not stick
  lastStir = now
  sampleUntil = now + 700
  if (!sampler) sampler = requestAnimationFrame(sample)
}

/** How many of `max` things may animate at once right now. */
export function animationBudget(max: number) {
  return frameGap < 22 ? max : frameGap < 30 ? Math.ceil(max / 3) : 0
}
