import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type GlassActionPhase = 'idle' | 'pending' | 'success'

export interface GlassActionSweep {
  from?: 'center'
  colors?: string[]
}

export interface GlassActionButtonProps {
  /** Change this value to reset the button back to its idle label. */
  resetKey?: number | string
  size?: 'sm' | 'md' | 'lg'
  material?: 'clear' | 'tinted' | 'frosted'
  className?: string
  pendingLabel?: string
  successLabel?: string
  onAction?: () => Promise<unknown> | unknown
  sweep?: GlassActionSweep
  children: ReactNode
  disabled?: boolean
  /**
   * Optional controlled phase for status toasts. When set, the button shows
   * the pending or success visual without needing a press.
   */
  phase?: GlassActionPhase
}

// The wave in blue: deep, vivid, light and pale.
export const GLASS_BLUE_WAVE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff']

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

/**
 * Liquid-glass action button with the pending droplet, letter-by-letter label
 * morph and blue ring sweep on success. The idle press flow matches the demo
 * API; `phase` lets the Discord toast drive the same animation from status.
 */
export function GlassActionButton({
  resetKey,
  size = 'md',
  material = 'tinted',
  className,
  pendingLabel = 'Working',
  successLabel = 'Done',
  onAction,
  sweep,
  children,
  disabled,
  phase
}: GlassActionButtonProps) {
  const [internal, setInternal] = useState<GlassActionPhase>('idle')
  const [sweepKey, setSweepKey] = useState(0)
  const previous = useRef<GlassActionPhase>('idle')
  const mounted = useRef(false)
  const state = phase ?? internal

  useEffect(() => {
    setInternal('idle')
  }, [resetKey])

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      previous.current = state
      if (state === 'success') setSweepKey((key) => key + 1)
      return
    }
    if (previous.current !== 'success' && state === 'success') {
      setSweepKey((key) => key + 1)
    }
    previous.current = state
  }, [state])

  const run = async () => {
    if (disabled || state === 'pending') return
    setInternal('pending')
    try {
      await onAction?.()
      setInternal('success')
    } catch {
      setInternal('idle')
    }
  }

  const label = state === 'pending' ? pendingLabel : state === 'success' ? successLabel : children
  const letters = Array.from(String(label))
  const colors = sweep?.colors ?? GLASS_BLUE_WAVE

  return (
    <button
      type="button"
      disabled={disabled || state === 'pending'}
      onClick={() => {
        if (phase === undefined) void run()
      }}
      data-phase={state}
      className={cx(
        'glass-action',
        `glass-action--${size}`,
        `glass-action--${material}`,
        className
      )}
      style={
        {
          '--lg-wave-1': colors[0],
          '--lg-wave-2': colors[1] ?? colors[0],
          '--lg-wave-3': colors[2] ?? colors[1] ?? colors[0],
          '--lg-wave-4': colors[3] ?? colors[2] ?? colors[1] ?? colors[0]
        } as CSSProperties
      }
    >
      <span className="glass-action-surface" aria-hidden="true">
        <span className="glass-action-sheen" />
      </span>

      {state === 'pending' ? (
        <span className="glass-action-spinner" aria-hidden="true">
          <span />
        </span>
      ) : null}

      {state === 'success' ? (
        <span className="glass-action-check" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none">
            <path
              d="M3.5 8.6 6.4 11.5 12.5 4.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : null}

      <span className="glass-action-label" aria-live="polite">
        {letters.map((letter, index) => (
          <span
            key={`${label}-${index}`}
            className="glass-action-letter"
            style={{ animationDelay: `${index * 16}ms` }}
          >
            {letter === ' ' ? '\u00a0' : letter}
          </span>
        ))}
      </span>

      <span className="glass-action-arrow" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none">
          <path
            d="M8 2.5v9.2m0 0L4.6 8.4M8 11.7l3.4-3.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {sweep && state === 'success' ? (
        <span key={sweepKey} className="glass-action-sweep" aria-hidden="true" />
      ) : null}
    </button>
  )
}

export default GlassActionButton
