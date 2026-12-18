import { Heart, LibraryBig, Route, SquareTerminal } from 'lucide-react'
import type { ViewId } from '../lib/router'
import { cn } from '../lib/utils'

interface MobileNavProps {
  view: ViewId
  favoritesCount: number
  onNavigate: (view: ViewId) => void
  onOpenFavorites: () => void
}

const ITEMS: Array<{ id: ViewId; label: string; icon: typeof LibraryBig }> = [
  { id: 'docs', label: '文档', icon: LibraryBig },
  { id: 'roadmap', label: '路线', icon: Route },
  { id: 'cheatsheet', label: '速查', icon: SquareTerminal },
]

export function MobileNav({ view, favoritesCount, onNavigate, onOpenFavorites }: MobileNavProps) {
  return (
    <nav className="mobile-nav" aria-label="移动端主导航">
      {ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <button
            type="button"
            key={item.id}
            className={cn('mobile-nav__item', view === item.id && 'is-active')}
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon size={20} strokeWidth={2} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        )
      })}
      <button type="button" className="mobile-nav__item" onClick={onOpenFavorites}>
        <span className="mobile-nav__icon-wrap">
          <Heart size={20} strokeWidth={2} aria-hidden="true" />
          {favoritesCount > 0 && <i className="mobile-nav__badge">{favoritesCount > 99 ? '99+' : favoritesCount}</i>}
        </span>
        <span>收藏</span>
      </button>
    </nav>
  )
}
