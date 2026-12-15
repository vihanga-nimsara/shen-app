import type { ComponentType } from 'react'

import AgentGate from '../bits/AgentGate'

const Gate = AgentGate as unknown as ComponentType<{
  title?: string
  description?: string
  defaultScope?: string
  radius?: number
  width?: number
  showScope?: boolean
  reversible?: boolean
  folderColor?: string
  surfaceColor?: string
  color?: string
  onDecision?: (decision: 'allow' | 'deny' | null, scope: string) => void
}>

/**
 * Confirmation before Shen starts playback in Discord. This is the React Bits
 * AgentGate card unchanged: scope switch, deny/allow, undo affordances. Only
 * the copy, colours and 5px app radius are wired to Shen.
 */
export function DiscordGate({
  title,
  onClose,
  onDecision
}: {
  title: string
  onClose: () => void
  onDecision: (decision: 'allow' | 'deny' | null, scope: string) => void
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div onClick={(event) => event.stopPropagation()}>
        <Gate
          title="Play in Discord?"
          description={'Shen will start "' + title + '" in your voice channel and keep the queue in sync.'}
          defaultScope="once"
          radius={5}
          width={360}
          showScope
          reversible={false}
          folderColor="#fafafa"
          surfaceColor="#1c1c1c"
          color="#fafafa"
          onDecision={onDecision}
        />
      </div>
    </div>
  )
}

export default DiscordGate

