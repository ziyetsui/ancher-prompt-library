# Data, provenance, and takedown policy

Ancher is an open-source prompt discovery and editorial library. The public repository is a reviewed projection, not a mirror of social platforms or an archive of source-provider responses.

## Public/private boundary

Payload CMS and PostgreSQL are the private operational authority for raw source captures, credentialed API responses, rights evidence, editorial notes, queue state, submitter details, and unpublished records. GitHub may contain code, schemas, safe fixtures, and approved records in `data/public/**` only.

The public projection must never contain a bearer token, API key, database URL, Payload secret, raw response body, private object-storage URL, personal email, or unreviewed prompt/media. Source-media originals remain private. A public derivative is allowed only after a rights-safe delivery decision, with a stable URL, checksum, and takedown path.

## Collection and editorial policy

- Production source collection uses authorized provider APIs in the private job runtime. Browser automation and HTML scraping are not production acquisition paths.
- Original-language evidence is preserved privately. English is the default public editorial representation, while prompt provenance remains explicit.
- Author-provided, thread-provided, translated, and reconstructed prompts are separate fields. A reconstruction is never presented as the creator's original prompt.
- Public publication requires source attribution, editorial review, a rights/media decision, and a reviewed English representation. GitHub merges cannot change private editorial state.
- Source availability, rights status, model aliases, and public derivatives are rechecked by the scheduled integrity lane. A rights hold, deletion, protection, or valid removal request creates a targeted withdrawal/release path.

## Attribution and corrections

Every public record should identify the source permalink and visible public author/organization where known. If attribution, translation, model identification, prompt provenance, metrics, or media treatment is incorrect, open the **Suggest a correction** issue form. The issue becomes a private review candidate; it does not directly mutate a public page.

## Takedown and privacy requests

Use the **Request a takedown or rights review** issue form for a public record, attribution, text excerpt, or media derivative. Do not include sensitive legal documents or personal information in a public issue. State the affected Ancher URL, the original public source where possible, and the request type. Maintainers will acknowledge the intake, move confidential follow-up to a private channel when needed, place the item on rights hold while it is reviewed when appropriate, and publish a targeted removal/update if confirmed.

The operational target is to acknowledge a valid report within five business days and resolve, reject with reason, or provide a status update within 30 calendar days. Urgent privacy or clear infringement reports are prioritized. These targets are process goals, not a waiver of legal rights or an admission of liability.

## Retention and access

Private evidence is retained only for the editorial, compliance, audit, and incident-response period needed by the project and applicable law. Access is restricted to authorized maintainers. A release rollback changes Git public data only; it does not republish private evidence or reverse Payload review state. We minimize public personal data and do not publish submitter email addresses.

## Contact and policy changes

Use [SECURITY.md](SECURITY.md) for vulnerabilities. General contribution rules live in [CONTRIBUTING.md](CONTRIBUTING.md). Material policy changes require review by data stewardship and security owners before a protected-`main` merge.
