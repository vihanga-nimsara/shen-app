import {
  Bell,
  CircleUserRound,
  LifeBuoy,
  LogOut,
  Radio,
  RefreshCw,
  Settings
} from 'lucide-react'
import { useLayoutEffect, useState, type CSSProperties, type ReactElement } from 'react'

import type { User } from '../../api'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './dropdown-menu'

/**
 * Sign-card menu built from the ReUI c-dropdown-menu-1 blocks: grouped items
 * with labels and separators, opening above the account card inside the
 * sidebar column.
 */
export function ProfileMenu({
  user,
  trigger,
  onProfile,
  onNowPlaying,
  onSettings,
  onUpdate,
  onNotifications,
  onSupport,
  onSignOut
}: {
  user: User
  trigger: ReactElement
  onProfile: () => void
  onNowPlaying: () => void
  onSettings: () => void
  onUpdate: () => void
  onNotifications: () => void
  onSupport: () => void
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
        ? Math.min(sidebarW, Math.max(160, viewportW - 16))
        : Math.min(232, Math.max(160, viewportW - 16))
      const sidebarLeft = sidebarRect ? sidebarRect.left / zoom : rect.left / zoom
      const left = fitsSidebar
        ? Math.min(Math.max(4, sidebarLeft), Math.max(4, viewportW - width - 4))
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
        className="account-dropdown-menu"
      >
        <div className="reui-menu-head">
          <span className="reui-menu-avatar">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt=""
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden'
                }}
              />
            ) : (
              (user.global_name || user.username || 'S').slice(0, 1).toUpperCase()
            )}
          </span>
          <span className="reui-menu-head-copy">
            <strong>{user.global_name || user.username || 'Shen user'}</strong>
            <span>
              {user.username ? `@${user.username}` : 'Signed in with Discord'}
            </span>
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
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

        <DropdownMenuGroup>
          <DropdownMenuLabel>App</DropdownMenuLabel>
          <DropdownMenuItem onClick={onUpdate}>
            <RefreshCw size={15} />
            <span>Update Shen</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onNotifications}>
            <Bell size={15} />
            <span>Notification centre</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onSupport}>
            <LifeBuoy size={15} />
            <span>About &amp; support</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={onSignOut}>
            <LogOut size={15} />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileMenu
