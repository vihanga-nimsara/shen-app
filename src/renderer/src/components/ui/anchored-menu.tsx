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
  placement?: 'right-end' | 'bottom-start' | 'top-start'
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
      const viewportW = window.innerWidth / zoom
      const viewportH = window.innerHeight / zoom
      const anchorLeft = rect.left / zoom
      const menuWidth = menuRef.current?.offsetWidth || 248

      if (placement === 'right-end') {
        setStyle({
          position: 'fixed',
          left: `${rect.right / zoom + 6}px`,
          bottom: `${(window.innerHeight - rect.bottom) / zoom}px`
        })
        return
      }

      if (placement === 'top-start') {
        // Open above the trigger inside the sidebar column. The panel shares the
        // sidebar width so it never spills over the main app content, and it
        // scrolls when the window is short.
        const gap = 8
        const sidebar = root.closest('.sidebar') as HTMLElement | null
        const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : null
        const sidebarW = sidebarRect ? sidebarRect.width / zoom : rect.width / zoom
        const sidebarLeft = sidebarRect ? sidebarRect.left / zoom : anchorLeft
        const fitsSidebar = sidebarW >= 180
        const width = fitsSidebar
          ? Math.min(sidebarW, Math.max(160, viewportW - 16))
          : Math.min(232, Math.max(160, viewportW - 16))
        const left = fitsSidebar
          ? Math.min(Math.max(8, sidebarLeft), Math.max(8, viewportW - width - 8))
          : Math.min(Math.max(8, rect.right / zoom + gap), Math.max(8, viewportW - width - 8))
        const maxHeight = Math.max(140, rect.top / zoom - gap - 12)
        setStyle({
          position: 'fixed',
          left: `${left}px`,
          bottom: `${viewportH - rect.top / zoom + gap}px`,
          width: `${width}px`,
          maxHeight: `${maxHeight}px`,
          overflowY: 'auto'
        })
        return
      }

      const top = rect.bottom / zoom + 6
      const left = Math.min(
        Math.max(8, anchorLeft),
        Math.max(8, viewportW - menuWidth - 8)
      )
      setStyle({
        position: 'fixed',
        left: `${left}px`,
        top: `${top}px`,
        maxHeight: `${Math.max(140, viewportH - top - 12)}px`,
        overflowY: 'auto'
      })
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
