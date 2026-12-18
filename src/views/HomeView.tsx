import { useMemo, useRef, useState } from 'react'
import { Search, SearchX, ShieldCheck, X } from 'lucide-react'
import {
  CATEGORIES,
  CATEGORY_COUNTS,
  CATEGORY_MAP,
  GROUPS,
  RESOURCES,
  TOTAL_RESOURCES,
  type CategoryId,
} from '../data/resources'
import type { CategoryFilter } from '../lib/router'
import { SHORTCUT_LABEL, cn } from '../lib/utils'
import { Hero } from '../components/Hero'
import { ResourceCard } from '../components/ResourceCard'

interface HomeViewProps {
  category: CategoryFilter
  onCategoryChange: (category: CategoryFilter) => void
  favorites: string[]
  onToggleFavorite: (id: string) => void
  onQuickSearch: (term: string) => void
  onOpenSearch: () => void
}

function matchesFilter(resource: (typeof RESOURCES)[number], query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const terms = q.split(/\s+/).filter(Boolean)
  const category = CATEGORY_MAP[resource.category]
  const haystack = [
    resource.name,
    resource.desc,
    resource.tags.join(' '),
    resource.keywords ?? '',
    category.label,
    category.aliases,
  ]
    .join(' ')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}

export function HomeView({
  category,
  onCategoryChange,
  favorites,
  onToggleFavorite,
  onQuickSearch,
  onOpenSearch,
}: HomeViewProps) {
  const [filterQuery, setFilterQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const activeCategory = category === 'all' ? null : CATEGORY_MAP[category]

  const filtered = useMemo(() => {
    const pool =
      category === 'all'
        ? RESOURCES
        : RESOURCES.filter((resource) => resource.category === category)
    return pool.filter((resource) => matchesFilter(resource, filterQuery))
  }, [category, filterQuery])

  const activeLabel = activeCategory?.label ?? '全部文档'
  const activeBlurb =
    activeCategory?.blurb ?? '七大技术域的全部精选文档，按推荐顺序排列；点击卡片直达官方文档。'
  const activeColor = activeCategory?.color ?? 'var(--accent)'

  const selectCategory = (next: CategoryFilter) => {
    setFilterQuery('')
    onCategoryChange(next)
  }

  return (
    <>
      <Hero onQuickSearch={onQuickSearch} onOpenSearch={onOpenSearch} />

      <section className="directory-section" id="directory" aria-labelledby="directory-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__index">01</span>
                INDEX / 文档索引
              </p>
              <h2 id="directory-heading" className="section-title">
                按技术域，找到一手文档
              </h2>
            </div>
            <p className="section-head__note">
              想跨分类找？按 <kbd>{SHORTCUT_LABEL}</kbd> 打开全局搜索
            </p>
          </div>

          <div className="directory-layout">
            <aside className="filter-panel" aria-label="技术域筛选">
              <div className="filter-panel__head">
                <span>技术域</span>
                <span className="filter-panel__total">{String(CATEGORIES.length).padStart(2, '0')}</span>
              </div>

              <nav className="filter-nav" aria-label="按技术域筛选文档">
                <button
                  type="button"
                  className={cn('filter-item', 'filter-item--all', category === 'all' && 'is-active')}
                  aria-current={category === 'all' ? 'true' : undefined}
                  onClick={() => selectCategory('all')}
                >
                  <span className="filter-dot" style={{ background: 'var(--accent)' }} />
                  <span className="filter-label">全部文档</span>
                  <span className="filter-count">{TOTAL_RESOURCES}</span>
                </button>

                {GROUPS.map((group) => (
                  <div className="filter-group" key={group.id}>
                    <p className="filter-group__label">
                      <span>{group.label}</span>
                      <em>{group.en}</em>
                    </p>
                    {CATEGORIES.filter((item) => item.group === group.id).map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className={cn('filter-item', category === item.id && 'is-active')}
                        aria-current={category === item.id ? 'true' : undefined}
                        onClick={() => selectCategory(item.id as CategoryId)}
                      >
                        <span className="filter-dot" style={{ background: item.color }} />
                        <span className="filter-label">{item.label}</span>
                        <span className="filter-count">{CATEGORY_COUNTS[item.id]}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </nav>

              <div className="filter-note">
                <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" />
                <div>
                  <strong>收录原则</strong>
                  <p>只选仍在活跃维护、官方推荐或社区公认的方案。已停止维护的旧技术栈不再列入。</p>
                </div>
              </div>
            </aside>

            <div className="directory-main">
              <div className="mobile-chips" aria-label="技术域快捷筛选">
                <button
                  type="button"
                  className={cn('mobile-chip', category === 'all' && 'is-active')}
                  onClick={() => selectCategory('all')}
                >
                  全部
                  <span>{TOTAL_RESOURCES}</span>
                </button>
                {CATEGORIES.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={cn('mobile-chip', category === item.id && 'is-active')}
                    onClick={() => selectCategory(item.id)}
                  >
                    {item.short}
                    <span>{CATEGORY_COUNTS[item.id]}</span>
                  </button>
                ))}
              </div>

              <div className="directory-toolbar">
                <div className="results-meta">
                  <div className="results-meta__title">
                    <span className="results-dot" style={{ background: activeColor }} aria-hidden="true" />
                    <h3>{activeLabel}</h3>
                    <span className="results-count">
                      {filterQuery.trim() ? `找到 ${filtered.length} 个` : `${filtered.length} 个资源`}
                    </span>
                  </div>
                  <p className="results-meta__desc">{activeBlurb}</p>
                </div>

                <div className="inline-filter">
                  <Search size={16} strokeWidth={2} aria-hidden="true" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={filterQuery}
                    onChange={(event) => setFilterQuery(event.target.value)}
                    placeholder="筛选当前列表…"
                    aria-label="筛选当前文档列表"
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {filterQuery && (
                    <button
                      type="button"
                      className="inline-filter__clear"
                      aria-label="清空当前筛选"
                      onClick={() => {
                        setFilterQuery('')
                        inputRef.current?.focus()
                      }}
                    >
                      <X size={14} strokeWidth={2.4} />
                    </button>
                  )}
                </div>
              </div>

              {filtered.length > 0 ? (
                <div className="resource-grid">
                  {filtered.map((resource, index) => (
                    <ResourceCard
                      key={resource.id}
                      resource={resource}
                      index={index}
                      favorite={favorites.includes(resource.id)}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-state__icon">
                    <SearchX size={26} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3>没有匹配的文档</h3>
                  <p>换个关键词试试，或者清空筛选查看「{activeLabel}」下的全部资源。</p>
                  <button type="button" className="btn btn--dark" onClick={() => setFilterQuery('')}>
                    清空筛选
                  </button>
                </div>
              )}

              <div className="directory-foot">
                <p>
                  没有找到想要的内容？
                  <button type="button" className="text-link" onClick={() => onQuickSearch('')}>
                    打开全局搜索
                  </button>
                </p>
                <span>
                  共 {TOTAL_RESOURCES} 个文档 · {CATEGORIES.length} 个技术域
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
