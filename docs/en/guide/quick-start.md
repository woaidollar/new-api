# 5-Minute Quick Start

This guide starts New API locally with Docker and sends a first model request. For production deployment, see [BT Panel / Docker Deployment](/en/installation/BT).

## Start the service

Make sure Docker is installed, then run:

` ` `bash
mkdir -p new-api-data
docker run --name new-api -d --restart unless-stopped -p 127.0.0.1:3000:3000 -e TZ=Asia/Shanghai -v "$(pwd)/new-api-data:/data" calciumion/new-api:latest
` ` `

The command binds the service to localhost for local use. Data is stored in `new-api-data`. For production, set a persistent random `SESSION_SECRET`; see [Configuration, Backup & Updates](/en/guide/operations).

Open `http://localhost:3000` and create an administrator account. To view startup logs:

` ` `bash
docker logs -f new-api
` ` `

## Add a model provider

1. Add a channel in the admin console and enter credentials for a provider you are authorized to use.
2. Configure available models and model mappings, then test the channel.
3. Add the channel to a group and check model prices and group ratios.
4. Create a user and API key with access to that group.

Channels store upstream provider settings. Clients should use API keys issued by New API, never upstream credentials.

## Send your first request

Replace the placeholders with values from your console:

` ` `bash
curl --fail-with-body http://localhost:3000/v1/chat/completions -H 'Authorization: Bearer YOUR_NEW_API_KEY' -H 'Content-Type: application/json' -d '{"model":"YOUR_ENABLED_MODEL","messages":[{"role":"user","content":"Hello"}]}'
` ` `

OpenAI Responses clients can use the same host at `/v1/responses`. See [API Endpoints & Examples](/en/guide/api-reference) for other protocols.
