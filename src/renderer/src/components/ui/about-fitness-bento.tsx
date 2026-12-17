import { useId } from 'react'
import {
  Clock3,
  Heart,
  LibraryBig,
  LifeBuoy,
  ListMusic,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
  Star
} from 'lucide-react'

import type { UpdateStatus } from '../../../../shared/update-types'

export interface AboutFitnessBentoProps {
  appVersion: string
  update: UpdateStatus
  updateTitle: string
  updateBody: string
  onCheckUpdates: () => void
  onInstallUpdate: () => void
  canUseUpdater: boolean
  libraryCount: number
  favoritesCount: number
  playlistsCount: number
  historyCount: number
  onReportBug: () => void
  onRequestFeature: () => void
}

const Y_AXIS_TICKS = [
  { label: '8K', top: 20 },
  { label: '6K', top: 53 },
  { label: '4K', top: 86 },
  { label: '2K', top: 119 },
  { label: '0', top: 152 }
] as const

const SparkleIcon = ({ className = '', color = '#9AF500' }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 26 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M13 0C13.3 11.6 16.6 15.65 26 16C16.6 16.35 13.3 20.4 13 32C12.7 20.4 9.4 16.35 0 16C9.4 15.65 12.7 11.6 13 0Z"
      fill={color}
    />
  </svg>
)

const ActivityRingsIcon = () => (
  <svg
    viewBox="0 0 60 60"
    className="w-[54px] h-[54px]"
    fill="none"
    role="img"
    aria-label="Shen music rings"
  >
    <circle cx="30" cy="30" r="23" stroke="#2B1119" strokeWidth="6.5" />
    <path d="M 30 7 A 23 23 0 1 1 25.5 7.45" stroke="#F62064" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="30" cy="30" r="16" stroke="#1E260F" strokeWidth="6.5" />
    <path d="M 30 14 A 16 16 0 1 1 22.8 15.7" stroke="#B6FA04" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="30" cy="30" r="9.2" stroke="#0C2624" strokeWidth="6" />
    <path d="M 30 20.8 A 9.2 9.2 0 1 1 25.2 22.1" stroke="#06FAE4" strokeWidth="6" strokeLinecap="round" />
  </svg>
)

const BADGES = [
  { id: 'radio', label: 'Voice', x: 0, y: -43, Icon: Radio },
  { id: 'queue', label: 'Queue', x: -67, y: -34.5, Icon: ListMusic },
  { id: 'search', label: 'Search', x: 65.5, y: -34.5, Icon: Search },
  { id: 'favorites', label: 'Favorites', x: -87, y: 0, Icon: Heart },
  { id: 'library', label: 'Library', x: -48, y: 0, Icon: LibraryBig },
  { id: 'clock', label: 'History', x: 46, y: 0, Icon: Clock3 },
  { id: 'sync', label: 'Sync', x: 85, y: 0, Icon: RefreshCw },
  { id: 'library2', label: 'Saved', x: -67, y: 36, Icon: Star },
  { id: 'spark', label: 'New', x: 0, y: 42.5, Icon: Sparkles },
  { id: 'support', label: 'Support', x: 65.5, y: 36, Icon: LifeBuoy }
] as const

export function AboutFitnessBento({
  appVersion,
  update,
  updateTitle,
  updateBody,
  onCheckUpdates,
  onInstallUpdate,
  canUseUpdater,
  libraryCount,
  favoritesCount,
  playlistsCount,
  historyCount,
  onReportBug,
  onRequestFeature
}: AboutFitnessBentoProps) {
  const rawId = useId()
  const glowFilterId = `about-neon-line-glow-${rawId.replace(/:/g, '')}`
  const downloading = update.state === 'downloading'
  const busy = update.state === 'checking' || downloading
  const ready = update.state === 'downloaded'

  const monthlyStats = [
    { month: 'LIB', value: Math.max(1, libraryCount) },
    { month: 'FAV', value: Math.max(1, favoritesCount), highlighted: true },
    { month: 'PLA', value: Math.max(1, playlistsCount) },
    { month: 'HIS', value: Math.max(1, historyCount) }
  ]
  const maxStatValue = Math.max(...monthlyStats.map((item) => item.value), 1)

  const cardSurface = 'bg-[#121212]'
  const headingColor = 'text-[#F5F5F5]'
  const subtitleColor = 'text-[#8E8E93]'
  const pillSurface =
    'bg-[#161616] border border-white/[0.06] text-[#D4D4D4] hover:border-white/[0.14]'

  return (
    <div className="w-full py-1">
      <div className="w-full flex flex-col gap-[12px]">
        {/* Top Hero Bento Card */}
        <section
          aria-label="About Shen"
          className={`relative w-full min-h-0 md:min-h-[276px] rounded-[16px] overflow-hidden flex flex-col md:flex-row items-center justify-between ${cardSurface}`}
        >
          <div className="w-full md:flex-1 md:w-auto min-w-0 px-5 py-7 sm:px-7 md:py-0 md:pl-[40px] md:pr-[20px] flex flex-col items-center md:items-start text-center md:text-left z-10">
            <h2 className={`text-[22px] sm:text-[25px] font-bold leading-[1.16] tracking-[-0.025em] ${headingColor}`}>
              A desktop music companion
              <br />
              for Shen on Discord
              <br />
              one queue, everywhere
            </h2>
            <p
              className={`mt-[12px] max-w-[340px] text-[12.5px] font-normal leading-[1.48] tracking-[-0.005em] ${subtitleColor}`}
            >
              Search music and videos, share a queue, and listen together with your server.
            </p>

            <div className="mt-[14px] flex flex-wrap justify-center md:justify-start gap-[8px]">
              <span
                className={`inline-flex items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[10px] font-medium ${pillSurface}`}
              >
                Desktop
              </span>
              <span
                className={`inline-flex items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[10px] font-medium ${pillSurface}`}
              >
                Discord bot
              </span>
              <span
                className={`inline-flex items-center gap-[5px] rounded-full px-[11px] py-[5px] text-[10px] font-medium ${pillSurface}`}
              >
                Auto-updates
              </span>
            </div>

            <div className="mt-[14px] flex flex-col items-center md:items-start gap-[6px]">
              <button
                type="button"
                onClick={ready ? onInstallUpdate : onCheckUpdates}
                disabled={!ready && (!canUseUpdater || busy)}
                className={`inline-flex items-center gap-[5px] rounded-full px-[12px] py-[6px] text-[11px] font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-default ${pillSurface}`}
              >
                <RefreshCw className={`w-[11px] h-[11px] ${busy ? 'animate-spin' : ''}`} />
                <span>{ready ? 'Restart & install' : busy ? 'Checking updates' : 'Check for updates'}</span>
              </button>
              <span className={`text-[10.5px] leading-[1.4] ${subtitleColor}`}>
                {updateTitle}. {updateBody}
              </span>
              {downloading ? (
                <span className="mt-1 block h-[4px] w-[190px] overflow-hidden rounded-full bg-white/[0.06]">
                  <span
                    className="block h-full rounded-full bg-[#A4FB04]"
                    style={{ width: `${Math.min(100, Math.max(0, update.percent ?? 0))}%` }}
                  />
                </span>
              ) : null}
            </div>
          </div>

          {/* Right Embedded Metrics Chart Card */}
          <div
            className="relative w-full md:w-[42%] md:max-w-[520px] md:min-w-[300px] h-[220px] md:h-[244px] mt-0 md:mt-[32px] self-end rounded-t-[16px] md:rounded-tl-[16px] md:rounded-tr-none overflow-hidden shrink-0"
            style={{
              background: 'linear-gradient(180deg, #212121 0%, #181818 62%, #121212 96%)'
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-tl-[16px] border-t border-l border-white/[0.07]"
              style={{
                maskImage: 'linear-gradient(160deg, black 35%, transparent 88%)',
                WebkitMaskImage: 'linear-gradient(160deg, black 35%, transparent 88%)'
              }}
            />

            <div className="flex items-center justify-between pl-[24px] pr-[18px] pt-[22px]">
              <span className="text-[28px] font-bold leading-none tracking-[-0.03em] tabular-nums text-white">
                v{appVersion}
              </span>
              <div className="flex items-center gap-[8px]">
                <span
                  className={`inline-flex items-center rounded-full px-[12px] py-[6px] text-[8.5px] font-bold tracking-[0.08em] ${pillSurface}`}
                >
                  Version
                </span>
              </div>
            </div>

            <div className="relative w-full h-[175px] mt-[8px]">
              {Y_AXIS_TICKS.map((tick) => (
                <div
                  key={tick.label}
                  className="absolute left-[22px] right-0 flex items-center"
                  style={{ top: `${tick.top}px` }}
                >
                  <span className="w-[18px] text-[8px] font-medium tabular-nums leading-none text-[#5A5A5C]">
                    {tick.label}
                  </span>
                  <div className="flex-1 h-px bg-white/[0.05]" />
                </div>
              ))}

              <svg
                viewBox="0 0 300 175"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full overflow-visible"
                fill="none"
                role="img"
                aria-label="Activity trend line chart"
              >
                <defs>
                  <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d="M 45 78 C 54 96, 62 112, 72 107 C 81 102, 86 64, 95 62 C 103 61, 108 94, 117 98 C 123 101, 128 92, 134 99 C 139 105, 142 120, 146 120 C 153 120, 159 77, 166 77 C 174 77, 186 144, 195 144 C 204 144, 214 106, 228 103 C 236 101, 243 100, 250 82 C 256 66, 260 45, 266 45 C 272 45, 277 63, 284 63 C 290 63, 296 48, 300 37"
                  stroke="#9EF600"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  filter={`url(#${glowFilterId})`}
                />
              </svg>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-[16px] h-[16px] rounded-full bg-[#9EF600]/20"
                style={{ left: 'calc(88.67% - 8px)', top: 'calc(25.71% - 8px)' }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-[7px] h-[7px] rounded-full bg-[#B5FF1A]"
                style={{ left: 'calc(88.67% - 3.5px)', top: 'calc(25.71% - 3.5px)' }}
              />
            </div>
          </div>
        </section>

        {/* Bottom Two-Column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px]">
          <section
            aria-label="Your library"
            className={`w-full h-full min-h-[320px] md:min-h-[406px] rounded-[16px] px-5 sm:px-[33px] pt-6 sm:pt-[36px] pb-6 sm:pb-[36px] flex flex-col items-center ${cardSurface}`}
          >
            <h2 className={`text-[24px] font-bold leading-[1.2] tracking-[-0.025em] text-center ${headingColor}`}>
              Your library at a glance
            </h2>
            <p
              className={`mt-[8px] text-[12.5px] font-normal leading-[1.45] tracking-[-0.005em] text-center ${subtitleColor}`}
            >
              Everything you save stays with you on this device.
            </p>

            <div className="mt-[20px] sm:mt-[24px] w-full max-w-[360px] h-[244px] rounded-[16px] border border-white/[0.05] px-4 sm:px-[24px] pt-[22px] pb-[20px] flex flex-col justify-between"
              style={{ background: 'linear-gradient(180deg, #232323 0%, #1B1B1B 100%)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[19px] font-medium leading-none tracking-[-0.01em] text-white">
                  Saved
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-[12px] py-[6px] text-[8.5px] font-bold tracking-[0.08em] ${pillSurface}`}
                >
                  This device
                </span>
              </div>

              <div role="list" aria-label="Library stats" className="flex items-end justify-between gap-[12px] pt-[12px]">
                {monthlyStats.map((item) => {
                  const barHeight = Math.max(8, Math.round((item.value / maxStatValue) * 115))
                  const barGradient = item.highlighted
                    ? 'linear-gradient(180deg, #A4FB04 0%, #82D900 100%)'
                    : 'linear-gradient(180deg, #4B6E09 0%, #7AC900 100%)'
                  return (
                    <div
                      key={item.month}
                      role="listitem"
                      aria-label={`${item.month}: ${item.value}`}
                      className="flex flex-col items-center flex-1"
                    >
                      <div
                        className="w-[23px] rounded-t-[4px] rounded-b-[1px]"
                        style={{ height: `${barHeight}px`, background: barGradient }}
                      />
                      <span className="mt-[10px] text-[8px] font-medium tracking-[0.06em] text-[#5E5E60]">
                        {item.month}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-[12px] h-full">
            {/* Shen on Discord with rings + badges */}
            <section
              aria-label="Shen on Discord"
              className={`w-full flex-1 min-h-[200px] rounded-[16px] flex flex-col items-center pt-[20px] pb-3 relative overflow-hidden ${cardSurface}`}
            >
              <h2 className={`text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-center ${headingColor}`}>
                Shen on Discord
              </h2>

              <div className="relative w-full flex-1 flex items-center justify-center">
                <div className="relative w-[220px] h-[120px] flex items-center justify-center">
                  <ActivityRingsIcon />
                  {BADGES.map((badge) => {
                    const Icon = badge.Icon
                    return (
                      <div
                        key={badge.id}
                        title={badge.label}
                        role="img"
                        aria-label={badge.label}
                        className="absolute w-[27px] h-[27px] rounded-full flex items-center justify-center bg-[#A3FA04] text-[#111111]"
                        style={{
                          left: `calc(50% + ${badge.x}px - 13.5px)`,
                          top: `calc(50% + ${badge.y}px - 13.5px)`
                        }}
                      >
                        <Icon className="w-[14px] h-[14px]" strokeWidth={2.2} />
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* Always something new */}
            <section
              aria-label="Always something new"
              className={`relative w-full min-h-[91px] py-4 rounded-[16px] flex items-center justify-center px-14 sm:px-16 ${cardSurface}`}
            >
              <SparkleIcon className="absolute top-[13px] left-[22px] w-[22px] h-[28px]" />
              <h2 className={`text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-center ${headingColor}`}>
                Always something new
              </h2>
              <SparkleIcon className="absolute bottom-[9px] right-[22px] w-[23px] h-[29px]" />
            </section>

            {/* Support buttons */}
            <section
              aria-label="Support"
              className={`w-full min-h-[91px] rounded-[16px] px-[18px] py-3 flex flex-wrap items-center justify-between gap-[10px] ${cardSurface}`}
            >
              <h2 className={`text-[15px] font-bold leading-[1.2] tracking-[-0.01em] text-left ${headingColor}`}>
                Need
                <br />
                a hand?
              </h2>
              <div className="flex flex-col gap-[6px]">
                <button
                  type="button"
                  onClick={onReportBug}
                  className={`inline-flex items-center justify-center rounded-full px-[12px] py-[6px] text-[10.5px] font-semibold cursor-pointer transition-colors ${pillSurface}`}
                >
                  Report a bug
                </button>
                <button
                  type="button"
                  onClick={onRequestFeature}
                  className={`inline-flex items-center justify-center rounded-full px-[12px] py-[6px] text-[10.5px] font-semibold cursor-pointer transition-colors ${pillSurface}`}
                >
                  Request a feature
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutFitnessBento
