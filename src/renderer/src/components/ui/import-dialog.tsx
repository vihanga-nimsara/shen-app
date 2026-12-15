import { Check, Disc3, ListMusic, Music2, X } from 'lucide-react'

import { coverUrl, formatDuration, type AddUrlResult, type Track } from '../../api'
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from '../reui/frame'
import { Badge } from '../reui/badge'

export interface ImportSummary {
  mode: 'save' | 'queue'
  name?: string
  createdId?: string
  result: AddUrlResult
}

function trackKey(track: Track) {
  return track.id || `${track.title}-${track.artist ?? ''}`
}

/**
 * Playlist import confirmation. The popup itself is the ReUI frame-14 shape:
 * a frame header, one panel with the fetched tracks and a footer for actions.
 */
export function ImportDialog({
  summary,
  onClose,
  onOpenQueue,
  onOpenPlaylist
}: {
  summary: ImportSummary
  onClose: () => void
  onOpenQueue: () => void
  onOpenPlaylist: (id: string) => void
}) {
  const added = summary.result.added
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Playlist import"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm"
      >
        <Frame className="w-full [--frame-radius:5px]" spacing="sm">
          <FrameHeader className="flex-row items-start gap-3">
            <span className="import-check">
              <Check size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <FrameTitle>
                {summary.mode === 'save' ? 'Playlist saved' : 'Playlist fetched'}
              </FrameTitle>
              <FrameDescription>
                {added} track{added === 1 ? '' : 's'} from YouTube
                {summary.mode === 'save'
                  ? ` saved as “${summary.name ?? 'your playlist'}”.`
                  : ' added to the queue.'}
              </FrameDescription>
            </div>
            <button
              type="button"
              className="feedback-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={14} />
            </button>
          </FrameHeader>

          <FramePanel>
            <div className="import-panel-head">
              <span>
                {summary.result.type === 'playlist' ? 'YouTube playlist' : 'Single track'}
              </span>
              <Badge variant="secondary" size="sm">
                {added} tracks
              </Badge>
            </div>
            <div className="import-list">
              {summary.result.tracks.slice(0, 6).map((track, index) => (
                <div className="import-row" key={`${trackKey(track)}-${index}`}>
                  <span className="import-index">{index + 1}</span>
                  {coverUrl(track) ? (
                    <img src={coverUrl(track) ?? undefined} alt="" />
                  ) : (
                    <span className="import-art-fallback">
                      <Music2 size={12} />
                    </span>
                  )}
                  <span className="import-copy">
                    <span className="import-title">{track.title}</span>
                    <span className="import-sub">{track.artist || 'Unknown artist'}</span>
                  </span>
                  <span className="import-dur">
                    {track.duration ? formatDuration(track.duration) : ''}
                  </span>
                </div>
              ))}
              {summary.result.tracks.length > 6 ? (
                <div className="import-more">
                  +{summary.result.tracks.length - 6} more tracks
                </div>
              ) : null}
            </div>
          </FramePanel>

          <FrameFooter className="flex-row items-center justify-end gap-2">
            <button type="button" className="btn" onClick={onOpenQueue}>
              <ListMusic size={13} /> Open queue
            </button>
            {summary.mode === 'save' && summary.createdId ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const id = summary.createdId
                  if (id) onOpenPlaylist(id)
                }}
              >
                <Disc3 size={13} /> Open playlist
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={onClose}>
                Done
              </button>
            )}
          </FrameFooter>
        </Frame>
      </div>
    </div>
  )
}

export default ImportDialog
