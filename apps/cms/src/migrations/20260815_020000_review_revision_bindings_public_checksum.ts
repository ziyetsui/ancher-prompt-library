import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Adds publish-safe review targets without backfilling legacy approvals. Existing
 * approvals are reopened, so only a review created against explicit current
 * revisions can authorize a subsequent publication or export.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media_assets" ADD COLUMN "public_checksum" varchar;
   CREATE INDEX "media_assets_public_checksum_idx" ON "media_assets" USING btree ("public_checksum");

   ALTER TABLE "review_cases" ADD COLUMN "target_canonical_revision_hash" varchar;
   ALTER TABLE "review_cases" ADD COLUMN "target_source_public_revision_hash" varchar;
   ALTER TABLE "review_cases" ADD COLUMN "target_media_public_checksums" jsonb;
   ALTER TABLE "_review_cases_v" ADD COLUMN "version_target_canonical_revision_hash" varchar;
   ALTER TABLE "_review_cases_v" ADD COLUMN "version_target_source_public_revision_hash" varchar;
   ALTER TABLE "_review_cases_v" ADD COLUMN "version_target_media_public_checksums" jsonb;
   CREATE INDEX "review_cases_target_canonical_revision_hash_idx" ON "review_cases" USING btree ("target_canonical_revision_hash");

   UPDATE "review_cases"
     SET "state" = 'reopened', "decision" = 'reopen'
     WHERE "state" = 'approved';
 `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "review_cases_target_canonical_revision_hash_idx";
   ALTER TABLE "_review_cases_v" DROP COLUMN "version_target_media_public_checksums";
   ALTER TABLE "_review_cases_v" DROP COLUMN "version_target_source_public_revision_hash";
   ALTER TABLE "_review_cases_v" DROP COLUMN "version_target_canonical_revision_hash";
   ALTER TABLE "review_cases" DROP COLUMN "target_media_public_checksums";
   ALTER TABLE "review_cases" DROP COLUMN "target_source_public_revision_hash";
   ALTER TABLE "review_cases" DROP COLUMN "target_canonical_revision_hash";
   DROP INDEX "media_assets_public_checksum_idx";
   ALTER TABLE "media_assets" DROP COLUMN "public_checksum";
 `)
}
