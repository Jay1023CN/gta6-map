import { useEffect, useRef, useState } from 'react'
import type { TerrainProps } from './TerrainMap'
import { copy } from './i18n'
import { baseMaps, type BaseMap } from './data/map'

const loadDeadlineMs = 12_000

async function download(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response
}

async function loadSurface(path: string, signal: AbortSignal) {
  const response = await download(path, signal)
  const url = URL.createObjectURL(await response.blob())
  try {
    const surface = new Image()
    surface.src = url
    await surface.decode()
    return surface
  } finally {
    URL.revokeObjectURL(url)
  }
}

type Core = {
  Renderer: typeof import('./TerrainMap').default
  elevation: ArrayBuffer
}
type Terrain = Core & { surface: HTMLImageElement; surfaceMap: BaseMap }

export default function TerrainMode({ onFlat, ...props }: TerrainProps & { onFlat: () => void }) {
  const [result, setResult] = useState<Terrain | 'error' | null>(null)
  const core = useRef<Core>(null)
  const { baseMap } = props
  const t = copy[props.language].terrain

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(() => {
      fail(new Error(`3D terrain resources exceeded ${loadDeadlineMs} ms`))
    }, loadDeadlineMs)

    function fail(error: unknown) {
      if (signal.aborted) return
      window.clearTimeout(timer)
      controller.abort()
      console.error('Could not load the 3D terrain resources:', error)
      setResult('error')
    }

    const resources = core.current ?? Promise.all([
      import('./TerrainMap'),
      download('/terrain/leonida-v17.bin', signal).then((response) => response.arrayBuffer()),
    ]).then(([{ default: Renderer }, elevation]) => ({ Renderer, elevation }))
    void Promise.all([resources, loadSurface(baseMaps[baseMap].terrainUrl, signal)]).then(([data, surface]) => {
      if (signal.aborted) return
      window.clearTimeout(timer)
      core.current = data
      setResult({ ...data, surface, surfaceMap: baseMap })
    }, fail)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [baseMap])

  if (!result) return <div className="terrain-state" role="status">{t.loading}</div>
  if (result === 'error') return <div className="terrain-state" role="alert">
    {t.error}
    <button className="tool-button" onClick={onFlat}>{t.openFlat}</button>
  </div>

  return <result.Renderer {...props} elevation={result.elevation} surface={result.surface} background={baseMaps[result.surfaceMap].terrainBackground} onFailure={() => setResult('error')} />
}
