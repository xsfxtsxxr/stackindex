import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, Check, Copy, Info } from 'lucide-react'
import { CHEAT_GROUPS } from '../data/cheatsheet'
import type { ViewId } from '../lib/router'
import { cn, copyText } from '../lib/utils'

interface CheatsheetViewProps {
  onNavigate: (view: ViewId) => void
  onToast: (message: string) => void
}

const TOTAL_COMMANDS = CHEAT_GROUPS.reduce((total, group) => total + group.commands.length, 0)

const TERMINAL_LINES = [
  { cmd: 'pnpm create vite@latest my-app', dim: false },
  { cmd: 'uv run fastapi dev main.py', dim: false },
  { cmd: 'go test ./...', dim: false },
  { cmd: 'docker compose up -d --build', dim: true },
]

export function CheatsheetView({ onNavigate, onToast }: CheatsheetViewProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async (key: string, cmd: string) => {
    const ok = await copyText(cmd)
    if (!ok) {
      onToast('复制失败，请手动选择命令')
      return
    }
    setCopied(key)
    onToast('已复制命令')
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="page page--cheatsheet">
      <div className="container">
        <section className="page-banner page-banner--cheatsheet" aria-labelledby="cheatsheet-heading">
          <div className="page-banner__grid" aria-hidden="true" />
          <div className="page-banner__glow page-banner__glow--blue" aria-hidden="true" />
          <div className="page-banner__copy">
            <p className="hero__eyebrow">
              <span className="live-dot" aria-hidden="true" />
              CHEATSHEET
              <span className="hero__eyebrow-sep">/</span>
              DAILY COMMANDS
            </p>
            <h1 id="cheatsheet-heading" className="page-banner__title">
              那些不用再问 AI 的
              <br />
              <span className="hero__accent">日常命令</span>。
            </h1>
            <p className="page-banner__lead">
              前端起步、TypeScript 检查、Python / Go / Java 服务、Git、容器交付与 PostgreSQL，
              按场景整理的高频命令，点击即可复制。
            </p>
            <div className="page-banner__tags">
              <span>{CHEAT_GROUPS.length} 组场景</span>
              <i />
              <span>{TOTAL_COMMANDS} 条命令</span>
              <i />
              <span>一键复制</span>
            </div>
          </div>

          <div className="banner-terminal" aria-hidden="true">
            <div className="banner-terminal__bar">
              <span className="banner-terminal__dots">
                <i />
                <i />
                <i />
              </span>
              <span>stackindex — cheatsheet</span>
            </div>
            <div className="banner-terminal__body">
              {TERMINAL_LINES.map((line) => (
                <p key={line.cmd} className={cn('banner-terminal__line', line.dim && 'is-dim')}>
                  <span className="banner-terminal__prompt">$</span>
                  <span>{line.cmd}</span>
                </p>
              ))}
              <p className="banner-terminal__ok">
                <Check size={13} strokeWidth={2.8} />
                copied to clipboard
                <i className="signal-caret" />
              </p>
            </div>
          </div>
        </section>

        <div className="cheat-meta">
          <div>
            <p className="eyebrow eyebrow--tight">
              <span className="eyebrow__index">CMD</span>
              QUICK REFERENCE
            </p>
            <h2>按场景分组，随用随取</h2>
          </div>
          <p>在项目根目录执行；点击命令右侧按钮复制</p>
        </div>

        <div className="cheat-grid">
          {CHEAT_GROUPS.map((group, groupIndex) => (
            <article
              className="cheat-card"
              key={group.id}
              style={{ '--cheat-color': group.color } as CSSProperties}
            >
              <header className="cheat-card__head">
                <div className="cheat-card__title-row">
                  <span className="cheat-card__index">{String(groupIndex + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{group.title}</h3>
                    <p className="cheat-card__en">{group.en}</p>
                  </div>
                </div>
                <p className="cheat-card__desc">{group.desc}</p>
              </header>

              <ul className="cheat-list">
                {group.commands.map((item, index) => {
                  const key = `${group.id}:${index}`
                  const isCopied = copied === key
                  return (
                    <li className="cheat-item" key={key}>
                      <p className="cheat-item__desc">{item.desc}</p>
                      <div className="cheat-item__row">
                        <code className="cheat-code">{item.cmd}</code>
                        <button
                          type="button"
                          className={cn('copy-btn', isCopied && 'is-copied')}
                          onClick={() => handleCopy(key, item.cmd)}
                          aria-label={`复制命令：${item.cmd}`}
                        >
                          {isCopied ? (
                            <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                          ) : (
                            <Copy size={15} strokeWidth={2} aria-hidden="true" />
                          )}
                          <span>{isCopied ? '已复制' : '复制'}</span>
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </article>
          ))}
        </div>

        <div className="cheat-note">
          <Info size={17} strokeWidth={2} aria-hidden="true" />
          <p>
            命令按当前主流版本整理，不同版本可能有细微差异；遇到问题请以对应官方文档为准。
          </p>
          <button type="button" className="text-link" onClick={() => onNavigate('docs')}>
            去文档库查完整用法
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
