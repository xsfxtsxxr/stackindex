# 栈引 StackIndex

面向 Web 全栈工程师的技术文档快捷导航站。收录 React / Vue / TypeScript / Python / Go / Java / Node.js 生态中仍在活跃维护的主流库与官方文档，剔除过时技术栈，支持全局检索、收藏、学习路线与命令速查。

## 技术栈

- Vite 8 + React 19 + TypeScript 7
- Tailwind CSS v4（`@tailwindcss/vite`）+ 自定义 CSS 变量主题系统（浅色 / 深色）
- lucide-react 图标、simple-icons 品牌图标（按需映射，tree-shaking）
- 字体：Inter / Space Grotesk / JetBrains Mono（`@fontsource-variable` 本地打包）
- oxlint 静态检查

## 快速开始

```bash
npm install
npm run dev       # 开发 http://127.0.0.1:5173
npm run build     # 类型检查并产出 dist/
npm run preview   # 预览构建产物 http://127.0.0.1:4173
npm run lint
```

## 功能

| 模块 | 说明 |
| --- | --- |
| 文档库 `#/docs` | 3 大分组、8 个技术域、137 个资源卡片；分类筛选 + 关键词/标签内联过滤；收藏 |
| 全局搜索 | `Ctrl/⌘ + K` 或 `/` 唤起；支持别名与关键词匹配、方向键选择、回车新标签页打开、最近搜索记录 |
| 学习路线 `#/roadmap` | 4 个阶段 22 个节点；前端可选 React / Vue 分支，后端可选 Python / Go / Java 分支；进度勾选持久化 |
| 命令速查 `#/cheatsheet` | 13 组 117 条高频命令（pnpm、TypeScript、Python/uv、Poetry、Conda、Alembic、Go、Java、Git、Linux 运维、Nginx、Docker、PostgreSQL），一键复制 |
| 收藏夹 | 头部收藏按钮或 `#/docs` 卡片收藏；抽屉内可打开、移除、二次确认清空 |
| 主题 | 浅色 / 深色切换，首次绘制前即应用，跟随系统偏好并记忆选择 |

所有本地状态（主题、收藏、最近搜索、路线进度）保存在 `localStorage`，无需后端。

## 目录结构

```
src/
  data/
    resources.ts   资源目录（分组 / 分类 / 137 条资源 / 搜索评分）
    icons.ts       simple-icons 品牌图标映射
    roadmap.ts     学习路线阶段、分支与节点
    cheatsheet.ts  命令速查数据
  views/           HomeView / RoadmapView / CheatsheetView
  components/      Header、Hero、ResourceCard、CommandPalette、FavoritesDrawer、Footer、MobileNav 等
  hooks/           useTheme、useLocalStorage
  lib/             hash 路由解析、工具函数（复制、class 合并）
  App.tsx          路由、全局快捷键、滚动策略、Toast
  index.css        设计令牌与全部组件样式
deploy/
  nginx.conf       Nginx 站点配置（宿主机与 Docker 共用，默认监听 3000）
Dockerfile         Docker 镜像（仅托管 dist，不在镜像内构建）
docker-compose.yml Compose 部署
.dockerignore
```

## 部署

站点是纯静态的 hash 路由单页应用，构建产物只有 `dist/`（约 900 KB），运行时不依赖 Node.js。**请在本地或 CI 执行 `npm run build`，不要把前端构建放到 2C2G 的服务器上**（Vite 构建容易 OOM）。

```bash
npm ci
npm run build
```

### 方式一：Nginx 直接托管（推荐）

适合单机小流量（如 2 核 2 GiB / 3 Mbps 的 ECS），Nginx 常驻内存只有十几 MB。

1. 本地打包并上传 `dist` 与站点配置：

```bash
tar -czf dist.tgz -C dist .
scp dist.tgz deploy/nginx.conf root@<服务器IP>:/tmp/
```

2. 在服务器上解压并启用配置：

```bash
sudo mkdir -p /var/www/stackindex/dist
sudo tar -xzf /tmp/dist.tgz -C /var/www/stackindex/dist
sudo cp /tmp/nginx.conf /etc/nginx/conf.d/stackindex.conf
sudo nginx -t && sudo systemctl reload nginx
```

3. 放行端口：阿里云安全组**入方向**添加规则（协议 自定义 TCP、端口 `3000/3000`、来源 `0.0.0.0/0`）；系统防火墙同步放行：

```bash
# Alibaba Cloud Linux / CentOS（firewalld）
sudo firewall-cmd --permanent --add-port=3000/tcp && sudo firewall-cmd --reload
# Ubuntu / Debian（ufw）
sudo ufw allow 3000/tcp
```

4. 访问 `http://<服务器IP>:3000/`。排错提示：
   - 403：检查目录权限（每一级都要可进入），或 SELinux 拦截：`restorecon -Rv /var/www/stackindex`（或 `chcon -R -t httpd_sys_content_t /var/www/stackindex`）
   - 404 或白屏：确认 `root` 指向的目录**直接包含** `index.html`
   - 访问到 Nginx 默认页：系统里还有 `default_server` 站点（常见于 `/etc/nginx/sites-enabled/default`）在抢 80 端口

5. 后续更新只需同步构建产物，不用 reload Nginx：

```bash
rsync -avz --delete dist/ root@<服务器IP>:/var/www/stackindex/dist/
```

> 想改用 80 端口：把 `deploy/nginx.conf` 的 `listen 3000;` 改成 `listen 80 default_server;`，并移走系统自带的默认站点（如 `sudo unlink /etc/nginx/sites-enabled/default`）。中国大陆地域的域名通过 80/443 对外提供访问前需要完成 ICP 备案。

### 方式二：Docker 部署

镜像基于 `nginx:stable-alpine`，只把 `dist/` 和 `deploy/nginx.conf` 复制进去，**不在容器里构建前端**，2 GiB 内存足够。宿主机 3000 端口未被占用时可直接使用。

```bash
# 本地先构建 dist
npm run build

# 服务器上，在项目根目录执行（需包含 Dockerfile、.dockerignore、deploy/、dist/）
docker build -t stackindex .
docker run -d --name stackindex --restart unless-stopped \
  -p 3000:3000 --memory=128m stackindex
```

也可以使用 Compose：

```bash
docker compose up -d --build
```

- 访问 `http://<服务器IP>:3000/`，安全组与系统防火墙同样需要放行 TCP 3000。
- 更新版本：本地重新 `npm run build` 并上传 `dist/`，然后在服务器执行 `docker build -t stackindex . && docker rm -f stackindex`，再重新 `docker run`；或直接 `docker compose up -d --build`。
- 查看状态与日志：`docker ps`、`docker logs -f stackindex`。
- 想用 80 端口：改宿主机映射即可（`-p 80:3000`，Compose 中改为 `"80:3000"`），容器内 Nginx 始终监听 3000。

### 发布检查清单

- [ ] 本地 `npm run build` 通过，`dist/index.html` 存在
- [ ] 安全组入方向放行 TCP 3000（如启用 80/443 也一并放行）
- [ ] 系统防火墙放行同一端口
- [ ] 服务器上 `curl -I http://127.0.0.1:3000/` 返回 200
- [ ] 公网访问 `http://<服务器IP>:3000/`，强制刷新后页面和 `/assets/*` 资源正常加载

## 路由

使用 hash 路由，静态托管无需额外重写规则：

- `#/docs`、`#/docs/react` 等分类筛选
- `#/roadmap`
- `#/cheatsheet`

`vite.config.ts` 中 `base: './'`，构建产物可放在任意子路径下。
