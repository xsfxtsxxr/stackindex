import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Check, Flag, RotateCcw, Sparkles } from 'lucide-react'
import {
  BACKEND_BRANCHES,
  FRONTEND_BRANCHES,
  ROADMAP_STAGES,
  getStageItems,
  type BackendBranch,
  type FrontendBranch,
} from '../data/roadmap'
import { RESOURCE_MAP } from '../data/resources'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { ViewId } from '../lib/router'
import { cn } from '../lib/utils'
import { ResourceIcon } from '../components/ResourceIcon'

interface RoadmapProgress {
  frontend: FrontendBranch
  backend: BackendBranch
  checked: string[]
}

const DEFAULT_PROGRESS: RoadmapProgress = {
  frontend: 'react',
  backend: 'python',
  checked: [],
}

const RING_RADIUS = 42
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

interface RoadmapViewProps {
  onNavigate: (view: ViewId) => void
  onToast: (message: string) => void
}

export function RoadmapView({ onNavigate, onToast }: RoadmapViewProps) {
  const [stored, setStored] = useLocalStorage<RoadmapProgress>('stackindex-roadmap-v1', DEFAULT_PROGRESS)
  const [confirmReset, setConfirmReset] = useState(false)

  const progress: RoadmapProgress = useMemo(() => {
    const frontend = FRONTEND_BRANCHES.some((branch) => branch.id === stored?.frontend)
      ? stored.frontend
      : DEFAULT_PROGRESS.frontend
    const backend = BACKEND_BRANCHES.some((branch) => branch.id === stored?.backend)
      ? stored.backend
      : DEFAULT_PROGRESS.backend
    return {
      frontend,
      backend,
      checked: Array.isArray(stored?.checked) ? stored.checked : [],
    }
  }, [stored])

  useEffect(() => {
    if (!confirmReset) return
    const timer = window.setTimeout(() => setConfirmReset(false), 3500)
    return () => window.clearTimeout(timer)
  }, [confirmReset])

  const stages = useMemo(
    () =>
      ROADMAP_STAGES.map((stage) => ({
        ...stage,
        items: getStageItems(stage, progress.frontend, progress.backend),
      })),
    [progress.frontend, progress.backend],
  )

  const allItems = useMemo(() => stages.flatMap((stage) => stage.items), [stages])
  const total = allItems.length
  const doneCount = allItems.filter((item) => progress.checked.includes(item.id)).length
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0
  const ringOffset = RING_CIRCUMFERENCE * (1 - percent / 100)

  const toggleItem = (id: string) => {
    setStored((previous) => {
      const checked = Array.isArray(previous?.checked) ? previous.checked : []
      return {
        ...progress,
        ...previous,
        checked: checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id],
      }
    })
  }

  const setBranch = <K extends 'frontend' | 'backend'>(key: K, value: RoadmapProgress[K]) => {
    setStored((previous) => ({
      ...DEFAULT_PROGRESS,
      ...previous,
      ...progress,
      [key]: value,
    }))
  }

  const resetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    setStored({ ...progress, checked: [] })
    setConfirmReset(false)
    onToast('学习进度已重置')
  }

  const activeFrontend = FRONTEND_BRANCHES.find((branch) => branch.id === progress.frontend)
  const activeBackend = BACKEND_BRANCHES.find((branch) => branch.id === progress.backend)

  return (
    <div className="page page--roadmap">
      <div className="container">
        <section className="page-banner" aria-labelledby="roadmap-heading">
          <div className="page-banner__grid" aria-hidden="true" />
          <div className="page-banner__glow" aria-hidden="true" />
          <div className="page-banner__copy">
            <p className="hero__eyebrow">
              <span className="live-dot" aria-hidden="true" />
              LEARNING PATH
              <span className="hero__eyebrow-sep">/</span>
              2026
            </p>
            <h1 id="roadmap-heading" className="page-banner__title">
              从会写页面，
              <br />
              到能交付<span className="hero__accent">系统</span>。
            </h1>
            <p className="page-banner__lead">
              一条围绕现代技术栈整理的全栈进阶路线。前端框架与后端语言可以随时切换，勾选即记录进度，
              所有条目都直接对应文档库里的精选资料。
            </p>
            <div className="page-banner__tags">
              <span>4 个阶段</span>
              <i />
              <span>{total} 个学习节点</span>
              <i />
              <span>进度保存在本机</span>
            </div>
          </div>

          <div className="progress-card">
            <div className="progress-card__top">
              <span className="progress-card__label">YOUR PROGRESS</span>
              <Sparkles size={16} strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="progress-card__main">
              <div
                className="progress-ring"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={doneCount}
                aria-label="学习路线完成进度"
              >
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <defs>
                    <linearGradient id="roadmap-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ff7a45" />
                      <stop offset="100%" stopColor="#c8f04a" />
                    </linearGradient>
                  </defs>
                  <circle className="progress-ring__track" cx="50" cy="50" r={RING_RADIUS} />
                  <circle
                    className="progress-ring__value"
                    cx="50"
                    cy="50"
                    r={RING_RADIUS}
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="progress-ring__number">{percent}%</span>
              </div>
              <div className="progress-card__info">
                <strong>
                  已完成 {doneCount} <span>/ {total}</span>
                </strong>
                <p>
                  {percent === 100
                    ? '全部点亮，去交付一个真实项目吧。'
                    : doneCount === 0
                      ? '从第一个节点开始，慢慢来比较快。'
                      : `还差 ${total - doneCount} 个节点，保持节奏。`}
                </p>
              </div>
            </div>
            <div className="progress-card__foot">
              <span className="progress-card__status">
                <i />
                自动保存
              </span>
              <button
                type="button"
                className={cn('progress-card__reset', confirmReset && 'is-confirming')}
                onClick={resetProgress}
                onBlur={() => setConfirmReset(false)}
                disabled={doneCount === 0 && !confirmReset}
              >
                <RotateCcw size={13} strokeWidth={2.2} aria-hidden="true" />
                {confirmReset ? '再点一次确认重置' : '重置进度'}
              </button>
            </div>
          </div>
        </section>

        <div className="roadmap">
          {stages.map((stage) => {
            const stageDone = stage.items.filter((item) => progress.checked.includes(item.id)).length
            const stagePercent = stage.items.length > 0 ? (stageDone / stage.items.length) * 100 : 0
            return (
              <section className="roadmap-stage" key={stage.id} aria-labelledby={`stage-${stage.id}`}>
                <div className="roadmap-stage__rail" aria-hidden="true">
                  <span>{stage.index}</span>
                </div>

                <div className="stage-card">
                  <header className="stage-card__head">
                    <div className="stage-card__intro">
                      <p className="stage-card__eyebrow">
                        {stage.en}
                        <span>·</span>
                        {stageDone}/{stage.items.length} 已完成
                      </p>
                      <h2 id={`stage-${stage.id}`}>{stage.title}</h2>
                      <p>{stage.summary}</p>
                    </div>

                    {stage.kind === 'frontend' && (
                      <div className="branch-picker" role="group" aria-label="选择前端框架">
                        <span className="branch-picker__label">前端主线</span>
                        <div className="branch-picker__options">
                          {FRONTEND_BRANCHES.map((branch) => (
                            <button
                              type="button"
                              key={branch.id}
                              className={cn('branch-btn', progress.frontend === branch.id && 'is-active')}
                              aria-pressed={progress.frontend === branch.id}
                              onClick={() => setBranch('frontend', branch.id)}
                            >
                              {branch.label}
                            </button>
                          ))}
                        </div>
                        <small>{activeFrontend?.hint}</small>
                      </div>
                    )}

                    {stage.kind === 'backend' && (
                      <div className="branch-picker" role="group" aria-label="选择后端语言">
                        <span className="branch-picker__label">后端主线</span>
                        <div className="branch-picker__options">
                          {BACKEND_BRANCHES.map((branch) => (
                            <button
                              type="button"
                              key={branch.id}
                              className={cn('branch-btn', progress.backend === branch.id && 'is-active')}
                              aria-pressed={progress.backend === branch.id}
                              onClick={() => setBranch('backend', branch.id)}
                            >
                              {branch.label}
                            </button>
                          ))}
                        </div>
                        <small>{activeBackend?.hint}</small>
                      </div>
                    )}
                  </header>

                  <div className="stage-card__bar" aria-hidden="true">
                    <span style={{ width: `${stagePercent}%` }} />
                  </div>

                  <div className="stage-items">
                    {stage.items.map((item) => {
                      const resource = item.resourceId ? RESOURCE_MAP[item.resourceId] : undefined
                      const url = resource?.url ?? item.url
                      const done = progress.checked.includes(item.id)
                      return (
                        <div className={cn('road-item', done && 'is-done')} key={item.id}>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={done}
                            className="road-item__toggle"
                            onClick={() => toggleItem(item.id)}
                          >
                            <span className="road-item__check" aria-hidden="true">
                              {done && <Check size={14} strokeWidth={3} />}
                            </span>
                            <span className="road-item__text">
                              <strong>{item.title}</strong>
                              <small>{item.note}</small>
                            </span>
                          </button>
                          {resource && url && (
                            <a
                              className="road-item__doc"
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`打开 ${resource.name} 文档`}
                              title={`打开 ${resource.name} 文档`}
                            >
                              <ResourceIcon resource={resource} size="xs" />
                              <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          })}
        </div>

        <section className="roadmap-outro">
          <div className="roadmap-outro__text">
            <span className="roadmap-outro__icon">
              <Flag size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <h2>{percent === 100 ? '路线全部点亮，去交付一个真实项目。' : '路线是地图，不是围墙。'}</h2>
              <p>
                不必按顺序全部学完再动手。选一个真实的小产品，边做边查文档，把清单里的知识变成交付能力。
              </p>
            </div>
          </div>
          <div className="roadmap-outro__actions">
            <button type="button" className="btn btn--accent" onClick={() => onNavigate('cheatsheet')}>
              打开命令速查
              <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => onNavigate('docs')}>
              浏览全部文档
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
