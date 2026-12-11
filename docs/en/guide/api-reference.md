# API Endpoints & Examples

New API provides compatible endpoints for multiple model protocols. Availability depends on the channel type, model capabilities, and upstream support.

## OpenAI-compatible endpoints

| Use | Method and path |
| --- | --- |
| List available models | `GET /v1/models` |
| Chat Completions | `POST /v1/chat/completions` |
| Responses | `POST /v1/responses` |
| Embeddings | `POST /v1/embeddings` |
| Image generation | `POST /v1/images/generations` |
| Text-to-speech | `POST /v1/audio/speech` |
| Audio transcription | `POST /v1/audio/transcriptions` |

Use an API key created in New API:

` ` `bash
curl http://localhost:3000/v1/chat/completions -H 'Authorization: Bearer YOUR_NEW_API_KEY' -H 'Content-Type: application/json' -d '{"model":"YOUR_ENABLED_MODEL","messages":[{"role":"user","content":"Hello"}]}'
` ` `

Set `stream: true` for streaming requests where supported. A deployed client base URL is usually `https://your-domain/v1`; locally, use `http://localhost:3000/v1`.

## Other protocols

| Protocol | Common path |
| --- | --- |
| Anthropic Messages | `POST /v1/messages` |
| Gemini | `POST /v1beta/models/{model}:generateContent` |
| Rerank | `POST /v1/rerank` |
| Video or asynchronous tasks | Paths provided by the installed task plugin |

Protocol conversion depends on the channel, model, and request fields. Tool calls, extension fields, and multimodal capabilities may differ between protocols.

## OpenAPI definitions

- [API definition (JSON)](/openapi/api.json)
- [Relay endpoints (JSON)](/openapi/relay.json)
