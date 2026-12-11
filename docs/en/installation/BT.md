# BT Panel / Docker Deployment

This guide deploys New API on a BT Panel server with Docker Compose. Prepare a persistent database, secrets, and a backup location before deploying to production.

## Install Docker

Install the Docker service in BT Panel and confirm Docker Compose is available:

` ` `bash
docker --version
docker compose version
` ` `

## Get the project and configure secrets

Clone the repository into the website directory:

` ` `bash
cd /www/wwwroot
git clone https://github.com/QuantumNous/new-api.git
cd new-api
` ` `

The repository's Compose file includes PostgreSQL and Redis examples. Before starting, replace the example database and Redis passwords and update `SQL_DSN` and `REDIS_CONN_STRING` in the `new-api` service. Never use example passwords in production.

Generate a random session secret on the server:

` ` `bash
openssl rand -hex 32
` ` `

Set the generated value as `SESSION_SECRET` for the `new-api` service and store it securely. Keep it unchanged when rebuilding or updating containers. All nodes in a multi-node deployment must use the same secret. Nodes sharing Redis must also have matching `CRYPTO_SECRET` settings.

## Start the service

After replacing the database and Redis passwords, connection strings, and secrets, run:

` ` `bash
docker compose up -d
docker compose ps
docker compose logs --tail=100 new-api
` ` `

The repository's Compose example maps the console to port `3000`. Visit `http://server-address:3000` to initialize the administrator account. For public access, configure HTTPS through a BT Panel reverse proxy. Do not expose database or Redis ports to the public internet.

## Update

Back up the database and `data` directory before updating:

` ` `bash
git pull
docker compose pull
docker compose up -d
docker compose logs --tail=100 new-api
` ` `

If you build the image from local source, run `docker compose build --pull new-api` after updating the source, then run `docker compose up -d new-api`.
