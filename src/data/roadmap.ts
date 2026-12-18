export type FrontendBranch = 'react' | 'vue'
export type BackendBranch = 'python' | 'go' | 'java'

export interface RoadmapItem {
  id: string
  title: string
  note: string
  resourceId?: string
  url?: string
}

export interface RoadmapStage {
  id: string
  index: string
  title: string
  en: string
  summary: string
  kind: 'frontend' | 'base' | 'backend'
  baseItems?: RoadmapItem[]
  items?: RoadmapItem[]
}

export interface BranchOption<T extends string> {
  id: T
  label: string
  hint: string
}

export const FRONTEND_BRANCHES: BranchOption<FrontendBranch>[] = [
  { id: 'react', label: 'React', hint: '生态最大，全栈与就业面广' },
  { id: 'vue', label: 'Vue', hint: '上手平滑，中文资料丰富' },
]

export const BACKEND_BRANCHES: BranchOption<BackendBranch>[] = [
  { id: 'python', label: 'Python', hint: 'AI 与数据方向顺手' },
  { id: 'go', label: 'Go', hint: '云原生与高并发' },
  { id: 'java', label: 'Java', hint: '企业级与微服务' },
]

const frontendBase: RoadmapItem[] = [
  {
    id: 'fe-mdn',
    title: '现代 CSS 与 Web 标准',
    note: 'Flex / Grid、容器查询、语义化与可访问性',
    resourceId: 'mdn',
  },
  {
    id: 'fe-ts',
    title: 'TypeScript 类型系统',
    note: '基础类型、泛型、类型收窄与工具类型',
    resourceId: 'typescript',
  },
  {
    id: 'fe-vite',
    title: 'Vite + pnpm 工程起步',
    note: '创建项目、理解开发服务器与生产构建',
    resourceId: 'vite',
  },
]

const frontendBranches: Record<FrontendBranch, RoadmapItem[]> = {
  react: [
    {
      id: 'fe-react-core',
      title: 'React 核心模型',
      note: '组件、状态、Hooks、副作用与组合模式',
      resourceId: 'react',
    },
    {
      id: 'fe-react-fullstack',
      title: 'Next.js 或 React Router',
      note: '路由、数据加载、渲染模式与服务端能力',
      resourceId: 'nextjs',
    },
  ],
  vue: [
    {
      id: 'fe-vue-core',
      title: 'Vue 3 组合式 API',
      note: '响应式系统、组件通信、生命周期与 Hooks',
      resourceId: 'vue',
    },
    {
      id: 'fe-vue-fullstack',
      title: 'Vue Router 与 Nuxt',
      note: '路由守卫、数据获取、SSR 与全栈能力',
      resourceId: 'nuxt',
    },
  ],
}

const craftItems: RoadmapItem[] = [
  {
    id: 'craft-query',
    title: '服务端状态与缓存',
    note: '用 TanStack Query 管理请求、缓存与乐观更新',
    resourceId: 'tanstack-query',
  },
  {
    id: 'craft-zod',
    title: '运行时校验与类型边界',
    note: '表单、接口入参与环境变量都用 Schema 兜底',
    resourceId: 'zod',
  },
  {
    id: 'craft-tailwind',
    title: '设计系统与样式方案',
    note: 'Tailwind CSS + shadcn/ui 搭建可维护界面',
    resourceId: 'tailwindcss',
  },
  {
    id: 'craft-vitest',
    title: '单元测试与组件测试',
    note: 'Vitest 覆盖核心逻辑与组合式函数',
    resourceId: 'vitest',
  },
  {
    id: 'craft-playwright',
    title: '端到端测试',
    note: 'Playwright 覆盖关键用户路径与回归',
    resourceId: 'playwright',
  },
  {
    id: 'craft-storybook',
    title: '组件文档与协作',
    note: 'Storybook 沉淀组件状态与交互说明',
    resourceId: 'storybook',
  },
]

const backendBranches: Record<BackendBranch, RoadmapItem[]> = {
  python: [
    {
      id: 'be-py-fastapi',
      title: 'FastAPI 与异步 API',
      note: '路由、依赖注入、后台任务与 OpenAPI',
      resourceId: 'fastapi',
    },
    {
      id: 'be-py-pydantic',
      title: 'Pydantic v2 数据建模',
      note: '请求响应模型、校验器与配置管理',
      resourceId: 'pydantic',
    },
    {
      id: 'be-py-sqlalchemy',
      title: 'SQLAlchemy 2.0',
      note: 'ORM 模型、会话管理与异步查询',
      resourceId: 'sqlalchemy',
    },
    {
      id: 'be-py-alembic',
      title: 'Alembic 数据库迁移',
      note: '版本化 Schema 变更与上线流程',
      resourceId: 'alembic',
    },
    {
      id: 'be-py-uv',
      title: 'uv 环境与依赖管理',
      note: '锁定依赖、虚拟环境与脚本运行',
      resourceId: 'uv',
    },
  ],
  go: [
    {
      id: 'be-go-gin',
      title: 'Gin 构建 HTTP 服务',
      note: '路由分组、中间件、参数绑定与校验',
      resourceId: 'gin',
    },
    {
      id: 'be-go-gorm',
      title: 'GORM 数据持久化',
      note: '模型定义、关联、事务与自动迁移',
      resourceId: 'gorm',
    },
    {
      id: 'be-go-sqlc',
      title: 'sqlc 类型安全 SQL',
      note: '写 SQL 生成可编译检查的 Go 代码',
      resourceId: 'sqlc',
    },
    {
      id: 'be-go-viper',
      title: 'Viper 配置管理',
      note: 'YAML、环境变量与多环境配置合并',
      resourceId: 'viper',
    },
    {
      id: 'be-go-zap',
      title: 'Zap 结构化日志',
      note: '请求日志、字段化输出与性能考量',
      resourceId: 'zap',
    },
  ],
  java: [
    {
      id: 'be-java-boot',
      title: 'Spring Boot',
      note: '自动配置、Starter、Profile 与 Actuator',
      resourceId: 'spring-boot',
    },
    {
      id: 'be-java-framework',
      title: 'Spring IoC 与 AOP',
      note: 'Bean 生命周期、事务与代理机制',
      resourceId: 'spring-framework',
    },
    {
      id: 'be-java-data',
      title: 'Spring Data JPA',
      note: '实体映射、Repository、分页与动态查询',
      resourceId: 'spring-data-jpa',
    },
    {
      id: 'be-java-security',
      title: 'Spring Security',
      note: '认证授权、JWT、OAuth2 与方法级安全',
      resourceId: 'spring-security',
    },
    {
      id: 'be-java-junit',
      title: 'JUnit 5 测试体系',
      note: '单元测试、参数化测试与 Spring 测试切片',
      resourceId: 'junit5',
    },
  ],
}

const deliveryItems: RoadmapItem[] = [
  {
    id: 'ship-postgres',
    title: 'PostgreSQL 数据建模',
    note: '索引、事务隔离、JSONB 与查询计划',
    resourceId: 'postgresql',
  },
  {
    id: 'ship-redis',
    title: 'Redis 缓存设计',
    note: '缓存穿透、过期策略、分布式锁与 Stream',
    resourceId: 'redis',
  },
  {
    id: 'ship-docker',
    title: 'Docker 容器化',
    note: '多阶段构建、Compose 编排与环境隔离',
    resourceId: 'docker',
  },
  {
    id: 'ship-actions',
    title: 'GitHub Actions CI/CD',
    note: '自动测试、构建镜像与发布流水线',
    resourceId: 'github-actions',
  },
  {
    id: 'ship-otel',
    title: 'OpenTelemetry 可观测性',
    note: 'Trace、Metrics、Logs 三支柱统一采集',
    resourceId: 'opentelemetry',
  },
  {
    id: 'ship-k8s',
    title: 'Kubernetes 部署',
    note: '工作负载、Service、Ingress 与滚动发布',
    resourceId: 'kubernetes',
  },
]

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'foundation',
    index: '01',
    title: '前端基石',
    en: 'FOUNDATION',
    summary: '先把语言、样式和框架心智模型打牢，能独立写出类型安全的交互界面。',
    kind: 'frontend',
    baseItems: frontendBase,
  },
  {
    id: 'craft',
    index: '02',
    title: '工程化与体验',
    en: 'CRAFT',
    summary: '让页面不仅能用，还稳定、好测、好维护，具备交付生产前端的完整工具箱。',
    kind: 'base',
    items: craftItems,
  },
  {
    id: 'backend',
    index: '03',
    title: '后端主线',
    en: 'BACKEND',
    summary: '选一门语言深入下去，理解一次请求如何经过校验、业务与数据层。',
    kind: 'backend',
  },
  {
    id: 'ship',
    index: '04',
    title: '数据与交付',
    en: 'SHIP',
    summary: '把应用放进真实世界：数据库、缓存、容器、CI 与可观测性一个都不能少。',
    kind: 'base',
    items: deliveryItems,
  },
]

export function getStageItems(
  stage: RoadmapStage,
  frontend: FrontendBranch,
  backend: BackendBranch,
): RoadmapItem[] {
  if (stage.kind === 'frontend') {
    return [...(stage.baseItems ?? []), ...frontendBranches[frontend]]
  }
  if (stage.kind === 'backend') {
    return backendBranches[backend]
  }
  return stage.items ?? []
}

export const ROADMAP_TOTAL =
  frontendBase.length +
  2 +
  craftItems.length +
  backendBranches.python.length +
  deliveryItems.length

export function getRoadmapResourceIds(): string[] {
  const ids = new Set<string>()
  const stages = ROADMAP_STAGES.flatMap((stage) => {
    if (stage.kind === 'frontend') {
      return [
        ...(stage.baseItems ?? []),
        ...frontendBranches.react,
        ...frontendBranches.vue,
      ]
    }
    if (stage.kind === 'backend') {
      return [
        ...backendBranches.python,
        ...backendBranches.go,
        ...backendBranches.java,
      ]
    }
    return stage.items ?? []
  })
  stages.forEach((item) => {
    if (item.resourceId) ids.add(item.resourceId)
  })
  return [...ids]
}
