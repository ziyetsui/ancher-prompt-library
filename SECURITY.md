# Security policy

## Supported scope

Security reports are welcome for this repository's public code, GitHub Actions, Cloudflare Worker configuration, public data projection boundary, and the private CMS integration boundary. Do not test third-party source platforms, creator accounts, or production infrastructure without authorization.

## Reporting a vulnerability

Do **not** open a public issue for a suspected vulnerability. Use GitHub's private reporting feature for this repository once it is enabled, or contact the repository owner through the private channel listed in the organization profile. Include a concise reproduction, impact, affected path/version, and any safe mitigation. Never send credentials, production database dumps, raw source captures, or personal data.

Maintainers aim to acknowledge valid reports within five business days and provide a status update within 14 calendar days. We will coordinate a fix and disclosure timeline with the reporter where possible.

## Security boundaries

- `X_BEARER_TOKEN`, source-provider credentials, `DATABASE_URI`, `PAYLOAD_SECRET`, provider keys, private media, raw source responses, and editorial evidence belong only in the private CMS/job runtime.
- Public GitHub Actions and fork pull-request checks are read-only and must not receive deployment, ingestion, database, or CMS secrets.
- The public `ancher-us-site` Worker serves approved static assets only. It must not access Payload, PostgreSQL, or source-provider APIs.
- Report accidental secret exposure immediately. Rotate/revoke the exposed credential before cleanup, and preserve an incident record privately.

## Disclosure

Please allow maintainers a reasonable time to investigate and remediate before public disclosure. We do not authorize social engineering, denial of service, physical attacks, or access to data that is not yours.
