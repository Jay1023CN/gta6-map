export const en = {
  title: 'GTA 6 Interactive Map', titleShort: 'GTA 6 Map', region: 'Leonida Atlas', languageLabel: 'Language',
  preview: 'Community map', previewNote: 'Yanis V17', officialBaseMap: 'Official map',
  release: 'Nov 19, 2026 · PS5 / Xbox Series X|S', official: 'Rockstar release info',
  search: 'Search locations', placeholder: 'Search by place, area or keywords', clear: 'Clear search',
  terrain: {
    open: 'Open 3D terrain', openFlat: 'Back to 2D', loading: 'Loading 3D terrain…', error: '3D terrain could not load.',
    rotate: 'Rotate map', tilt: 'Tilt map', credits: 'Terrain credits', label: 'Community 3D terrain',
    hint: 'Drag with the right mouse button or use two fingers to change the angle.',
  },
  discovery: {
    north: 'Explore the north', fullMap: 'Full map', heading: 'Mount Kalaga and nearby',
    count: (n: number) => `${n} reference points`, share: 'Copy northern map link', copied: 'Northern map link copied.',
    find: 'How to find it', reference: 'View reference image',
    setProgress: 'Set progress',
    nearby: 'Nearby locations',
  },
  progress: 'Exploration progress', categories: 'Categories', hide: 'Hide all', show: 'Show all',
  locations: 'Locations', empty: 'No matches. Try a different search or enable more categories.',
  pick: 'Pick coordinates', pickHint: 'Tap the map to get coordinates', copied: 'Copied',
  clipboardError: 'Copy failed. Select the coordinates to copy them manually.',
  storageError: 'Progress could not be saved on this device.',
  open: 'Browse locations', close: 'Close', complete: 'Mark complete', undo: 'Undo completion',
  done: 'Completed', community: 'Community pin', regionLocation: 'Region',
  regionSource: 'Rockstar region gallery', verified: 'Verified in-game', source: 'Location source',
  share: 'Copy exact location link', shareCopied: 'Link copied. Friends can open it to find this spot.',
  shareError: 'Link could not be copied.', map: 'Map', cheats: 'Cheat codes', all: 'All', remaining: 'Remaining',
  credits: 'Map credits', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset map view',
  personal: 'My private pins', addPin: 'Add a private pin', addHint: 'Choose a spot on the map.', pinTitle: 'Title',
  pinNote: 'Note (optional)', savePin: 'Save pin', deletePin: 'Delete pin', pinError: 'Private pins could not be saved on this device.',
  developer: 'Map updates', submit: 'Submit by email',
  north: 'North', northShort: 'N', pinHint: 'Right-click or long-press the map to add a private pin.',
  sheetLabel: 'Locations & tools', expandSheet: 'Expand panel', collapseSheet: 'Collapse panel', fan: 'Unofficial fan project',
  tools: 'Tools', submittedBy: 'Submitted by',
  cluster: (count: number) => `${count} locations · zoom in`,
  milestone: (count: number) => `${count} collectibles found.`,
  about: [
    'I’m Jay. I made this map so my friends and I could share a link and find the same spot.',
    'If you find a new spot or an inaccurate pin, send a screenshot and location link. Add your player ID if you’d like credit.',
  ],
  categoryNames: {
    region: 'Regions', landmark: 'Landmarks', nature: 'Nature', transport: 'Transport', venue: 'Venues',
    mission: 'Missions & Heists', collectible: 'Collectibles', weapon: 'Rare Weapons',
    safehouse: 'Safehouses & Properties', easter_egg: 'Easter Eggs & Cheats',
  },
  routes: 'Suggested stops',
  reference: {
    legend: 'Legend', northIndex: 'Northern places', search: 'Search northern places', mapped: 'On the map',
    pending: 'Unpinned places', poster: 'View the collector’s poster', collectibles: (n: number) => `${n} verified collectible locations`,
    cluster: 'Grouped locations. Tap to zoom in on the 2D map.',
  },
}

export type Ui = typeof en
/** Translated marker text keyed by marker id: [name, description?]. Missing entries fall back to English. */
export type Places = Record<string, [name: string, description?: string]>
