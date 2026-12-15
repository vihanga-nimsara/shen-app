import type { ReactNode } from 'react'
import { CalendarDays, Music2 } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from './base/avatar'
import { HoverCardContent, HoverCardTrigger, HoverCard as HoverCardRoot } from './base/hover-card'

/**
 * Exact ReUI hover-card-3 shape: a person card with a 40px avatar, name,
 * handle, one-line description and a joined date. Content is wired to Shen.
 */
export function PersonHoverCard({
  avatar,
  name,
  handle,
  description,
  joined,
  children
}: {
  avatar?: string | null
  name: string
  handle?: string
  description?: string
  joined?: string
  children: ReactNode
}) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <HoverCardRoot openDelay={100} closeDelay={100}>
      <HoverCardTrigger asChild>
        {children}
      </HoverCardTrigger>
      <HoverCardContent className="w-64">
        <div className="flex gap-2">
          <Avatar className="size-10 shrink-0">
            {avatar ? <AvatarImage src={avatar} alt={name} /> : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div>
              <p className="text-sm font-medium hover:underline">{name}</p>
              {handle ? <p className="text-muted-foreground text-xs">{handle}</p> : null}
            </div>
            {description ? <p className="text-foreground">{description}</p> : null}
            {joined ? (
              <div className="flex items-center gap-1">
                <CalendarDays className="size-3.5 opacity-60" aria-hidden="true" />
                <span className="text-muted-foreground text-xs leading-none">{joined}</span>
              </div>
            ) : null}
          </div>
        </div>
      </HoverCardContent>
    </HoverCardRoot>
  )
}

/**
 * Exact ReUI hover-card-4 shape: a compact 320px panel with an accent icon,
 * a title and a relaxed description. Used for track rows.
 */
export function TrackHoverCard({
  title,
  detail,
  description,
  children
}: {
  title: string
  detail: string
  description: string
  children: ReactNode
}) {
  return (
    <HoverCardRoot openDelay={100} closeDelay={100}>
      <HoverCardTrigger asChild>
        {children}
      </HoverCardTrigger>
      <HoverCardContent className="w-80 p-3">
        <div className="flex gap-2">
          <Music2
            aria-hidden="true"
            className="text-warning mt-0.5 size-4 shrink-0"
          />
          <div className="space-y-1">
            <p className="font-medium">{title}</p>
            <p className="text-muted-foreground text-xs">{detail}</p>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCardRoot>
  )
}

export const HoverCard = PersonHoverCard
export default PersonHoverCard

