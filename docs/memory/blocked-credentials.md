# Blocked Credentials

Track secrets/keys that block remaining milestones.

## Required Inputs

| Flag Placeholder | Service | Needed For | Where Used | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| BLOCKED_API_KEY_X | X API or approved data provider | Live post search, engagement refresh and media metadata ingestion | M2 ingestion worker | High | not required for M0/M1; required before live ingestion |
| BLOCKED_TRANSLATION_PROVIDER | Approved translation model/provider | Automated non-English to English normalization and locale drafts | M2 localization workflow | Medium | prototype uses curated fixtures |

## Notes

- Add one row per blocked service.
- Keep placeholder flags in code/config until real values are supplied.
- Remove placeholder flags only after integration validation passes.
- Non-secret local check: the final Safari compatibility run requires enabling either `Allow Remote Automation` or `Allow JavaScript from Apple Events` in Safari's Developer settings.
