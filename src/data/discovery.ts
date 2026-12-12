import type { Marker } from './map'

export function discoveryStops(origin: Marker, scope: Marker[], available: Marker[], completed: ReadonlySet<string>) {
  const group = origin.category === 'collectible'
    ? scope.filter((item) => item.category === origin.category && item.source === origin.source)
    : []
  const pending = group.filter((item) => !completed.has(item.id))
  function byDistance(items: Marker[], limit = Infinity) {
    return items.filter((item) => item !== origin && item.category !== 'region')
      .map((marker) => ({ marker, distance: Math.hypot(marker.x - origin.x, marker.y - origin.y) }))
      .filter(({ distance }) => distance <= limit)
      .sort((a, b) => a.distance - b.distance)
  }
  return {
    total: group.length, done: group.length - pending.length,
    next: byDistance(pending),
    nearby: byDistance(available, 600).slice(0, 3),
  }
}
