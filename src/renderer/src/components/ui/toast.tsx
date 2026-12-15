import { Toaster as Sonner, toast as sonner } from 'sonner'

export type ToastTone = 'default' | 'loading' | 'success' | 'error' | 'gate'
export type ToastId = string | number

export interface ToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  duration?: number
  progress?: number
}

/**
 * Thin wrapper around sonner, the exact toast engine used by the ReUI
 * c-sonner-7 pattern. Loading and gate toasts stay sticky until they are
 * updated, matching the promise-style flow.
 */
export function toast(options: ToastOptions): ToastId {
  const { title, description, tone = 'default', duration } = options
  const copy = { description }
  const opts = {
    ...copy,
    ...(duration ? { duration } : {}),
    className: 'shen-toast'
  }

  switch (tone) {
    case 'loading':
      return sonner.loading(title, opts)
    case 'success':
      return sonner.success(title, opts)
    case 'error':
      return sonner.error(title, opts)
    case 'gate':
      return sonner.success(title, opts)
    default:
      return sonner(title, opts)
  }
}

export function updateToast(id: ToastId, patch: Partial<ToastOptions>) {
  const { title, description, tone, duration } = patch
  const opts = {
    id,
    description,
    ...(duration ? { duration } : {}),
    className: 'shen-toast'
  }

  switch (tone) {
    case 'loading':
      return sonner.loading(title ?? 'Working…', opts)
    case 'success':
      return sonner.success(title ?? 'Done', opts)
    case 'error':
      return sonner.error(title ?? 'Something went wrong', opts)
    case 'gate':
      return sonner.success(title ?? 'Done', opts)
    default:
      return sonner(title ?? '', opts)
  }
}

export function dismissToast(id: ToastId) {
  sonner.dismiss(id)
}

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      closeButton
      visibleToasts={4}
      toastOptions={{ className: 'shen-toast' }}
    />
  )
}
