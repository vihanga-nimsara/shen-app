import { LibraryBig, Mic2, Sparkles } from 'lucide-react'

export interface HomeStatsBentoProps {
  songsPlayed: number
  listeningTime: string
  topArtist: string
  savedTracks: number
}

const Sparkle = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 26 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M13 0C13.3 11.6 16.6 15.65 26 16C16.6 16.35 13.3 20.4 13 32C12.7 20.4 9.4 16.35 0 16C9.4 15.65 12.7 11.6 13 0Z"
      fill="#9AF500"
    />
  </svg>
)

const RINGS = (
  <svg viewBox="0 0 60 60" className="w-[54px] h-[54px]" fill="none" aria-hidden="true">
    <circle cx="30" cy="30" r="23" stroke="#2B1119" strokeWidth="6.5" />
    <path d="M 30 7 A 23 23 0 1 1 25.5 7.45" stroke="#F62064" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="30" cy="30" r="16" stroke="#1E260F" strokeWidth="6.5" />
    <path d="M 30 14 A 16 16 0 1 1 22.8 15.7" stroke="#B6FA04" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="30" cy="30" r="9.2" stroke="#0C2624" strokeWidth="6" />
    <path d="M 30 20.8 A 9.2 9.2 0 1 1 25.2 22.1" stroke="#06FAE4" strokeWidth="6" strokeLinecap="round" />
  </svg>
)

/**
 * Home stats in the FitnessBentoGrid visual language: dark #121212 cards with
 * 16px corners, Satoshi-style tight headings and neon lime chart accents.
 */
export function HomeStatsBento({
  songsPlayed,
  listeningTime,
  topArtist,
  savedTracks
}: HomeStatsBentoProps) {
  const pillSurface =
    'bg-[#161616] border border-white/[0.06] text-[#D4D4D4]'
  const cardSurface = 'relative overflow-hidden rounded-[16px] bg-[#121212]'

  return (
    <section
      aria-label="Listening stats"
      className="w-full grid grid-cols-1 md:grid-cols-3 gap-[12px] font-['Inter',-apple-system,BlinkMacSystemFont,sans-serif] antialiased"
    >
      {/* Songs played — wide hero with embedded neon chart */}
      <div className={`${cardSurface} md:col-span-2 min-h-[168px] flex items-stretch`}>
        <div className="relative z-10 flex flex-col justify-center gap-[9px] px-6 py-6 md:pl-[32px] min-w-[190px]">
          <span className={`inline-flex w-fit items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[9px] font-bold tracking-[0.08em] text-[#D4D4D4] ${pillSurface}`}>
            Songs played
          </span>
          <strong className="text-[38px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
            {songsPlayed}
          </strong>
          <span className="text-[11.5px] leading-[1.45] text-[#8E8E93]">
            Tracks from your listening history.
          </span>
        </div>

        <div
          className="relative hidden sm:block flex-1 min-w-[170px] self-stretch overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #212121 0%, #181818 62%, #121212 96%)'
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border-t border-l border-white/[0.07]"
            style={{
              maskImage: 'linear-gradient(160deg, black 35%, transparent 88%)',
              WebkitMaskImage: 'linear-gradient(160deg, black 35%, transparent 88%)'
            }}
          />
          <svg
            viewBox="0 0 300 140"
            className="absolute inset-0 w-full h-full"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 8 98 C 28 110, 48 70, 72 78 C 96 86, 108 40, 132 48 C 154 55, 166 100, 190 90 C 214 80, 228 30, 254 36 C 270 40, 284 20, 296 16"
              stroke="#9EF600"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="254" cy="36" r="8" fill="#9EF600" fillOpacity="0.22" />
            <circle cx="254" cy="36" r="3.4" fill="#B5FF1A" />
          </svg>
        </div>
      </div>

      {/* Listening time */}
      <div className={`${cardSurface} min-h-[168px] px-[22px] py-[20px] flex flex-col justify-between`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-[7px]">
            <span className={`inline-flex w-fit items-center rounded-full px-[11px] py-[5px] text-[9px] font-bold tracking-[0.08em] text-[#D4D4D4] ${pillSurface}`}>
              Listening time
            </span>
            <strong className="text-[27px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
              {listeningTime}
            </strong>
          </div>
          {RINGS}
        </div>
        <span className="text-[11.5px] leading-[1.45] text-[#8E8E93]">
          Time spent listening with Shen.
        </span>
      </div>

      {/* Top artist */}
      <div className={`${cardSurface} md:col-span-1 min-h-[132px] px-[22px] py-[20px] flex items-center justify-between gap-4`}>
        <div className="flex flex-col gap-[7px] min-w-0">
          <span className={`inline-flex w-fit items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[9px] font-bold tracking-[0.08em] text-[#D4D4D4] ${pillSurface}`}>
            <Mic2 className="w-[10px] h-[10px]" /> Top artist
          </span>
          <strong
            title={topArtist}
            className="truncate text-[24px] font-bold leading-[1.1] tracking-[-0.03em] text-white"
          >
            {topArtist}
          </strong>
          <span className="text-[11.5px] leading-[1.45] text-[#8E8E93]">
            Most played in your history.
          </span>
        </div>
        <Sparkle className="w-[26px] h-[32px] shrink-0" />
      </div>

      {/* Saved tracks */}
      <div
        className={`${cardSurface} md:col-span-2 min-h-[132px] px-[24px] py-[20px] flex items-center justify-between gap-4`}
        style={{ background: 'linear-gradient(180deg, #1B1B1B 0%, #121212 100%)' }}
      >
        <div className="flex flex-col gap-[7px] min-w-0">
          <span className={`inline-flex w-fit items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[9px] font-bold tracking-[0.08em] text-[#D4D4D4] ${pillSurface}`}>
            <LibraryBig className="w-[10px] h-[10px]" /> Saved tracks
          </span>
          <strong className="text-[30px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
            {savedTracks}
          </strong>
          <span className="text-[11.5px] leading-[1.45] text-[#8E8E93]">
            Tracks saved to your library.
          </span>
        </div>
        <span className={`inline-flex items-center gap-[6px] rounded-full px-[12px] py-[6px] text-[9px] font-bold tracking-[0.08em] text-[#D4D4D4] ${pillSurface}`}>
          <Sparkles className="w-[11px] h-[11px]" /> LIBRARY
        </span>
      </div>
    </section>
  )
}

export default HomeStatsBento
