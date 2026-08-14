import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** Append-only query versions, immutable run snapshots, and private X evidence fields. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "x_query_registry_registry_i_d_idx";
   CREATE UNIQUE INDEX "x_query_registry_registry_i_d_query_version_idx" ON "x_query_registry" USING btree ("registry_i_d", "query_version");
   CREATE INDEX "x_query_registry_registry_i_d_idx" ON "x_query_registry" USING btree ("registry_i_d");
   CREATE INDEX "x_query_registry_query_version_idx" ON "x_query_registry" USING btree ("query_version");

   ALTER TABLE "x_discovery_runs" ADD COLUMN "api_query_snapshot" varchar;
   ALTER TABLE "x_discovery_runs" ADD COLUMN "query_snapshot_hash" varchar;
   UPDATE "x_discovery_runs" SET "api_query_snapshot" = '[legacy query snapshot unavailable]', "query_snapshot_hash" = "request_hash" WHERE "api_query_snapshot" IS NULL;
   ALTER TABLE "x_discovery_runs" ALTER COLUMN "api_query_snapshot" SET NOT NULL;
   ALTER TABLE "x_discovery_runs" ALTER COLUMN "query_snapshot_hash" SET NOT NULL;
   CREATE INDEX "x_discovery_runs_query_snapshot_hash_idx" ON "x_discovery_runs" USING btree ("query_snapshot_hash");

   ALTER TABLE "source_posts" ADD COLUMN "author_external_i_d" varchar;
   ALTER TABLE "source_posts" ADD COLUMN "author_avatar_evidence_u_r_l" varchar;
   ALTER TABLE "source_posts" ADD COLUMN "author_verified" boolean;
   ALTER TABLE "source_posts" ADD COLUMN "conversation_i_d" varchar;
   ALTER TABLE "source_posts" ADD COLUMN "referenced_post_evidence" jsonb;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "source_posts" DROP COLUMN "referenced_post_evidence";
   ALTER TABLE "source_posts" DROP COLUMN "conversation_i_d";
   ALTER TABLE "source_posts" DROP COLUMN "author_verified";
   ALTER TABLE "source_posts" DROP COLUMN "author_avatar_evidence_u_r_l";
   ALTER TABLE "source_posts" DROP COLUMN "author_external_i_d";

   DROP INDEX "x_discovery_runs_query_snapshot_hash_idx";
   ALTER TABLE "x_discovery_runs" DROP COLUMN "query_snapshot_hash";
   ALTER TABLE "x_discovery_runs" DROP COLUMN "api_query_snapshot";

   DROP INDEX "x_query_registry_query_version_idx";
   DROP INDEX "x_query_registry_registry_i_d_idx";
   DROP INDEX "x_query_registry_registry_i_d_query_version_idx";
   CREATE UNIQUE INDEX "x_query_registry_registry_i_d_idx" ON "x_query_registry" USING btree ("registry_i_d");`)
}
