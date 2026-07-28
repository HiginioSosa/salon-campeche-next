'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  /** id del elemento que titula el diálogo (para aria-labelledby) */
  labelledBy?: string
  /** etiqueta accesible alternativa si no hay título visible */
  ariaLabel?: string
  children: React.ReactNode
  /** clases para el contenedor del contenido */
  className?: string
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

/**
 * Diálogo modal accesible: cierra con Escape y con clic en el fondo, bloquea el
 * scroll del body, atrapa el foco mientras está abierto y lo restaura al cerrar.
 */
export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  ariaLabel,
  children,
  className = '',
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return

    const previouslyFocused = document.activeElement as HTMLElement | null

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return

      const focusables =
        contentRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!focusables || focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Enfocar el contenido al abrir
    contentRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen])

  if (!isOpen || typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={overlayRef}
      className='fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-background/90 p-4 backdrop-blur-sm'
      role='dialog'
      aria-modal='true'
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      onMouseDown={e => {
        if (e.target === overlayRef.current) onCloseRef.current()
      }}
    >
      <div
        ref={contentRef}
        tabIndex={-1}
        className={`my-auto outline-none ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}
