import { Check, ChevronDown } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from './dropdown-menu'

interface DropdownOption<T extends string | number> {
  value: T
  label: string
}

interface SettingDropdownProps<T extends string | number> {
  value: T
  options: DropdownOption<T>[]
  onChange: (value: T) => void
  ariaLabel: string
  className?: string
}

/** A single-select dropdown styled for settings rows (ReUI dropdown blocks). */
export function SettingDropdown<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  className
}: SettingDropdownProps<T>) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [positionerStyle, setPositionerStyle] = useState<CSSProperties | undefined>(undefined)
  const optionCount = options.length

  // Place the menu against the trigger ourselves so it stays anchored at
  // every interface scale (Base UI's positioner drifts under CSS zoom).
  useLayoutEffect(() => {
    if (!open) {
      setPositionerStyle(undefined)
      return
    }
    const place = () => {
      const anchor = triggerRef.current
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const rawZoom = parseFloat(
        getComputedStyle(document.documentElement).zoom ||
          document.documentElement.style.zoom ||
          '1'
      )
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      const viewportW = window.innerWidth / zoom
      const viewportH = window.innerHeight / zoom
      const anchorLeft = rect.left / zoom
      const anchorRight = rect.right / zoom
      const anchorTop = rect.top / zoom
      const anchorBottom = rect.bottom / zoom
      const width = Math.min(
        Math.max(186, rect.width / zoom),
        Math.max(160, viewportW - 16)
      )
      const gap = 6
      const estimatedHeight = Math.min(260, optionCount * 31 + 8)
      const belowTop = anchorBottom + gap
      const fitsBelow = belowTop + estimatedHeight <= viewportH - 8
      const top = fitsBelow
        ? belowTop
        : Math.max(8, anchorTop - gap - estimatedHeight)
      const left = Math.min(
        Math.max(8, anchorRight - width),
        Math.max(8, viewportW - width - 8)
      )
      setPositionerStyle({
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        right: 'auto',
        bottom: 'auto',
        transform: 'none',
        width: `${width}px`,
        maxHeight: `${Math.max(80, viewportH - top - 8)}px`,
        overflowY: 'auto',
        zIndex: 90
      })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, optionCount])

  const current = options.find((option) => option.value === value)
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            ref={triggerRef}
            type="button"
            className={`setting-select${className ? ` ${className}` : ''}`}
            aria-label={ariaLabel}
          />
        }
      >
        <span className="setting-select-value">{current?.label ?? String(value)}</span>
        <ChevronDown size={13} className="setting-select-chevron" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        positionerClassName="setting-menu-positioner"
        positionerStyle={positionerStyle}
        className="setting-menu"
      >
        <DropdownMenuGroup>
          {options.map((option) => {
            const selected = option.value === value
            return (
              <DropdownMenuItem
                key={String(option.value)}
                className={`setting-menu-item${selected ? ' is-selected' : ''}`}
                onClick={() => onChange(option.value)}
              >
                <span className="setting-menu-item-label">{option.label}</span>
                {selected ? <Check size={13} className="setting-menu-check" /> : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
