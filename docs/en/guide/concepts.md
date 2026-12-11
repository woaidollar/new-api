# Core Concepts

New API connects upstream model services as channels, then controls client access through models, groups, users, and API keys.

| Concept | Purpose |
| --- | --- |
| Channel | Upstream service settings, including provider type, credentials, address, and available models. |
| Model | The model identifier used by a client request. It can map to a different upstream model name. |
| Group | Controls which models a user can access and the billing ratio. The channel and API key must share an accessible group. |
| User | Manages an account, quota, subscription, and access permissions. |
| API key | Client credential issued by New API. Access depends on the user, group, and key restrictions. |
| Usage & billing | Usage and cost records based on returned token usage, model prices, and group settings. |

A request generally follows these steps:

1. The client sends a model, input, and API key to a compatible New API endpoint.
2. New API selects an upstream channel using the model, group, and channel settings.
3. The gateway forwards the request and returns a compatible response.
4. The system records cost and logs from model pricing and usage.

Restrict API key permissions in production. Store upstream credentials in channel settings, not in client applications.
