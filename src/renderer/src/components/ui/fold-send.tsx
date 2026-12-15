import type { ComponentType } from 'react'
import FoldSendBase from '../bits/FoldSend'

const FoldSendImpl = FoldSendBase as unknown as ComponentType<{
  onSend?: () => Promise<unknown> | unknown
  onSuccess?: () => void
  onError?: (error: unknown) => void
  label?: string
  pendingLabel?: string
  successLabel?: string
  retryLabel?: string
  background?: string
  color?: string
  successColor?: string
  errorColor?: string
  width?: number
  height?: number
  radius?: number
  foldDuration?: number
  flightDuration?: number
  resetDelay?: number
  disabled?: boolean
  className?: string
}>

/**
 * React Bits FoldSend, fitted to the compact Discord action on track rows.
 * The folding paper plane, flight and retry states are the original ones.
 */
export function FoldSend({
  onSend,
  disabled,
  label = 'Send'
}: {
  onSend: () => Promise<unknown> | unknown
  disabled?: boolean
  label?: string
}) {
  return (
    <FoldSendImpl
      className="song-fold-send"
      onSend={onSend}
      label={label}
      pendingLabel="Sending"
      successLabel="Sent"
      retryLabel="Retry"
      background="#242424"
      color="#fafafa"
      successColor="#8cd8b6"
      errorColor="#f29b91"
      width={86}
      height={30}
      radius={5}
      foldDuration={360}
      flightDuration={420}
      resetDelay={1400}
      disabled={disabled}
    />
  )
}

export default FoldSend
