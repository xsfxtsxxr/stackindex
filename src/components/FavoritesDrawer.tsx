import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Heart, Trash2, X } from 'lucide-react'
import { CATEGORY_MAP, RESOURCE_MAP, type Resource } from '../data/resources'
import { cn } from '../lib/utils'
import { ResourceIcon } from './ResourceIcon'

interface FavoritesDrawerProps {
  favorites: string[]
  onClose: () => void
  onRemove: (id: string) => void
  onClear: () => void
  onBrowse: () => void
}

export function FavoritesDrawer({ favorites, onClose, onRemove, onClear, onBrowse }: FavoritesDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [confirmingClear, setConfirmingClear] = useState(false)

  const items = favorites
    .map((id) => RESOURCE_MAP[id])
    .filter((resource): resource is Resource => Boolean(resource))

  // Mounted only while open, so focus hand-off and Escape handling run once.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  useEffect(() => {
    if (!confirmingClear) return
    const timer = window.setTimeout(() => setConfirmingClear(false), 3500)
    return () => window.clearTimeout(timer)
  }, [confirmingClear])

  return (
    <div
      className="overlay overlay--drawer"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="favorites-title">
        <header className="drawer__head">
          <div>
            <p className="eyebrow eyebrow--tight">
              <span className="eyebrow__index">MY</span>
              COLLECTION
            </p>
            <h2 id="favorites-title">
              我的收藏
              <span className="drawer__count">{items.length}</span>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-btn icon-btn--plain"
            onClick={onClose}
            aria-label="关闭收藏夹"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </header>

        <div className="drawer__body">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <span className="drawer-empty__icon">
                <Heart size={28} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3>收藏夹还是空的</h3>
              <p>点击任意文档卡片右上角的爱心，把常用文档收进来。收藏只保存在当前浏览器，不会上传。</p>
              <button
                type="button"
                className="btn btn--accent"
                onClick={() => {
                  onClose()
                  onBrowse()
                }}
              >
                去文档库逛逛
                <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ul className="fav-list">
              {items.map((resource) => {
                const category = CATEGORY_MAP[resource.category]
                return (
                  <li className="fav-item" key={resource.id}>
                    <ResourceIcon resource={resource} size="md" />
                    <div className="fav-item__text">
                      <div className="fav-item__title-row">
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                          {resource.name}
                        </a>
                        {resource.cn && <span className="badge badge--cn">中文</span>}
                      </div>
                      <p className="fav-item__meta">
                        <i style={{ background: category.color }} />
                        {category.short} · {resource.tags[0]}
                      </p>
                      <p className="fav-item__desc">{resource.desc}</p>
                    </div>
                    <div className="fav-item__actions">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mini-icon-btn"
                        aria-label={`打开 ${resource.name} 文档`}
                        title="打开文档"
                      >
                        <ArrowUpRight size={16} strokeWidth={2.2} />
                      </a>
                      <button
                        type="button"
                        className="mini-icon-btn mini-icon-btn--danger"
                        onClick={() => onRemove(resource.id)}
                        aria-label={`移除收藏 ${resource.name}`}
                        title="移除收藏"
                      >
                        <Trash2 size={15} strokeWidth={2} />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="drawer__foot">
            <span>已保存在本机浏览器</span>
            <button
              type="button"
              className={cn('drawer__clear', confirmingClear && 'is-confirming')}
              onClick={() => {
                if (confirmingClear) {
                  onClear()
                  setConfirmingClear(false)
                } else {
                  setConfirmingClear(true)
                }
              }}
              onBlur={() => setConfirmingClear(false)}
            >
              {confirmingClear ? '再点一次确认清空' : '清空收藏'}
            </button>
          </footer>
        )}
      </aside>
    </div>
  )
}
