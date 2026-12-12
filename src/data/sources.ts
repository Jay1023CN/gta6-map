const sourceNames: Record<string, string> = {
  'map.gtadb.org': 'GTADB',
  'raw.githubusercontent.com': 'GTADB / Yanis V17',
}

export function sourceName(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, '')
  return sourceNames[host] ?? host
}
