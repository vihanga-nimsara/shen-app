import { useEffect, useState } from 'react'

import { coverUrl, type Playlist } from '../../api'

const GRADIENTS: [string, string][] = [
  ['#f62064', '#7a1cff'],
  ['#9ef600', '#0b7a4b'],
  ['#ff8a3d', '#c81e5b'],
  ['#06fae4', '#0f5c8c'],
  ['#b86bff', '#4a1a8a'],
  ['#ffc93d', '#b3471b'],
  ['#ff5ea8', '#6d1b53'],
  ['#3ddc97', '#0d6e5a']
]

export function playlistCoverUrl(playlist: Playlist): string | null {
  for (const track of playlist.tracks) {
    const art = coverUrl(track)
    if (art) return art
  }
  return null
}

/** Deterministic vinyl artwork used until a playlist has a playable cover. */
export function playlistFallbackArt(playlist: Playlist): string {
  const seed = `${playlist.id}-${playlist.name}`
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  const [from, to] = GRADIENTS[hash % GRADIENTS.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${from}"/>
<stop offset="1" stop-color="${to}"/>
</linearGradient>
</defs>
<rect width="96" height="96" fill="url(#g)"/>
<circle cx="48" cy="48" r="29" fill="rgba(8,8,8,0.28)"/>
<circle cx="48" cy="48" r="21" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.6"/>
<circle cx="48" cy="48" r="13" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.4"/>
<circle cx="48" cy="48" r="5.5" fill="rgba(255,255,255,0.82)"/>
<circle cx="48" cy="48" r="1.8" fill="rgba(8,8,8,0.55)"/>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function PlaylistCover({
  playlist,
  size = 'md'
}: {
  playlist: Playlist
  size?: 'xs' | 'sm' | 'md' | 'lg'
}) {
  const art = playlistCoverUrl(playlist)
  const fallback = playlistFallbackArt(playlist)
  const [failedArt, setFailedArt] = useState<string | null>(null)

  useEffect(() => {
    setFailedArt(null)
  }, [art])

  const src = art && failedArt !== art ? art : fallback

  return (
    <span className={`playlist-cover playlist-cover--${size}`} aria-hidden="true">
      <img
        src={src}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => {
          if (art) setFailedArt(art)
        }}
      />
    </span>
  )
}

export default PlaylistCover
