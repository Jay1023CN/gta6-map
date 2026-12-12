import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { exitMs, reducedMotion } from './motion'

function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false
  const { top, right, bottom, left } = event.currentTarget.getBoundingClientRect()
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom
}

export default function Modal({ title, closeLabel, onClose, className, locked = false, dismissOnBackdrop = false, children }: {
  title: string
  closeLabel: string
  onClose: () => void
  className?: string
  /** While true the dialog cannot be closed (for example while something is being saved). */
  locked?: boolean
  dismissOnBackdrop?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const [closing, setClosing] = useState(false)
  const pressedBackdrop = useRef(false)
  const timer = useRef(0)
  const revive = useRef(0)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    titleRef.current!.focus({ preventScroll: true })
    return () => {
      window.clearTimeout(timer.current)
      window.clearTimeout(revive.current)
      dialog.close()
    }
  }, [])

  // Plays the exit, then asks the parent to remove the dialog. A second request while leaving is ignored. If the
  // parent is still showing the dialog just after being asked, it comes back rather than staying open unseen.
  function close() {
    if (closing || locked) return
    if (reducedMotion()) {
      onClose()
      return
    }
    setClosing(true)
    timer.current = window.setTimeout(() => {
      onClose()
      revive.current = window.setTimeout(() => setClosing(false), 60)
    }, exitMs)
  }

  return (
    <dialog ref={ref} className={`site-dialog${className ? ` ${className}` : ''}${closing ? ' is-closing' : ''}`} aria-labelledby={titleId}
      onPointerDown={dismissOnBackdrop ? (event) => { pressedBackdrop.current = onBackdrop(event) } : undefined}
      onClick={dismissOnBackdrop ? (event) => {
        const clickedBackdrop = pressedBackdrop.current && onBackdrop(event)
        pressedBackdrop.current = false
        if (clickedBackdrop) close()
      } : undefined}
      onCancel={(event) => {
      event.preventDefault()
      close()
    }}>
      <header><h2 ref={titleRef} id={titleId} tabIndex={-1}>{title}</h2><button type="button" className="tool-button" aria-label={closeLabel} onClick={close}><X size={19} /></button></header>
      {children}
    </dialog>
  )
}
