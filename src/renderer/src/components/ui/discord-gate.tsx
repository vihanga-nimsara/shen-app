import { Check, X } from 'lucide-react'
import { useState } from 'react'

import { DiscordIcon } from '../discord-icon'
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from '../reui/frame'

type GateScope = 'once' | 'session'

/**
 * Play in Discord confirmation rebuilt on the ReUI Frame surface. It keeps
 * the scope choices (just once or this session) and explicit Deny/Allow
 * actions, without the old React Bits AgentGate card.
 */
export function DiscordGate({
  title,
  onClose,
  onDecision
}: {
  title: string
  onClose: () => void
  onDecision: (decision: 'allow' | 'deny' | null, scope: GateScope) => void
}) {
  const [scope, setScope] = useState<GateScope>('once')

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="discord-gate"
        role="dialog"
        aria-modal="true"
        aria-labelledby="discord-gate-title"
        onClick={(event) => event.stopPropagation()}
      >
        <Frame className="reui-dialog-frame discord-gate-frame w-full" spacing="sm">
          <FrameHeader className="gate-head">
            <span className="gate-badge" aria-hidden="true">
              <DiscordIcon width={18} height={18} />
            </span>
            <div className="gate-head-copy">
              <FrameTitle id="discord-gate-title">Play in Discord?</FrameTitle>
              <FrameDescription>
                Shen will start &quot;{title}&quot; in your voice channel and keep the queue in sync.
              </FrameDescription>
            </div>
            <button
              type="button"
              className="reui-dialog-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </FrameHeader>

          <FramePanel className="gate-panel">
            <div className="gate-scope-label">Permission</div>
            <div className="gate-scope" role="radiogroup" aria-label="Permission scope">
              {(
                [
                  { id: 'once', label: 'Just once', hint: 'Ask again next time' },
                  { id: 'session', label: 'This session', hint: 'Remember until Shen restarts' }
                ] as const
              ).map((option) => {
                const selected = scope === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`gate-option${selected ? ' is-selected' : ''}`}
                    onClick={() => setScope(option.id)}
                  >
                    <span className="gate-option-radio" aria-hidden="true">
                      {selected ? <Check size={11} /> : null}
                    </span>
                    <span className="gate-option-copy">
                      <strong>{option.label}</strong>
                      <span>{option.hint}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </FramePanel>

          <FrameFooter className="gate-actions">
            <button
              type="button"
              className="gate-deny"
              onClick={() => onDecision('deny', scope)}
            >
              Deny
            </button>
            <button
              type="button"
              className="btn primary gate-allow"
              onClick={() => onDecision('allow', scope)}
            >
              <DiscordIcon width={14} height={14} /> Allow
            </button>
          </FrameFooter>
        </Frame>
      </div>
    </div>
  )
}

export default DiscordGate
