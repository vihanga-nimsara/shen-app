import { AlertTriangle, Check, Info, Loader2, ShieldCheck } from 'lucide-react'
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

function baseOptions(options: ToastOptions) {
  const { description, duration, action, cancel, closeButton } = options
  return {
    ...(description ? { description } : {}),
    ...(duration ? { duration } : {}),
    ...(action ? { action: { label: action.label, onClick: action.onClick } } : {}),
    ...(cancel ? { cancel: { label: cancel.label, onClick: cancel.onClick } } : {}),
    ...(closeButton ? { closeButton } : {}),
    className: 'shen-toast'
  }
}

/**
 * App notifications on top of sonner (ReUI c-sonner patterns): plain, described,
 * success/error/warning/info, promise-style loading, gate confirmation, actions
 * and close buttons. Every toast renders top-center.
 */
export function toast(options: ToastOptions): ToastId {
  const { title, tone = 'default', progress } = options
  const opts = baseOptions(options)

  if (typeof progress === 'number') {
    return sonner.custom(
      () => (
        <div className="shen-toast-progress">
          <div className="shen-toast-progress-head">
            <span className="shen-toast-progress-title">{title}</span>
            <span className="shen-toast-progress-value">
              {Math.max(0, Math.min(100, Math.round(progress)))}%
            </span>
          </div>
          {options.description ? (
            <span className="shen-toast-progress-desc">{options.description}</span>
          ) : null}
          <span className="shen-toast-progress-track">
            <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
          </span>
        </div>
      ),
      { className: 'shen-toast shen-toast--custom' }
    )
  }

  switch (tone) {
    case 'loading':
      return sonner.loading(title, {
        ...opts,
        icon: <Loader2 className="size-4 animate-spin" />
      })
    case 'success':
      return sonner.success(title, {
        ...opts,
        icon: <Check className="size-4" />
      })
    case 'error':
      return sonner.error(title, {
        ...opts,
        icon: <AlertTriangle className="size-4" />
      })
    case 'warning':
      return sonner.warning(title, {
        ...opts,
        icon: <AlertTriangle className="size-4" />
      })
    case 'info':
      return sonner.info(title, {
        ...opts,
        icon: <Info className="size-4" />
      })
    case 'gate':
      return sonner.success(title, {
        ...opts,
        icon: <ShieldCheck className="size-4" />,
        classNames: { icon: 'shen-toast-icon-gate' }
      })
    default:
      return sonner(title, opts)
  }
}

export function updateToast(id: ToastId, patch: Partial<ToastOptions>) {
  const { title, tone } = patch
  const opts = { ...baseOptions(patch as ToastOptions), id }

  switch (tone) {
    case 'loading':
      return sonner.loading(title ?? 'Working…', {
        ...opts,
        icon: <Loader2 className="size-4 animate-spin" />
      })
    case 'success':
      return sonner.success(title ?? 'Done', {
        ...opts,
        icon: <Check className="size-4" />
      })
    case 'error':
      return sonner.error(title ?? 'Something went wrong', {
        ...opts,
        icon: <AlertTriangle className="size-4" />
      })
    case 'warning':
      return sonner.warning(title ?? 'Heads up', {
        ...opts,
        icon: <AlertTriangle className="size-4" />
      })
    case 'info':
      return sonner.info(title ?? 'Info', {
        ...opts,
        icon: <Info className="size-4" />
      })
    case 'gate':
      return sonner.success(title ?? 'Done', {
        ...opts,
        icon: <ShieldCheck className="size-4" />
      })
    default:
      return sonner(title ?? '', opts)
  }
}

export function dismissToast(id: ToastId) {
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
  return sonner.promise(promise, {
    ...messages,
    className: 'shen-toast'
  })
}

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      offset={{ top: 46 }}
      closeButton
      visibleToasts={4}
      toastOptions={{ className: 'shen-toast' }}
    />
  )
}
