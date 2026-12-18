import { Search } from 'lucide-react'
import { CATEGORIES, RESOURCE_MAP, TOTAL_RESOURCES } from '../data/resources'
import { SHORTCUT_LABEL } from '../lib/utils'
import { ResourceIcon } from './ResourceIcon'

const QUICK_SEARCHES = ['React', 'Next.js', 'Vue 3', 'FastAPI', 'Go', 'Spring Boot']

const SIGNAL_ROWS = [
  { id: 'react', tag: 'UI 库 · Hooks', score: '98' },
  { id: 'zustand', tag: '状态管理 · 轻量', score: '95' },
  { id: 'tanstack-query', tag: '数据请求 · 缓存', score: '92' },
]

const TICKER: Array<{ label: string; tone: 'front' | 'back' | 'ops' }> = [
  { label: 'React', tone: 'front' },
  { label: 'Next.js', tone: 'front' },
  { label: 'Vue', tone: 'front' },
  { label: 'Nuxt', tone: 'front' },
  { label: 'TypeScript', tone: 'front' },
  { label: 'Vite', tone: 'front' },
  { label: 'TanStack Query', tone: 'front' },
  { label: 'Tailwind CSS', tone: 'front' },
  { label: 'FastAPI', tone: 'back' },
  { label: 'Pydantic', tone: 'back' },
  { label: 'uv', tone: 'back' },
  { label: 'Gin', tone: 'back' },
  { label: 'GORM', tone: 'back' },
  { label: 'Kratos', tone: 'back' },
  { label: 'Spring Boot', tone: 'back' },
  { label: 'Spring AI', tone: 'back' },
  { label: 'Quarkus', tone: 'back' },
  { label: 'PostgreSQL', tone: 'ops' },
  { label: 'Redis', tone: 'ops' },
  { label: 'Docker', tone: 'ops' },
  { label: 'Kubernetes', tone: 'ops' },
  { label: 'OpenTelemetry', tone: 'ops' },
]

interface HeroProps {
  onQuickSearch: (term: string) => void
  onOpenSearch: () => void
}

function TickerGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className="hero-ticker__group" aria-hidden={duplicate || undefined}>
      {TICKER.map((item) => (
        <span className="hero-ticker__item" key={item.label}>
          <i className={`ticker-dot ticker-dot--${item.tone}`} />
          {item.label}
        </span>
      ))}
    </div>
  )
}

export function Hero({ onQuickSearch, onOpenSearch }: HeroProps) {
  const signalRows = SIGNAL_ROWS.map((row) => ({ ...row, resource: RESOURCE_MAP[row.id] }))

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__glow hero__glow--a" aria-hidden="true" />
      <div className="hero__glow hero__glow--b" aria-hidden="true" />

      <div className="hero__main">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="live-dot" aria-hidden="true" />
            MODERN DOCS INDEX
            <span className="hero__eyebrow-sep">/</span>
            2026
          </p>

          <h1 id="hero-heading" className="hero__title">
            查文档，
            <br />
            别再翻<span className="hero__accent">收藏夹</span>。
          </h1>

          <p className="hero__lead">
            为全栈工程师准备的现代技术文档索引。只收录仍在活跃演进的官方文档与社区首选方案，
            从 React、Vue 到 Python、Go、Java、Node.js，一次搜索直达一手资料。
          </p>

          <button type="button" className="hero-search" onClick={onOpenSearch}>
            <Search size={20} strokeWidth={2.2} aria-hidden="true" />
            <span className="hero-search__text">搜索 React、FastAPI、Go、Spring Boot…</span>
            <kbd className="hero-search__kbd">{SHORTCUT_LABEL}</kbd>
          </button>

          <div className="hero__chips" aria-label="热门搜索">
            <span className="hero__chips-label">试试</span>
            {QUICK_SEARCHES.map((term) => (
              <button type="button" key={term} className="chip" onClick={() => onQuickSearch(term)}>
                {term}
              </button>
            ))}
          </div>

          <dl className="hero__stats">
            <div>
              <dt>技术域</dt>
              <dd>{String(CATEGORIES.length).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>精选文档</dt>
              <dd>{TOTAL_RESOURCES}</dd>
            </div>
            <div>
              <dt>一手来源</dt>
              <dd>100%</dd>
            </div>
          </dl>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="signal-wrap">
            <span className="float-chip float-chip--vue">
              <i style={{ background: '#42b883' }} />
              Vue
            </span>
            <span className="float-chip float-chip--ts">
              <i style={{ background: '#3178c6' }} />
              TypeScript
            </span>
            <span className="float-chip float-chip--go">
              <i style={{ background: '#00add8' }} />
              Go
            </span>

            <div className="signal-panel">
              <div className="signal-panel__head">
                <span className="signal-panel__label">
                  <span className="live-dot" />
                  LIVE INDEX
                </span>
                <span className="signal-panel__rev">REV. 2026.12</span>
              </div>

              <div className="signal-panel__query">
                <Search size={15} strokeWidth={2.2} />
                <span>react state</span>
                <i className="signal-caret" />
              </div>

              <div className="signal-panel__meta">
                <span>3 个匹配结果</span>
                <span>0.018s</span>
              </div>

              <div className="signal-panel__results">
                {signalRows.map((row) => (
                  <div className="signal-row" key={row.id}>
                    <ResourceIcon resource={row.resource} size="sm" />
                    <div className="signal-row__text">
                      <strong>{row.resource.name}</strong>
                      <small>{row.tag}</small>
                    </div>
                    <span className="signal-row__score">{row.score}</span>
                  </div>
                ))}
              </div>

              <div className="signal-panel__foot">
                <span>
                  <b>{String(CATEGORIES.length).padStart(2, '0')}</b> DOMAINS
                </span>
                <span>
                  <b>{TOTAL_RESOURCES}</b> DOCS
                </span>
                <span>
                  <b>0</b> LEGACY
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-ticker" aria-hidden="true">
        <div className="hero-ticker__track">
          <TickerGroup />
          <TickerGroup duplicate />
        </div>
      </div>

    </section>
  )
}
