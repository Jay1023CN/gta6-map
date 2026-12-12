// Entrances and exits for the pins and names on the 2D map. They use the Web Animations API on opacity and transform,
// which the browser can run off the main thread, so easing dozens of elements costs the page little. A pin that stays
// is never touched.

export const settleMs = 300
const out = 'cubic-bezier(.16, 1, .3, 1)'
const away = 'cubic-bezier(.4, 0, .6, 1)'

export type Pose = { dx?: number; dy?: number; scale?: number; delay?: number }

const pose = (p: Pose) => `translate(${p.dx ?? 0}px, ${p.dy ?? 0}px) scale(${p.scale ?? 0.6})`
const rest = 'translate(0px, 0px) scale(1)'

/** Eases each glyph in from `pose` (a pin leaving a cluster starts at the cluster) to where it belongs. */
export function enter(items: Array<{ glyph: HTMLElement; pose: Pose }>) {
  for (const item of items) {
    item.glyph.animate(
      [{ opacity: 0, transform: pose(item.pose) }, { opacity: 1, transform: rest }],
      { duration: settleMs + 40, delay: item.pose.delay ?? 0, easing: out, fill: 'backwards' },
    )
  }
}

/** Eases a glyph away (towards the cluster it is joining, if any) and calls `done` when it is gone. */
export function leave(glyph: HTMLElement, to: Pose, done: () => void) {
  const animation = glyph.animate(
    [{ opacity: 1, transform: rest }, { opacity: 0, transform: pose(to) }],
    { duration: settleMs - 60, easing: away, fill: 'forwards' },
  )
  animation.onfinish = done
}

/** A place name rising in. */
export function nameIn(name: HTMLElement, delay: number) {
  name.animate(
    [{ opacity: 0, transform: 'translateY(5px) scale(.94)' }, { opacity: 1, transform: 'none' }],
    { duration: 320, delay, easing: out, fill: 'backwards' },
  )
}

/** A place name fading out; `done` removes it. */
export function nameOut(name: HTMLElement, done: () => void) {
  const animation = name.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: away, fill: 'forwards' })
  animation.onfinish = done
  return animation
}

/** A quick swell and ring when a place is marked done. */
export function celebrate(glyph: HTMLElement) {
  glyph.classList.remove('is-celebrating')
  void glyph.offsetWidth
  glyph.classList.add('is-celebrating')
  glyph.addEventListener('animationend', () => glyph.classList.remove('is-celebrating'), { once: true })
}
