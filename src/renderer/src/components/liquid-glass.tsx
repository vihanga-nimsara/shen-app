import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type GlassActionPhase = 'idle' | 'pending' | 'success'

export interface GlassActionSweep {
  from?: 'center'
  colors?: string[]
}

export interface GlassActionButtonProps {
  /** Change this value to reset the button and split the droplet off again. */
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

interface SweepOrigin {
  key: number
  x: number
  y: number
}

/**
 * Liquid-glass action button:
 * - the arrow droplet splits off and melts into the button on press
 * - each label comes in letter by letter
 * - resetKey splits the droplet back out and morphs the label back
 * - success with `sweep` draws the page toward the button and opens the
 *   full-screen blue ring wave from the button centre.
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
  const [sweepOrigin, setSweepOrigin] = useState<SweepOrigin | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const previous = useRef<GlassActionPhase>('idle')
  const mounted = useRef(false)
  const sweepTimer = useRef<number | null>(null)
  const jiggleTimer = useRef<number | null>(null)
  const state = phase ?? internal

  useEffect(() => {
    setInternal('idle')
  }, [resetKey])

  useEffect(() => {
    const opening = !mounted.current
    const previousState = previous.current
    mounted.current = true
    previous.current = state
    if (state !== 'success') return
    if (!opening && previousState === 'success') return
    if (!sweep) return

    const button = buttonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    const rawZoom = parseFloat(
      getComputedStyle(document.documentElement).zoom ||
        document.documentElement.style.zoom ||
        '1'
    )
    const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
    const x = (rect.left + rect.width / 2) / zoom
    const y = (rect.top + rect.height / 2) / zoom
    setSweepOrigin({ key: Date.now(), x, y })

    // "the page is drawn a little towards the button": the app shell jiggles
    // toward the button while the ring wave opens from the centre.
    const win = document.querySelector('.window') as HTMLElement | null
    if (win) {
      const winRect = win.getBoundingClientRect()
      const originX = ((rect.left + rect.width / 2 - winRect.left) / winRect.width) * 100
      const originY = ((rect.top + rect.height / 2 - winRect.top) / winRect.height) * 100
      win.style.setProperty('--glass-sweep-x', `${originX}%`)
      win.style.setProperty('--glass-sweep-y', `${originY}%`)
      win.classList.remove('is-glass-sweep')
      void win.offsetWidth
      win.classList.add('is-glass-sweep')
      if (jiggleTimer.current) window.clearTimeout(jiggleTimer.current)
      jiggleTimer.current = window.setTimeout(() => {
        win.classList.remove('is-glass-sweep')
      }, 1120)
    }
    if (sweepTimer.current) window.clearTimeout(sweepTimer.current)
    sweepTimer.current = window.setTimeout(() => setSweepOrigin(null), 1450)
  }, [state, sweep])

  useEffect(
    () => () => {
      if (sweepTimer.current) window.clearTimeout(sweepTimer.current)
      if (jiggleTimer.current) window.clearTimeout(jiggleTimer.current)
      document.querySelector('.window')?.classList.remove('is-glass-sweep')
    },
    []
  )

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
      ref={buttonRef}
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
      <span className="glass-action-melt" aria-hidden="true" />

      {state === 'pending' ? (
        <span className="glass-action-spinner" aria-hidden="true">
          <span />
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

      <span className="glass-action-droplet" aria-hidden="true">
        <span className="glass-action-droplet-arrow">
          <svg viewBox="0 0 16 16" fill="none">
            <path
              d="M3.2 8h9.2m-3.4-3.4L12.4 8 9 11.4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>

      {sweepOrigin
        ? createPortal(
            <span
              key={sweepOrigin.key}
              className="glass-sweep-layer"
              style={{ left: `${sweepOrigin.x}px`, top: `${sweepOrigin.y}px` }}
              aria-hidden="true"
            >
              <span className="glass-sweep-ring is-wave-1" />
              <span className="glass-sweep-ring is-wave-2" />
              <span className="glass-sweep-ring is-wave-3" />
            </span>,
            document.body
          )
        : null}
    </button>
  )
}

export default GlassActionButton
