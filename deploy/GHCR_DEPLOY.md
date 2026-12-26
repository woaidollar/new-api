# 在 GitHub 构建，服务器只拉取镜像

推送到 `main` 会运行 `.github/workflows/build-ghcr.yml`，使用仓库根目录的 Dockerfile 构建 `linux/amd64` 镜像，发布 `ghcr.io/woaidollar/new-api:latest` 和对应的完整 Git 提交号标签。构建包含 NewAPI、Infinite Canvas 和文档。先在 GitHub Actions 确认构建成功，再更新服务器。

GHCR 首次发布的包默认是私有的。私有包需要在服务器用有 `read:packages` 权限的 GitHub personal access token (classic) 登录一次；也可在 GitHub 包设置中将镜像设为公开。工作流推送镜像使用内置 `GITHUB_TOKEN`，无需另设 GitHub Actions Secret。不要把 token 写入 Compose 文件或命令历史。

```sh
docker login ghcr.io -u woaidollar
```

在现有服务器目录执行。覆盖文件只替换 `new-api` 的镜像；原有 `compose.yaml` 中的数据库、Redis、端口、卷和环境变量继续生效。

```sh
cd /www/wwwroot/newapi/source && git pull --ff-only origin main
cd /www/wwwroot/newapi && docker compose -f compose.yaml -f source/deploy/compose.ghcr.yaml pull new-api
cd /www/wwwroot/newapi && docker compose -f compose.yaml -f source/deploy/compose.ghcr.yaml up -d --no-build new-api
```

首次切换前，确认服务器 Compose 中的应用服务名确实为 `new-api`，且 Docker Compose 支持 `!reset`；不支持时先升级 Compose。覆盖文件会移除原有的 `build` 配置。以后更新时重复上述三条命令，不再执行 `docker compose build`。镜像拉取和容器重建仍需时间；首次云端构建也可能较久。

需要回退时，在上述两条 `docker compose` 命令前分别加上 `NEW_API_IMAGE_TAG=之前成功发布的完整Git提交号`，重新执行 `pull` 和 `up -d --no-build`。恢复最新版本时不设置该变量即可。
