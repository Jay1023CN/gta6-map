import type { Point } from './data/map'

export type Cluster<T extends Point & { id: string }> = { x: number; y: number; members: T[] }

/**
 * Groups markers whose pins would overlap on screen. The map uses a flat coordinate system, so a map
 * unit is 2^zoom screen pixels. Greedy and order-stable: each unclaimed marker starts a group and
 * claims every other unclaimed marker within `radius` pixels of it.
 */
function clusterMarkers<T extends Point & { id: string }>(items: T[], zoom: number, radius: number): Cluster<T>[] {
  const reach = radius / 2 ** zoom
  const claimed = new Set<string>()
  const groups: Cluster<T>[] = []
  for (const leader of items) {
    if (claimed.has(leader.id)) continue
    claimed.add(leader.id)
    const members = [leader]
    for (const other of items) {
      if (claimed.has(other.id)) continue
      if (Math.hypot(other.x - leader.x, other.y - leader.y) <= reach) {
        claimed.add(other.id)
        members.push(other)
      }
    }
    const x = members.reduce((sum, item) => sum + item.x, 0) / members.length
    const y = members.reduce((sum, item) => sum + item.y, 0) / members.length
    groups.push({ x, y, members })
  }
  return groups
}

export const clusterStepsPerZoom = 4

/** Each zoom level splits the groups from the previous one. An individual pin stays individual when zooming in. */
export function clusterLevels<T extends Point & { id: string }>(
  items: T[], radius: number, firstStep: number, lastStep: number, keepId?: string,
): Cluster<T>[][] {
  const pinned = items.filter(({ id }) => id === keepId).map(toSingle)
  let groups = clusterMarkers(items.filter(({ id }) => id !== keepId), firstStep / clusterStepsPerZoom, radius)
  const levels = [[...groups, ...pinned]]
  for (let step = firstStep + 1; step <= lastStep; step++) {
    groups = step === lastStep
      ? groups.flatMap(({ members }) => members.map(toSingle))
      : groups.flatMap((group) => group.members.length === 1 ? [group]
        : clusterMarkers(group.members, step / clusterStepsPerZoom, radius))
    levels.push([...groups, ...pinned])
  }
  return levels
}

function toSingle<T extends Point & { id: string }>(marker: T): Cluster<T> {
  return { x: marker.x, y: marker.y, members: [marker] }
}
