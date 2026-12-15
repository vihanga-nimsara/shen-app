import type { ReactElement } from 'react'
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
  DropdownMenuLabel,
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
 * Sign-card dropdown in the exact ReUI dropdown-menu-1 shape (label + grouped
 * items + separators) extended with the dropdown-menu-5 submenu pattern.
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-80" align="start" side="top" sideOffset={6}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-4 px-4 py-2.5 font-normal">
            <div className="relative">
              <Avatar size="lg">
                {user.avatar ? <AvatarImage src={user.avatar} alt={name} /> : null}
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="ring-card absolute right-0 bottom-0 block size-2 rounded-full bg-[#22c55e] ring-2" />
            </div>
            <div className="flex flex-1 flex-col items-start">
              <span className="text-foreground text-lg font-semibold">{name}</span>
              <span className="text-muted-foreground text-base">
                {user.username ? `@${user.username}` : 'Signed in with Discord'}
              </span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuItem className="gap-2 px-4 py-2.5 text-base" onClick={onProfile}>
            <CircleUserRound className="text-foreground size-5" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2 px-4 py-2.5 text-base" onClick={onNowPlaying}>
            <Radio className="text-foreground size-5" />
            <span>Now Playing</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>App</DropdownMenuLabel>
          <DropdownMenuItem className="gap-2 px-4 py-2.5 text-base" onClick={onSettings}>
            <Settings className="text-foreground size-5" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="gap-2 px-4 py-2.5 text-base">
              <MoreHorizontal className="text-foreground size-5" />
              <span>More</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuItem className="gap-2 px-3 py-2 text-sm" onClick={onNotifications}>
                  <Bell className="text-foreground size-4" />
                  <span>Notification centre</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 px-3 py-2 text-sm" onClick={onUpdate}>
                  <RefreshCw className="text-foreground size-4" />
                  <span>Update Shen</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 px-3 py-2 text-sm" onClick={onSupport}>
                  <LifeBuoy className="text-foreground size-4" />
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
            className="gap-2 px-4 py-2.5 text-base"
            onClick={onSignOut}
          >
            <LogOut className="size-5" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileMenu
