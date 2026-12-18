import type { CSSProperties } from 'react'
import { ArrowUpRight, Heart } from 'lucide-react'
import { CATEGORY_MAP, type Resource } from '../data/resources'
import { ResourceIcon } from './ResourceIcon'

interface ResourceCardProps {
  resource: Resource
  favorite: boolean
  onToggleFavorite: (id: string) => void
  index?: number
}

export function ResourceCard({ resource, favorite, onToggleFavorite, index = 0 }: ResourceCardProps) {
  const category = CATEGORY_MAP[resource.category]
  const style = {
    '--cat-color': category.color,
    '--stagger': `${Math.min(index, 10) * 28}ms`,
  } as CSSProperties

  return (
    <article className="res-card" style={style} data-resource-id={resource.id}>
      <div className="res-card__top">
        <ResourceIcon resource={resource} size="md" />
        <div className="res-card__heading">
          <div className="res-card__title-row">
            <h3 className="res-card__title">
              <a href={resource.url} target="_blank" rel="noopener noreferrer">
                {resource.name}
              </a>
            </h3>
            {resource.cn && <span className="badge badge--cn">中文</span>}
          </div>
          <p className="res-card__kicker">
            {category.short}
            <span aria-hidden="true">/</span>
            {resource.tags[0]}
          </p>
        </div>
        <button
          type="button"
          className={`fav-btn${favorite ? ' is-active' : ''}`}
          aria-label={favorite ? `取消收藏 ${resource.name}` : `收藏 ${resource.name}`}
          aria-pressed={favorite}
          title={favorite ? '取消收藏' : '收藏'}
          onClick={() => onToggleFavorite(resource.id)}
        >
          <Heart size={17} strokeWidth={2} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <p className="res-card__desc">{resource.desc}</p>

      <div className="res-card__foot">
        <div className="res-card__tags">
          {resource.tags.slice(0, 2).map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <span className="res-card__go" aria-hidden="true">
          文档
          <ArrowUpRight size={15} strokeWidth={2.2} />
        </span>
      </div>
    </article>
  )
}
