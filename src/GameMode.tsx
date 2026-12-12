import { useEffect, useState } from 'react'
import { Minimize, Sun } from 'lucide-react'
import type { Language } from './i18n'

type Labels = [
  name: string, exit: string, keepAwake: string,
  requesting: string, unsupported: string, denied: string, released: string,
  enterError: string, exitError: string,
]

const labels = {
  en: [
    'Game mode', 'Exit', 'Keep screen on', 'Requesting screen wake lock…',
    'This browser does not support keeping the screen on.', 'Could not keep the screen on.',
    'The screen wake lock was released.', 'Browser fullscreen could not be opened.', 'Use Esc to exit browser fullscreen.',
  ],
  zh: [
    '游戏模式', '退出游戏模式', '屏幕常亮', '正在请求屏幕常亮…',
    '当前环境不支持屏幕常亮。', '当前环境未允许屏幕常亮。', '屏幕常亮已中断。',
    '浏览器未允许全屏。', '请用 Esc 退出浏览器全屏。',
  ],
  es: [
    'Modo de juego', 'Salir', 'Mantener pantalla activa', 'Solicitando pantalla activa…',
    'Este navegador no permite mantener la pantalla activa.', 'No se pudo mantener la pantalla activa.', 'La pantalla ya no se mantiene activa.',
    'No se pudo abrir la pantalla completa.', 'Pulsa Esc para salir de pantalla completa.',
  ],
  pt: [
    'Modo de jogo', 'Sair', 'Manter tela ligada', 'Solicitando tela ligada…',
    'Este navegador não permite manter a tela ligada.', 'Não foi possível manter a tela ligada.', 'A tela deixou de ser mantida ligada.',
    'Não foi possível abrir a tela cheia.', 'Pressione Esc para sair da tela cheia.',
  ],
  fr: [
    'Mode jeu', 'Quitter', 'Garder l’écran allumé', 'Activation de l’écran permanent…',
    'Ce navigateur ne prend pas en charge l’écran permanent.', 'Impossible de garder l’écran allumé.', 'L’écran permanent a été interrompu.',
    'Impossible de passer en plein écran.', 'Appuyez sur Échap pour quitter le plein écran.',
  ],
  de: [
    'Spielmodus', 'Beenden', 'Bildschirm anlassen', 'Bildschirmaktivierung wird angefragt…',
    'Dieser Browser unterstützt keinen dauerhaft aktiven Bildschirm.', 'Der Bildschirm konnte nicht aktiv gehalten werden.',
    'Die Bildschirmaktivierung wurde beendet.', 'Vollbild konnte nicht geöffnet werden.', 'Mit Esc den Vollbildmodus verlassen.',
  ],
  ja: [
    'ゲームモード', '終了', '画面を常時オン', '画面の常時オンをリクエスト中…',
    'このブラウザーは画面の常時オンに対応していません。', '画面の常時オンが許可されませんでした。', '画面の常時オンが解除されました。',
    '全画面表示に切り替えられませんでした。', 'Esc キーで全画面表示を終了してください。',
  ],
  ko: [
    '게임 모드', '종료', '화면 켜기 유지', '화면 켜기 유지 요청 중…',
    '이 브라우저는 화면 켜기 유지를 지원하지 않습니다.', '화면 켜기 유지가 허용되지 않았습니다.', '화면 켜기 유지가 해제되었습니다.',
    '전체 화면을 열 수 없습니다.', 'Esc 키로 전체 화면을 종료하세요.',
  ],
  ru: [
    'Игровой режим', 'Выйти', 'Не выключать экран', 'Запрос на удержание экрана…',
    'Браузер не поддерживает удержание экрана.', 'Не удалось удержать экран включённым.', 'Режим удержания экрана отключился.',
    'Не удалось перейти в полноэкранный режим.', 'Нажмите Esc, чтобы выйти из полноэкранного режима.',
  ],
} satisfies Record<Language, Labels>

export const gameModeName = (language: Language) => labels[language][0]

type WakeState = 'requesting' | 'unsupported' | 'denied' | 'released' | 'active'

function useScreenWakeLock(enabled: boolean) {
  const [state, setState] = useState<WakeState>('requesting')

  useEffect(() => {
    if (!enabled) return
    const wakeLock = navigator.wakeLock
    if (!wakeLock) {
      setState('unsupported')
      return
    }

    let disposed = false
    let requesting = false
    let lock: WakeLockSentinel | undefined

    async function acquire() {
      if (document.visibilityState !== 'visible' || requesting || (lock && !lock.released)) return
      requesting = true
      setState('requesting')
      try {
        const next = await wakeLock.request('screen')
        if (disposed) {
          await next.release()
          return
        }
        lock = next
        next.addEventListener('release', () => {
          if (!disposed && lock === next) setState('released')
        }, { once: true })
        setState(next.released ? 'released' : 'active')
      } catch (error) {
        console.error('Could not keep the screen on:', error)
        if (!disposed) setState('denied')
      } finally {
        requesting = false
      }
    }

    // Browsers release screen locks when a document goes to the background.
    document.addEventListener('visibilitychange', acquire)
    void acquire()
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', acquire)
      void lock?.release().catch((error) => console.error('Could not release the screen wake lock:', error))
    }
  }, [enabled])

  return state
}

export default function GameMode({ language, opening, fullscreenError, onExit }: {
  language: Language
  opening: boolean
  fullscreenError: 'enter' | 'exit' | null
  onExit: () => void
}) {
  const [, exit, keepAwake, requesting, unsupported, denied, released, enterError, exitError] = labels[language]
  const [enabled, setEnabled] = useState(true)
  const wake = useScreenWakeLock(enabled)
  const notice = enabled ? { requesting, unsupported, denied, released, active: '' }[wake] : ''

  return <div className="game-mode-bar">
    <div className="game-mode-actions">
      <button type="button" autoFocus aria-disabled={opening} onClick={onExit}><Minimize size={16} aria-hidden />{exit}</button>
      <button type="button" aria-pressed={enabled} data-awake={enabled && wake === 'active'} onClick={() => setEnabled(!enabled)}>
        <Sun size={17} aria-hidden />{keepAwake}
      </button>
    </div>
    {(notice || fullscreenError) && <p className="game-mode-notice" role="status">
      {fullscreenError && <span>{fullscreenError === 'enter' ? enterError : exitError}</span>}
      {notice && <span>{notice}</span>}
    </p>}
  </div>
}
