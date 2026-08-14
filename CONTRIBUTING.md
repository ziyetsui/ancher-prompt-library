# Contributing to Ancher

Thanks for helping build a useful, provenance-first prompt library. Contributions are reviewed for accuracy, rights, safety, and search usefulness; no issue or pull request directly publishes a prompt to the live catalogue.

## Before you contribute

- Read [DATA-POLICY.md](DATA-POLICY.md), [DATA-LICENSE.md](DATA-LICENSE.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).
- Do not include credentials, `.env` files, private API responses, private media URLs, personal email addresses, or material you are not authorized to share.
- Attribute sources precisely. A public URL does not grant a right to republish its text or media.
- Do not describe a reconstruction as an author-provided prompt. State the evidence basis and uncertainty.

## Choose the right path

| Need | Use |
| --- | --- |
| Suggest a public prompt/source | **Submit a prompt or prompt collection** issue form |
| Fix an existing public record | **Suggest a correction** issue form |
| Remove/correct rights-sensitive content | **Request a takedown or rights review** issue form |
| Suggest a model/tool or alias | **Suggest a model or tool** issue form |
| Report a security issue | Follow [SECURITY.md](SECURITY.md); do not open a public issue |
| Change code, schema, docs, or approved public projection | Pull request |

## Pull requests

1. Fork the repository and branch from `main`.
2. Keep a pull request focused. Do not bundle source collection, editorial approval, and deployment changes.
3. Run the repository checks:

   ```bash
   node scripts/open-source/validate-foundation.mjs
   node scripts/open-source/validate-worker-config.mjs
   node scripts/open-source/scan-secret-boundaries.mjs
   node scripts/open-source/validate-public-projection.mjs
   ```

4. Complete the pull request template truthfully. Fork PR validation is deliberately read-only and cannot access production, CMS, database, deployment, or source-provider secrets.
5. Address reviewer feedback. `main` is protected: only reviewed merges publish the public release SHA.

## Public data changes

`data/public/**` is generated from approved Payload revisions during M2a-Export. Contributors should normally file an intake/correction issue instead of hand-editing generated public records. A data-only release PR must preserve schema validity, canonical IDs, source attribution, prompt provenance, rights-safe media treatment, content hash, and deterministic ordering. It cannot carry raw source responses or edit Payload state.

Before branch protection is enabled, repository owners must create the teams named in `.github/CODEOWNERS` and enable required Code Owner review. Data releases need data stewardship approval; workflow, Worker, policy, and security changes need the security owners.

## Local development

The current public shell is a static prototype:

```bash
python3 -m http.server 4173 --directory prototype
```

Payload CMS is private editorial infrastructure. Follow `apps/cms/README.md` for local setup; never commit its runtime secrets or database data. The Worker configuration targets the existing `ancher-us-site` Worker and serves `prototype/` through Workers Static Assets until the web application owns a built output directory.

## Licence and contributor terms

Code contributions are submitted under [Apache-2.0](LICENSE). Clearly identified original editorial data contributions are submitted under [CC BY 4.0](DATA-LICENSE.md). You retain ownership of your contribution, but represent that you have the authority to submit it. Third-party source material remains subject to its own rights and platform terms.
