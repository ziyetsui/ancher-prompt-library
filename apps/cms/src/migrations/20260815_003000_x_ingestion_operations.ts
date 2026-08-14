import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** Private operational persistence for the API-only X ingestion control plane. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_x_query_registry_required_capability" AS ENUM('recent', 'all');
   CREATE TYPE "public"."enum_x_query_registry_tier" AS ENUM('hot', 'daily', 'integrity');
   CREATE TYPE "public"."enum_x_discovery_runs_endpoint" AS ENUM('recent', 'all');
   CREATE TYPE "public"."enum_x_discovery_runs_outcome" AS ENUM('completed', 'completed_budgeted', 'blocked_capability', 'blocked_auth', 'rate_limited', 'partial_retryable', 'failed_terminal');
   CREATE TYPE "public"."enum_x_schedule_states_job" AS ENUM('discoverHot', 'dailyCuration', 'integritySweep');
   CREATE TYPE "public"."enum_x_capability_probes_recent_search" AS ENUM('available', 'unavailable', 'unknown');
   CREATE TYPE "public"."enum_x_capability_probes_full_archive" AS ENUM('available', 'unavailable', 'unknown');
   CREATE TYPE "public"."enum_x_removal_events_reason" AS ENUM('delete', 'protected', 'withheld', 'drop', 'revalidation_failed');

   CREATE TABLE "x_query_registry" (
    "id" serial PRIMARY KEY NOT NULL,
    "registry_i_d" varchar NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "product" varchar NOT NULL,
    "owner" varchar NOT NULL,
    "query_version" varchar NOT NULL,
    "api_query" varchar NOT NULL,
    "required_capability" "enum_x_query_registry_required_capability" DEFAULT 'recent' NOT NULL,
    "tier" "enum_x_query_registry_tier" NOT NULL,
    "semrush_cluster" varchar NOT NULL,
    "semrush_intent" varchar NOT NULL,
    "landing_template" varchar NOT NULL,
    "language_family" varchar NOT NULL,
    "canonical_model_i_ds" jsonb NOT NULL,
    "unverified_aliases" jsonb NOT NULL,
    "capability_terms" jsonb NOT NULL,
    "outcome_terms" jsonb NOT NULL,
    "prompt_terms" jsonb NOT NULL,
    "interaction_thresholds" jsonb NOT NULL,
    "media_required" boolean DEFAULT false NOT NULL,
    "valid_from" timestamp(3) with time zone NOT NULL,
    "valid_until" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_query_registry_registry_i_d_idx" ON "x_query_registry" USING btree ("registry_i_d");

   CREATE TABLE "x_discovery_runs" (
    "id" serial PRIMARY KEY NOT NULL,
    "idempotency_key" varchar NOT NULL,
    "query_registry_id" integer,
    "query_i_d" varchar NOT NULL,
    "query_version" varchar NOT NULL,
    "endpoint" "enum_x_discovery_runs_endpoint" NOT NULL,
    "window_start" timestamp(3) with time zone NOT NULL,
    "window_end" timestamp(3) with time zone NOT NULL,
    "request_hash" varchar NOT NULL,
    "next_cursor" varchar,
    "next_page_ordinal" numeric DEFAULT 0 NOT NULL,
    "outcome" "enum_x_discovery_runs_outcome",
    "candidate_count" numeric DEFAULT 0 NOT NULL,
    "completed_watermark" varchar,
    "retry_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_discovery_runs_idempotency_key_idx" ON "x_discovery_runs" USING btree ("idempotency_key");
   CREATE INDEX "x_discovery_runs_query_i_d_idx" ON "x_discovery_runs" USING btree ("query_i_d");
   CREATE INDEX "x_discovery_runs_window_start_idx" ON "x_discovery_runs" USING btree ("window_start");
   CREATE INDEX "x_discovery_runs_window_end_idx" ON "x_discovery_runs" USING btree ("window_end");
   ALTER TABLE "x_discovery_runs" ADD CONSTRAINT "x_discovery_runs_query_registry_id_x_query_registry_id_fk" FOREIGN KEY ("query_registry_id") REFERENCES "public"."x_query_registry"("id") ON DELETE set null ON UPDATE no action;

   CREATE TABLE "x_discovery_pages" (
    "id" serial PRIMARY KEY NOT NULL,
    "run_id" integer NOT NULL,
    "ordinal" numeric NOT NULL,
    "cursor" varchar,
    "next_cursor" varchar,
    "newest_i_d" varchar,
    "oldest_i_d" varchar,
    "request_hash" varchar NOT NULL,
    "result_count" numeric NOT NULL,
    "rate_limit" jsonb NOT NULL,
    "received_at" timestamp(3) with time zone NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_discovery_pages_run_ordinal_idx" ON "x_discovery_pages" USING btree ("run_id", "ordinal");
   CREATE INDEX "x_discovery_pages_run_id_idx" ON "x_discovery_pages" USING btree ("run_id");
   CREATE INDEX "x_discovery_pages_request_hash_idx" ON "x_discovery_pages" USING btree ("request_hash");
   ALTER TABLE "x_discovery_pages" ADD CONSTRAINT "x_discovery_pages_run_id_x_discovery_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."x_discovery_runs"("id") ON DELETE cascade ON UPDATE no action;

   CREATE TABLE "x_schedule_states" (
    "id" serial PRIMARY KEY NOT NULL,
    "job" "enum_x_schedule_states_job" NOT NULL,
    "next_due_at" timestamp(3) with time zone NOT NULL,
    "candidate_budget" numeric DEFAULT 1000 NOT NULL,
    "last_outcome" varchar,
    "last_run_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_schedule_states_job_idx" ON "x_schedule_states" USING btree ("job");
   CREATE INDEX "x_schedule_states_next_due_at_idx" ON "x_schedule_states" USING btree ("next_due_at");

   CREATE TABLE "x_capability_probes" (
    "id" serial PRIMARY KEY NOT NULL,
    "checked_at" timestamp(3) with time zone NOT NULL,
    "configuration_fingerprint" varchar NOT NULL,
    "credential_present" boolean NOT NULL,
    "recent_search" "enum_x_capability_probes_recent_search" NOT NULL,
    "full_archive" "enum_x_capability_probes_full_archive" NOT NULL,
    "rate_limit" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE INDEX "x_capability_probes_checked_at_idx" ON "x_capability_probes" USING btree ("checked_at");

   CREATE TABLE "x_operational_locks" (
    "id" serial PRIMARY KEY NOT NULL,
    "lock_key" varchar NOT NULL,
    "token" varchar NOT NULL,
    "expires_at" timestamp(3) with time zone NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_operational_locks_lock_key_idx" ON "x_operational_locks" USING btree ("lock_key");
   CREATE INDEX "x_operational_locks_expires_at_idx" ON "x_operational_locks" USING btree ("expires_at");

   CREATE TABLE "x_removal_events" (
    "id" serial PRIMARY KEY NOT NULL,
    "idempotency_key" varchar NOT NULL,
    "external_post_i_d" varchar NOT NULL,
    "reason" "enum_x_removal_events_reason" NOT NULL,
    "affected_prompt_item_i_ds" jsonb NOT NULL,
    "handled_at" timestamp(3) with time zone NOT NULL,
    "release_requested_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE UNIQUE INDEX "x_removal_events_idempotency_key_idx" ON "x_removal_events" USING btree ("idempotency_key");
   CREATE INDEX "x_removal_events_external_post_i_d_idx" ON "x_removal_events" USING btree ("external_post_i_d");

   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE IF NOT EXISTS 'x-discoverHot-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE IF NOT EXISTS 'x-dailyCuration-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE IF NOT EXISTS 'x-integritySweep-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE IF NOT EXISTS 'x-removal-event';
   ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE IF NOT EXISTS 'x-discoverHot-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE IF NOT EXISTS 'x-dailyCuration-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE IF NOT EXISTS 'x-integritySweep-wakeup';
   ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE IF NOT EXISTS 'x-removal-event';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "x_removal_events";
   DROP TABLE "x_operational_locks";
   DROP TABLE "x_capability_probes";
   DROP TABLE "x_schedule_states";
   DROP TABLE "x_discovery_pages";
   DROP TABLE "x_discovery_runs";
   DROP TABLE "x_query_registry";
   DROP TYPE "public"."enum_x_removal_events_reason";
   DROP TYPE "public"."enum_x_capability_probes_full_archive";
   DROP TYPE "public"."enum_x_capability_probes_recent_search";
   DROP TYPE "public"."enum_x_schedule_states_job";
   DROP TYPE "public"."enum_x_discovery_runs_outcome";
   DROP TYPE "public"."enum_x_discovery_runs_endpoint";
   DROP TYPE "public"."enum_x_query_registry_tier";
   DROP TYPE "public"."enum_x_query_registry_required_capability";`)
}
