import { CircleUserRound, LogOut, Radio, Settings } from 'lucide-react'
import { useLayoutEffect, useState, type CSSProperties, type ReactElement } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './dropdown-menu'

/**
 * Sign-card menu built from the compact ReUI c-dropdown-menu-3 block: three
 * action items, a hairline separator and a destructive sign out. No header or
 * section labels, so the menu stays small and opens above the account card.
 */
export function ProfileMenu({
  trigger,
  onProfile,
  onNowPlaying,
  onSettings,
  onSignOut
}: {
  trigger: ReactElement
  onProfile: () => void
  onNowPlaying: () => void
  onSettings: () => void
  onSignOut: () => void
}) {
  const [open, setOpen] = useState(false)
  const [positionerStyle, setPositionerStyle] = useState<CSSProperties | undefined>(undefined)

  // Keep the ReUI menu inside the sidebar column at every interface scale.
  // The Base UI positioner normally drifts under CSS zoom, so we measure the
  // trigger and place the portal ourselves while Base UI handles the menu.
  useLayoutEffect(() => {
    if (!open) {
      setPositionerStyle(undefined)
      return
    }
    const place = () => {
      const anchor = document.querySelector('.account-card') as HTMLElement | null
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const rawZoom = parseFloat(
        getComputedStyle(document.documentElement).zoom ||
          document.documentElement.style.zoom ||
          '1'
      )
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      const viewportW = window.innerWidth / zoom
      const sidebar = anchor.closest('.sidebar') as HTMLElement | null
      const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : null
      const sidebarW = sidebarRect ? sidebarRect.width / zoom : rect.width / zoom
      const fitsSidebar = sidebarW >= 180
      const width = fitsSidebar
        ? Math.min(224, Math.max(184, sidebarW - 8))
        : Math.min(224, Math.max(168, viewportW - 16))
      const sidebarLeft = sidebarRect ? sidebarRect.left / zoom : rect.left / zoom
      const sidebarPad = Math.max(0, (sidebarW - width) / 2)
      const left = fitsSidebar
        ? Math.min(Math.max(4, sidebarLeft + sidebarPad), Math.max(4, viewportW - width - 4))
        : Math.min(Math.max(4, rect.right / zoom + 8), Math.max(4, viewportW - width - 4))
      const gap = 8
      const availableTop = Math.max(140, rect.top / zoom - gap - 12)
      setPositionerStyle({
        position: 'fixed',
        left: `${left}px`,
        bottom: `${(window.innerHeight - rect.top) / zoom + gap}px`,
        top: 'auto',
        right: 'auto',
        transform: 'none',
        width: `${width}px`,
        maxHeight: `${availableTop}px`,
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
  }, [open])

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        positionerClassName="account-dropdown-positioner"
        positionerStyle={positionerStyle}
        className="account-dropdown-menu profile-menu"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onProfile}>
            <CircleUserRound size={15} />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onNowPlaying}>
            <Radio size={15} />
            <span>Now Playing</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onSettings}>
            <Settings size={15} />
            <span>Settings</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={onSignOut}>
          <LogOut size={15} />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileMenu
