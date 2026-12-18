import { Heart, Moon, Search, Sun } from 'lucide-react'
import type { Theme } from '../hooks/useTheme'
import type { ViewId } from '../lib/router'
import { SHORTCUT_LABEL, cn } from '../lib/utils'

const NAV_ITEMS: Array<{ id: ViewId; label: string }> = [
  { id: 'docs', label: '文档导航' },
  { id: 'roadmap', label: '学习路线' },
  { id: 'cheatsheet', label: '命令速查' },
]

interface HeaderProps {
  view: ViewId
  favoritesCount: number
  theme: Theme
  onNavigate: (view: ViewId) => void
  onOpenSearch: () => void
  onOpenFavorites: () => void
  onToggleTheme: () => void
}

export function BrandLockup() {
  return (
    <>
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="brand-text">
        <span className="brand-name">栈引</span>
        <span className="brand-sub">STACKINDEX</span>
      </span>
    </>
  )
}

export function Header({
  view,
  favoritesCount,
  theme,
  onNavigate,
  onOpenSearch,
  onOpenFavorites,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('docs')}
          aria-label="栈引 StackIndex — 返回文档导航"
        >
          <BrandLockup />
        </button>

        <nav className="nav-tabs" aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={cn('nav-tab', view === item.id && 'is-active')}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="header-search" onClick={onOpenSearch} aria-label="搜索文档">
            <Search size={16} strokeWidth={2.2} aria-hidden="true" />
            <span className="header-search__label">搜索文档</span>
            <kbd className="header-search__kbd">{SHORTCUT_LABEL}</kbd>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenFavorites}
            aria-label={`打开收藏夹，已收藏 ${favoritesCount} 个文档`}
            title="我的收藏"
          >
            <Heart size={18} strokeWidth={2} />
            {favoritesCount > 0 && <span className="icon-btn__badge">{favoritesCount > 99 ? '99+' : favoritesCount}</span>}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
            title={theme === 'dark' ? '浅色模式' : '深色模式'}
          >
            <span className="theme-icon" key={theme}>
              {theme === 'dark' ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
