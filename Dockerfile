# 只负责托管本地已构建好的 dist，不在镜像内执行 npm run build，
# 因此 2 核 2 GiB 的 ECS 上构建镜像也不会因为 Node 构建而 OOM。
# 构建前请先在本地执行：npm ci && npm run build
FROM nginx:stable-alpine

# 移除镜像自带的 80 端口默认站点，统一使用项目里的站点配置
RUN rm -f /etc/nginx/conf.d/default.conf \
    && mkdir -p /var/www/stackindex/dist

COPY deploy/nginx.conf /etc/nginx/conf.d/stackindex.conf
COPY dist/ /var/www/stackindex/dist/

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
