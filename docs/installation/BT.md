# 宝塔 / Docker 部署

本指南使用仓库中的 Docker Compose 配置，适合在宝塔服务器上部署 New API。正式部署前，请先准备可持久保存的数据库、密钥和备份位置。

## 准备 Docker

在宝塔面板安装 Docker 服务后，确认 Docker Compose 插件可用：

` ` `bash
docker --version
docker compose version
` ` `

## 获取项目并设置密钥

在宝塔终端进入网站根目录并克隆仓库：

` ` `bash
cd /www/wwwroot
git clone https://github.com/QuantumNous/new-api.git
cd new-api
` ` `

仓库 Compose 示例包含 PostgreSQL 和 Redis 服务。启动前必须修改数据库和 Redis 示例密码，并同步修改 `SQL_DSN` 与 `REDIS_CONN_STRING`。不要把示例密码用于正式环境。

在服务器生成会话密钥：

` ` `bash
openssl rand -hex 32
` ` `

将生成值设置为 `SESSION_SECRET` 并妥善保存。容器重建和版本更新时继续使用同一个值。多节点共享 Redis 时，各节点的 `SESSION_SECRET` 与 `CRYPTO_SECRET` 必须保持一致。

## 启动服务

确认 Compose 中数据库、Redis 密码、连接字符串和密钥已经替换后，运行：

` ` `bash
docker compose up -d
docker compose ps
docker compose logs --tail=100 new-api
` ` `

Compose 示例将控制台端口映射为 `3000`。首次访问 `http://服务器地址:3000` 完成管理员初始化。对公网提供服务时，请使用宝塔反向代理配置 HTTPS，不要将数据库或 Redis 端口直接暴露到公网。

## 更新

更新前先备份数据库和 `data` 目录：

` ` `bash
git pull
docker compose pull
docker compose up -d
docker compose logs --tail=100 new-api
` ` `

使用本地源码构建镜像时，更新源码后执行 `docker compose build --pull new-api`，再运行 `docker compose up -d new-api`。

更多备份与配置说明见[配置、备份与更新](/guide/operations)。
