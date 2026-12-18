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
.github/workflows/
  deploy.yml       push main 后自动 lint / build / scp 部署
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

### GitHub Actions 自动部署（push main）

工作流在 `.github/workflows/deploy.yml`：推送到 `main`（或手动触发）后依次执行 `npm ci` → `npm run lint` → `npm run build`，再用 `scp` 把 `dist` 上传到服务器 `/var/www/stackindex/dist.new`，随后原子切换为 `/var/www/stackindex/dist` 并删除旧目录。**Nginx 直接读磁盘静态文件，整个过程不需要 reload 或 restart。**

首次配置（密钥对在**本地电脑**生成：私钥 → GitHub Secret，公钥 → 服务器 `authorized_keys`）：

1. 在本地电脑（Git Bash）生成一对专用部署密钥：

```bash
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/gh_deploy -N ""
# 生成两个文件：
#   ~/.ssh/gh_deploy      私钥 → 只贴进 GitHub Secret（DEPLOY_SSH_KEY）
#   ~/.ssh/gh_deploy.pub  公钥 → 装到服务器（下一步）
```

> 密钥对在哪台机器上生成都行，区别只在“私钥给 GitHub、公钥给服务器”。推荐在本机生成，私钥不用离开你的电脑；在服务器上生成也可以，但之后得把私钥内容取回来再贴到 GitHub，多一次明文传输。

2. 把公钥装到服务器（创建专用部署用户 `deploy`，只给它 `/var/www/stackindex` 的写权限）：

```bash
# 本地执行：创建用户和目录
ssh root@8.153.94.192 '
  id deploy >/dev/null 2>&1 || useradd -m -s /bin/bash deploy
  mkdir -p /home/deploy/.ssh
  chown -R deploy:deploy /home/deploy/.ssh /var/www/stackindex
  chmod 700 /home/deploy/.ssh
'

# 本地执行：把公钥写入 deploy 的 authorized_keys
ssh root@8.153.94.192 'cat > /home/deploy/.ssh/authorized_keys && chown deploy:deploy /home/deploy/.ssh/authorized_keys && chmod 600 /home/deploy/.ssh/authorized_keys' < ~/.ssh/gh_deploy.pub

# 本地验证：直接输出 ok 且不提示密码，说明公钥生效
ssh -i ~/.ssh/gh_deploy deploy@8.153.94.192 "echo ok"
```

2. 推送仓库到 GitHub，确认分支名为 `main`（工作流只监听 `main`）：

```bash
git init -b main
git add . && git commit -m "chore: init stackindex"
git remote add origin git@github.com:<你的账号>/<仓库名>.git
git push -u origin main
```

3. 仓库 **Settings → Secrets and variables → Actions → New repository secret** 添加：

| Secret | 值 |
| --- | --- |
| `DEPLOY_HOST` | 服务器公网 IP，例如 `8.153.94.192` |
| `DEPLOY_USER` | `deploy`（或 `root`） |
| `DEPLOY_SSH_KEY` | 私钥全文：本机 `~/.ssh/gh_deploy` 的内容（含 BEGIN/END 行），也可用 `gh secret set DEPLOY_SSH_KEY < ~/.ssh/gh_deploy` |
| `DEPLOY_PORT` | 可选，SSH 端口，不填默认 22 |

4. 推送后到仓库 **Actions** 页查看 `Build & Deploy`；也可在页面点 **Run workflow** 手动触发。

说明：

- `dist` 已被 `.gitignore` 忽略，仓库只提交源码，构建在 GitHub 托管 runner 上完成，不占用 ECS 的 2 GiB 内存。
- 服务器 SSH 端口（默认 22）必须能被 GitHub Actions runner 访问；如果安全组把 22 限制成了你的本地 IP，需要放行或换用部署专用端口。
- 工作流在切换前先删除旧的临时目录、成功后清理旧 `dist`，不会残留历史 hash 资源；切换期间线上仍由旧 `dist` 提供服务。
- 若 GitHub 托管 runner 访问你的服务器不稳定，可给仓库挂一台 self-hosted runner，工作流无需改动。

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
