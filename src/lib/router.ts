import { CATEGORIES, type CategoryId } from '../data/resources'

export type ViewId = 'docs' | 'roadmap' | 'cheatsheet'
export type CategoryFilter = CategoryId | 'all'

export interface RouteState {
  view: ViewId
  category: CategoryFilter
}

const CATEGORY_IDS = new Set<string>(CATEGORIES.map((category) => category.id))

export function parseHash(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').replace(/\/+$/, '')
  const [rawView, rawCategory] = clean.split('/')
  if (rawView === 'roadmap') return { view: 'roadmap', category: 'all' }
  if (rawView === 'cheatsheet') return { view: 'cheatsheet', category: 'all' }
  const category: CategoryFilter =
    rawCategory && CATEGORY_IDS.has(rawCategory) ? (rawCategory as CategoryId) : 'all'
  return { view: 'docs', category }
}

export function buildHash(route: RouteState): string {
  if (route.view === 'roadmap') return '#/roadmap'
  if (route.view === 'cheatsheet') return '#/cheatsheet'
  return route.category === 'all' ? '#/docs' : `#/docs/${route.category}`
}
