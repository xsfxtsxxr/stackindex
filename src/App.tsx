import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, CheckCircle2 } from 'lucide-react'
import { CommandPalette } from './components/CommandPalette'
import { FavoritesDrawer } from './components/FavoritesDrawer'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { MobileNav } from './components/MobileNav'
import { RESOURCE_MAP, type CategoryId } from './data/resources'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { buildHash, parseHash, type CategoryFilter, type RouteState, type ViewId } from './lib/router'
import { CheatsheetView } from './views/CheatsheetView'
import { HomeView } from './views/HomeView'
import { RoadmapView } from './views/RoadmapView'

type ScrollIntent = 'top' | 'directory' | null

const PAGE_TITLES: Record<ViewId, string> = {
  docs: '栈引 StackIndex — 全栈工程师的现代文档索引',
  roadmap: '学习路线 — 栈引 StackIndex',
  cheatsheet: '命令速查 — 栈引 StackIndex',
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash))
  const routeViewRef = useRef<ViewId>(route.view)
  const pendingScrollRef = useRef<ScrollIntent>(null)

  const [favorites, setFavorites] = useLocalStorage<string[]>('stackindex-favorites', [])
  const { theme, toggleTheme } = useTheme()

  const [palette, setPalette] = useState({ open: false, seed: '', key: 0 })
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const toastTimer = useRef<number | null>(null)
  const [showBackTop, setShowBackTop] = useState(false)

  // ── toast ──────────────────────────────────────────────
  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  // ── routing (hash based, works from file:// too) ───────
  useEffect(() => {
    const applyLocation = (next: RouteState, scroll: ScrollIntent) => {
      const previousView = routeViewRef.current
      routeViewRef.current = next.view
      setRoute(next)

      window.requestAnimationFrame(() => {
        if (scroll === 'top' || (scroll === null && previousView !== next.view)) {
          // Switching views should land at the top immediately; in-view jumps can animate.
          // "instant" is required here: CSS scroll-behavior:smooth would otherwise
          // animate "auto" as well and leave the new view mid-scroll.
          window.scrollTo({ top: 0, behavior: previousView !== next.view ? 'instant' : 'smooth' })
        } else if (scroll === 'directory') {
          document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    }

    const onHashChange = () => {
      const scroll = pendingScrollRef.current
      pendingScrollRef.current = null
      applyLocation(parseHash(window.location.hash), scroll)
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((next: RouteState, scroll: ScrollIntent = null) => {
    const hash = buildHash(next)
    const currentHash = window.location.hash
    const isSameHash = currentHash === hash || (currentHash === '' && hash === '#/docs')

    if (isSameHash) {
      const previousView = routeViewRef.current
      routeViewRef.current = next.view
      setRoute(next)
      window.requestAnimationFrame(() => {
        if (scroll === 'top' || (scroll === null && previousView !== next.view)) {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else if (scroll === 'directory') {
          document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
      return
    }

    pendingScrollRef.current = scroll
    window.location.hash = hash
  }, [])

  const goToView = useCallback(
    (view: ViewId) => {
      navigate({ view, category: 'all' }, 'top')
    },
    [navigate],
  )

  const changeCategory = useCallback(
    (category: CategoryFilter) => {
      navigate({ view: 'docs', category }, null)
    },
    [navigate],
  )

  const openCategoryFromFooter = useCallback(
    (category: CategoryId) => {
      navigate({ view: 'docs', category }, 'directory')
    },
    [navigate],
  )

  useEffect(() => {
    document.title = PAGE_TITLES[route.view]
  }, [route.view])

  // ── overlays ───────────────────────────────────────────
  const openPalette = useCallback((seed = '') => {
    setFavoritesOpen(false)
    setPalette((previous) => ({ open: true, seed, key: previous.key + 1 }))
  }, [])

  const closePalette = useCallback(() => {
    setPalette((previous) => ({ ...previous, open: false }))
  }, [])

  const closeFavorites = useCallback(() => setFavoritesOpen(false), [])

  const openFavorites = useCallback(() => {
    setPalette((previous) => ({ ...previous, open: false }))
    setFavoritesOpen(true)
  }, [])

  const overlayOpen = palette.open || favoritesOpen

  useEffect(() => {
    if (!overlayOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [overlayOpen])

  // Global shortcuts: ⌘K / Ctrl+K / "/" open the command palette.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openPalette('')
        return
      }
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null
        const isTyping =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        if (!isTyping) {
          event.preventDefault()
          openPalette('')
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openPalette])

  // ── favorites ──────────────────────────────────────────
  const toggleFavorite = useCallback(
    (id: string) => {
      const exists = favorites.includes(id)
      setFavorites(exists ? favorites.filter((item) => item !== id) : [...favorites, id])
      showToast(exists ? '已取消收藏' : `已收藏 ${RESOURCE_MAP[id]?.name ?? '文档'}`)
    },
    [favorites, setFavorites, showToast],
  )

  const removeFavorite = useCallback(
    (id: string) => {
      setFavorites(favorites.filter((item) => item !== id))
      showToast('已移出收藏夹')
    },
    [favorites, setFavorites, showToast],
  )

  const clearFavorites = useCallback(() => {
    setFavorites([])
    showToast('收藏夹已清空')
  }, [setFavorites, showToast])

  // Back to top button
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 720)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="app-shell">
      <button
        type="button"
        className="skip-link"
        onClick={() => {
          const main = document.getElementById('main-content')
          main?.focus()
          main?.scrollIntoView({ block: 'start' })
        }}
      >
        跳到主要内容
      </button>

      <Header
        view={route.view}
        favoritesCount={favorites.length}
        theme={theme}
        onNavigate={goToView}
        onOpenSearch={() => openPalette('')}
        onOpenFavorites={openFavorites}
        onToggleTheme={toggleTheme}
      />

      <main id="main-content" tabIndex={-1}>
        {route.view === 'docs' && (
          <HomeView
            category={route.category}
            onCategoryChange={changeCategory}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onQuickSearch={openPalette}
            onOpenSearch={() => openPalette('')}
          />
        )}
        {route.view === 'roadmap' && <RoadmapView onNavigate={goToView} onToast={showToast} />}
        {route.view === 'cheatsheet' && <CheatsheetView onNavigate={goToView} onToast={showToast} />}
      </main>

      <Footer onNavigate={goToView} onOpenCategory={openCategoryFromFooter} />

      <MobileNav
        view={route.view}
        favoritesCount={favorites.length}
        onNavigate={goToView}
        onOpenFavorites={openFavorites}
      />

      <button
        type="button"
        className={`back-top${showBackTop ? ' is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="回到页面顶部"
        tabIndex={showBackTop ? 0 : -1}
      >
        <ArrowUp size={18} strokeWidth={2.2} />
      </button>

      {palette.open && (
        <CommandPalette
          key={palette.key}
          seed={palette.seed}
          onClose={closePalette}
          onNavigate={goToView}
        />
      )}

      {favoritesOpen && (
        <FavoritesDrawer
          favorites={favorites}
          onClose={closeFavorites}
          onRemove={removeFavorite}
          onClear={clearFavorites}
          onBrowse={() => goToView('docs')}
        />
      )}

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  )
}
