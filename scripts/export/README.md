# Public projection export contract

Run this only in the private CMS/job runtime, after the CMS query has selected
`approved_for_export` records and passed its review/rights gate:

```sh
ANCHER_EXPORT_INPUT=/private/run/approved-export.json \
  node scripts/export/export-public-data.mjs
```

The input is a private read model. It may contain raw source fields because the
exporter maps an explicit allow-list and validates the resulting public output;
do not commit the input file. `data/public/manifest.json` is written last, uses
`release.id = "pending"` and declares `${GIT_COMMIT_SHA}` as a deployment-time
placeholder. The protected-main deployment records the immutable merge SHA via
the release acknowledgement; it must not re-import or change Payload editorial
state.

For a takedown, include the stable prompt ID in `retractedItemIds` in a new
private input document. The writer removes only paths declared by the preceding
manifest and then writes the new manifest last. Public media remains a URL plus
checksum, so the CDN can deny a derivative without rewriting Git history.
