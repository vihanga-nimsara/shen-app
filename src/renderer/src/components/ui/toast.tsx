import { Bell, Loader2 } from 'lucide-react'
import { Toaster as Sonner, toast as sonner } from 'sonner'

export type ToastTone = 'default' | 'loading' | 'success' | 'error' | 'warning' | 'info' | 'gate'
export type ToastId = string | number

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  duration?: number
  progress?: number
  action?: ToastAction
  cancel?: ToastAction
  closeButton?: boolean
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
    case 'gate':
      return { closeButton: 'left-auto! -right-4! -top-1!' }
    case 'error':
      return { icon: 'text-destructive', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'warning':
      return { icon: 'text-yellow-500', closeButton: 'left-auto! -right-4! -top-1!' }
    case 'info':
      return { icon: 'text-violet-500', closeButton: 'left-auto! -right-4! -top-1!' }
    default:
      return { closeButton: 'left-auto! -right-4! -top-1!' }
  }
}

/**
 * ReUI Sonner upload/progress toast (c-sonner-10): the same card markup and
 * tokens as the registry block, used for any toast that reports progress.
 */
function ProgressToast({ options }: { options: ToastOptions }) {
  const progress = Math.max(0, Math.min(100, options.progress ?? 0))
  const done = progress >= 100
  return (
    <div className="bg-popover text-popover-foreground border-border flex w-[350px] max-w-[calc(100vw-24px)] flex-col gap-3 rounded-md border p-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="bg-muted flex size-8 shrink-0 items-center justify-center">
          {done ? <Bell className="size-4" aria-hidden="true" /> : <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        </div>
        <div className="flex flex-1 flex-col">
          <p className="text-sm font-medium">{options.title}</p>
          <p className="text-muted-foreground text-xs">
            {options.description ? `${options.description} ? ` : ''}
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

function commit(id: ToastId, options: ToastOptions) {
  active.set(id, options)
  const tone = options.tone ?? 'default'
  const loading = tone === 'loading'
  const duration = loading ? (options.duration ?? Infinity) : options.duration
  const base = {
    id,
    description: options.description,
    duration,
    action: options.action,
    cancel: options.cancel,
    closeButton: options.closeButton,
    classNames: iconClassNames(tone)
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
    case 'gate':
      sonner.success(options.title, base)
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
  }
) {
  const id = toast({ tone: 'loading', title: messages.loading })
  promise.then(
    (value) => {
      updateToast(id, {
        tone: 'success',
        title: typeof messages.success === 'function' ? messages.success(value) : messages.success
      })
    },
    (error) => {
      updateToast(id, {
        tone: 'error',
        title: typeof messages.error === 'function' ? messages.error(error) : messages.error
      })
    }
  )
  return id
}

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      offset={{ top: 46 }}
      gap={8}
      visibleToasts={4}
      closeButton={false}
    />
  )
}
