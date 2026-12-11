# Configuration, Backup & Updates

## Important settings

| Setting | Purpose |
| --- | --- |
| `SQL_DSN` | Main database connection. SQLite is used when unset. |
| `REDIS_CONN_STRING` | Optional Redis connection for caching. |
| `SESSION_SECRET` | Persistent session secret. Set it in production and keep it unchanged across container rebuilds. |
| `CRYPTO_SECRET` | Secret used for encryption. By default it is derived from `SESSION_SECRET`; nodes sharing Redis must use the same value. |
| `SESSION_COOKIE_SECURE` | Enables secure cookies and strict origin checks when serving over HTTPS. |
| `SESSION_COOKIE_TRUSTED_URL` | Allowed HTTPS origin when secure cookie mode is enabled. |

See the repository's [`.env.example`](https://github.com/QuantumNous/new-api/blob/main/.env.example) for more variables. With Docker Compose, configure them through `environment` or `env_file`.

## Backups

- For SQLite, stop writes before backing up the data directory, or use a consistent SQLite backup tool.
- For MySQL or PostgreSQL, use the database's backup utility and back up New API's `/data` mount.
- Keep backups outside the application server and periodically verify that they can be restored.
- Never commit database passwords, API keys, `SESSION_SECRET`, or `CRYPTO_SECRET` to Git.

## Update

1. Read the target release notes and migration instructions.
2. Back up the database and persistent data.
3. Pull a pinned image or update source to the target tag.
4. Rebuild and start the service, then review logs and health status.
5. Confirm the console, model requests, and usage logs work before removing old images.

For Compose deployments:

` ` `bash
docker compose pull
docker compose up -d
docker compose logs --tail=100 new-api
` ` `

If you build from source, run `docker compose build --pull new-api` after updating the source, then run `docker compose up -d new-api`. Do not delete database volumes or data directories without a verified backup.
