import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_review_cases_target_locale" AS ENUM('zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum__review_cases_v_version_target_locale" AS ENUM('zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  ALTER TABLE "review_cases" ADD COLUMN "target_locale" "enum_review_cases_target_locale";
  ALTER TABLE "_review_cases_v" ADD COLUMN "version_target_locale" "enum__review_cases_v_version_target_locale";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "review_cases" DROP COLUMN "target_locale";
  ALTER TABLE "_review_cases_v" DROP COLUMN "version_target_locale";
  DROP TYPE "public"."enum_review_cases_target_locale";
  DROP TYPE "public"."enum__review_cases_v_version_target_locale";`)
}
