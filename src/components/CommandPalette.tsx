import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import {
  ArrowRight,
  CornerDownLeft,
  History,
  LibraryBig,
  Route,
  Search,
  SearchX,
  SquareTerminal,
  TrendingUp,
  X,
} from 'lucide-react'
import { CATEGORY_MAP, RESOURCES, searchResources } from '../data/resources'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { ViewId } from '../lib/router'
import { cn } from '../lib/utils'
import { ResourceIcon } from './ResourceIcon'

const HOT_SEARCHES = ['React', 'Next.js', 'Vue 3', 'TypeScript', 'FastAPI', 'Gin', 'Spring Boot', 'Docker']

const QUICK_LINKS: Array<{ view: ViewId; label: string; desc: string; icon: typeof LibraryBig }> = [
  { view: 'docs', label: '全部文档', desc: `${RESOURCES.length} 个精选资源`, icon: LibraryBig },
  { view: 'roadmap', label: '学习路线', desc: '22 步全栈进阶清单', icon: Route },
  { view: 'cheatsheet', label: '命令速查', desc: '常用命令一键复制', icon: SquareTerminal },
]

interface CommandPaletteProps {
  seed: string
  onClose: () => void
  onNavigate: (view: ViewId) => void
}

export function CommandPalette({ seed, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState(seed)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recent, setRecent] = useLocalStorage<string[]>('stackindex-recent-searches', [])
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => searchResources(query, 8), [query])
  const trimmedQuery = query.trim()
  const safeIndex = results.length > 0 ? Math.min(activeIndex, results.length - 1) : -1

  // The palette is mounted fresh on every open (keyed by the parent), so focus
  // hand-off and the Escape listener only need to run on mount.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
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
    if (safeIndex < 0) return
    const node = document.getElementById(`palette-option-${safeIndex}`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [safeIndex])

  const remember = (term: string) => {
    const value = term.trim()
    if (!value) return
    setRecent((previous) => {
      const next = [value, ...previous.filter((item) => item.toLowerCase() !== value.toLowerCase())]
      return next.slice(0, 5)
    })
  }

  const openResource = (id: string) => {
    const resource = RESOURCES.find((item) => item.id === id)
    if (!resource) return
    remember(trimmedQuery || resource.name)
    window.open(resource.url, '_blank', 'noopener,noreferrer')
    onClose()
  }

  const goToView = (view: ViewId) => {
    onClose()
    onNavigate(view)
  }

  const applySearch = (term: string) => {
    setQuery(term)
    setActiveIndex(0)
    inputRef.current?.focus()
  }

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'ArrowDown') {
      if (results.length === 0) return
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      if (results.length === 0) return
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      if (safeIndex < 0) return
      event.preventDefault()
      openResource(results[safeIndex].id)
    }
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="搜索技术文档"
      >
        <div className="palette__search">
          <Search size={20} strokeWidth={2.1} className="palette__search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="搜索文档、框架或技术域，如 React、FastAPI、Spring Boot…"
            role="combobox"
            aria-expanded={trimmedQuery.length > 0}
            aria-controls="palette-results"
            aria-autocomplete="list"
            aria-activedescendant={safeIndex >= 0 ? `palette-option-${safeIndex}` : undefined}
            aria-label="搜索技术文档"
            spellCheck={false}
            autoComplete="off"
          />
          {query ? (
            <button
              type="button"
              className="palette__clear"
              aria-label="清空搜索词"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
                inputRef.current?.focus()
              }}
            >
              <X size={16} strokeWidth={2.2} />
            </button>
          ) : null}
          <kbd className="palette__esc">ESC</kbd>
        </div>

        <div className="palette__body" ref={listRef}>
          {trimmedQuery ? (
            results.length > 0 ? (
              <>
                <div className="palette__section-head">
                  <span>搜索结果</span>
                  <em>{results.length} 个匹配</em>
                </div>
                <div className="palette__results" id="palette-results" role="listbox" aria-label="搜索结果">
                  {results.map((resource, index) => {
                    const category = CATEGORY_MAP[resource.category]
                    const active = index === safeIndex
                    return (
                      <a
                        key={resource.id}
                        id={`palette-option-${index}`}
                        role="option"
                        aria-selected={active}
                        className={cn('palette-result', active && 'is-active')}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseMove={() => setActiveIndex(index)}
                        onClick={() => {
                          remember(trimmedQuery)
                          onClose()
                        }}
                      >
                        <ResourceIcon resource={resource} size="sm" />
                        <span className="palette-result__text">
                          <span className="palette-result__title">
                            {resource.name}
                            {resource.cn && <i className="palette-result__cn">中文</i>}
                          </span>
                          <span className="palette-result__desc">{resource.desc}</span>
                        </span>
                        <span className="palette-result__meta">
                          <i style={{ background: category.color }} />
                          {category.short}
                        </span>
                        <CornerDownLeft
                          size={15}
                          strokeWidth={2}
                          className="palette-result__enter"
                          aria-hidden="true"
                        />
                      </a>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="palette-empty" id="palette-results" role="listbox" aria-label="搜索结果">
                <span className="palette-empty__icon">
                  <SearchX size={24} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <strong>没有找到「{trimmedQuery}」</strong>
                <p>试试更短的关键词，或直接搜索技术名。</p>
                <div className="palette__chips">
                  {['React', 'Python', 'Go', 'Java', 'Spring Boot'].map((term) => (
                    <button type="button" key={term} className="chip" onClick={() => applySearch(term)}>
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : (
            <>
              {recent.length > 0 && (
                <div className="palette__section">
                  <div className="palette__section-head">
                    <span>
                      <History size={13} strokeWidth={2.2} aria-hidden="true" />
                      最近搜索
                    </span>
                    <button type="button" className="palette__clear-recent" onClick={() => setRecent([])}>
                      清除
                    </button>
                  </div>
                  <div className="palette__chips">
                    {recent.map((term) => (
                      <button type="button" key={term} className="chip chip--recent" onClick={() => applySearch(term)}>
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="palette__section">
                <div className="palette__section-head">
                  <span>
                    <TrendingUp size={13} strokeWidth={2.2} aria-hidden="true" />
                    热门搜索
                  </span>
                  <em>点击即刻筛选</em>
                </div>
                <div className="palette__chips">
                  {HOT_SEARCHES.map((term) => (
                    <button type="button" key={term} className="chip" onClick={() => applySearch(term)}>
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="palette__section">
                <div className="palette__section-head">
                  <span>快速前往</span>
                </div>
                <div className="palette__quick">
                  {QUICK_LINKS.map((link) => {
                    const Icon = link.icon
                    return (
                      <button type="button" key={link.view} className="quick-link" onClick={() => goToView(link.view)}>
                        <span className="quick-link__icon">
                          <Icon size={18} strokeWidth={2} aria-hidden="true" />
                        </span>
                        <span className="quick-link__text">
                          <strong>{link.label}</strong>
                          <small>{link.desc}</small>
                        </span>
                        <ArrowRight size={15} strokeWidth={2} className="quick-link__arrow" aria-hidden="true" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="palette__foot">
          <div className="palette__hints">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              选择
            </span>
            <span>
              <kbd>↵</kbd>
              打开
            </span>
            <span>
              <kbd>esc</kbd>
              关闭
            </span>
          </div>
          <span className="palette__foot-note">仅索引官方与一手文档</span>
        </div>
      </div>
    </div>
  )
}
