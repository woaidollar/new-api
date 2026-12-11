# 配置、备份与更新

## 重要配置

| 配置项 | 用途 |
| --- | --- |
| `SQL_DSN` | 主数据库连接；不设置时使用 SQLite。 |
| `REDIS_CONN_STRING` | 可选 Redis 缓存连接。 |
| `SESSION_SECRET` | 持久化登录会话密钥；生产环境应设置并在重建时保持不变。 |
| `CRYPTO_SECRET` | 加密用途密钥；默认使用 `SESSION_SECRET` 派生值，多节点共享 Redis 时各节点必须一致。 |
| `SESSION_COOKIE_SECURE` | HTTPS 部署时启用安全 Cookie 和严格来源校验。 |
| `SESSION_COOKIE_TRUSTED_URL` | 安全 Cookie 模式下允许的 HTTPS 来源地址。 |

更多变量见仓库的 [`.env.example`](https://github.com/QuantumNous/new-api/blob/main/.env.example)。通过 Docker Compose 部署时，应在 Compose 的 `environment` 或 `env_file` 中配置变量。

## 数据备份

- SQLite 部署应停止写入后备份挂载的数据目录，或使用 SQLite 一致性备份工具。
- MySQL / PostgreSQL 部署应使用对应数据库的备份工具，同时备份 New API 的 `/data` 挂载目录。
- 将备份放在应用服务器之外，并定期检查恢复流程。
- 不要把数据库密码、API Key、`SESSION_SECRET` 或 `CRYPTO_SECRET` 提交到 Git 仓库。

## 更新版本

1. 阅读目标版本的发布说明和迁移提示。
2. 备份数据库与持久化目录。
3. 拉取固定版本镜像或更新源码到目标标签。
4. 重建并启动服务，观察日志和健康状态。
5. 确认控制台、模型请求和用量日志正常后，再清理旧镜像。

使用 Compose 的更新命令：

` ` `bash
docker compose pull
docker compose up -d
docker compose logs --tail=100 new-api
` ` `

从源码构建的部署应在更新源码后执行 `docker compose build --pull new-api`，再运行 `docker compose up -d new-api`。不要在未备份的情况下删除数据库卷或数据目录。
