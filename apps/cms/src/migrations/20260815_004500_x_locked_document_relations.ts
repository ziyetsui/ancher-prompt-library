import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Extends Payload's polymorphic document-lock relation table for every X
 * operational collection introduced after the original CMS schema.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_query_registry_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_discovery_runs_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_discovery_pages_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_schedule_states_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_capability_probes_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_operational_locks_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_removal_events_id" integer;

   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_query_registry_fk" FOREIGN KEY ("x_query_registry_id") REFERENCES "public"."x_query_registry"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_discovery_runs_fk" FOREIGN KEY ("x_discovery_runs_id") REFERENCES "public"."x_discovery_runs"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_discovery_pages_fk" FOREIGN KEY ("x_discovery_pages_id") REFERENCES "public"."x_discovery_pages"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_schedule_states_fk" FOREIGN KEY ("x_schedule_states_id") REFERENCES "public"."x_schedule_states"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_capability_probes_fk" FOREIGN KEY ("x_capability_probes_id") REFERENCES "public"."x_capability_probes"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_operational_locks_fk" FOREIGN KEY ("x_operational_locks_id") REFERENCES "public"."x_operational_locks"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_removal_events_fk" FOREIGN KEY ("x_removal_events_id") REFERENCES "public"."x_removal_events"("id") ON DELETE cascade ON UPDATE no action;

   CREATE INDEX "payload_locked_documents_rels_x_query_registry_id_idx" ON "payload_locked_documents_rels" USING btree ("x_query_registry_id");
   CREATE INDEX "payload_locked_documents_rels_x_discovery_runs_id_idx" ON "payload_locked_documents_rels" USING btree ("x_discovery_runs_id");
   CREATE INDEX "payload_locked_documents_rels_x_discovery_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("x_discovery_pages_id");
   CREATE INDEX "payload_locked_documents_rels_x_schedule_states_id_idx" ON "payload_locked_documents_rels" USING btree ("x_schedule_states_id");
   CREATE INDEX "payload_locked_documents_rels_x_capability_probes_id_idx" ON "payload_locked_documents_rels" USING btree ("x_capability_probes_id");
   CREATE INDEX "payload_locked_documents_rels_x_operational_locks_id_idx" ON "payload_locked_documents_rels" USING btree ("x_operational_locks_id");
   CREATE INDEX "payload_locked_documents_rels_x_removal_events_id_idx" ON "payload_locked_documents_rels" USING btree ("x_removal_events_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "payload_locked_documents_rels_x_removal_events_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_operational_locks_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_capability_probes_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_schedule_states_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_discovery_pages_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_discovery_runs_id_idx";
   DROP INDEX "payload_locked_documents_rels_x_query_registry_id_idx";

   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_removal_events_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_operational_locks_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_capability_probes_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_schedule_states_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_discovery_pages_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_discovery_runs_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_query_registry_fk";

   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_removal_events_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_operational_locks_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_capability_probes_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_schedule_states_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_discovery_pages_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_discovery_runs_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_query_registry_id";`)
}
