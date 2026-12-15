import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

/**
 * Small portal menu positioned from a measured anchor rect. It compensates for
 * the app's CSS zoom so the panel always sits next to its trigger at every
 * interface scale.
 */
export function AnchoredMenu({
  open,
  anchorRef,
  anchorSelector,
  placement = 'bottom-start',
  label,
  onClose,
  className = '',
  children
}: {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  anchorSelector?: string
  placement?: 'right-end' | 'bottom-start'
  label: string
  onClose: () => void
  className?: string
  children: ReactNode
}) {
  const [style, setStyle] = useState<CSSProperties | undefined>(undefined)
  const menuRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!open) {
      setStyle(undefined)
      return
    }

    const place = () => {
      const root = anchorRef.current
      if (!root) return
      const anchor = (anchorSelector ? root.querySelector(anchorSelector) : root) as HTMLElement | null
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const rawZoom = parseFloat(
        document.documentElement.style.zoom ||
          getComputedStyle(document.documentElement).zoom ||
          '1'
      )
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      if (placement === 'right-end') {
        setStyle({
          position: 'fixed',
          left: `${rect.right / zoom + 6}px`,
          bottom: `${(window.innerHeight - rect.bottom) / zoom}px`
        })
      } else {
        setStyle({
          position: 'fixed',
          left: `${rect.left / zoom}px`,
          top: `${rect.bottom / zoom + 6}px`
        })
      }
    }

    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open, placement, anchorRef, anchorSelector])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (menuRef.current?.contains(target)) return
      if (anchorRef.current?.contains(target)) return
      onClose()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, anchorRef])

  if (!open) return null

  return createPortal(
    <div
      ref={menuRef}
      className={`reui-menu${className ? ` ${className}` : ''}`}
      role="menu"
      aria-label={label}
      data-placement={placement}
      style={style}
    >
      {children}
    </div>,
    document.body
  )
}

export default AnchoredMenu
