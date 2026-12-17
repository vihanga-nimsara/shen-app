import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode
} from 'react'
import {
  Play,
  Pause,
  Plus,
  Trash2,
  Heart,
  SkipForward,
  Search as SearchIcon,
  ListMusic,
  LibraryBig,
  Disc3,
  Radio,
  RefreshCw,
  LogOut,
  ArrowLeft,
  X,
  Square,
  RotateCcw,
  Volume2,
  Settings as SettingsIcon,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Music2,
  Film,
  SearchX,
  Activity,
  Info,
  ArrowUpRight,
  House,
  ShieldCheck,
  Clock3,
  Mic2,
  LifeBuoy,
  Bug,
  Lightbulb,
  Sun,
  Moon,
  CircleUserRound,
  Monitor,
  Cpu,
  MemoryStick,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bookmark,
  Check,
  Copy,
  GripVertical,
  Sparkles
} from 'lucide-react'
import {
  audioUrl,
  eventsUrl,
  loginUrl,
  searchTracks,
  getLibrary,
  getPlaylists,
  getStatus,
  getMe,
  logout,
  queueByUrl,
  saveByUrl,
  removeFromLibrary,
  removePendingTrack,
  clearPending,
  removeLiveTrack,
  createPlaylist,
  deletePlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  toggleFavorite,
  removeFavorite,
  reportNowPlaying,
  discordPlay,
  discordSkip,
  discordStop,
  discordSetVolume,
  reorderQueue,
  reorderPending,
  trackKey,
  formatDuration,
  coverUrl,
  heroCoverUrl,
  type Track,
  type Playlist,
  type Status,
  type User,
  type AddUrlResult
} from './api'
import { getNorthflankLive, type NfLive, type NfMetric } from './nf'
import appIcon from '../../../build/icon.png'
import { devStatus } from './dev-data'
import { submitFeedback, type FeedbackKind, type FeedbackResult } from './feedback'
import type { UpdateStatus } from '../../shared/update-types'
import { Ring } from './components/ring'
import { AppleEmoji } from './components/apple-emoji'
import { DiscordIcon } from './components/discord-icon'
import SoftAurora from './components/SoftAurora'
import {
  ListeningActivity,
  type ListeningLevel
} from './components/ui/listening-activity'
import { VitalsWidget, type VitalsRing, type VitalsStat } from './components/ui/vitals-widget'
import { MinimalStepsCard } from './components/ui/minimal-steps-card'
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from './components/reui/frame'
import { PlaylistCover } from './components/ui/playlist-cover'
import { Button } from './components/ui/button'
import { StackedEmptyState } from './components/ui/stacked-empty-state'
import {
  IllosNotificationsPopover,
  type InboxNotification
} from './components/ui/illos-notifications-popover'
import { SettingDropdown } from './components/ui/setting-dropdown'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from './components/ui/dropdown-menu'
import { GlassIconReveal } from './components/ui/glass-reveal-21st'
import { HalftoneFlow } from './components/halftone-flow'
import { Toaster, dismissToast, promiseToast, toast, updateToast } from './components/ui/toast'
import { TrackHoverCard } from './components/ui/hover-card'
import { SourceStack } from './components/ui/source-stack'
import { ContextMeter } from './components/ui/context-meter'
import { AnchoredMenu } from './components/ui/anchored-menu'
import { DiscordGate } from './components/ui/discord-gate'
import { ImportDialog } from './components/ui/import-dialog'
import { ProfileMenu } from './components/ui/profile-menu'
import { UpdateDialog } from './components/ui/update-dialog'
import { ElasticSlider } from './components/ui/elastic-slider'
import { AboutFitnessBento } from './components/ui/about-fitness-bento'
import { HomeStatsBento } from './components/ui/home-stats-bento'
import { FoldSend } from './components/ui/fold-send'

type View =
  | 'home'
  | 'search'
  | 'now'
  | 'queue'
  | 'library'
  | 'playlists'
  | 'favorites'
  | 'status'
  | 'about'
  | 'settings'

type Theme = 'dark' | 'light' | 'system'

const SCALES = [80, 90, 100, 110, 125]

type Font =
  | 'native'
  | 'inter'
  | 'segoe'
  | 'ubuntu'
  | 'roboto'
  | 'geist'
  | 'google-sans'
  | 'plus-jakarta-sans'
  | 'saans'
const FONTS: Font[] = [
  'native',
  'inter',
  'segoe',
  'ubuntu',
  'roboto',
  'geist',
  'google-sans',
  'plus-jakarta-sans',
  'saans'
]
const FONT_LABEL: Record<Font, string> = {
  native: 'Native',
  inter: 'Inter',
  segoe: 'Segoe UI',
  ubuntu: 'Ubuntu',
  roboto: 'Roboto',
  geist: 'Geist',
  'google-sans': 'Google Sans',
  'plus-jakarta-sans': 'Plus Jakarta Sans',
  saans: 'Saans'
}

// One bar count for every sparkline in the app, so the connection strip, the
// Status cards and the Now Playing card all share the same rhythm.
const SPIKE_SLOTS = 44
const CONN_SLOTS = 80

const UPDATE_NOTES = [
  'The sign card menu is compact, and the titlebar menu has nested Appearance and Shen submenus.',
  'Notifications now live in the bell popover with a caught-up inbox and mark-all-read.',
  'Song actions and Discord starts use ReUI Sonner alerts, with the liquid-glass sweep when playback begins.',
  'Status loads with a skeleton that mirrors the live cards, and controls are roomier with 5px artwork corners.'
]

const NAV: { id: View; label: string; icon: ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <House size={15} /> },
  { id: 'search', label: 'Search', icon: <SearchIcon size={15} /> },
  { id: 'now', label: 'Now Playing', icon: <Radio size={15} /> },
  { id: 'queue', label: 'Queue', icon: <ListMusic size={15} /> },
  { id: 'library', label: 'Library', icon: <LibraryBig size={15} /> },
  { id: 'playlists', label: 'Playlists', icon: <Disc3 size={15} /> },
  { id: 'favorites', label: 'Favorites', icon: <Heart size={15} /> },
  { id: 'status', label: 'Status', icon: <Activity size={15} /> },
  { id: 'about', label: 'About', icon: <Info size={15} /> }
]

const TITLES: Record<View, string> = {
  home: 'Home',
  search: 'Search',
  now: 'Now Playing',
  queue: 'Queue',
  library: 'Library',
  playlists: 'Playlists',
  favorites: 'Favorites',
  status: 'Status',
  about: 'About',
  settings: 'Settings'
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Track[]>([])
  const [searching, setSearching] = useState(false)
  const [source, setSource] = useState<'music' | 'video'>('music')
  const [lastQuery, setLastQuery] = useState('')
  const [reordering, setReordering] = useState(false)

  const [library, setLibrary] = useState<Track[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [favorites, setFavorites] = useState<Track[]>([])
  const [selectedPlaylist, setSelectedPlaylist] = useState<string | null>(null)
  const [newPlaylist, setNewPlaylist] = useState('')
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [playlistImportName, setPlaylistImportName] = useState('')
  const [importSummary, setImportSummary] = useState<{
    mode: 'queue' | 'save'
    name?: string
    result: AddUrlResult
    createdId?: string
  } | null>(null)
  const [background, setBackground] = useState<'aurora' | 'halftone'>(() =>
    localStorage.getItem('shen-background') === 'halftone' ? 'halftone' : 'aurora'
  )

  const [status, setStatus] = useState<Status | null>(() =>
    import.meta.env.DEV ? devStatus() : null
  )
  const [user, setUser] = useState<User | null>(null)

  const [current, setCurrent] = useState<Track | null>(null)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [position, setPosition] = useState(0)
  const [volume, setVolume] = useState(100)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [signedInHint, setSignedInHint] = useState(false)
  const [nf, setNf] = useState<NfLive | null>(null)
  const [nfError, setNfError] = useState('')
  const [nfLoading, setNfLoading] = useState(false)
  const [discordPending, setDiscordPending] = useState<string | null>(null)
  const [gateTrack, setGateTrack] = useState<Track | null>(null)
  const [gateSession, setGateSession] = useState(false)
  const [pingSamples, setPingSamples] = useState<{ at: number; ms: number }[]>([])
  const [dismissedAlert, setDismissedAlert] = useState(false)
  const [update, setUpdate] = useState<UpdateStatus>({ state: 'idle' })
  const [updateOpen, setUpdateOpen] = useState(false)
  const [updateSeen, setUpdateSeen] = useState<string | null>(null)
  const [appVersion, setAppVersion] = useState(__APP_VERSION__)
  const [feedbackKind, setFeedbackKind] = useState<FeedbackKind | null>(null)
  const [feedbackTitle, setFeedbackTitle] = useState('')
  const [feedbackBody, setFeedbackBody] = useState('')
  const [feedbackEmail, setFeedbackEmail] = useState('')
  const [feedbackBusy, setFeedbackBusy] = useState(false)
  const [feedbackResult, setFeedbackResult] = useState<FeedbackResult | null>(null)
  const [intro, setIntro] = useState(true)
  const [introFading, setIntroFading] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)
  const isWindows = typeof navigator !== 'undefined' && navigator.userAgent.includes('Windows')

  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('shen-theme')
    return stored === 'light' || stored === 'system' ? stored : 'dark'
  })
  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>(() => {
    const stored = localStorage.getItem('shen-theme')
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
    return stored === 'light' || (stored === 'system' && prefersLight) ? 'light' : 'dark'
  })
  const [scale, setScale] = useState<number>(() => {
    const stored = Number(localStorage.getItem('shen-scale'))
    return SCALES.includes(stored) ? stored : 100
  })
  const [font, setFont] = useState<Font>(() => {
    const stored = localStorage.getItem('shen-font')
    return FONTS.includes(stored as Font) ? (stored as Font) : 'native'
  })
  const [sidebarOpen, setSidebarOpen] = useState(() => localStorage.getItem('shen-sidebar') !== 'closed')
  const [menuOpen, setMenuOpen] = useState(false)
  const [submenu, setSubmenu] = useState<'appearance' | 'shen' | null>(null)
  const [menuPositioner, setMenuPositioner] = useState<CSSProperties | undefined>(undefined)
  const [submenuPositioner, setSubmenuPositioner] = useState<CSSProperties | undefined>(undefined)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const appearanceTriggerRef = useRef<HTMLDivElement>(null)
  const shenTriggerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    localStorage.setItem('shen-sidebar', sidebarOpen ? 'open' : 'closed')
  }, [sidebarOpen])

  // Place the titlebar hamburger and its submenus ourselves so Base UI stays
  // anchored under the app's CSS interface scale.
  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuPositioner(undefined)
      setSubmenu(null)
      setSubmenuPositioner(undefined)
      return
    }
    const place = () => {
      const anchor = menuButtonRef.current
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const rawZoom = parseFloat(
        getComputedStyle(document.documentElement).zoom ||
          document.documentElement.style.zoom ||
          '1'
      )
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      const viewportW = window.innerWidth / zoom
      const viewportH = window.innerHeight / zoom
      const width = Math.min(228, Math.max(184, viewportW - 16))
      const left = Math.min(Math.max(8, rect.left / zoom), Math.max(8, viewportW - width - 8))
      const top = rect.bottom / zoom + 6
      setMenuPositioner({
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        right: 'auto',
        bottom: 'auto',
        transform: 'none',
        width: `${width}px`,
        maxHeight: `${Math.max(140, viewportH - top - 8)}px`,
        overflowY: 'auto',
        zIndex: 90
      })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [menuOpen])

  useLayoutEffect(() => {
    if (!menuOpen || !submenu) {
      setSubmenuPositioner(undefined)
      return
    }
    const place = () => {
      const trigger = submenu === 'appearance' ? appearanceTriggerRef.current : shenTriggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const rawZoom = parseFloat(
        getComputedStyle(document.documentElement).zoom ||
          document.documentElement.style.zoom ||
          '1'
      )
      const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
      const viewportW = window.innerWidth / zoom
      const viewportH = window.innerHeight / zoom
      const width = Math.min(218, Math.max(184, viewportW - 16))
      const gap = 6
      const estimatedHeight = submenu === 'appearance' ? 330 : 110
      const rightLeft = rect.right / zoom + gap
      const left = rightLeft + width <= viewportW - 8
        ? rightLeft
        : Math.max(8, rect.left / zoom - width - gap)
      const top = Math.min(
        Math.max(8, rect.top / zoom - 6),
        Math.max(8, viewportH - estimatedHeight - 8)
      )
      setSubmenuPositioner({
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        right: 'auto',
        bottom: 'auto',
        transform: 'none',
        width: `${width}px`,
        maxHeight: `${Math.max(120, viewportH - top - 8)}px`,
        overflowY: 'auto',
        zIndex: 91
      })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [menuOpen, submenu])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'light' : 'dark') : theme
      document.documentElement.dataset.theme = resolved
      document.documentElement.style.colorScheme = resolved
      setResolvedTheme(resolved)
    }
    apply()
    localStorage.setItem('shen-theme', theme)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  useEffect(() => {
    document.documentElement.style.zoom = String(scale / 100)
    localStorage.setItem('shen-scale', String(scale))
  }, [scale])

  useEffect(() => {
    if (font === 'native') delete document.documentElement.dataset.font
    else document.documentElement.dataset.font = font
    localStorage.setItem('shen-font', font)
  }, [font])

  useEffect(() => {
    localStorage.setItem('shen-background', background)
  }, [background])

  // Keep the native window-control overlay in step with the interface scale.
  useEffect(() => {
    void window.shen?.setTitleBarOverlay?.(Math.round(36 * (scale / 100)))
  }, [scale])

  // Open the update window once per version when a build is ready.
  const updateVersion = update.version ?? appVersion
  useEffect(() => {
    if (update.state !== 'available' && update.state !== 'downloaded') return
    if (updateSeen === updateVersion) return
    setUpdateSeen(updateVersion)
    setUpdateOpen(true)
  }, [update.state, updateVersion, updateSeen])

  // Intro: the glass reveal plays once on open, then the overlay fades away. The reveal reports
  // when it comes to rest; these timers are the safety net for a logo that never decodes.
  useEffect(() => {
    if (!intro) return
    const safety = window.setTimeout(() => setIntroFading(true), 9000)
    return () => window.clearTimeout(safety)
  }, [intro])

  useEffect(() => {
    if (!introFading) return
    const timer = window.setTimeout(() => setIntro(false), 750)
    return () => window.clearTimeout(timer)
  }, [introFading])

  const refreshLibrary = useCallback(async () => setLibrary(await getLibrary()), [])
  const refreshPlaylists = useCallback(async () => {
    const data = await getPlaylists()
    setPlaylists(data.playlists)
    setFavorites(data.favorites)
  }, [])
  const refreshUser = useCallback(async () => {
    setUser(await getMe())
  }, [])
  const refreshStatus = useCallback(async () => {
    const next = await getStatus()
    setStatus(import.meta.env.DEV ? devStatus(next) : next)
  }, [])

  const loadNf = useCallback(async () => {
    setNfLoading(true)
    try {
      const data = await getNorthflankLive()
      setNf(data)
      setNfError('')
    } catch (err) {
      setNfError(errorMessage(err))
    } finally {
      setNfLoading(false)
    }
  }, [])

  // Live tab: poll while visible, stop when navigating away.
  useEffect(() => {
    if (view !== 'status') return
    void loadNf()
    const timer = window.setInterval(() => void loadNf(), 5000)
    return () => window.clearInterval(timer)
  }, [view, loadNf])

  // Native update bridge (preload): version + live update status.
  useEffect(() => {
    const api = window.shen
    if (!api) return
    void api.getVersion().then(setAppVersion).catch(() => {})
    return api.onUpdate(setUpdate)
  }, [])

  // When the Discord bot starts a new track, bring the app to Now Playing.
  const lastDiscordTrack = useRef<string | null>(null)
  useEffect(() => {
    const url = status?.nowPlaying?.url ?? null
    if (url && url !== lastDiscordTrack.current) {
      lastDiscordTrack.current = url
      setView('now')
    } else if (!url) {
      lastDiscordTrack.current = null
    }
  }, [status?.nowPlaying?.url])

  // Round-trip samples for the connection card on Now Playing.
  useEffect(() => {
    if (view !== 'now') return
    let cancelled = false
    let timer: number | undefined
    const sample = async () => {
      const started = performance.now()
      try {
        const res = await fetch('/health', { cache: 'no-store' })
        await res.text()
        if (cancelled) return
        const ms = Math.max(1, Math.round(performance.now() - started))
        setPingSamples((prev) => [...prev.slice(-CONN_SLOTS), { at: Date.now(), ms }])
      } catch {
        if (cancelled) return
        setPingSamples((prev) => [...prev.slice(-CONN_SLOTS), { at: Date.now(), ms: 0 }])
      }
      if (!cancelled) timer = window.setTimeout(() => void sample(), 3000)
    }
    void sample()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [view])

  // Optimistic reorder: the list moves immediately, the API call follows in the
  // background and the server's view is re-read afterwards.
  const moveItem = useCallback(
    <T,>(list: T[], from: number, to: number): T[] | null => {
      if (to < 0 || to >= list.length || from === to) return null
      const next = list.slice()
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    },
    []
  )

  const moveLive = useCallback(
    (from: number, to: number) => {
      if (!status) return
      const next = moveItem(status.queue, from, to)
      if (!next) return
      setStatus({ ...status, queue: next })
      setReordering(true)
      void reorderQueue(from, to)
        .catch((err) => setError(errorMessage(err)))
        .finally(() => {
          setReordering(false)
          void refreshStatus().catch(() => {})
        })
    },
    [status, moveItem, refreshStatus]
  )

  const movePending = useCallback(
    (from: number, to: number) => {
      if (!status) return
      const next = moveItem(status.pending, from, to)
      if (!next) return
      setStatus({ ...status, pending: next })
      setReordering(true)
      void reorderPending(from, to)
        .catch((err) => setError(errorMessage(err)))
        .finally(() => {
          setReordering(false)
          void refreshStatus().catch(() => {})
        })
    },
    [status, moveItem, refreshStatus]
  )

  const bootstrap = useCallback(async () => {
    await Promise.allSettled([
      refreshLibrary(),
      refreshPlaylists(),
      refreshUser(),
      refreshStatus()
    ])
  }, [refreshLibrary, refreshPlaylists, refreshUser, refreshStatus])

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  useEffect(() => {
    const es = new EventSource(eventsUrl())
    es.onmessage = (ev) => {
      try {
        const next = JSON.parse(ev.data) as Status
        setStatus(import.meta.env.DEV ? devStatus(next) : next)
        if (Array.isArray(next.library)) setLibrary(next.library)
      } catch {
        /* ignore malformed frames */
      }
    }
    return () => es.close()
  }, [])

  useEffect(() => {
    const onFocus = () => {
      void refreshUser().catch(() => {})
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshUser])

  useEffect(() => {
    if (user) setSignedInHint(false)
  }, [user])

  useEffect(() => {
    if (user || !signedInHint) return
    const timer = window.setInterval(() => {
      void refreshUser().catch(() => {})
    }, 1500)
    return () => window.clearInterval(timer)
  }, [user, signedInHint, refreshUser])


  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!current) {
      audio.removeAttribute('src')
      audio.load()
      return
    }
    audio.src = audioUrl(current)
    setPosition(0)
    setDuration(0)
    void audio.play().catch(() => {})
    void reportNowPlaying(current).catch(() => {})
  }, [current])

  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }, [])

  const play = useCallback((track: Track) => {
    setCurrent(track)
    toast({
      variant: 'song',
      title: track.title,
      description: `${track.artist || 'Unknown artist'} · Playing here`,
      artwork: coverUrl(track),
      tag: 'now',
      action: { label: 'Open player', onClick: () => setView('now') },
      duration: 4200
    })
  }, [])

  const queue = useCallback(
    (track: Track) => {
      const promise = queueByUrl(track.url).then(async () => {
        await refreshStatus()
      })
      promiseToast(promise, {
        loading: 'Adding to queue',
        description: track.title,
        success: `${track.title} queued`,
        error: (err) => errorMessage(err)
      })
    },
    [refreshStatus]
  )

  // Start a track in Discord: the Sonner alert runs the liquid-glass action
  // button with a circular loader until Shen has joined the voice channel,
  // then plays the blue ring sweep on success.
  const startDiscord = useCallback(
    async (track: Track) => {
      const key = trackKey(track)
      setDiscordPending(key)
      setError('')
      const toastId = toast({
        variant: 'discord-loading',
        title: 'Starting in Discord',
        tag: 'Playing in Discord',
        description: track.title
      })
      try {
        await discordPlay(track.url)
        // Discord owns playback now; drop the local track so Now Playing
        // follows the server queue instead of the last browser play.
        setCurrent(null)
        let joined: Status | null = null
        const deadline = Date.now() + 12000
        while (Date.now() < deadline) {
          const latest = await getStatus().catch(() => null)
          if (latest) {
            const hasVoiceList = Array.isArray(latest.guilds) && latest.guilds.length > 0
            const inVoice = Boolean(latest.guilds?.some((guild) => guild.inVoice))
            const active =
              Boolean(latest.nowPlaying) &&
              (latest.playing || latest.nowPlaying?.url === track.url)
            if (inVoice || (!hasVoiceList && active)) {
              joined = latest
              break
            }
          }
          await new Promise((resolve) => window.setTimeout(resolve, 700))
        }
        const latest = joined ?? (await getStatus().catch(() => null))
        if (latest) {
          setStatus(import.meta.env.DEV ? devStatus(latest) : latest)
        } else {
          await refreshStatus()
        }
        const channelName = latest?.guilds?.find((guild) => guild.inVoice)?.voiceChannelName
        updateToast(toastId, {
          variant: 'discord-ready',
          title: 'Starting in Discord',
          tag: 'Playing in Discord',
          description: channelName ? `${track.title} · ${channelName}` : track.title,
          duration: 5200
        })
      } catch (err) {
        updateToast(toastId, {
          tone: 'error',
          title: 'Discord did not start',
          description: errorMessage(err),
          duration: 6000
        })
      } finally {
        setDiscordPending(null)
      }
    },
    [refreshStatus]
  )

  // Gate the first Discord start behind the ReUI dialog; choosing
  // "This session" remembers the answer until Shen restarts.
  const requestDiscord = useCallback(
    (track: Track) => {
      if (gateSession) {
        void startDiscord(track)
        return
      }
      setGateTrack(track)
    },
    [gateSession, startDiscord]
  )

  const save = useCallback(
    (track: Track) => {
      const promise = saveByUrl(track.url).then(async () => {
        await refreshLibrary()
        await refreshStatus()
      })
      promiseToast(promise, {
        loading: 'Saving to library',
        description: track.title,
        success: `Saved "${track.title}" to your library`,
        error: (err) => errorMessage(err)
      })
    },
    [refreshLibrary, refreshStatus]
  )

  const favorite = useCallback(
    (track: Track) =>
      run(async () => {
        const exists = favorites.some((f) => trackKey(f) === trackKey(track))
        if (exists) await removeFavorite(trackKey(track))
        else await toggleFavorite(track)
        await refreshPlaylists()
        toast({
          title: exists ? 'Removed from favorites' : 'Added to favorites',
          description: track.title,
          icon: <Bookmark size={15} fill={exists ? 'none' : 'currentColor'} />,
          closeButton: true,
          duration: 3600
        })
      }),
    [run, favorites, refreshPlaylists]
  )

  const isFavorite = useCallback(
    (track: Track) => favorites.some((f) => trackKey(f) === trackKey(track)),
    [favorites]
  )

  const addToPlaylist = useCallback(
    (playlistId: string, track: Track) => {
      const name = playlists.find((playlist) => playlist.id === playlistId)?.name ?? 'playlist'
      const promise = addTrackToPlaylist(playlistId, track).then((updated) => {
        setPlaylists((list) => list.map((p) => (p.id === updated.id ? updated : p)))
        return updated
      })
      promiseToast(promise, {
        loading: 'Adding to playlist',
        description: track.title,
        success: `Added to ${name}`,
        error: (err) => errorMessage(err)
      })
    },
    [playlists]
  )

  const runSearch = useCallback(
    async (q: string, nextSource: 'music' | 'video') => {
      const term = q.trim()
      if (!term) return
      setSearching(true)
      setError('')
      try {
        const found = await searchTracks(term, nextSource)
        setResults(found)
        setLastQuery(term)
      } catch (err) {
        setError(errorMessage(err))
        setResults([])
      } finally {
        setSearching(false)
      }
    },
    []
  )

  const doSearch = useCallback(
    (e: FormEvent) => {
      e.preventDefault()
      void runSearch(query, source)
    },
    [query, source, runSearch]
  )

  const changeSource = useCallback(
    (next: 'music' | 'video') => {
      setSource(next)
      const term = query.trim() || lastQuery
      if (term) void runSearch(term, next)
    },
    [query, lastQuery, runSearch]
  )

  const signIn = useCallback(() => {
    window.open(loginUrl(), '_blank')
    setSignedInHint(true)
  }, [])

  // Transient feedback is always a Sonner toast, never an inline alert box.
  useEffect(() => {
    if (!error) return
    toast({ tone: 'error', title: error })
    setError('')
  }, [error])

  // Signed-out prompt uses Sonner too, with dismiss and sign-in actions.
  useEffect(() => {
    if (user || dismissedAlert || view !== 'home') return
    const id = toast({
      tone: 'info',
      title: 'Sign in with Discord',
      description: 'Sync your library, playlists and queue across devices.',
      duration: Infinity,
      closeButton: true,
      action: {
        label: 'Sign in',
        onClick: () => {
          setDismissedAlert(true)
          signIn()
        }
      },
      cancel: {
        label: 'Dismiss',
        onClick: () => setDismissedAlert(true)
      }
    })
    return () => dismissToast(id)
  }, [user, dismissedAlert, view, signIn])

  const signOut = useCallback(
    () =>
      run(async () => {
        await logout()
        setUser(null)
        setSignedInHint(false)
      }),
    [run]
  )

  const openFeedback = (kind: FeedbackKind) => {
    setFeedbackKind(kind)
    setFeedbackTitle('')
    setFeedbackBody('')
    setFeedbackEmail('')
    setFeedbackResult(null)
  }

  const closeFeedback = () => {
    if (feedbackBusy) return
    setFeedbackKind(null)
  }

  useEffect(() => {
    if (!feedbackKind) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!feedbackBusy) setFeedbackKind(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [feedbackKind, feedbackBusy])

  const sendFeedback = async (event: FormEvent) => {
    event.preventDefault()
    if (!feedbackKind || !feedbackTitle.trim() || !feedbackBody.trim()) return
    setFeedbackBusy(true)
    setFeedbackResult(null)
    const result = await submitFeedback({
      kind: feedbackKind,
      title: feedbackTitle.trim(),
      body: feedbackBody.trim(),
      email: feedbackEmail.trim() || undefined,
      version: appVersion,
      platform: navigator.userAgent
    })
    setFeedbackResult(result)
    setFeedbackBusy(false)
    if (result.ok) {
      setFeedbackTitle('')
      setFeedbackBody('')
      setFeedbackEmail('')
    }
  }

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    if (audio.paused) void audio.play().catch(() => {})
    else audio.pause()
  }, [current])

  const seek = useCallback((value: number) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = value
    setPosition(value)
  }, [])

  const changeVolume = useCallback((value: number) => {
    setVolume(value)
    if (audioRef.current) audioRef.current.volume = value / 100
  }, [])

  const openPlaylist = (id: string) => {
    setSelectedPlaylist(id)
    setView('playlists')
  }

  // Paste a YouTube playlist link: queue every track, and optionally save the
  // resolved tracks as a local playlist in one step.
  const importByUrl = (mode: 'queue' | 'save') => {
    const input = playlistUrl.trim()
    if (!input) return
    void run(async () => {
      const result = await queueByUrl(input)
      let createdId: string | undefined
      let savedName: string | undefined
      if (mode === 'save') {
        const fallbackName =
          result.type === 'playlist'
            ? `YouTube playlist · ${result.tracks.length} tracks`
            : result.tracks[0]?.title ?? 'YouTube import'
        savedName = playlistImportName.trim() || fallbackName
        const created = await createPlaylist(savedName)
        let updated = created
        for (const track of result.tracks) {
          updated = await addTrackToPlaylist(created.id, track)
        }
        createdId = updated.id
        setPlaylists((list) => {
          const exists = list.some((p) => p.id === updated.id)
          return exists ? list.map((p) => (p.id === updated.id ? updated : p)) : [...list, updated]
        })
        setPlaylistImportName('')
      }
      setPlaylistUrl('')
      setImportSummary({ mode, result, name: savedName, createdId })
      await refreshStatus()
    })
  }

  const playlist = playlists.find((p) => p.id === selectedPlaylist) ?? null

  // Most recently played songs, shown in the sidebar like OpenCode's recents.
  // The list fills whatever height is left between the nav and the account
  // card, so it is sliced to the rows that actually fit instead of scrolling.
  const recentTracks = (status?.history ?? []).filter(
    (track, index, list) =>
      list.findIndex((other) => trackKey(other) === trackKey(track)) === index
  )
  const recentListRef = useRef<HTMLDivElement>(null)
  const [recentSlots, setRecentSlots] = useState(8)

  useEffect(() => {
    const el = recentListRef.current
    if (!el) return
    const rowHeight = 44
    const gap = 1
    const measure = () =>
      setRecentSlots(Math.max(1, Math.floor((el.clientHeight + gap) / (rowHeight + gap))))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [sidebarOpen, view, recentTracks.length])

  const history = status?.history ?? []

  const listeningSeconds = history.reduce((total, track) => total + (track.duration ?? 0), 0)
  const topArtist =
    [...history.reduce((counts, track) => {
      const name = track.artist?.trim()
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
      return counts
    }, new Map<string, number>())]
      .sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

  // Covers for the home stat cards. YouTube artwork makes the numbers feel like
  // actual listening instead of four empty figures.
  const coversOf = (tracks: Track[], limit = 4) => {
    const seen = new Set<string>()
    const art: string[] = []
    for (const track of tracks) {
      const src = coverUrl(track)
      if (!src || seen.has(src)) continue
      seen.add(src)
      art.push(src)
      if (art.length >= limit) break
    }
    return art
  }
  const topArtistTracks =
    topArtist === '—'
      ? []
      : history.filter((track) => (track.artist?.trim() || '') === topArtist)
  const artistCovers = coversOf(topArtistTracks.length > 0 ? topArtistTracks : history, 1)
  const savedCovers = coversOf(library)

  // Status tab vitals: the latest sample of each live metric plus the local
  // latency average, folded into three rings and a single health score.
  const latestSample = (metric: NfMetric | null) => {
    const last = metric?.points[metric.points.length - 1]
    return typeof last?.v === 'number' ? last.v : null
  }
  const clampPct = (value: number) => Math.min(100, Math.max(0, value))
  const cpuPct = latestSample(nf?.metrics.cpu ?? null)
  const memoryPct = latestSample(nf?.metrics.memory ?? null)
  const avgPing = pingSamples.length
    ? Math.round(
        pingSamples.reduce((total, sample) => total + sample.ms, 0) / pingSamples.length
      )
    : null
  const formatPct = (value: number) => `${Number(value.toFixed(value < 1 ? 2 : 1))}%`
  const statusPingBars = [
    ...Array.from(
      { length: Math.max(0, CONN_SLOTS - pingSamples.slice(-CONN_SLOTS).length) },
      () => 0
    ),
    ...pingSamples.slice(-CONN_SLOTS).map((sample) => sample.ms)
  ]
  const statusLastPing = pingSamples[pingSamples.length - 1]?.ms ?? null
  const statusPingMin = pingSamples.length
    ? Math.min(...pingSamples.slice(-CONN_SLOTS).map((s) => s.ms))
    : null
  const statusPingMax = pingSamples.length
    ? Math.max(...pingSamples.slice(-CONN_SLOTS).map((s) => s.ms))
    : null
  const statusPingCount = pingSamples.slice(-CONN_SLOTS).length
  const vitalsStats: VitalsStat[] = [
    {
      value: cpuPct === null ? '—' : formatPct(cpuPct),
      label: 'CPU',
      color: '#7388ff',
      icon: <Cpu />
    },
    {
      value: memoryPct === null ? '—' : formatPct(memoryPct),
      label: 'Memory',
      color: '#f0577a',
      icon: <MemoryStick />
    }
  ]
  const vitalsRings: VitalsRing[] = [
    ...(cpuPct === null
      ? []
      : [{ label: 'CPU', value: clampPct(cpuPct), color: '#7388ff' }]),
    ...(memoryPct === null
      ? []
      : [{ label: 'Memory', value: clampPct(memoryPct), color: '#f0577a' }]),
    ...(avgPing === null
      ? []
      : [{ label: 'Latency', value: Math.min(100, Math.max(0, avgPing)), color: '#5fe24f' }])
  ]
  const vitalsScore = Math.round(
    [
      100 - clampPct(cpuPct ?? 0),
      100 - clampPct(memoryPct ?? 0),
      avgPing === null ? 100 : 100 - Math.min(100, avgPing / 2)
    ].reduce((total, part) => total + part, 0) / 3
  )

  // A year of daily plays for the home heatmap. Days run Sunday→Saturday so
  // the columns line up; today and the rest of the week simply have no plays.
  const listeningDays = (() => {
    const keyOf = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate()
      ).padStart(2, '0')}`
    const counts = new Map<string, number>()
    for (const track of history) {
      if (!track.playedAt) continue
      const key = keyOf(new Date(track.playedAt))
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const end = new Date(today)
    end.setDate(end.getDate() + (6 - end.getDay()))
    const start = new Date(end)
    start.setDate(start.getDate() - (53 * 7 - 1))
    const days: { date: string; count: number }[] = []
    for (const cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      const key = keyOf(cursor)
      days.push({ date: key, count: counts.get(key) ?? 0 })
    }
    const max = Math.max(1, ...days.map((day) => day.count))
    return days.map((day) => ({
      ...day,
      level: (day.count === 0
        ? 0
        : Math.min(4, Math.ceil((day.count / max) * 4))) as ListeningLevel
    }))
  })()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const greetingMark = greetingEmoji(new Date())

  // Local browser playback only owns the deck while it is actually playing;
  // otherwise follow the Discord session so the card moves with the queue.
  const localPlaying = Boolean(current) && playing
  const dockTrack = (localPlaying ? current : status?.nowPlaying ?? current) ?? null
  const nowTrack = dockTrack
  const relatedTracks = (() => {
    const pool = [...library, ...(status?.history ?? [])]
    const seen = new Set<string>()
    const sameArtist: Track[] = []
    const others: Track[] = []
    for (const track of pool) {
      const key = track.id ?? track.title
      if (seen.has(key)) continue
      seen.add(key)
      if (!nowTrack || key === (nowTrack.id ?? nowTrack.title)) continue
      if (nowTrack.artist && track.artist === nowTrack.artist) sameArtist.push(track)
      else others.push(track)
    }
    return [...sameArtist, ...others].slice(0, 8)
  })()
  const dockSource = localPlaying
    ? 'Browser'
    : status?.nowPlaying
      ? 'Discord'
      : current
        ? 'Browser'
        : null
  const updateInfo = updateMessage(update)
  const statusGuild =
    status?.guilds?.find((entry) => entry.inVoice) ??
    status?.guilds?.find((entry) => entry.id === status.guildId) ??
    null

  // Only real app updates belong in the notification inbox; live status stays
  // on the Now Playing and Status pages.
  const notifications: InboxNotification[] = (() => {
    const list: InboxNotification[] = []
    if (update.state === 'downloaded') {
      list.push({
        id: 'update',
        title: 'Update ready to install',
        detail: `Shen ${update.version} installs on restart`,
        time: 'now',
        unread: true,
        icon: <RefreshCw size={15} />
      })
    } else if (update.state === 'available' || update.state === 'downloading') {
      list.push({
        id: 'update',
        title: updateInfo.title,
        detail: updateInfo.body,
        time: 'now',
        unread: true,
        icon: <RefreshCw size={15} />
      })
    } else if (update.state === 'error') {
      list.push({
        id: 'update',
        title: 'Update check failed',
        detail: updateInfo.body,
        time: 'now',
        unread: true,
        icon: <RefreshCw size={15} />
      })
    }
    return list
  })()

  // The titlebar menu is a command list, not a second copy of the sidebar.
  // Everything here is a quick action the nav cannot do.
  const openView = (next: View) => {
    setView(next)
    if (next !== 'playlists') setSelectedPlaylist(null)
  }
  const openNotification = (item: InboxNotification) => {
    if (item.id === 'update') {
      setUpdateOpen(true)
      void window.shen?.checkForUpdates()
    }
  }
  const copyNowPlaying = async () => {
    const track = status?.nowPlaying ?? current
    if (!track) {
      toast({ title: 'Nothing playing' })
      return
    }
    try {
      await navigator.clipboard.writeText(
        `${track.title} - ${track.artist || 'Unknown artist'}\n${track.url}`
      )
      toast({
        tone: 'success',
        title: 'Copied now playing',
        description: track.title,
        closeButton: true
      })
    } catch {
      toast({ tone: 'error', title: 'Could not copy the track' })
    }
  }
  const appearanceName = (value: 'aurora' | 'halftone') =>
    value === 'halftone' ? 'Halftone Flow' : 'Soft Aurora'
  const themeName = (value: Theme) =>
    value === 'dark' ? 'Dark' : value === 'light' ? 'Light' : 'System'
  const notifyAppearance = (nextBackground: 'aurora' | 'halftone', nextTheme: Theme) => {
    toast({
      variant: 'status',
      title: 'Appearance updated',
      rows: [
        { label: 'Background', value: appearanceName(nextBackground) },
        { label: 'Theme', value: themeName(nextTheme) }
      ],
      action: { label: 'Open settings', onClick: () => openView('settings') },
      duration: 3600
    })
  }
  const applyBackground = (next: 'aurora' | 'halftone') => {
    setBackground(next)
    notifyAppearance(next, theme)
  }
  const applyTheme = (next: Theme) => {
    setTheme(next)
    notifyAppearance(background, next)
  }

  const renderTrackList = (
    list: Track[],
    empty: string,
    options?: {
      onRemove?: (track: Track) => void
      removeLabel?: string
      playlistId?: string
    }
  ) => {
    if (list.length === 0) return <div className="empty">{empty}</div>
    return (
      <div className="list">
        {list.map((track, index) => {
          const active = trackKey(track) === trackKey(current)
          return (
            <TrackRow
              key={`${trackKey(track)}-${track.addedAt ?? ''}`}
              track={track}
              index={index}
              active={active}
              playing={active && playing}
              onPlay={() => play(track)}
              playlists={playlists}
              onAddToPlaylist={options?.playlistId ? undefined : (id) => addToPlaylist(id, track)}
              favorite={isFavorite(track)}
              onFavorite={() => favorite(track)}
              onQueue={() => queue(track)}
              onSave={() => save(track)}
              onDiscord={() => void requestDiscord(track)}
              discordBusy={discordPending === trackKey(track)}
              onRemove={options?.onRemove ? () => options.onRemove!(track) : undefined}
              removeLabel={options?.removeLabel}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className={`window${isWindows ? ' is-windows' : ''}`}>
      {intro ? (
        <div
          className={`intro-overlay${introFading ? ' is-leaving' : ''}`}
          aria-hidden="true"
          onClick={() => setIntroFading(true)}
        >
          <GlassIconReveal
            className="intro-reveal"
            logo={appIcon}
            label="Shen"
            look="dark"
            background="#080808"
            plateColor="#0d0d0d"
            originalColors
            loop={false}
            hold={0}
            tileSize={380}
            tuning={{ present: 1.8 }}
            speed={1.15}
            onDone={() => setIntroFading(true)}
          />
        </div>
      ) : null}
      <header className="titlebar">
        <div className="tb-group">
          <DropdownMenu
            open={menuOpen}
            onOpenChange={(open) => {
              setMenuOpen(open)
              if (!open) setSubmenu(null)
            }}
          >
            <DropdownMenuTrigger
              render={
                <button
                  ref={menuButtonRef}
                  className={`tb-btn${menuOpen ? ' active' : ''}`}
                  title="Menu"
                  aria-label="Menu"
                  aria-haspopup="menu"
                />
              }
            >
              <Menu size={15} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              side="bottom"
              sideOffset={6}
              positionerClassName="appmenu-positioner"
              positionerStyle={menuPositioner}
              className="appmenu-panel"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => void copyNowPlaying()}>
                  <Copy size={15} />
                  <span>Copy now playing</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openView('settings')}>
                  <SettingsIcon size={15} />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSub
                  onOpenChange={(open) =>
                    setSubmenu((current) =>
                      open ? 'appearance' : current === 'appearance' ? null : current
                    )
                  }
                >
                  <DropdownMenuSubTrigger ref={appearanceTriggerRef}>
                    <Sparkles size={15} />
                    <span>Appearance</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent
                      side="right"
                      sideOffset={6}
                      positionerClassName="appmenu-sub-positioner"
                      positionerStyle={submenu === 'appearance' ? submenuPositioner : undefined}
                      className="appmenu-sub"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => applyBackground('halftone')}>
                          <Sparkles size={15} />
                          <span className="appmenu-item-label">Halftone Flow</span>
                          {background === 'halftone' ? (
                            <Check size={14} className="appmenu-check" />
                          ) : null}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => applyBackground('aurora')}>
                          <Sparkles size={15} />
                          <span className="appmenu-item-label">Soft Aurora</span>
                          {background === 'aurora' ? (
                            <Check size={14} className="appmenu-check" />
                          ) : null}
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => applyTheme('dark')}>
                          <Moon size={15} />
                          <span className="appmenu-item-label">Dark</span>
                          {theme === 'dark' ? (
                            <Check size={14} className="appmenu-check" />
                          ) : null}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => applyTheme('light')}>
                          <Sun size={15} />
                          <span className="appmenu-item-label">Light</span>
                          {theme === 'light' ? (
                            <Check size={14} className="appmenu-check" />
                          ) : null}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => applyTheme('system')}>
                          <Monitor size={15} />
                          <span className="appmenu-item-label">System</span>
                          {theme === 'system' ? (
                            <Check size={14} className="appmenu-check" />
                          ) : null}
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSub
                  onOpenChange={(open) =>
                    setSubmenu((current) =>
                      open ? 'shen' : current === 'shen' ? null : current
                    )
                  }
                >
                  <DropdownMenuSubTrigger ref={shenTriggerRef}>
                    <RefreshCw size={15} />
                    <span>Shen</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent
                      side="right"
                      sideOffset={6}
                      positionerClassName="appmenu-sub-positioner"
                      positionerStyle={submenu === 'shen' ? submenuPositioner : undefined}
                      className="appmenu-sub"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          onClick={() => {
                            setUpdateOpen(true)
                            void window.shen?.checkForUpdates()
                          }}
                        >
                          <RefreshCw size={15} />
                          <span>Update Shen</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openView('about')}>
                          <Info size={15} />
                          <span>About &amp; support</span>
                          <DropdownMenuShortcut>{appVersion}</DropdownMenuShortcut>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            className="tb-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            aria-pressed={!sidebarOpen}
          >
            {sidebarOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
          </button>
        </div>
        <div className="titlebar-spacer" />
      </header>

      <div className={`app${sidebarOpen ? '' : ' collapsed'}`}>
        <aside className={`sidebar${sidebarOpen ? '' : ' collapsed'}`}>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'active' : ''}
              onClick={() => {
                setView(item.id)
                if (item.id !== 'playlists') setSelectedPlaylist(null)
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        {recentTracks.length > 0 ? (
          <div className="sidebar-recent">
            <div className="recent-list" ref={recentListRef}>
              {recentTracks.slice(0, recentSlots).map((track, index) => (
                <button
                  key={`${trackKey(track)}-${index}`}
                  className="recent-item"
                  onClick={() => play(track)}
                  title={`Play ${track.title}`}
                >
                  <span className="recent-art">
                    {coverUrl(track) ? (
                      <img
                        src={coverUrl(track) ?? undefined}
                        alt=""
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.visibility = 'hidden'
                        }}
                      />
                    ) : (
                      <Music2 size={12} />
                    )}
                  </span>
                  <span className="recent-copy">
                    <span className="recent-title">{track.title}</span>
                    <span className="recent-meta">{track.artist || 'Unknown artist'}</span>
                  </span>
                  <span className="recent-time">{relativePlayedAt(track.playedAt)}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div className="sidebar-footer">
          <div className="sidebar-footer-row">
            {user ? (
              <div className="account-wrap">
                <ProfileMenu
                  onProfile={() => {
                    if (user.id) {
                      window.open(
                        `https://discord.com/users/${user.id}`,
                        '_blank',
                        'noopener,noreferrer'
                      )
                    }
                  }}
                  onNowPlaying={() => openView('now')}
                  onSettings={() => openView('settings')}
                  onSignOut={signOut}
                  trigger={
                    <button className="account-card" title="Account menu">
                      <span className="account-flow" aria-hidden="true">
                        <HalftoneFlow speed={0.55} opacity={0.62} />
                      </span>
                      <span className="account-flow-veil" aria-hidden="true" />
                      <span className="account-avatar-wrap">
                        <img
                          className="account-avatar"
                          src={user.avatar ?? undefined}
                          alt=""
                          onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
                        />
                        <span className="account-presence" aria-hidden="true" />
                      </span>
                      <div className="account-meta">
                        <div className="account-name">
                          {user.global_name || user.username || 'Shen user'}
                        </div>
                        <div className="muted account-provider">
                          <DiscordIcon width={9} height={9} /> Signed in
                        </div>
                      </div>
                    </button>
                  }
                />
              </div>
            ) : (
              <button className="signin" onClick={signIn} title="Sign in with Discord">
                <DiscordIcon width={15} height={15} /> <span>Sign in with Discord</span>
              </button>
            )}
            <IllosNotificationsPopover
              items={notifications}
              placement="top-start"
              onOpenItem={openNotification}
            />
          </div>
          {!user && signedInHint ? (
            <div className="signin-hint" role="status">
              <div className="signin-hint-head">
                <Ring className="signin-hint-loader" />
                <strong>Finish signing in</strong>
                <button
                  className="signin-hint-close"
                  onClick={() => setSignedInHint(false)}
                  title="Dismiss"
                  aria-label="Dismiss"
                >
                  <X size={12} />
                </button>
              </div>
              <p>Complete Discord sign-in in your browser, then check again.</p>
              <button
                className="btn small signin-hint-action"
                disabled={busy}
                onClick={() => run(async () => { await refreshUser() })}
              >
                {busy ? (
                  <Ring className="row-loader" />
                ) : (
                  <RefreshCw size={12} />
                )}{' '}
                Refresh status
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <h1>{selectedPlaylist && playlist ? playlist.name : TITLES[view]}</h1>
          <div className="spacer" />
          {view === 'search' ? (
            <form className="searchbar" onSubmit={doSearch}>
              <div className="segmented" role="tablist" aria-label="Search source">
                <button
                  type="button"
                  role="tab"
                  aria-selected={source === 'music'}
                  className={source === 'music' ? 'active' : ''}
                  onClick={() => changeSource('music')}
                  title="Search YouTube Music"
                >
                  <Music2 size={12} /> Music
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={source === 'video'}
                  className={source === 'video' ? 'active' : ''}
                  onClick={() => changeSource('video')}
                  title="Search YouTube videos"
                >
                  <Film size={12} /> Video
                </button>
              </div>
              <div className="searchfield">
                <SearchIcon size={13} className="searchfield-icon" aria-hidden="true" />
                <input
                  className="input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={source === 'music' ? 'Songs, artists, albums…' : 'Search videos…'}
                  autoFocus
                />
                {query ? (
                  <button
                    type="button"
                    className="searchfield-clear"
                    title="Clear search"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery('')
                      setResults([])
                      setLastQuery('')
                    }}
                  >
                    <X size={12} />
                  </button>
                ) : null}
              </div>
              <button className="btn primary" type="submit" disabled={searching}>
                {searching ? <span className="spinner small" /> : <SearchIcon size={13} />}
                {searching ? 'Searching' : 'Search'}
              </button>
            </form>
          ) : null}
        </header>

        <section className="content" key={view}>
          {view === 'home' ? (
            <div className="home">
              <div className="home-hero">
                <div>
                  <h2 className="home-greeting">
                    {greeting} <AppleEmoji>{greetingMark}</AppleEmoji>
                  </h2>
                  <p className="home-sub">Here’s what’s been playing on Shen.</p>
                </div>
                {status?.nowPlaying ? (
                  <div className="home-now">
                    <span className="live-dot" aria-hidden="true" />
                    <span className="home-now-title">{status.nowPlaying.title}</span>
                  </div>
                ) : null}
              </div>

              <HomeStatsBento
                songsPlayed={history.length}
                listeningTime={formatSpan(listeningSeconds)}
                topArtist={topArtist}
                savedTracks={library.length}
              />

              <div className="home-activity">
                <div className="home-activity-head">
                  <h2>Listening activity</h2>
                  <span className="muted">Last 12 months</span>
                </div>
                <ListeningActivity days={listeningDays} />
              </div>

              <div className="rowgroup">
                <div className="section-head">
                  <h2>Recently played</h2>
                  <span className="muted">{history.length}</span>
                  <button className="btn small" onClick={() => setView('search')}>
                    <SearchIcon size={13} /> Find music
                  </button>
                </div>
                {history.length > 0 ? (
                  <div className="list">
                    {history.slice(0, 6).map((track, index) => (
                      <TrackRow
                        key={track.id ?? `${trackKey(track)}-${index}`}
                        track={track}
                        index={index}
                        note={formatPlayedAt(track.playedAt)}
                        onPlay={() => play(track)}
                        onQueue={() => queue(track)}
                        favorite={isFavorite(track)}
                        onFavorite={() => favorite(track)}
                        onSave={() => save(track)}
                        onDiscord={() => void requestDiscord(track)}
                        discordBusy={discordPending === trackKey(track)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty">Nothing played yet. Start something from Search.</div>
                )}
              </div>
            </div>
          ) : null}

          {view === 'search' ? (
            searching ? (
              <div className="rowgroup">
                <div className="section-head">
                  <h2>Searching…</h2>
                </div>
                <div className="list">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div
                      className="row skeleton-row"
                      key={i}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="thumb skeleton" />
                      <div className="meta">
                        <div
                          className="skeleton skeleton-line"
                          style={{ width: `${48 + ((i * 13) % 34)}%` }}
                        />
                        <div className="skeleton skeleton-line short" />
                      </div>
                      <div className="skeleton skeleton-dur" />
                    </div>
                  ))}
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="empty">
                <div className="empty-inner">
                  {lastQuery ? <SearchX size={22} /> : <SearchIcon size={22} />}
                  <span>
                    {lastQuery
                      ? `No results for “${lastQuery}”.`
                      : 'Search for a song, artist, or paste a YouTube URL.'}
                  </span>
                </div>
              </div>
            ) : (
              <>
                <div className="section-head results-head">
                  <h2>Results for “{lastQuery}”</h2>
                  <span className="muted">{results.length}</span>
                  <span className="source-tag">{source === 'music' ? 'Music' : 'Video'}</span>
                </div>
                {renderTrackList(results, 'No results.')}
              </>
            )
          ) : null}

          {view === 'now' ? (
            <NowPlaying
              current={current}
              playing={playing}
              status={status}
              pingSamples={pingSamples}
              relatedTracks={relatedTracks}
              background={background}
              onPlay={play}
              onSkip={() =>
                run(async () => {
                  await discordSkip()
                  await refreshStatus()
                })
              }
              onStop={() =>
                run(async () => {
                  await discordStop()
                  await refreshStatus()
                })
              }
              onVolume={(v) =>
                run(async () => {
                  await discordSetVolume(v)
                  await refreshStatus()
                })
              }
              onFindMusic={() => openView('search')}
              onOpenQueue={() => openView('queue')}
            />
          ) : null}

          {view === 'queue' ? (
            <>
              <div className="rowgroup">
                <div className="section-head">
                  <h2>Live queue</h2>
                  <span className="muted">{status?.queue.length ?? 0}</span>
                  <span className="section-note">Playing in Discord</span>
                </div>
                {status && status.queue.length > 0 ? (
                  <div className={`list${reordering ? ' is-reordering' : ''}`}>
                    {status.queue.map((track, index) => (
                      <TrackRow
                        key={`${trackKey(track)}-${index}`}
                        track={track}
                        index={index}
                        active={index === status.position}
                        playing={index === status.position && status.playing}
                        onPlay={() => void requestDiscord(track)}
                        favorite={isFavorite(track)}
                        onFavorite={() => favorite(track)}
                        onReorder={(from, to) => moveLive(from, to)}
                        onRemove={() =>
                          run(async () => {
                            await removeLiveTrack(index)
                            await refreshStatus()
                          })
                        }
                        removeLabel="Remove"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty">Nothing playing in Discord.</div>
                )}
              </div>

              <div className="rowgroup">
                <div className="section-head">
                  <h2>Pending</h2>
                  <span className="muted">{status?.pending.length ?? 0}</span>
                  {status && status.pending.length > 0 ? (
                    <button
                      className="btn small"
                      onClick={() =>
                        run(async () => {
                          await clearPending()
                          await refreshStatus()
                        })
                      }
                    >
                      <Trash2 size={13} /> Clear
                    </button>
                  ) : null}
                </div>
                {status && status.pending.length > 0 ? (
                  <div className={`list${reordering ? ' is-reordering' : ''}`}>
                    {status.pending.map((track, index) => (
                      <TrackRow
                        key={track.id ?? `${trackKey(track)}-${index}`}
                        track={track}
                        index={index}
                        onPlay={() => void requestDiscord(track)}
                        favorite={isFavorite(track)}
                        onFavorite={() => favorite(track)}
                        onReorder={(from, to) => movePending(from, to)}
                        onRemove={() =>
                          run(async () => {
                            if (track.id) await removePendingTrack(track.id)
                            await refreshStatus()
                          })
                        }
                        removeLabel="Remove"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty">No queued tracks.</div>
                )}
              </div>
            </>
          ) : null}

          {view === 'library'
            ? renderTrackList(library, 'Nothing saved yet. Use “Save” on a track.', {
                onRemove: (track) =>
                  run(async () => {
                    if (track.id) await removeFromLibrary(track.id)
                    await refreshLibrary()
                  }),
                removeLabel: 'Remove'
              })
            : null}

          {view === 'favorites'
            ? renderTrackList(favorites, 'No favorites yet.', {
                onRemove: (track) => favorite(track),
                removeLabel: 'Unfavorite'
              })
            : null}

          {view === 'status' ? (
            <div className="nflive">
              {nfError ? (
                <div className="nf-error">
                  <div className="nf-error-title">Status is offline</div>
                  <p>
                    Live service health comes from the hosted Shen backend. Its metrics endpoint
                    isn’t reachable right now, so there’s nothing to show yet.
                  </p>
                  <p className="muted">{nfError}</p>
                  <button className="btn small" onClick={() => void loadNf()} disabled={nfLoading}>
                    {nfLoading ? <Ring className="row-loader" /> : <RefreshCw size={12} />} Try again
                  </button>
                </div>
              ) : nf ? (
                <>
﻿                  <div className="status-conn-card">
                    <MinimalStepsCard
                      title="Connection"
                      subtitle={status?.botReady ? 'Discord connected' : 'Discord offline'}
                      value={statusLastPing}
                      unit="ms"
                      icon={<DiscordIcon width={15} height={15} />}
                      data={statusPingBars}
                      tone={status?.botReady ? 'green' : 'red'}
                      footer={
                        <>
                          <span>
                            {statusPingMin === null
                              ? 'Waiting for latency'
                              : `min ${statusPingMin} ms`}
                          </span>
                          <span>
                            {statusPingMax === null ? '' : `max ${statusPingMax} ms`}
                          </span>
                          <span>
                            {statusPingCount
                              ? `${statusPingCount} sample${statusPingCount === 1 ? '' : 's'}`
                              : ''}
                          </span>
                        </>
                      }
                    />
                    {status ? (
                      <div className="status-conn-meta">
                        <SourceStack
                          label="In voice"
                          items={[
                            {
                              src: user?.avatar ?? null,
                              label: user?.global_name || user?.username || 'You',
                              note: 'Listening with Shen',
                              fallback: 'You'
                            },
                            {
                              src: appIcon,
                              label: 'Shen',
                              note: 'Music bot',
                              fallback: 'S'
                            }
                          ]}
                        />
                        <div className="status-voice-copy">
                          <span>{statusGuild?.voiceChannelName ?? 'Not connected'}</span>
                          <span className="muted">{statusGuild?.name ?? 'No server'}</span>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <VitalsWidget
                    className="status-vitals"
                    title="Server"
                    stats={vitalsStats}
                    rings={vitalsRings}
                    score={vitalsScore}
                    scoreLabel="Health"
                  />

                  <div className="spark-grid">
                    <MetricStepsCard
                      label="CPU"
                      metric={nf.metrics.cpu}
                      tone="green"
                      icon={<Cpu />}
                      minutes={Math.round(nf.duration / 60)}
                    />
                    <MetricStepsCard
                      label="Memory"
                      metric={nf.metrics.memory}
                      tone="green"
                      icon={<MemoryStick />}
                      minutes={Math.round(nf.duration / 60)}
                    />
                    <MetricStepsCard
                      label="Network in"
                      metric={nf.metrics.networkIngress}
                      tone="green"
                      icon={<ArrowDownToLine />}
                      minutes={Math.round(nf.duration / 60)}
                    />
                    <MetricStepsCard
                      label="Network out"
                      metric={nf.metrics.networkEgress}
                      tone="red"
                      icon={<ArrowUpFromLine />}
                      minutes={Math.round(nf.duration / 60)}
                    />
                  </div>

                  <div className="nf-foot">
                    <span className="muted">
                      Last {Math.round(nf.duration / 60)} minutes · refreshed every 5s
                    </span>
                    <button className="btn small" onClick={() => void loadNf()} disabled={nfLoading}>
                      {nfLoading ? <Ring className="row-loader" /> : <RefreshCw size={12} />} Refresh
                    </button>
                  </div>
                </>
              ) : (
                <StatusSkeleton />
              )}
            </div>
          ) : null}

          {view === 'about' ? (
            <AboutFitnessBento
              appVersion={appVersion}
              update={update}
              updateTitle={updateInfo.title}
              updateBody={updateInfo.body}
              onCheckUpdates={() => void window.shen?.checkForUpdates()}
              onInstallUpdate={() => void window.shen?.installUpdate()}
              canUseUpdater={Boolean(window.shen)}
              libraryCount={library.length}
              favoritesCount={favorites.length}
              playlistsCount={playlists.length}
              historyCount={status?.history?.length ?? 0}
              onReportBug={() => openFeedback('bug')}
              onRequestFeature={() => openFeedback('feature')}
            />
          ) : null}

          {view === 'playlists' ? (
            playlist ? (
              <>
                <div className="playlist-detail">
                  <PlaylistCover playlist={playlist} size="lg" />
                  <div className="playlist-detail-copy">
                    <span className="playlist-detail-kicker">Playlist</span>
                    <h2>{playlist.name}</h2>
                    <span className="muted">
                      {playlist.tracks.length} track{playlist.tracks.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <button
                    className="btn small playlist-detail-back"
                    onClick={() => setSelectedPlaylist(null)}
                  >
                    <ArrowLeft size={13} /> All playlists
                  </button>
                </div>
                {renderTrackList(playlist.tracks, 'This playlist is empty.', {
                  playlistId: playlist.id,
                  removeLabel: 'Remove',
                  onRemove: (track) =>
                    run(async () => {
                      const updated = await removeTrackFromPlaylist(playlist.id, trackKey(track))
                      setPlaylists((list) =>
                        list.map((p) => (p.id === updated.id ? updated : p))
                      )
                    })
                })}
              </>
            ) : (
              <>
                <div className="playlist-import">
                  <div className="playlist-import-head">
                    <div className="setting-name">Add a YouTube playlist</div>
                    <div className="setting-desc">
                      Paste a playlist link to queue every track, or save it as a playlist.
                    </div>
                  </div>
                  <div className="playlist-import-row">
                    <input
                      className="input"
                      value={playlistUrl}
                      onChange={(e) => setPlaylistUrl(e.target.value)}
                      placeholder="https://www.youtube.com/playlist?list=."
                      spellCheck={false}
                    />
                    <input
                      className="input playlist-import-name"
                      value={playlistImportName}
                      onChange={(e) => setPlaylistImportName(e.target.value)}
                      placeholder="Playlist name (optional)"
                    />
                  </div>
                  <div className="playlist-import-actions">
                    <button
                      className="btn"
                      type="button"
                      disabled={busy || !playlistUrl.trim()}
                      onClick={() => importByUrl('queue')}
                    >
                      <ListMusic size={13} /> Queue
                    </button>
                    <button
                      className="btn primary"
                      type="button"
                      disabled={busy || !playlistUrl.trim()}
                      onClick={() => importByUrl('save')}
                    >
                      <Plus size={13} /> Save as playlist
                    </button>
                  </div>
                </div>
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const name = newPlaylist.trim()
                    if (!name) return
                    run(async () => {
                      const created = await createPlaylist(name)
                      setPlaylists((list) => [...list, created])
                      setNewPlaylist('')
                    })
                  }}
                >
                  <input
                    className="input"
                    value={newPlaylist}
                    onChange={(e) => setNewPlaylist(e.target.value)}
                    placeholder="New playlist name"
                  />
                  <button className="btn primary" type="submit" disabled={busy}>
                    <Plus size={14} /> Create
                  </button>
                </form>
                {playlists.length === 0 ? (
                  <div className="empty">No playlists yet.</div>
                ) : (
                  <div className="playlists">
                    {playlists.map((p) => (
                      <div className="playlist-row" key={p.id}>
                        <button
                          type="button"
                          className="playlist-row-main"
                          onClick={() => openPlaylist(p.id)}
                          title={`Open ${p.name}`}
                        >
                          <PlaylistCover playlist={p} />
                          <span className="meta">
                            <span className="name">{p.name}</span>
                            <span className="muted playlist-row-count">
                              {p.tracks.length} track{p.tracks.length === 1 ? '' : 's'}
                            </span>
                          </span>
                        </button>
                        <div className="playlist-row-actions">
                          <button className="btn small" onClick={() => openPlaylist(p.id)}>
                            <ListMusic size={13} /> Open
                          </button>
                          <button
                            className="btn link danger"
                            title="Delete playlist"
                            onClick={() =>
                              run(async () => {
                                await deletePlaylist(p.id)
                                setPlaylists((list) => list.filter((x) => x.id !== p.id))
                              })
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )
          ) : null}

          {view === 'settings' ? (
            <div className="settings">
              <div className="settings-group">
                <div className="settings-title">Appearance</div>
                <div className="settings-card">
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">Theme</div>
                      <div className="setting-desc">Follow the system or pick a palette.</div>
                    </div>
                    <SettingDropdown
                      ariaLabel="Theme"
                      value={theme}
                      options={[
                        { value: 'dark', label: 'Dark' },
                        { value: 'light', label: 'Light' },
                        { value: 'system', label: 'System' }
                      ]}
                      onChange={setTheme}
                    />
                  </div>
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">Interface scale</div>
                      <div className="setting-desc">Scale the whole interface up or down.</div>
                    </div>
                    <SettingDropdown
                      ariaLabel="Interface scale"
                      value={scale}
                      options={SCALES.map((item) => ({ value: item, label: `${item}%` }))}
                      onChange={setScale}
                    />
                  </div>
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">UI font</div>
                      <div className="setting-desc">
                        Pick a typeface. Native uses the fonts shipped with your OS.
                      </div>
                    </div>
                    <SettingDropdown
                      ariaLabel="UI font"
                      value={font}
                      options={FONTS.map((item) => ({ value: item, label: FONT_LABEL[item] }))}
                      onChange={setFont}
                    />
                  </div>
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">Now Playing background</div>
                      <div className="setting-desc">
                        Choose the animated background behind the now playing card.
                      </div>
                    </div>
                    <SettingDropdown
                      ariaLabel="Now Playing background"
                      value={background}
                      options={[
                        { value: 'aurora', label: 'Soft Aurora' },
                        { value: 'halftone', label: 'Halftone Flow' }
                      ]}
                      onChange={(value) =>
                        setBackground(value === 'halftone' ? 'halftone' : 'aurora')
                      }
                    />
                  </div>
                </div>
                <div className="settings-card">
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">
                        <DiscordIcon width={12} height={12} className="setting-icon" />
                        Discord bot
                      </div>
                      <div className="setting-desc">Connection used for remote playback.</div>
                    </div>
                    <span className="setting-value">{status?.botReady ? 'Connected' : 'Offline'}</span>
                  </div>
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">Playback volume</div>
                      <div className="setting-desc">Level used by browser playback.</div>
                    </div>
                    <span className="setting-value">{volume}%</span>
                  </div>
                </div>
              </div>

              <div className="settings-group">
                <div className="settings-title">Your activity</div>
                <div className="settings-card">
                  <ContextMeter
                    title="Saved across Shen"
                    items={[
                      { label: 'Library', value: library.length, tone: 'violet' },
                      { label: 'Favorites', value: favorites.length, tone: 'green' },
                      { label: 'Playlists', value: playlists.length, tone: 'amber' },
                      { label: 'History', value: status?.history?.length ?? 0, tone: 'blue' }
                    ]}
                    note={
                      user?.username
                        ? `For @${user.username} on this device.`
                        : 'Saved on this device.'
                    }
                  />
                </div>
              </div>

              <div className="settings-group">
                <div className="settings-title">About</div>
                <div className="settings-card">
                  <div className="setting-row">
                    <div className="setting-copy">
                      <div className="setting-name">Shen</div>
                      <div className="setting-desc">Desktop music companion.</div>
                    </div>
                    <span className="setting-value">v{appVersion}</span>
                  </div>
                </div>
              </div>

              <div className="settings-foot">
                <span>Settings are saved on this device.</span>
                <button className="btn link" onClick={() => void bootstrap()} title="Refresh data">
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <footer className="player is-elastic">
          <span className="player-ribbon" aria-hidden="true" />
          {coverUrl(dockTrack) ? (
            <img className="thumb" src={coverUrl(dockTrack) ?? undefined} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
          ) : (
            <div className="thumb" />
          )}
          <div className="meta">
            <div className="title">{dockTrack?.title ?? 'No track playing'}</div>
            <div className="sub muted">
              {dockTrack
                ? [dockTrack.artist || 'Unknown artist', dockSource].filter(Boolean).join(' · ')
                : 'Ready to play'}
            </div>
          </div>
          <div className="transport">
            <button
              className="btn small"
              onClick={togglePlay}
              disabled={!current}
              title="Play / pause"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              className="btn small"
              onClick={() => seek(0)}
              disabled={!current}
              title="Restart"
            >
              <RotateCcw size={13} />
            </button>
          </div>
          <div className="seek">
            <span className="time">{formatDuration(position)}</span>
            <ElasticSlider
              value={position}
              max={duration}
              onChange={seek}
              disabled={!current}
              label="Seek track"
            />
            <span className="time">{formatDuration(duration)}</span>
          </div>
          <div className="volume">
            <Volume2 size={14} className="muted" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
            />
          </div>
          <div className="controls">
            {status?.nowPlaying ? (
              <span className="pill" title="Currently playing in Discord">
                Discord: {status.nowPlaying.title}
              </span>
            ) : null}
            {current ? (
              <button
                className="btn small"
                onClick={() => void requestDiscord(current)}
                disabled={discordPending === trackKey(current)}
                title="Play this track in Discord"
              >
                {discordPending === trackKey(current) ? (
                  <Ring className="row-loader" />
                ) : (
                  <DiscordIcon width={13} height={13} />
                )}{' '}
                Discord
              </button>
            ) : null}
          </div>
          <audio
            ref={audioRef}
            className="audio-hidden"
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          />
        </footer>
      </main>
      </div>

      {feedbackKind ? (
        <div className="modal-backdrop" onClick={closeFeedback}>
          <form
            className="feedback-dialog"
            onClick={(event) => event.stopPropagation()}
            onSubmit={sendFeedback}
          >
            <Frame className="reui-dialog-frame w-full" spacing="sm">
              <FrameHeader className="feedback-head">
                <span className="update-badge">
                  {feedbackKind === 'bug' ? <Bug size={16} /> : <Lightbulb size={16} />}
                </span>
                <div className="feedback-head-copy">
                  <FrameTitle>
                    {feedbackKind === 'bug' ? 'Report a bug' : 'Request a feature'}
                  </FrameTitle>
                  <FrameDescription>
                    {feedbackKind === 'bug'
                      ? 'What happened, and what did you expect instead?'
                      : 'What would you like Shen to do?'}
                  </FrameDescription>
                </div>
                <button
                  type="button"
                  className="reui-dialog-close"
                  onClick={closeFeedback}
                  disabled={feedbackBusy}
                  aria-label="Close"
                >
                  <X size={14} />
                </button>
              </FrameHeader>

              <FramePanel className="feedback-panel">
                {feedbackResult?.ok ? (
                  <div className="feedback-done">
                    <ShieldCheck size={18} />
                    <div>
                      <b>Thanks - message sent.</b>
                      <p>We read every report.</p>
                    </div>
                  </div>
                ) : (
                  <div className="feedback-fields">
                    <label className="feedback-field">
                      <span>Title</span>
                      <input
                        autoFocus
                        required
                        maxLength={120}
                        value={feedbackTitle}
                        onChange={(event) => setFeedbackTitle(event.target.value)}
                        placeholder={
                          feedbackKind === 'bug'
                            ? 'Queue stopped updating'
                            : 'Sleep timer for Discord'
                        }
                      />
                    </label>
                    <label className="feedback-field">
                      <span>Details</span>
                      <textarea
                        required
                        rows={5}
                        maxLength={4000}
                        value={feedbackBody}
                        onChange={(event) => setFeedbackBody(event.target.value)}
                        placeholder="Add the steps, what you saw, and anything else that helps."
                      />
                    </label>
                    <label className="feedback-field">
                      <span>
                        Email <em>optional</em>
                      </span>
                      <input
                        type="email"
                        value={feedbackEmail}
                        onChange={(event) => setFeedbackEmail(event.target.value)}
                        placeholder="you@example.com"
                      />
                    </label>

                    {feedbackResult && !feedbackResult.ok ? (
                      <div className="feedback-error">
                        <span>{feedbackResult.message}</span>
                      </div>
                    ) : null}
                  </div>
                )}
              </FramePanel>

              <FrameFooter className="feedback-actions">
                <span className="muted">Shen v{appVersion}</span>
                <div className="feedback-buttons">
                  {feedbackResult?.ok ? (
                    <Button variant="outline" size="sm" onClick={closeFeedback}>
                      Close
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={closeFeedback}
                        disabled={feedbackBusy}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={
                          feedbackBusy || !feedbackTitle.trim() || !feedbackBody.trim()
                        }
                      >
                        {feedbackBusy ? <Ring className="row-loader" /> : null} Send
                      </Button>
                    </>
                  )}
                </div>
              </FrameFooter>
            </Frame>
          </form>
        </div>
      ) : null}

      {importSummary ? (
        <ImportDialog
          summary={importSummary}
          onClose={() => setImportSummary(null)}
          onOpenQueue={() => {
            setImportSummary(null)
            openView('queue')
          }}
          onOpenPlaylist={(id) => {
            setImportSummary(null)
            openPlaylist(id)
          }}
        />
      ) : null}

      {gateTrack ? (
        <DiscordGate
          title={gateTrack.title}
          onClose={() => setGateTrack(null)}
          onDecision={(decision, scope) => {
            const track = gateTrack
            setGateTrack(null)
            if (decision === 'allow') {
              if (scope === 'session') setGateSession(true)
              void startDiscord(track)
            }
          }}
        />
      ) : null}

      <UpdateDialog
        open={updateOpen}
        update={update}
        version={update.version ?? appVersion}
        notes={UPDATE_NOTES}
        onClose={() => setUpdateOpen(false)}
        onCheck={() => void window.shen?.checkForUpdates()}
        onInstall={() => void window.shen?.installUpdate()}
      />

      <Toaster theme={resolvedTheme} />
    </div>
  )
}

function TrackRow({
  track,
  index = 0,
  active,
  playing,
  onPlay,
  onQueue,
  onSave,
  onFavorite,
  favorite,
  onDiscord,
  onRemove,
  removeLabel,
  onAddToPlaylist,
  playlists,
  onReorder,
  discordBusy,
  note
}: {
  track: Track
  index?: number
  active?: boolean
  playing?: boolean
  onPlay: () => void
  onQueue?: () => void
  onSave?: () => void
  onFavorite?: () => void
  favorite?: boolean
  onDiscord?: () => void
  onRemove?: () => void
  removeLabel?: string
  onAddToPlaylist?: (playlistId: string) => void
  playlists?: Playlist[]
  onReorder?: (from: number, to: number) => void
  discordBusy?: boolean
  note?: string
}) {
  const art = coverUrl(track)
  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false)
  const playlistPickerRef = useRef<HTMLSpanElement>(null)
  return (
    <div
      className={`row${active ? ' active' : ''}${playing ? ' playing' : ''}${onReorder ? ' is-sortable' : ''}`}
      onDoubleClick={onPlay}
      style={{ animationDelay: `${Math.min(index, 9) * 18}ms` }}
      draggable={Boolean(onReorder)}
      onDragStart={(event) => {
        if (!onReorder) return
        const grip = (event.target as HTMLElement).closest('.row-grip')
        if (!grip) {
          event.preventDefault()
          return
        }
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', String(index))
        event.currentTarget.classList.add('is-dragging')
      }}
      onDragEnd={(event) => event.currentTarget.classList.remove('is-dragging')}
      onDragOver={(event) => {
        if (!onReorder) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(event) => {
        if (!onReorder) return
        event.preventDefault()
        const from = Number(event.dataTransfer.getData('text/plain'))
        if (Number.isFinite(from) && from !== index) onReorder(from, index)
      }}
    >
      {onReorder ? (
        <span
          className="row-grip"
          title="Drag to reorder"
          aria-hidden="true"
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => event.stopPropagation()}
        >
          <GripVertical size={13} />
        </span>
      ) : null}
      <TrackHoverCard
        title={track.title}
        detail={track.duration ? formatDuration(track.duration) : track.durationRaw || 'Live'}
        description={`${track.artist || 'Unknown artist'}${note ? ` · ${note}` : ''}${active ? ' · Playing now' : ''}`}
      >
        {art ? (
          <img className="thumb" src={art} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
        ) : (
          <div className="thumb" />
        )}
      </TrackHoverCard>
      <div className="meta" onClick={onPlay} style={{ cursor: 'pointer' }}>
        <div className="title">
          {playing ? (
            <span className="eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : null}
          {track.title}
        </div>
        <div className="sub">{track.artist || 'Unknown artist'}</div>
      </div>
      {note ? <span className="row-note">{note}</span> : null}
      <span className="dur">
        {track.duration ? formatDuration(track.duration) : track.durationRaw || ''}
      </span>
      <div
        className="actions"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button className="btn link" onClick={onPlay} title="Play">
          <Play size={14} />
        </button>
        {onQueue ? (
          <button className="btn link" onClick={onQueue} title="Add to queue">
            <Plus size={14} />
          </button>
        ) : null}
        {onSave ? (
          <button className="btn link" onClick={onSave} title="Save to library">
            <LibraryBig size={14} />
          </button>
        ) : null}
        {onFavorite ? (
          <button
            className={`btn link${favorite ? ' favorite' : ''}`}
            onClick={onFavorite}
            title={favorite ? 'Remove favorite' : 'Favorite'}
          >
            <Heart size={14} fill={favorite ? 'currentColor' : 'none'} />
          </button>
        ) : null}
        {onAddToPlaylist && playlists && playlists.length > 0 ? (
          <span className="row-playlist-picker" ref={playlistPickerRef}>
            <button
              type="button"
              className={`btn link${playlistMenuOpen ? ' is-open' : ''}`}
              onClick={() => setPlaylistMenuOpen((value) => !value)}
              title="Add to playlist"
              aria-haspopup="menu"
              aria-expanded={playlistMenuOpen}
            >
              <ListMusic size={14} />
            </button>
            <AnchoredMenu
              open={playlistMenuOpen}
              anchorRef={playlistPickerRef}
              placement="bottom-start"
              label="Add to playlist"
              onClose={() => setPlaylistMenuOpen(false)}
              className="reui-menu--playlist"
            >
              <div className="reui-menu-label">Add to playlist</div>
              {playlists.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="menuitem"
                  className="reui-menu-item reui-menu-item--playlist"
                  onClick={() => {
                    setPlaylistMenuOpen(false)
                    onAddToPlaylist(p.id)
                  }}
                >
                  <PlaylistCover playlist={p} size="xs" />
                  <span className="reui-menu-copy">
                    <span className="reui-menu-item-name">{p.name}</span>
                    <small>{p.tracks.length} tracks</small>
                  </span>
                </button>
              ))}
            </AnchoredMenu>
          </span>
        ) : null}
        {onDiscord ? (
          <FoldSend
            disabled={discordBusy}
            label="Send"
            onSend={async () => {
              onDiscord()
              await new Promise((resolve) => window.setTimeout(resolve, 900))
            }}
          />
        ) : null}
        {onRemove ? (
          <button className="btn link danger" onClick={onRemove} title={removeLabel ?? 'Remove'}>
            <Trash2 size={14} />
          </button>
        ) : null}
      </div>
    </div>
  )
}

function NowPlaying({
  current,
  playing,
  status,
  pingSamples,
  relatedTracks,
  background,
  onPlay,
  onSkip,
  onStop,
  onVolume,
  onFindMusic,
  onOpenQueue
}: {
  current: Track | null
  playing: boolean
  status: Status | null
  pingSamples: { at: number; ms: number }[]
  relatedTracks?: Track[]
  background: 'aurora' | 'halftone'
  onPlay: (track: Track) => void
  onSkip: () => void
  onStop: () => void
  onVolume: (volume: number) => void
  onFindMusic: () => void
  onOpenQueue: () => void
}) {
  // A local browser track only counts while it is actually playing; once the
  // Discord queue takes over, the card follows the server's current track.
  const localPlaying = Boolean(current) && playing
  const track = localPlaying ? current : status?.nowPlaying ?? current ?? null
  const source = localPlaying
    ? 'Browser'
    : status?.nowPlaying
      ? 'Discord'
      : current
        ? 'Browser'
        : 'Discord'
  const lastPing = pingSamples[pingSamples.length - 1]?.ms ?? null
  const online = Boolean(status?.botReady)

  // Latency bars share the Status tab's slot count so both views read the same.
  const recentPings = pingSamples.slice(-SPIKE_SLOTS).map((sample) => sample.ms)
  const pingBars = [
    ...Array.from({ length: Math.max(0, SPIKE_SLOTS - recentPings.length) }, () => 0),
    ...recentPings
  ]
  const pingMin = recentPings.length ? Math.min(...recentPings) : null
  const pingMax = recentPings.length ? Math.max(...recentPings) : null


  return (
    <div className="now-tab">
      <div className={`now-ambient${background === 'halftone' ? ' is-halftone' : ''}`} aria-hidden="true">
        {coverUrl(track) ? (
          <img className="now-ambient-cover" src={coverUrl(track) ?? undefined} alt="" />
        ) : null}
        {background === 'halftone' ? (
          <HalftoneFlow className="now-flow" speed={0.7} opacity={0.9} />
        ) : (
          <SoftAurora
            speed={3}
            scale={0.1}
            brightness={1.35}
            color1="#ffffff"
            color2="#ffffff"
            bandHeight={0}
            bandSpread={1}
            enableMouseInteraction
            mouseInfluence={0}
            spectrum={1}
            colorSpeed={1}
            noiseFrequency={2.5}
            noiseAmplitude={0}
            tilt={0}
            octaveDecay={0}
            layerOffset={0}
            clickPulse={false}
            intro
            lightMode={false}
          />
        )}
        <div className="now-veil" />
      </div>

      <div className="now-inner">
﻿        {track ? (
          <div className="now-card">
            {coverUrl(track) ? (
              <div
                className="now-cover"
                style={{
                  backgroundImage: `url(${heroCoverUrl(track) ?? coverUrl(track)})`
                }}
              >
                <img
                  src={heroCoverUrl(track) ?? undefined}
                  alt=""
                  onError={(e) => {
                    const img = e.currentTarget
                    const fallback = coverUrl(track)
                    if (fallback && !img.src.endsWith(fallback)) img.src = fallback
                    else img.style.visibility = 'hidden'
                  }}
                />
              </div>
            ) : (
              <div className="now-cover now-cover--empty" />
            )}
            <div>
              <div className="pill">{source}</div>
              <h2>{track.title}</h2>
              <div className="muted">
                {track.artist || 'Unknown artist'}
                {track.duration ? ` · ${formatDuration(track.duration)}` : ''}
              </div>
              <div className="button-row">
                <button className="btn primary" onClick={() => onPlay(track)}>
                  <Play size={14} /> {playing && current ? 'Playing' : 'Play here'}
                </button>
                <button className="btn" onClick={onSkip}>
                  <SkipForward size={14} /> Skip in Discord
                </button>
                <button className="btn" onClick={onStop}>
                  <Square size={13} /> Stop Discord
                </button>
              </div>
            </div>
          </div>
        ) : (
          <StackedEmptyState
            icon={SearchIcon}
            title="Nothing is playing"
            description="Search for a song or pick a track from your queue and Shen will start it here."
            className="now-empty"
            actions={
              <>
                <button type="button" className="se-btn se-btn--blue" onClick={onFindMusic}>
                  <SearchIcon size={14} strokeWidth={2.5} /> Find music
                </button>
                <button type="button" className="se-btn se-btn--ghost" onClick={onOpenQueue}>
                  Open queue
                </button>
              </>
            }
          />
        )}

        {track && relatedTracks && relatedTracks.length > 0 ? (
          <div className="now-related">
            <div className="now-related-title">Related songs</div>
            <div className="now-related-list">
              {relatedTracks.map((item) => (
                <div className="now-related-row" key={item.id ?? item.title}>
                  {coverUrl(item) ? (
                    <img src={coverUrl(item) ?? undefined} alt="" />
                  ) : (
                    <div className="now-related-cover" />
                  )}
                  <div className="now-related-meta">
                    <div className="now-related-name">{item.title}</div>
                    <div className="now-related-artist">{item.artist || 'Unknown artist'}</div>
                  </div>
                  <button className="btn small" onClick={() => onPlay(item)}>
                    <Play size={12} /> Play here
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function updateMessage(status: UpdateStatus): { title: string; body: string } {
  switch (status.state) {
    case 'dev':
      return {
        title: 'Updates are checked in the packaged app',
        body: 'Update checks run in the installed app.'
      }
    case 'checking':
      return { title: 'Checking for updates…', body: 'Looking at the latest GitHub release.' }
    case 'available':
      return {
        title: `Shen ${status.version} is available`,
        body: 'Downloading in the background.'
      }
    case 'downloading':
      return {
        title: `Downloading ${status.version ? `Shen ${status.version}` : 'update'}`,
        body: `${status.percent ?? 0}% complete.`
      }
    case 'downloaded':
      return {
        title: 'Update ready to install',
        body: `Shen ${status.version} installs the next time you quit.`
      }
    case 'error':
      return {
        title: 'Update check failed',
        body:
          status.message && status.message.length <= 140
            ? status.message
            : 'Could not check for updates. Try again in a minute.'
      }
    default:
      return { title: 'Shen is up to date', body: 'You are on the latest version.' }
  }
}

// One face for the time of day plus a seasonal or holiday mark, so the home
// greeting stays current without anyone touching the copy each December.
function greetingEmoji(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const face = hour < 5 ? '🌙' : hour < 12 ? '☀️' : hour < 17 ? '😄' : hour < 22 ? '😌' : '🌙'
  const seasonal =
    month === 12 && day >= 24 && day <= 26
      ? '🎄'
      : (month === 12 && day === 31) || (month === 1 && day === 1)
        ? '🎉'
        : month === 10 && day === 31
          ? '🎃'
          : month === 2 && day === 14
            ? '💘'
            : month === 12 || month === 1 || month === 2
              ? '❄️'
              : month >= 3 && month <= 5
                ? '🌸'
                : month >= 6 && month <= 8
                  ? '☀️'
                  : '🍂'
  return face === seasonal ? face : `${face} ${seasonal}`
}

function formatSpan(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m`
  return `${total}s`
}

function relativePlayedAt(timestamp?: number): string {
  if (!timestamp) return ''
  const diff = Date.now() - timestamp
  const minute = 60_000
  const hour = 3_600_000
  const day = 86_400_000
  if (diff < minute) return 'now'
  if (diff < hour) return `${Math.floor(diff / minute)}m`
  if (diff < day) return `${Math.floor(diff / hour)}h`
  if (diff < day * 30) return `${Math.floor(diff / day)}d`
  if (diff < day * 365) return `${Math.floor(diff / (day * 30))}mo`
  return `${Math.floor(diff / (day * 365))}y`
}

function formatPlayedAt(timestamp?: number): string {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const now = new Date()
  const startOf = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const dayDiff = Math.round((startOf(now) - startOf(date)) / 86_400_000)
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  if (dayDiff === 0) return `Today · ${time}`
  if (dayDiff === 1) return `Yesterday · ${time}`
  return `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${time}`
}

// One stray sample shouldn't flatten the rest of a chart: when the maximum is
// far above the typical value, scale to the median and let outliers clamp.
function PingChart({
  samples,
  tone = 'green',
  compact = false
}: {
  samples: { at: number; ms: number }[]
  tone?: 'green' | 'red' | 'neutral'
  compact?: boolean
}) {
  if (samples.length === 0) {
    return <div className="spark-blank small">Measuring latency…</div>
  }
  const values = samples.map((sample) => sample.ms)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const ceiling = Math.max(max, 1)
  const slots: ({ at: number; ms: number } | null)[] = [
    ...Array.from({ length: Math.max(0, SPIKE_SLOTS - samples.length) }, () => null),
    ...samples.slice(-SPIKE_SLOTS)
  ]
  return (
    <>
      <div className={`spikes conn-spikes ${tone}`} aria-hidden="true">
        {slots.map((sample, index) =>
          sample ? (
            <span
              key={`slot-${index}`}
              className={`spike${index === slots.length - 1 ? ' last' : ''}`}
              style={{
                height: `${Math.max(6, Math.min(100, (sample.ms / ceiling) * 100))}%`
              }}
              title={`${sample.ms} ms`}
            />
          ) : (
            <span
              key={`slot-${index}`}
              className="spike placeholder"
              style={{ height: '2px' }}
            />
          )
        )}
      </div>
      {compact ? null : (
        <div className="spark-foot">
          <span>min {min} ms</span>
          <span>max {max} ms</span>
          <span>now {values[values.length - 1]} ms</span>
        </div>
      )}
    </>
  )
}

function StatArt({ covers, fallback }: { covers: string[]; fallback: ReactNode }) {
  if (covers.length === 0) return <span className="stat-art is-empty">{fallback}</span>
  return (
    <span className={`stat-art count-${Math.min(covers.length, 4)}`} aria-hidden="true">
      {covers.slice(0, 4).map((src) => (
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.visibility = 'hidden'
          }}
        />
      ))}
    </span>
  )
}

function StatusSkeleton() {
  const bars = (row: number) =>
    Array.from({ length: SPIKE_SLOTS }, (_, index) => 24 + ((index * 17 + row * 29) % 66))
  return (
    <div className="status-skeleton" aria-busy="true" aria-label="Loading status">
      <div className="status-conn-card">
        <div className="msc status-skel-card">
          <div className="msc-head">
            <div className="msc-heading">
              <div className="skeleton skeleton-line" style={{ width: 96 }} />
              <div
                className="skeleton skeleton-line short"
                style={{ width: 146, marginTop: 8 }}
              />
            </div>
            <div className="skeleton status-skel-icon" />
          </div>
          <div className="msc-value status-skel-value">
            <div className="skeleton skeleton-line" style={{ width: 122, height: 32 }} />
            <div className="skeleton skeleton-line" style={{ width: 26 }} />
          </div>
          <div className="msc-bars status-skel-bars" aria-hidden="true">
            {bars(1).map((height, index) => (
              <span key={index} className="skeleton" style={{ height: `${height}%` }} />
            ))}
          </div>
          <div className="msc-foot">
            <div className="skeleton skeleton-line" style={{ width: 68 }} />
            <div className="skeleton skeleton-line" style={{ width: 58 }} />
            <div className="skeleton skeleton-line" style={{ width: 52 }} />
          </div>
        </div>
        <div className="status-conn-meta status-skel-meta">
          <div className="status-skel-people">
            <div className="skeleton status-skel-avatar" />
            <div className="skeleton status-skel-avatar status-skel-avatar--back" />
            <div className="status-skel-lines">
              <div className="skeleton skeleton-line" style={{ width: 88 }} />
              <div className="skeleton skeleton-line short" style={{ width: 64 }} />
            </div>
          </div>
          <div className="status-skel-lines is-right">
            <div className="skeleton skeleton-line" style={{ width: 98 }} />
            <div className="skeleton skeleton-line short" style={{ width: 66 }} />
          </div>
        </div>
      </div>

      <div className="status-skel-vitals" aria-hidden="true">
        <div className="status-skel-vitals-copy">
          <div className="skeleton skeleton-line" style={{ width: 118, height: 12 }} />
          <div className="status-skel-vitals-stats">
            {[0, 1].map((row) => (
              <div className="status-skel-stat" key={row}>
                <span className="skeleton status-skel-dot" />
                <div className="status-skel-lines">
                  <div
                    className="skeleton skeleton-line"
                    style={{ width: row === 0 ? 92 : 78 }}
                  />
                  <div className="skeleton skeleton-line short" style={{ width: 48 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="status-skel-rings">
          <span className="status-skel-ring is-outer" />
          <span className="status-skel-ring is-mid" />
          <span className="status-skel-ring is-inner" />
          <span className="skeleton status-skel-hub" />
        </div>
      </div>

      <div className="spark-grid">
        {[0, 1, 2, 3].map((card) => (
          <div className="msc status-skel-card" key={card}>
            <div className="msc-head">
              <div className="msc-heading">
                <div className="skeleton skeleton-line" style={{ width: 72 + card * 8 }} />
                <div
                  className="skeleton skeleton-line short"
                  style={{ width: 112 + card * 4, marginTop: 8 }}
                />
              </div>
              <div className="skeleton status-skel-icon" />
            </div>
            <div className="msc-value status-skel-value">
              <div
                className="skeleton skeleton-line"
                style={{ width: 88 + card * 9, height: 30 }}
              />
              <div className="skeleton skeleton-line" style={{ width: 22 }} />
            </div>
            <div className="msc-bars status-skel-bars" aria-hidden="true">
              {bars(card + 2).map((height, index) => (
                <span key={index} className="skeleton" style={{ height: `${height}%` }} />
              ))}
            </div>
            <div className="msc-foot">
              <div className="skeleton skeleton-line" style={{ width: 62 }} />
              <div className="skeleton skeleton-line" style={{ width: 54 }} />
              <div className="skeleton skeleton-line" style={{ width: 46 }} />
            </div>
          </div>
        ))}
      </div>

      <div className="nf-foot status-skel-foot">
        <div className="skeleton skeleton-line" style={{ width: 186 }} />
        <div className="skeleton status-skel-button" />
      </div>
    </div>
  )
}

function MetricStepsCard({
  label,
  metric,
  tone = 'neutral',
  icon,
  minutes
}: {
  label: string
  metric: NfMetric | null
  tone?: 'green' | 'red' | 'neutral'
  icon: ReactNode
  minutes: number
}) {
  if (!metric || metric.points.length === 0) {
    return (
      <div className="msc">
        <div className="msc-head">
          <div className="msc-heading">
            <h2 className="msc-title">{label}</h2>
            <p className="msc-sub">Last {minutes} minutes</p>
          </div>
          <div className={`msc-icon ${tone}`}>{icon}</div>
        </div>
        <div className="spark-blank">No samples in this window</div>
      </div>
    )
  }

  const values = metric.points.map((point) => point.v)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const last = values[values.length - 1]
  const unit = metric.unit === 'pct' ? '%' : metric.unit

  // Resample to a fixed bar count so every card has the same rhythm. Averages
  // keep the bars from getting jagged when the raw window has uneven spacing.
  const BAR_COUNT = SPIKE_SLOTS
  const bars = Array.from({ length: BAR_COUNT }, (_, index) => {
    const start = Math.floor((index * metric.points.length) / BAR_COUNT)
    const end = Math.max(
      start + 1,
      Math.floor(((index + 1) * metric.points.length) / BAR_COUNT)
    )
    const slice = metric.points.slice(start, end)
    return slice.reduce((total, point) => total + point.v, 0) / slice.length
  })

  const fmt = (value: number) => {
    if (Math.abs(value) >= 100) return value.toFixed(0)
    if (Math.abs(value) >= 10) return value.toFixed(1).replace(/\.0$/, '')
    return value.toFixed(2).replace(/\.?0+$/, '')
  }
  const precision = Math.abs(last) >= 100 ? 0 : Math.abs(last) >= 10 ? 1 : 2

  return (
    <MinimalStepsCard
      title={label}
      subtitle={`Last ${minutes} minutes`}
      value={last}
      unit={unit}
      precision={precision}
      icon={icon}
      data={bars}
      tone={tone}
      footer={
        <>
          <span>
            min {fmt(min)}
            {unit}
          </span>
          <span>
            max {fmt(max)}
            {unit}
          </span>
          <span>{metric.points.length} pts</span>
        </>
      }
    />
  )
}
