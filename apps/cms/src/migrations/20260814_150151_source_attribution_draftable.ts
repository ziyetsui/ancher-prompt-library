import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_display_author" DROP NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_permalink" DROP NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_source_date" DROP NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_source_language" DROP NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_display_author" SET NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_permalink" SET NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_source_date" SET NOT NULL;
  ALTER TABLE "source_posts" ALTER COLUMN "public_attribution_source_language" SET NOT NULL;`)
}
