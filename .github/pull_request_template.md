## What changed

<!-- State the user-facing outcome and the affected path. -->

## Validation

- [ ] `node scripts/open-source/validate-foundation.mjs`
- [ ] `node scripts/open-source/validate-worker-config.mjs`
- [ ] `node scripts/open-source/test-worker.mjs`
- [ ] `node scripts/open-source/scan-secret-boundaries.mjs`
- [ ] `node scripts/open-source/validate-public-projection.mjs`
- [ ] Relevant application tests/typechecks ran, or this change does not affect an application package.

## Public-data and rights declaration

- [ ] This PR does not add raw source responses, credentials, private media URLs, submitter email, or unpublished editorial material.
- [ ] If `data/public/**` changes, every new record has attribution, a source permalink, a rights-safe media decision, and passed projection validation.
- [ ] If third-party content/media changed, I documented the rights basis or requested review before merge.

## Release impact

- [ ] No production deployment behavior changes.
- [ ] This protected-`main` change should create a new public release SHA.
- [ ] This owned PR needs a Workers preview before merge.

## Security declaration

- [ ] I did not add a secret, a `.env` file, or a secret-bearing GitHub Action trigger.
- [ ] This PR does not use `pull_request_target` or execute untrusted fork code with write credentials.
