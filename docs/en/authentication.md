# Authentication & Sessions

New API separates administrator or user sign-in from API access:

- **Web sessions** authenticate users in the management console. Configure a persistent `SESSION_SECRET` in production so container restarts do not invalidate session signing unexpectedly.
- **API keys** authenticate model requests. Create them in the console, assign only the groups and models the client needs, and rotate them if exposed.
- **Upstream credentials** belong in channel configuration. Do not put provider secrets in browser code, client applications, or shared API keys.

Use HTTPS for public deployments. When secure cookie mode is enabled, set the trusted URL to the public HTTPS origin. For multi-node deployments, keep session and encryption secrets consistent across nodes.

Never commit passwords, API keys, session secrets, or encryption secrets to version control.
