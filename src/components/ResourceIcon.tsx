import type { CSSProperties } from 'react'
import { ICONS } from '../data/icons'
import type { Resource } from '../data/resources'

type IconSize = 'xs' | 'sm' | 'md' | 'lg'

const MONOGRAMS: Record<string, string> = {
  zustand: 'Z',
  'react-aria': 'RA',
  'vue-router': 'VR',
  'element-plus': 'EP',
  'naive-ui': 'N',
  vant: 'V',
  uniapp: 'U',
  rspack: 'R',
  playwright: 'P',
  alembic: 'A',
  httpx: 'HX',
  langgraph: 'LG',
  'go-tour': 'GT',
  'go-stdlib': 'GS',
  echo: 'E',
  fiber: 'F',
  chi: 'C',
  gorm: 'G',
  sqlc: 'sq',
  ent: 'e',
  viper: 'V',
  cobra: 'C',
  zap: 'Z',
  testify: 'T',
  kratos: 'K',
  'go-zero': 'gz',
  fx: 'Fx',
  air: 'A',
  bullmq: 'BM',
  'better-auth': 'BA',
  kysely: 'K',
  'node-postgres': 'pg',
  typebox: 'TB',
  valibot: 'V',
  'mikro-orm': 'MO',
  tsx: 'tx',
  nitro: 'N',
  'spring-data-jpa': 'SD',
  'spring-ai': 'AI',
  'spring-cloud': 'SC',
  micronaut: 'MN',
  'mybatis-plus': 'MP',
  vertx: 'Vx',
  arthas: 'Ar',
}

/** Darken very bright brand colors so logos stay legible on light tiles. */
function readableBrand(color: string): string {
  // simple-icons stores hex values without a leading "#": normalize first so the
  // custom property is always a valid CSS color.
  const hex = color.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return color
  const value = Number.parseInt(hex, 16)
  const r = (value >> 16) & 255
  const g = (value >> 8) & 255
  const b = value & 255
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  if (luminance <= 0.6) return `#${hex.toLowerCase()}`
  const factor = 0.52
  const toHex = (channel: number) =>
    Math.round(channel * factor)
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function fallbackMonogram(resource: Resource): string {
  if (MONOGRAMS[resource.id]) return MONOGRAMS[resource.id]
  const ascii = resource.name.replace(/[^\x20-\x7E]/g, ' ').trim()
  const words = ascii.split(/[\s./-]+/).filter(Boolean)
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  if (words.length === 1) {
    const word = words[0]
    return word.length <= 4 && word === word.toLowerCase()
      ? word.slice(0, 2)
      : word.slice(0, 2).toUpperCase()
  }
  return resource.name.slice(0, 1).toUpperCase()
}

interface ResourceIconProps {
  resource: Resource
  size?: IconSize
  className?: string
}

export function ResourceIcon({ resource, size = 'md', className }: ResourceIconProps) {
  const icon = resource.icon ? ICONS[resource.icon] : undefined
  const brand = readableBrand(icon?.hex ?? resource.color)
  const style = { '--brand': brand } as CSSProperties

  return (
    <span
      className={['res-icon', `res-icon--${size}`, className].filter(Boolean).join(' ')}
      style={style}
      aria-hidden="true"
    >
      {icon ? (
        <svg viewBox="0 0 24 24" role="presentation" focusable="false">
          <path d={icon.path} fill="currentColor" />
        </svg>
      ) : (
        <span className="res-icon__mono">{fallbackMonogram(resource)}</span>
      )}
    </span>
  )
}
