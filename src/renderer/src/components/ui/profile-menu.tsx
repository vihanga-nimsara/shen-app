import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react'
import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import {
  Bell,
  CircleUserRound,
  LifeBuoy,
  LogOut,
  MoreHorizontal,
  Radio,
  RefreshCw,
  Settings
} from 'lucide-react'

import { cn } from '@/lib/utils'
import type { User } from '../../api'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from './base/dropdown-menu'

function Avatar({
  className,
  size = 'default',
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: 'default' | 'sm' | 'lg'
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        'group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten',
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn('aspect-square size-full rounded-full object-cover', className)}
      {...props}
    />
  )
}

function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs',
        className
      )}
      {...props}
    />
  )
}

/**
 * Sign-card dropdown in the ReUI dropdown-menu-1 shape (grouped items,
 * separators) plus the dropdown-menu-5 submenu pattern, sized to sit beside
 * the account card instead of covering the sidebar.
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
  const name = user.global_name || user.username || 'Shen user'
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<CSSProperties | undefined>(undefined)

  // Anchor the menu to the account card with zoom-safe viewport coordinates.
  // Floating UI measures unzoomed rects, which drifts when the app interface
  // scale (CSS zoom on <html>) is anything other than 100%.
  useLayoutEffect(() => {
    if (!open) {
      setPosition(undefined)
      return
    }

    const place = () => {
      const trigger = rootRef.current?.querySelector('.account-card') as HTMLElement | null
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const rawZoom = parseFloat(getComputedStyle(document.documentElement).zoom || '1')
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      const gap = 10
      setPosition({
        '--menu-left': `${rect.right / zoom + gap}px`,
        '--menu-bottom': `${(window.innerHeight - rect.bottom) / zoom}px`
      } as CSSProperties)
    }

    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open])

  return (
    <div ref={rootRef} className="account-menu-root">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger render={trigger} />
        <DropdownMenuContent
          className="w-60 p-1.5"
          align="end"
          side="right"
          sideOffset={10}
          positionerClassName="account-menu-fixed"
          positionerStyle={position}
        >
        <DropdownMenuGroup>
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="relative">
              <Avatar className="size-9">
                {user.avatar ? <AvatarImage src={user.avatar} alt={name} /> : null}
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <span className="ring-card absolute right-0 bottom-0 block size-2 rounded-full bg-[#22c55e] ring-2" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13.5px] font-semibold leading-tight text-foreground">
                {name}
              </span>
              <span className="truncate text-[11.5px] leading-tight text-muted-foreground">
                {user.username ? `@${user.username}` : 'Signed in with Discord'}
              </span>
            </div>
          </div>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onProfile}>
            <CircleUserRound className="size-4 text-foreground" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onNowPlaying}>
            <Radio className="size-4 text-foreground" />
            <span>Now Playing</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onSettings}>
            <Settings className="size-4 text-foreground" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="gap-2 px-2.5 py-2 text-[13px]">
              <MoreHorizontal className="size-4 text-foreground" />
              <span>More</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className="w-48 p-1.5" sideOffset={8}>
                <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onNotifications}>
                  <Bell className="size-4 text-foreground" />
                  <span>Notification centre</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onUpdate}>
                  <RefreshCw className="size-4 text-foreground" />
                  <span>Update Shen</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 px-2.5 py-2 text-[13px]" onClick={onSupport}>
                  <LifeBuoy className="size-4 text-foreground" />
                  <span>Support</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            className="gap-2 px-2.5 py-2 text-[13px]"
            onClick={onSignOut}
          >
            <LogOut className="size-4" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default ProfileMenu
