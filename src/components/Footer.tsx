import { Check } from 'lucide-react'
import { CATEGORIES, TOTAL_RESOURCES, type CategoryId } from '../data/resources'
import type { ViewId } from '../lib/router'
import { BrandLockup } from './Header'

interface FooterProps {
  onNavigate: (view: ViewId) => void
  onOpenCategory: (category: CategoryId) => void
}

const PRINCIPLES = ['仍在活跃维护', '官方或一手来源', '有中文文档优先展示']

export function Footer({ onNavigate, onOpenCategory }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <button
              type="button"
              className="brand"
              onClick={() => onNavigate('docs')}
              aria-label="栈引 StackIndex — 返回文档导航"
            >
              <BrandLockup />
            </button>
            <p>全栈工程师的现代文档索引。少一点过时教程，多一点一手资料。</p>
            <span className="footer-brand__meta">CURATED FOR FULL-STACK ENGINEERS</span>
          </div>

          <div className="footer-col">
            <h4>导航</h4>
            <button type="button" onClick={() => onNavigate('docs')}>
              文档导航
            </button>
            <button type="button" onClick={() => onNavigate('roadmap')}>
              学习路线
            </button>
            <button type="button" onClick={() => onNavigate('cheatsheet')}>
              命令速查
            </button>
          </div>

          <div className="footer-col">
            <h4>技术域</h4>
            <div className="footer-col__grid">
              {CATEGORIES.map((category) => (
                <button type="button" key={category.id} onClick={() => onOpenCategory(category.id)}>
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="footer-col footer-col--principles">
            <h4>收录原则</h4>
            <ul>
              {PRINCIPLES.map((item) => (
                <li key={item}>
                  <Check size={14} strokeWidth={2.6} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="footer-col__count">
              <strong>{TOTAL_RESOURCES}</strong> 个精选文档 · 持续更新
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 栈引 StackIndex · 独立精选索引，文档版权归原作者所有。</p>
          <p className="footer-bottom__stack">React 19 · TypeScript · Vite · Tailwind CSS v4</p>
        </div>
      </div>
      <div className="footer-watermark" aria-hidden="true">
        STACKINDEX
      </div>
    </footer>
  )
}
