import { Check, Music2 } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Toaster as Sonner, toast as sonner } from 'sonner'

import { GLASS_BLUE_WAVE, GlassActionButton } from '../liquid-glass'
import { Avatar, AvatarFallback, AvatarImage } from './base/avatar'
import { Spinner } from './spinner'

export type ToastTone = 'default' | 'loading' | 'success' | 'error' | 'warning' | 'info'
export type ToastId = string | number

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastRow {
  label: string
  value: string
}

export type ToastVariant = 'default' | 'song' | 'discord-loading' | 'discord-ready' | 'status'

export interface ToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  duration?: number
  progress?: number
  action?: ToastAction
  cancel?: ToastAction
  closeButton?: boolean
  /** Custom leading icon (ReUI c-sonner-19). */
  icon?: ReactNode
  /** Rich ReUI Sonner block variants. */
  variant?: ToastVariant
  artwork?: string | null
  tag?: string
  rows?: ToastRow[]
}

const active = new Map<ToastId, ToastOptions>()
let sequence = 0

function nextId(): ToastId {
  sequence += 1
  return `reui-sonner-${Date.now().toString(36)}-${sequence}`
}

function iconClassNames(tone: ToastTone) {
  switch (tone) {
    case 'success':
      return { icon: 'text-green-500', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'error':
      return { icon: 'text-destructive', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'warning':
      return { icon: 'text-yellow-500', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'info':
      return { icon: 'text-violet-500', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'loading':
      return { icon: 'text-muted-foreground', closeButton: 'left-auto! -right-4! -top-1!' }
    default:
      return { closeButton: 'left-auto! -right-4! -top-1!' }
  }
}

const CARD =
  'bg-popover text-popover-foreground border-border flex w-[356px] max-w-[calc(100vw-24px)] rounded-md border shadow-lg'
const OUTLINE_BUTTON = 'reui-toast-btn reui-toast-btn--outline'
const PRIMARY_BUTTON = 'reui-toast-btn reui-toast-btn--primary'

/**
 * ReUI Sonner upload/progress toast (c-sonner-10): the same card markup and
 * tokens as the registry block, used for any toast that reports progress.
 */
function ProgressToast({ options }: { options: ToastOptions }) {
  const progress = Math.max(0, Math.min(100, options.progress ?? 0))
  const done = progress >= 100
  return (
    <div className={`${CARD} flex-col gap-3 p-4`}>
      <div className="flex items-center gap-3">
        <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md">
          {done ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Spinner className="size-4" />
          )}
        </div>
        <div className="flex flex-1 flex-col">
          <p className="text-sm font-medium">{options.title}</p>
          <p className="text-muted-foreground text-xs">
            {options.description ? `${options.description} · ` : ''}
            {done ? 'Complete' : `${Math.round(progress)}%`}
          </p>
        </div>
      </div>
      <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full bg-green-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

/** ReUI c-sonner-9: rich song notification with artwork and actions. */
function SongToast({
  options,
  onDismiss
}: {
  options: ToastOptions
  onDismiss: () => void
}) {
  const initials = options.title.slice(0, 2).toUpperCase()
  return (
    <div className={`${CARD} items-start gap-3 p-4`}>
      <Avatar className="size-9 shrink-0 rounded-[5px]">
        {options.artwork ? <AvatarImage src={options.artwork} alt="" /> : null}
        <AvatarFallback className="rounded-[5px]">
          {options.artwork ? initials : <Music2 className="size-4" aria-hidden="true" />}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-sm font-semibold">{options.title}</p>
          <span className="text-muted-foreground shrink-0 text-xs">{options.tag ?? 'now'}</span>
        </div>
        <p className="text-muted-foreground text-sm">{options.description}</p>
        <div className="mt-2 flex gap-2">
          {options.action ? (
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={() => {
                options.action?.onClick()
                onDismiss()
              }}
            >
              {options.action.label}
            </button>
          ) : null}
          <button type="button" className={OUTLINE_BUTTON} onClick={onDismiss}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * ReUI c-sonner-21 + Liquid Glass action: the alert runs the glass action
 * button from pending (circular loader while Shen joins voice) to success with
 * the blue ring sweep once playback is live.
 */
function DiscordActionToast({
  options,
  phase
}: {
  options: ToastOptions
  phase: 'pending' | 'success'
}) {
  // Let the button mount idle for one frame so the droplet splits off and
  // melts in when the pending state takes over.
  const [entered, setEntered] = useState(phase === 'success')
  useEffect(() => {
    if (phase !== 'pending') return
    const frame = window.requestAnimationFrame(() => setEntered(true))
    return () => window.cancelAnimationFrame(frame)
  }, [phase])
  const shownPhase = phase === 'pending' && !entered ? 'idle' : phase
  return (
    <div className="flex w-[356px] max-w-[calc(100vw-24px)] flex-col gap-2">
      <GlassActionButton
        phase={shownPhase}
        size="lg"
        material="tinted"
        className="w-full bg-[#0a6cff] text-white"
        pendingLabel={options.title || 'Starting in Discord'}
        successLabel={options.tag || 'Playing in Discord'}
        sweep={{ from: 'center', colors: GLASS_BLUE_WAVE }}
      >
        Play in Discord
      </GlassActionButton>
      {options.description ? (
        <p className="text-muted-foreground truncate px-1 text-xs">{options.description}</p>
      ) : null}
    </div>
  )
}

/** ReUI c-sonner-11: status alert toast with key/value rows and actions. */
function StatusAlertToast({
  options,
  onDismiss
}: {
  options: ToastOptions
  onDismiss: () => void
}) {
  return (
    <div className={`${CARD} flex-col gap-2 p-4`}>
      <div className="flex items-center gap-2">
        <span className="flex size-2 rounded-full bg-green-500" aria-hidden="true" />
        <p className="text-sm font-medium">{options.title}</p>
      </div>
      {options.description ? (
        <p className="text-muted-foreground text-xs">{options.description}</p>
      ) : null}
      {options.rows && options.rows.length > 0 ? (
        <div className="text-muted-foreground space-y-1 text-xs">
          {options.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <span>{row.label}</span>
              <span className="text-foreground font-medium">{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-1 flex gap-2">
        <button
          type="button"
          className={`${OUTLINE_BUTTON} flex-1`}
          onClick={() => {
            options.cancel?.onClick()
            onDismiss()
          }}
        >
          {options.cancel?.label ?? 'Dismiss'}
        </button>
        {options.action ? (
          <button
            type="button"
            className={`${PRIMARY_BUTTON} flex-1`}
            onClick={() => {
              options.action?.onClick()
              onDismiss()
            }}
          >
            {options.action.label}
          </button>
        ) : null}
      </div>
    </div>
  )
}

function commit(id: ToastId, options: ToastOptions) {
  active.set(id, options)
  const tone = options.tone ?? 'default'
  const loading = tone === 'loading' || options.variant === 'discord-loading'
  const duration = loading ? (options.duration ?? Infinity) : options.duration
  const base = {
    id,
    description: options.description,
    duration,
    action: options.action,
    cancel: options.cancel,
    closeButton: options.closeButton,
    icon: options.icon,
    classNames: iconClassNames(tone)
  }

  if (options.variant === 'song') {
    sonner.custom(() => <SongToast options={options} onDismiss={() => sonner.dismiss(id)} />, {
      id,
      duration
    })
    return
  }
  if (options.variant === 'discord-loading') {
    sonner.custom(() => <DiscordActionToast options={options} phase="pending" />, {
      id,
      duration: Infinity
    })
    return
  }
  if (options.variant === 'discord-ready') {
    sonner.custom(() => <DiscordActionToast options={options} phase="success" />, {
      id,
      duration
    })
    return
  }
  if (options.variant === 'status') {
    sonner.custom(
      () => <StatusAlertToast options={options} onDismiss={() => sonner.dismiss(id)} />,
      { id, duration }
    )
    return
  }

  if (typeof options.progress === 'number') {
    sonner.custom(() => <ProgressToast options={options} />, {
      id,
      duration
    })
    return
  }

  switch (tone) {
    case 'success':
      sonner.success(options.title, base)
      return
    case 'error':
      sonner.error(options.title, base)
      return
    case 'warning':
      sonner.warning(options.title, base)
      return
    case 'info':
      sonner.info(options.title, base)
      return
    case 'loading':
      sonner.loading(options.title, base)
      return
    default:
      sonner(options.title, base)
  }
}

export function toast(options: ToastOptions): ToastId {
  const id = nextId()
  commit(id, options)
  return id
}

export function updateToast(id: ToastId, patch: Partial<ToastOptions>) {
  const previous = active.get(id) ?? { title: patch.title ?? '' }
  const next = { ...previous, ...patch }
  // Clear the loading duration when an update provides its own duration.
  if (patch.duration !== undefined) next.duration = patch.duration
  commit(id, next)
  return id
}

export function dismissToast(id: ToastId) {
  active.delete(id)
  sonner.dismiss(id)
}

export function promiseToast<T>(
  promise: Promise<T>,
  messages: {
    loading: string
    success: string | ((value: T) => string)
    error: string | ((error: unknown) => string)
    description?: string
  }
) {
  const id = toast({
    tone: 'loading',
    title: messages.loading,
    description: messages.description
  })
  promise.then(
    (value) => {
      updateToast(id, {
        tone: 'success',
        title: typeof messages.success === 'function' ? messages.success(value) : messages.success,
        duration: 3600
      })
    },
    (error) => {
      updateToast(id, {
        tone: 'error',
        title: typeof messages.error === 'function' ? messages.error(error) : messages.error,
        duration: 5200
      })
    }
  )
  return id
}

export function Toaster({ theme = 'dark' }: { theme?: 'dark' | 'light' | 'system' }) {
  return (
    <Sonner
      theme={theme}
      position="top-center"
      offset={{ top: 46 }}
      gap={8}
      visibleToasts={4}
      closeButton={false}
    />
  )
}
