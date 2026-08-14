import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_users_enabled_locales" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'reviewer', 'translator', 'analyst', 'service');
  CREATE TYPE "public"."enum_models_capabilities" AS ENUM('image', 'video', '3d', 'text', 'audio', 'agent');
  CREATE TYPE "public"."enum_models_aliases_language" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_models_supported_public_locales" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_models_availability" AS ENUM('active', 'legacy', 'ending', 'unverified');
  CREATE TYPE "public"."enum_models_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__models_v_version_capabilities" AS ENUM('image', 'video', '3d', 'text', 'audio', 'agent');
  CREATE TYPE "public"."enum__models_v_version_aliases_language" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum__models_v_version_supported_public_locales" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum__models_v_version_availability" AS ENUM('active', 'legacy', 'ending', 'unverified');
  CREATE TYPE "public"."enum__models_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__models_v_published_locale" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_taxonomy_terms_kind" AS ENUM('outcome', 'productionCategory', 'medium', 'promptTask', 'audience', 'industry', 'channel', 'style', 'subject', 'format', 'language', 'trend');
  CREATE TYPE "public"."enum_taxonomy_terms_lifecycle_state" AS ENUM('active', 'deprecated', 'hidden');
  CREATE TYPE "public"."enum_taxonomy_terms_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__taxonomy_terms_v_version_kind" AS ENUM('outcome', 'productionCategory', 'medium', 'promptTask', 'audience', 'industry', 'channel', 'style', 'subject', 'format', 'language', 'trend');
  CREATE TYPE "public"."enum__taxonomy_terms_v_version_lifecycle_state" AS ENUM('active', 'deprecated', 'hidden');
  CREATE TYPE "public"."enum__taxonomy_terms_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__taxonomy_terms_v_published_locale" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_source_posts_source" AS ENUM('x', 'creator_submission', 'fixture', 'other');
  CREATE TYPE "public"."enum_source_posts_relation_type" AS ENUM('root', 'thread', 'quote', 'reply', 'repost');
  CREATE TYPE "public"."enum_source_posts_prompt_completeness" AS ENUM('complete', 'partial', 'missing', 'unknown');
  CREATE TYPE "public"."enum_source_posts_availability" AS ENUM('available', 'unavailable', 'restricted', 'withdrawn');
  CREATE TYPE "public"."enum_source_posts_rights_state" AS ENUM('link_only', 'allowed', 'rights_hold', 'withdrawn', 'removed');
  CREATE TYPE "public"."enum_media_assets_origin" AS ENUM('source_embed', 'permitted_download', 'creator_upload', 'derived');
  CREATE TYPE "public"."enum_media_assets_rights_review_state" AS ENUM('pending', 'approved', 'rejected', 'hold');
  CREATE TYPE "public"."enum_media_assets_role" AS ENUM('output', 'reference', 'before', 'after', 'frame', 'poster', 'supplemental');
  CREATE TYPE "public"."enum_media_assets_moderation_state" AS ENUM('pending', 'approved', 'rejected', 'hold');
  CREATE TYPE "public"."enum_media_assets_public_decision" AS ENUM('link_only', 'allowed', 'rights_hold', 'withdrawn', 'removed');
  CREATE TYPE "public"."enum_prompt_items_translation_status_locale" AS ENUM('zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_prompt_items_translation_status_state" AS ENUM('not_requested', 'queued', 'machine_draft', 'human_review', 'ready', 'blocked', 'stale');
  CREATE TYPE "public"."enum_prompt_items_workflow_state" AS ENUM('draft', 'review_required', 'approved', 'published', 'rights_hold', 'rejected', 'withdrawn');
  CREATE TYPE "public"."enum_prompt_items_reconstructed_prompt_confidence" AS ENUM('high', 'medium', 'low');
  CREATE TYPE "public"."enum_prompt_items_canonical_noindex" AS ENUM('index', 'noindex');
  CREATE TYPE "public"."enum_prompt_items_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__prompt_items_v_version_translation_status_locale" AS ENUM('zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum__prompt_items_v_version_translation_status_state" AS ENUM('not_requested', 'queued', 'machine_draft', 'human_review', 'ready', 'blocked', 'stale');
  CREATE TYPE "public"."enum__prompt_items_v_version_workflow_state" AS ENUM('draft', 'review_required', 'approved', 'published', 'rights_hold', 'rejected', 'withdrawn');
  CREATE TYPE "public"."enum__prompt_items_v_version_reconstructed_prompt_confidence" AS ENUM('high', 'medium', 'low');
  CREATE TYPE "public"."enum__prompt_items_v_version_canonical_noindex" AS ENUM('index', 'noindex');
  CREATE TYPE "public"."enum__prompt_items_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__prompt_items_v_published_locale" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_review_cases_review_type" AS ENUM('source_attribution', 'rights_media', 'safety', 'model_identity', 'english_editorial', 'reconstructed_prompt', 'translation', 'publish', 'takedown_revalidation');
  CREATE TYPE "public"."enum_review_cases_state" AS ENUM('open', 'in_review', 'approved', 'rejected', 'reopened', 'blocked');
  CREATE TYPE "public"."enum_review_cases_decision" AS ENUM('approved', 'rejected', 'reopen');
  CREATE TYPE "public"."enum_review_cases_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__review_cases_v_version_review_type" AS ENUM('source_attribution', 'rights_media', 'safety', 'model_identity', 'english_editorial', 'reconstructed_prompt', 'translation', 'publish', 'takedown_revalidation');
  CREATE TYPE "public"."enum__review_cases_v_version_state" AS ENUM('open', 'in_review', 'approved', 'rejected', 'reopened', 'blocked');
  CREATE TYPE "public"."enum__review_cases_v_version_decision" AS ENUM('approved', 'rejected', 'reopen');
  CREATE TYPE "public"."enum__review_cases_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__review_cases_v_published_locale" AS ENUM('en', 'zh-CN', 'ja', 'ko', 'es', 'fr', 'de', 'pt-BR', 'ar');
  CREATE TYPE "public"."enum_workflow_events_previous_state" AS ENUM('draft', 'review_required', 'approved', 'published', 'rights_hold', 'rejected', 'withdrawn');
  CREATE TYPE "public"."enum_workflow_events_next_state" AS ENUM('draft', 'review_required', 'approved', 'published', 'rights_hold', 'rejected', 'withdrawn');
  CREATE TYPE "public"."enum_workflow_events_event_type" AS ENUM('workflow_transition', 'prompt_item_restored');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'translate-prompt-item', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'translate-prompt-item', 'schedulePublish');
  CREATE TABLE "users_enabled_locales" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum_users_enabled_locales",
	"id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "users_sessions" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"created_at" timestamp(3) with time zone,
	"expires_at" timestamp(3) with time zone NOT NULL
  );

  CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
	"display_name" varchar NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"email" varchar NOT NULL,
	"reset_password_token" varchar,
	"reset_password_expiration" timestamp(3) with time zone,
	"salt" varchar,
	"hash" varchar,
	"login_attempts" numeric DEFAULT 0,
	"lock_until" timestamp(3) with time zone
  );

  CREATE TABLE "models_capabilities" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum_models_capabilities",
	"id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "models_aliases" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"value" varchar,
	"source" varchar,
	"language" "enum_models_aliases_language",
	"confidence" numeric,
	"verified" boolean DEFAULT false
  );

  CREATE TABLE "models_supported_public_locales" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum_models_supported_public_locales",
	"id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "models" (
	"id" serial PRIMARY KEY NOT NULL,
	"canonical_name" varchar,
	"slug" varchar,
	"vendor" varchar,
	"family" varchar,
	"official_product_u_r_l" varchar,
	"release_date" timestamp(3) with time zone,
	"last_verified_at" timestamp(3) with time zone,
	"availability" "enum_models_availability" DEFAULT 'unverified',
	"ingestion_query_groups" jsonb,
	"generator_destinations" jsonb,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_models_status" DEFAULT 'draft'
  );

  CREATE TABLE "models_locales" (
	"editorial_caveats" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "_models_v_version_capabilities" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum__models_v_version_capabilities",
	"id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "_models_v_version_aliases" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"value" varchar,
	"source" varchar,
	"language" "enum__models_v_version_aliases_language",
	"confidence" numeric,
	"verified" boolean DEFAULT false,
	"_uuid" varchar
  );

  CREATE TABLE "_models_v_version_supported_public_locales" (
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"value" "enum__models_v_version_supported_public_locales",
	"id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "_models_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_canonical_name" varchar,
	"version_slug" varchar,
	"version_vendor" varchar,
	"version_family" varchar,
	"version_official_product_u_r_l" varchar,
	"version_release_date" timestamp(3) with time zone,
	"version_last_verified_at" timestamp(3) with time zone,
	"version_availability" "enum__models_v_version_availability" DEFAULT 'unverified',
	"version_ingestion_query_groups" jsonb,
	"version_generator_destinations" jsonb,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__models_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"snapshot" boolean,
	"published_locale" "enum__models_v_published_locale",
	"latest" boolean,
	"autosave" boolean
  );

  CREATE TABLE "_models_v_locales" (
	"version_editorial_caveats" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "taxonomy_terms" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" "enum_taxonomy_terms_kind",
	"slug" varchar,
	"parent_id" integer,
	"sort_priority" numeric DEFAULT 0,
	"lifecycle_state" "enum_taxonomy_terms_lifecycle_state" DEFAULT 'active',
	"query_terms" jsonb,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_taxonomy_terms_status" DEFAULT 'draft'
  );

  CREATE TABLE "taxonomy_terms_locales" (
	"label" varchar,
	"description" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "taxonomy_terms_texts" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"text" varchar
  );

  CREATE TABLE "_taxonomy_terms_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_kind" "enum__taxonomy_terms_v_version_kind",
	"version_slug" varchar,
	"version_parent_id" integer,
	"version_sort_priority" numeric DEFAULT 0,
	"version_lifecycle_state" "enum__taxonomy_terms_v_version_lifecycle_state" DEFAULT 'active',
	"version_query_terms" jsonb,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__taxonomy_terms_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"snapshot" boolean,
	"published_locale" "enum__taxonomy_terms_v_published_locale",
	"latest" boolean,
	"autosave" boolean
  );

  CREATE TABLE "_taxonomy_terms_v_locales" (
	"version_label" varchar,
	"version_description" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "_taxonomy_terms_v_texts" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"text" varchar
  );

  CREATE TABLE "source_posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" "enum_source_posts_source" NOT NULL,
	"external_post_i_d" varchar NOT NULL,
	"canonical_permalink" varchar NOT NULL,
	"relation_type" "enum_source_posts_relation_type" DEFAULT 'root' NOT NULL,
	"author_handle" varchar,
	"author_display_name" varchar,
	"author_profile_u_r_l" varchar,
	"permitted_avatar_reference" varchar,
	"original_language" varchar NOT NULL,
	"raw_source_text" varchar NOT NULL,
	"posted_at" timestamp(3) with time zone NOT NULL,
	"retrieved_at" timestamp(3) with time zone NOT NULL,
	"thread_root_i_d" varchar,
	"quote_post_i_d" varchar,
	"reply_to_post_i_d" varchar,
	"prompt_completeness" "enum_source_posts_prompt_completeness" DEFAULT 'unknown',
	"ordered_media_references" jsonb,
	"metric_snapshots" jsonb,
	"availability" "enum_source_posts_availability" DEFAULT 'available' NOT NULL,
	"rights_state" "enum_source_posts_rights_state" DEFAULT 'link_only' NOT NULL,
	"last_revalidated_at" timestamp(3) with time zone,
	"response_hash" varchar NOT NULL,
	"parser_version" varchar NOT NULL,
	"source_schema_version" varchar NOT NULL,
	"public_attribution_display_author" varchar NOT NULL,
	"public_attribution_permalink" varchar NOT NULL,
	"public_attribution_source_date" timestamp(3) with time zone NOT NULL,
	"public_attribution_source_language" varchar NOT NULL,
	"public_attribution_approved" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "media_assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"origin" "enum_media_assets_origin" NOT NULL,
	"original_u_r_l" varchar NOT NULL,
	"source_post_id" integer NOT NULL,
	"permission_license_basis" varchar NOT NULL,
	"rights_review_state" "enum_media_assets_rights_review_state" DEFAULT 'pending' NOT NULL,
	"sha256" varchar NOT NULL,
	"perceptual_hash" varchar,
	"duration_seconds" numeric,
	"role" "enum_media_assets_role" NOT NULL,
	"moderation_state" "enum_media_assets_moderation_state" DEFAULT 'pending',
	"last_source_check_at" timestamp(3) with time zone,
	"public_decision" "enum_media_assets_public_decision" DEFAULT 'link_only' NOT NULL,
	"public_u_r_l" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"url" varchar,
	"thumbnail_u_r_l" varchar,
	"filename" varchar,
	"mime_type" varchar,
	"filesize" numeric,
	"width" numeric,
	"height" numeric,
	"focal_x" numeric,
	"focal_y" numeric
  );

  CREATE TABLE "media_assets_locales" (
	"alt_text" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "prompt_items_translation_status" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"locale" "enum_prompt_items_translation_status_locale",
	"state" "enum_prompt_items_translation_status_state" DEFAULT 'not_requested',
	"source_hash" varchar,
	"assignee_id" integer,
	"provider" varchar,
	"method" varchar,
	"model_version" varchar,
	"qa_score" numeric,
	"reviewer_id" integer,
	"reviewed_at" timestamp(3) with time zone,
	"last_error" varchar
  );

  CREATE TABLE "prompt_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar,
	"model_unknown" boolean DEFAULT false,
	"primary_outcome_id" integer,
	"workflow_state" "enum_prompt_items_workflow_state" DEFAULT 'draft',
	"workflow_reason" varchar,
	"public_eligible" boolean DEFAULT false,
	"published_at" timestamp(3) with time zone,
	"opportunity_play_order" numeric,
	"author_prompt_verbatim_text" varchar,
	"author_prompt_source_language" varchar,
	"author_prompt_source_span_u_r_l" varchar,
	"author_prompt_extraction_confidence" numeric,
	"author_prompt_missing" boolean DEFAULT true,
	"english_prompt_parameters" jsonb,
	"english_prompt_source_revision_hash" varchar,
	"reconstructed_prompt_parameters" jsonb,
	"reconstructed_prompt_confidence" "enum_prompt_items_reconstructed_prompt_confidence",
	"reconstructed_prompt_evidence_basis" varchar,
	"reconstructed_prompt_method_version" varchar,
	"reconstructed_prompt_provider" varchar,
	"reconstructed_prompt_model_version" varchar,
	"reconstructed_prompt_generated_at" timestamp(3) with time zone,
	"reconstructed_prompt_reviewer_id" integer,
	"reconstructed_prompt_approved_at" timestamp(3) with time zone,
	"canonical_english_revision_hash" varchar,
	"restored_from_version" varchar,
	"score" jsonb,
	"editorial_boost" numeric DEFAULT 0,
	"generator_target" varchar,
	"generator_payload" jsonb,
	"generator_last_verified_at" timestamp(3) with time zone,
	"canonical_noindex" "enum_prompt_items_canonical_noindex" DEFAULT 'index',
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_prompt_items_status" DEFAULT 'draft'
  );

  CREATE TABLE "prompt_items_locales" (
	"title" varchar,
	"summary" varchar,
	"english_prompt_title" varchar,
	"english_prompt_prompt" varchar,
	"english_prompt_negative_prompt" varchar,
	"english_prompt_how_to_use" varchar,
	"english_prompt_expected_result" varchar,
	"reconstructed_prompt_prompt" varchar,
	"reconstructed_prompt_negative_constraints" varchar,
	"reconstructed_prompt_rationale" varchar,
	"seo_title" varchar,
	"seo_description" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "prompt_items_texts" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"text" varchar
  );

  CREATE TABLE "prompt_items_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"models_id" integer,
	"taxonomy_terms_id" integer,
	"source_posts_id" integer,
	"media_assets_id" integer
  );

  CREATE TABLE "_prompt_items_v_version_translation_status" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"locale" "enum__prompt_items_v_version_translation_status_locale",
	"state" "enum__prompt_items_v_version_translation_status_state" DEFAULT 'not_requested',
	"source_hash" varchar,
	"assignee_id" integer,
	"provider" varchar,
	"method" varchar,
	"model_version" varchar,
	"qa_score" numeric,
	"reviewer_id" integer,
	"reviewed_at" timestamp(3) with time zone,
	"last_error" varchar,
	"_uuid" varchar
  );

  CREATE TABLE "_prompt_items_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_slug" varchar,
	"version_model_unknown" boolean DEFAULT false,
	"version_primary_outcome_id" integer,
	"version_workflow_state" "enum__prompt_items_v_version_workflow_state" DEFAULT 'draft',
	"version_workflow_reason" varchar,
	"version_public_eligible" boolean DEFAULT false,
	"version_published_at" timestamp(3) with time zone,
	"version_opportunity_play_order" numeric,
	"version_author_prompt_verbatim_text" varchar,
	"version_author_prompt_source_language" varchar,
	"version_author_prompt_source_span_u_r_l" varchar,
	"version_author_prompt_extraction_confidence" numeric,
	"version_author_prompt_missing" boolean DEFAULT true,
	"version_english_prompt_parameters" jsonb,
	"version_english_prompt_source_revision_hash" varchar,
	"version_reconstructed_prompt_parameters" jsonb,
	"version_reconstructed_prompt_confidence" "enum__prompt_items_v_version_reconstructed_prompt_confidence",
	"version_reconstructed_prompt_evidence_basis" varchar,
	"version_reconstructed_prompt_method_version" varchar,
	"version_reconstructed_prompt_provider" varchar,
	"version_reconstructed_prompt_model_version" varchar,
	"version_reconstructed_prompt_generated_at" timestamp(3) with time zone,
	"version_reconstructed_prompt_reviewer_id" integer,
	"version_reconstructed_prompt_approved_at" timestamp(3) with time zone,
	"version_canonical_english_revision_hash" varchar,
	"version_restored_from_version" varchar,
	"version_score" jsonb,
	"version_editorial_boost" numeric DEFAULT 0,
	"version_generator_target" varchar,
	"version_generator_payload" jsonb,
	"version_generator_last_verified_at" timestamp(3) with time zone,
	"version_canonical_noindex" "enum__prompt_items_v_version_canonical_noindex" DEFAULT 'index',
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__prompt_items_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"snapshot" boolean,
	"published_locale" "enum__prompt_items_v_published_locale",
	"latest" boolean,
	"autosave" boolean
  );

  CREATE TABLE "_prompt_items_v_locales" (
	"version_title" varchar,
	"version_summary" varchar,
	"version_english_prompt_title" varchar,
	"version_english_prompt_prompt" varchar,
	"version_english_prompt_negative_prompt" varchar,
	"version_english_prompt_how_to_use" varchar,
	"version_english_prompt_expected_result" varchar,
	"version_reconstructed_prompt_prompt" varchar,
	"version_reconstructed_prompt_negative_constraints" varchar,
	"version_reconstructed_prompt_rationale" varchar,
	"version_seo_title" varchar,
	"version_seo_description" varchar,
	"id" serial PRIMARY KEY NOT NULL,
	"_locale" "_locales" NOT NULL,
	"_parent_id" integer NOT NULL
  );

  CREATE TABLE "_prompt_items_v_texts" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer NOT NULL,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"text" varchar
  );

  CREATE TABLE "_prompt_items_v_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"models_id" integer,
	"taxonomy_terms_id" integer,
	"source_posts_id" integer,
	"media_assets_id" integer
  );

  CREATE TABLE "review_cases" (
	"id" serial PRIMARY KEY NOT NULL,
	"prompt_item_id" integer,
	"review_type" "enum_review_cases_review_type",
	"state" "enum_review_cases_state" DEFAULT 'open',
	"assignee_id" integer,
	"submitted_by_id" integer,
	"checklist" jsonb,
	"evidence_links" jsonb,
	"comments" varchar,
	"decision" "enum_review_cases_decision",
	"reviewer_id" integer,
	"reviewed_at" timestamp(3) with time zone,
	"policy_version" varchar DEFAULT 'm2a-cms-v1',
	"sla_due_at" timestamp(3) with time zone,
	"escalation_reason" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_review_cases_status" DEFAULT 'draft'
  );

  CREATE TABLE "_review_cases_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_prompt_item_id" integer,
	"version_review_type" "enum__review_cases_v_version_review_type",
	"version_state" "enum__review_cases_v_version_state" DEFAULT 'open',
	"version_assignee_id" integer,
	"version_submitted_by_id" integer,
	"version_checklist" jsonb,
	"version_evidence_links" jsonb,
	"version_comments" varchar,
	"version_decision" "enum__review_cases_v_version_decision",
	"version_reviewer_id" integer,
	"version_reviewed_at" timestamp(3) with time zone,
	"version_policy_version" varchar DEFAULT 'm2a-cms-v1',
	"version_sla_due_at" timestamp(3) with time zone,
	"version_escalation_reason" varchar,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__review_cases_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"snapshot" boolean,
	"published_locale" "enum__review_cases_v_published_locale",
	"latest" boolean,
	"autosave" boolean
  );

  CREATE TABLE "workflow_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"prompt_item_id" integer NOT NULL,
	"previous_state" "enum_workflow_events_previous_state" NOT NULL,
	"next_state" "enum_workflow_events_next_state" NOT NULL,
	"actor_id" integer NOT NULL,
	"reason" varchar NOT NULL,
	"correlation_i_d" varchar NOT NULL,
	"revision_hash" varchar NOT NULL,
	"policy_version" varchar DEFAULT 'm2a-cms-v1' NOT NULL,
	"occurred_at" timestamp(3) with time zone NOT NULL,
	"event_type" "enum_workflow_events_event_type" DEFAULT 'workflow_transition',
	"restored_from_version" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_kv" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar NOT NULL,
	"data" jsonb NOT NULL
  );

  CREATE TABLE "payload_jobs_log" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"executed_at" timestamp(3) with time zone NOT NULL,
	"completed_at" timestamp(3) with time zone NOT NULL,
	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
	"task_i_d" varchar NOT NULL,
	"input" jsonb,
	"output" jsonb,
	"state" "enum_payload_jobs_log_state" NOT NULL,
	"error" jsonb
  );

  CREATE TABLE "payload_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"input" jsonb,
	"completed_at" timestamp(3) with time zone,
	"total_tried" numeric DEFAULT 0,
	"has_error" boolean DEFAULT false,
	"error" jsonb,
	"task_slug" "enum_payload_jobs_task_slug",
	"queue" varchar DEFAULT 'default',
	"wait_until" timestamp(3) with time zone,
	"processing" boolean DEFAULT false,
	"concurrency_key" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_locked_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"global_slug" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_locked_documents_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"users_id" integer,
	"models_id" integer,
	"taxonomy_terms_id" integer,
	"source_posts_id" integer,
	"media_assets_id" integer,
	"prompt_items_id" integer,
	"review_cases_id" integer,
	"workflow_events_id" integer
  );

  CREATE TABLE "payload_preferences" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar,
	"value" jsonb,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_preferences_rels" (
	"id" serial PRIMARY KEY NOT NULL,
	"order" integer,
	"parent_id" integer NOT NULL,
	"path" varchar NOT NULL,
	"users_id" integer
  );

  CREATE TABLE "payload_migrations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar,
	"batch" numeric,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "users_enabled_locales" ADD CONSTRAINT "users_enabled_locales_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "models_capabilities" ADD CONSTRAINT "models_capabilities_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "models_aliases" ADD CONSTRAINT "models_aliases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "models_supported_public_locales" ADD CONSTRAINT "models_supported_public_locales_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "models_locales" ADD CONSTRAINT "models_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_models_v_version_capabilities" ADD CONSTRAINT "_models_v_version_capabilities_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_models_v_version_aliases" ADD CONSTRAINT "_models_v_version_aliases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_models_v_version_supported_public_locales" ADD CONSTRAINT "_models_v_version_supported_public_locales_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_models_v" ADD CONSTRAINT "_models_v_parent_id_models_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."models"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_models_v_locales" ADD CONSTRAINT "_models_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_models_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "taxonomy_terms" ADD CONSTRAINT "taxonomy_terms_parent_id_taxonomy_terms_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "taxonomy_terms_locales" ADD CONSTRAINT "taxonomy_terms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "taxonomy_terms_texts" ADD CONSTRAINT "taxonomy_terms_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_taxonomy_terms_v" ADD CONSTRAINT "_taxonomy_terms_v_parent_id_taxonomy_terms_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_taxonomy_terms_v" ADD CONSTRAINT "_taxonomy_terms_v_version_parent_id_taxonomy_terms_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_taxonomy_terms_v_locales" ADD CONSTRAINT "_taxonomy_terms_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_taxonomy_terms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_taxonomy_terms_v_texts" ADD CONSTRAINT "_taxonomy_terms_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_taxonomy_terms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_source_post_id_source_posts_id_fk" FOREIGN KEY ("source_post_id") REFERENCES "public"."source_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_assets_locales" ADD CONSTRAINT "media_assets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_translation_status" ADD CONSTRAINT "prompt_items_translation_status_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prompt_items_translation_status" ADD CONSTRAINT "prompt_items_translation_status_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prompt_items_translation_status" ADD CONSTRAINT "prompt_items_translation_status_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."prompt_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items" ADD CONSTRAINT "prompt_items_primary_outcome_id_taxonomy_terms_id_fk" FOREIGN KEY ("primary_outcome_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prompt_items" ADD CONSTRAINT "prompt_items_reconstructed_prompt_reviewer_id_users_id_fk" FOREIGN KEY ("reconstructed_prompt_reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prompt_items_locales" ADD CONSTRAINT "prompt_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."prompt_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_texts" ADD CONSTRAINT "prompt_items_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prompt_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_rels" ADD CONSTRAINT "prompt_items_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prompt_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_rels" ADD CONSTRAINT "prompt_items_rels_models_fk" FOREIGN KEY ("models_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_rels" ADD CONSTRAINT "prompt_items_rels_taxonomy_terms_fk" FOREIGN KEY ("taxonomy_terms_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_rels" ADD CONSTRAINT "prompt_items_rels_source_posts_fk" FOREIGN KEY ("source_posts_id") REFERENCES "public"."source_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prompt_items_rels" ADD CONSTRAINT "prompt_items_rels_media_assets_fk" FOREIGN KEY ("media_assets_id") REFERENCES "public"."media_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_version_translation_status" ADD CONSTRAINT "_prompt_items_v_version_translation_status_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_version_translation_status" ADD CONSTRAINT "_prompt_items_v_version_translation_status_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_version_translation_status" ADD CONSTRAINT "_prompt_items_v_version_translation_status_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_prompt_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v" ADD CONSTRAINT "_prompt_items_v_parent_id_prompt_items_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prompt_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prompt_items_v" ADD CONSTRAINT "_prompt_items_v_version_primary_outcome_id_taxonomy_terms_id_fk" FOREIGN KEY ("version_primary_outcome_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prompt_items_v" ADD CONSTRAINT "_prompt_items_v_version_reconstructed_prompt_reviewer_id_users_id_fk" FOREIGN KEY ("version_reconstructed_prompt_reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_locales" ADD CONSTRAINT "_prompt_items_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_prompt_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_texts" ADD CONSTRAINT "_prompt_items_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_prompt_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_rels" ADD CONSTRAINT "_prompt_items_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_prompt_items_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_rels" ADD CONSTRAINT "_prompt_items_v_rels_models_fk" FOREIGN KEY ("models_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_rels" ADD CONSTRAINT "_prompt_items_v_rels_taxonomy_terms_fk" FOREIGN KEY ("taxonomy_terms_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_rels" ADD CONSTRAINT "_prompt_items_v_rels_source_posts_fk" FOREIGN KEY ("source_posts_id") REFERENCES "public"."source_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prompt_items_v_rels" ADD CONSTRAINT "_prompt_items_v_rels_media_assets_fk" FOREIGN KEY ("media_assets_id") REFERENCES "public"."media_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "review_cases" ADD CONSTRAINT "review_cases_prompt_item_id_prompt_items_id_fk" FOREIGN KEY ("prompt_item_id") REFERENCES "public"."prompt_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "review_cases" ADD CONSTRAINT "review_cases_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "review_cases" ADD CONSTRAINT "review_cases_submitted_by_id_users_id_fk" FOREIGN KEY ("submitted_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "review_cases" ADD CONSTRAINT "review_cases_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_review_cases_v" ADD CONSTRAINT "_review_cases_v_parent_id_review_cases_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."review_cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_review_cases_v" ADD CONSTRAINT "_review_cases_v_version_prompt_item_id_prompt_items_id_fk" FOREIGN KEY ("version_prompt_item_id") REFERENCES "public"."prompt_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_review_cases_v" ADD CONSTRAINT "_review_cases_v_version_assignee_id_users_id_fk" FOREIGN KEY ("version_assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_review_cases_v" ADD CONSTRAINT "_review_cases_v_version_submitted_by_id_users_id_fk" FOREIGN KEY ("version_submitted_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_review_cases_v" ADD CONSTRAINT "_review_cases_v_version_reviewer_id_users_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_prompt_item_id_prompt_items_id_fk" FOREIGN KEY ("prompt_item_id") REFERENCES "public"."prompt_items"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "workflow_events" ADD CONSTRAINT "workflow_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_models_fk" FOREIGN KEY ("models_id") REFERENCES "public"."models"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_taxonomy_terms_fk" FOREIGN KEY ("taxonomy_terms_id") REFERENCES "public"."taxonomy_terms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_source_posts_fk" FOREIGN KEY ("source_posts_id") REFERENCES "public"."source_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_assets_fk" FOREIGN KEY ("media_assets_id") REFERENCES "public"."media_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_prompt_items_fk" FOREIGN KEY ("prompt_items_id") REFERENCES "public"."prompt_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_review_cases_fk" FOREIGN KEY ("review_cases_id") REFERENCES "public"."review_cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_workflow_events_fk" FOREIGN KEY ("workflow_events_id") REFERENCES "public"."workflow_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_enabled_locales_order_idx" ON "users_enabled_locales" USING btree ("order");
  CREATE INDEX "users_enabled_locales_parent_idx" ON "users_enabled_locales" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "models_capabilities_order_idx" ON "models_capabilities" USING btree ("order");
  CREATE INDEX "models_capabilities_parent_idx" ON "models_capabilities" USING btree ("parent_id");
  CREATE INDEX "models_aliases_order_idx" ON "models_aliases" USING btree ("_order");
  CREATE INDEX "models_aliases_parent_id_idx" ON "models_aliases" USING btree ("_parent_id");
  CREATE INDEX "models_supported_public_locales_order_idx" ON "models_supported_public_locales" USING btree ("order");
  CREATE INDEX "models_supported_public_locales_parent_idx" ON "models_supported_public_locales" USING btree ("parent_id");
  CREATE UNIQUE INDEX "models_slug_idx" ON "models" USING btree ("slug");
  CREATE INDEX "models_updated_at_idx" ON "models" USING btree ("updated_at");
  CREATE INDEX "models_created_at_idx" ON "models" USING btree ("created_at");
  CREATE INDEX "models__status_idx" ON "models" USING btree ("_status");
  CREATE UNIQUE INDEX "models_locales_locale_parent_id_unique" ON "models_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_models_v_version_capabilities_order_idx" ON "_models_v_version_capabilities" USING btree ("order");
  CREATE INDEX "_models_v_version_capabilities_parent_idx" ON "_models_v_version_capabilities" USING btree ("parent_id");
  CREATE INDEX "_models_v_version_aliases_order_idx" ON "_models_v_version_aliases" USING btree ("_order");
  CREATE INDEX "_models_v_version_aliases_parent_id_idx" ON "_models_v_version_aliases" USING btree ("_parent_id");
  CREATE INDEX "_models_v_version_supported_public_locales_order_idx" ON "_models_v_version_supported_public_locales" USING btree ("order");
  CREATE INDEX "_models_v_version_supported_public_locales_parent_idx" ON "_models_v_version_supported_public_locales" USING btree ("parent_id");
  CREATE INDEX "_models_v_parent_idx" ON "_models_v" USING btree ("parent_id");
  CREATE INDEX "_models_v_version_version_slug_idx" ON "_models_v" USING btree ("version_slug");
  CREATE INDEX "_models_v_version_version_updated_at_idx" ON "_models_v" USING btree ("version_updated_at");
  CREATE INDEX "_models_v_version_version_created_at_idx" ON "_models_v" USING btree ("version_created_at");
  CREATE INDEX "_models_v_version_version__status_idx" ON "_models_v" USING btree ("version__status");
  CREATE INDEX "_models_v_created_at_idx" ON "_models_v" USING btree ("created_at");
  CREATE INDEX "_models_v_updated_at_idx" ON "_models_v" USING btree ("updated_at");
  CREATE INDEX "_models_v_snapshot_idx" ON "_models_v" USING btree ("snapshot");
  CREATE INDEX "_models_v_published_locale_idx" ON "_models_v" USING btree ("published_locale");
  CREATE INDEX "_models_v_latest_idx" ON "_models_v" USING btree ("latest");
  CREATE INDEX "_models_v_autosave_idx" ON "_models_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_models_v_locales_locale_parent_id_unique" ON "_models_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "taxonomy_terms_slug_idx" ON "taxonomy_terms" USING btree ("slug");
  CREATE INDEX "taxonomy_terms_parent_idx" ON "taxonomy_terms" USING btree ("parent_id");
  CREATE INDEX "taxonomy_terms_updated_at_idx" ON "taxonomy_terms" USING btree ("updated_at");
  CREATE INDEX "taxonomy_terms_created_at_idx" ON "taxonomy_terms" USING btree ("created_at");
  CREATE INDEX "taxonomy_terms__status_idx" ON "taxonomy_terms" USING btree ("_status");
  CREATE UNIQUE INDEX "taxonomy_terms_locales_locale_parent_id_unique" ON "taxonomy_terms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "taxonomy_terms_texts_order_parent" ON "taxonomy_terms_texts" USING btree ("order","parent_id");
  CREATE INDEX "_taxonomy_terms_v_parent_idx" ON "_taxonomy_terms_v" USING btree ("parent_id");
  CREATE INDEX "_taxonomy_terms_v_version_version_slug_idx" ON "_taxonomy_terms_v" USING btree ("version_slug");
  CREATE INDEX "_taxonomy_terms_v_version_version_parent_idx" ON "_taxonomy_terms_v" USING btree ("version_parent_id");
  CREATE INDEX "_taxonomy_terms_v_version_version_updated_at_idx" ON "_taxonomy_terms_v" USING btree ("version_updated_at");
  CREATE INDEX "_taxonomy_terms_v_version_version_created_at_idx" ON "_taxonomy_terms_v" USING btree ("version_created_at");
  CREATE INDEX "_taxonomy_terms_v_version_version__status_idx" ON "_taxonomy_terms_v" USING btree ("version__status");
  CREATE INDEX "_taxonomy_terms_v_created_at_idx" ON "_taxonomy_terms_v" USING btree ("created_at");
  CREATE INDEX "_taxonomy_terms_v_updated_at_idx" ON "_taxonomy_terms_v" USING btree ("updated_at");
  CREATE INDEX "_taxonomy_terms_v_snapshot_idx" ON "_taxonomy_terms_v" USING btree ("snapshot");
  CREATE INDEX "_taxonomy_terms_v_published_locale_idx" ON "_taxonomy_terms_v" USING btree ("published_locale");
  CREATE INDEX "_taxonomy_terms_v_latest_idx" ON "_taxonomy_terms_v" USING btree ("latest");
  CREATE INDEX "_taxonomy_terms_v_autosave_idx" ON "_taxonomy_terms_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_taxonomy_terms_v_locales_locale_parent_id_unique" ON "_taxonomy_terms_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_taxonomy_terms_v_texts_order_parent" ON "_taxonomy_terms_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "source_posts_external_post_i_d_idx" ON "source_posts" USING btree ("external_post_i_d");
  CREATE UNIQUE INDEX "source_posts_canonical_permalink_idx" ON "source_posts" USING btree ("canonical_permalink");
  CREATE INDEX "source_posts_updated_at_idx" ON "source_posts" USING btree ("updated_at");
  CREATE INDEX "source_posts_created_at_idx" ON "source_posts" USING btree ("created_at");
  CREATE UNIQUE INDEX "source_externalPostID_idx" ON "source_posts" USING btree ("source","external_post_i_d");
  CREATE INDEX "media_assets_source_post_idx" ON "media_assets" USING btree ("source_post_id");
  CREATE INDEX "media_assets_sha256_idx" ON "media_assets" USING btree ("sha256");
  CREATE INDEX "media_assets_updated_at_idx" ON "media_assets" USING btree ("updated_at");
  CREATE INDEX "media_assets_created_at_idx" ON "media_assets" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_assets_filename_idx" ON "media_assets" USING btree ("filename");
  CREATE UNIQUE INDEX "media_assets_locales_locale_parent_id_unique" ON "media_assets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "prompt_items_translation_status_order_idx" ON "prompt_items_translation_status" USING btree ("_order");
  CREATE INDEX "prompt_items_translation_status_parent_id_idx" ON "prompt_items_translation_status" USING btree ("_parent_id");
  CREATE INDEX "prompt_items_translation_status_assignee_idx" ON "prompt_items_translation_status" USING btree ("assignee_id");
  CREATE INDEX "prompt_items_translation_status_reviewer_idx" ON "prompt_items_translation_status" USING btree ("reviewer_id");
  CREATE UNIQUE INDEX "prompt_items_slug_idx" ON "prompt_items" USING btree ("slug");
  CREATE INDEX "prompt_items_primary_outcome_idx" ON "prompt_items" USING btree ("primary_outcome_id");
  CREATE INDEX "prompt_items_reconstructed_prompt_reconstructed_prompt_r_idx" ON "prompt_items" USING btree ("reconstructed_prompt_reviewer_id");
  CREATE INDEX "prompt_items_canonical_english_revision_hash_idx" ON "prompt_items" USING btree ("canonical_english_revision_hash");
  CREATE INDEX "prompt_items_updated_at_idx" ON "prompt_items" USING btree ("updated_at");
  CREATE INDEX "prompt_items_created_at_idx" ON "prompt_items" USING btree ("created_at");
  CREATE INDEX "prompt_items__status_idx" ON "prompt_items" USING btree ("_status");
  CREATE UNIQUE INDEX "prompt_items_locales_locale_parent_id_unique" ON "prompt_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "prompt_items_texts_order_parent" ON "prompt_items_texts" USING btree ("order","parent_id");
  CREATE INDEX "prompt_items_rels_order_idx" ON "prompt_items_rels" USING btree ("order");
  CREATE INDEX "prompt_items_rels_parent_idx" ON "prompt_items_rels" USING btree ("parent_id");
  CREATE INDEX "prompt_items_rels_path_idx" ON "prompt_items_rels" USING btree ("path");
  CREATE INDEX "prompt_items_rels_models_id_idx" ON "prompt_items_rels" USING btree ("models_id");
  CREATE INDEX "prompt_items_rels_taxonomy_terms_id_idx" ON "prompt_items_rels" USING btree ("taxonomy_terms_id");
  CREATE INDEX "prompt_items_rels_source_posts_id_idx" ON "prompt_items_rels" USING btree ("source_posts_id");
  CREATE INDEX "prompt_items_rels_media_assets_id_idx" ON "prompt_items_rels" USING btree ("media_assets_id");
  CREATE INDEX "_prompt_items_v_version_translation_status_order_idx" ON "_prompt_items_v_version_translation_status" USING btree ("_order");
  CREATE INDEX "_prompt_items_v_version_translation_status_parent_id_idx" ON "_prompt_items_v_version_translation_status" USING btree ("_parent_id");
  CREATE INDEX "_prompt_items_v_version_translation_status_assignee_idx" ON "_prompt_items_v_version_translation_status" USING btree ("assignee_id");
  CREATE INDEX "_prompt_items_v_version_translation_status_reviewer_idx" ON "_prompt_items_v_version_translation_status" USING btree ("reviewer_id");
  CREATE INDEX "_prompt_items_v_parent_idx" ON "_prompt_items_v" USING btree ("parent_id");
  CREATE INDEX "_prompt_items_v_version_version_slug_idx" ON "_prompt_items_v" USING btree ("version_slug");
  CREATE INDEX "_prompt_items_v_version_version_primary_outcome_idx" ON "_prompt_items_v" USING btree ("version_primary_outcome_id");
  CREATE INDEX "_prompt_items_v_version_reconstructed_prompt_version_rec_idx" ON "_prompt_items_v" USING btree ("version_reconstructed_prompt_reviewer_id");
  CREATE INDEX "_prompt_items_v_version_version_canonical_english_revisi_idx" ON "_prompt_items_v" USING btree ("version_canonical_english_revision_hash");
  CREATE INDEX "_prompt_items_v_version_version_updated_at_idx" ON "_prompt_items_v" USING btree ("version_updated_at");
  CREATE INDEX "_prompt_items_v_version_version_created_at_idx" ON "_prompt_items_v" USING btree ("version_created_at");
  CREATE INDEX "_prompt_items_v_version_version__status_idx" ON "_prompt_items_v" USING btree ("version__status");
  CREATE INDEX "_prompt_items_v_created_at_idx" ON "_prompt_items_v" USING btree ("created_at");
  CREATE INDEX "_prompt_items_v_updated_at_idx" ON "_prompt_items_v" USING btree ("updated_at");
  CREATE INDEX "_prompt_items_v_snapshot_idx" ON "_prompt_items_v" USING btree ("snapshot");
  CREATE INDEX "_prompt_items_v_published_locale_idx" ON "_prompt_items_v" USING btree ("published_locale");
  CREATE INDEX "_prompt_items_v_latest_idx" ON "_prompt_items_v" USING btree ("latest");
  CREATE INDEX "_prompt_items_v_autosave_idx" ON "_prompt_items_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_prompt_items_v_locales_locale_parent_id_unique" ON "_prompt_items_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_prompt_items_v_texts_order_parent" ON "_prompt_items_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_prompt_items_v_rels_order_idx" ON "_prompt_items_v_rels" USING btree ("order");
  CREATE INDEX "_prompt_items_v_rels_parent_idx" ON "_prompt_items_v_rels" USING btree ("parent_id");
  CREATE INDEX "_prompt_items_v_rels_path_idx" ON "_prompt_items_v_rels" USING btree ("path");
  CREATE INDEX "_prompt_items_v_rels_models_id_idx" ON "_prompt_items_v_rels" USING btree ("models_id");
  CREATE INDEX "_prompt_items_v_rels_taxonomy_terms_id_idx" ON "_prompt_items_v_rels" USING btree ("taxonomy_terms_id");
  CREATE INDEX "_prompt_items_v_rels_source_posts_id_idx" ON "_prompt_items_v_rels" USING btree ("source_posts_id");
  CREATE INDEX "_prompt_items_v_rels_media_assets_id_idx" ON "_prompt_items_v_rels" USING btree ("media_assets_id");
  CREATE INDEX "review_cases_prompt_item_idx" ON "review_cases" USING btree ("prompt_item_id");
  CREATE INDEX "review_cases_assignee_idx" ON "review_cases" USING btree ("assignee_id");
  CREATE INDEX "review_cases_submitted_by_idx" ON "review_cases" USING btree ("submitted_by_id");
  CREATE INDEX "review_cases_reviewer_idx" ON "review_cases" USING btree ("reviewer_id");
  CREATE INDEX "review_cases_updated_at_idx" ON "review_cases" USING btree ("updated_at");
  CREATE INDEX "review_cases_created_at_idx" ON "review_cases" USING btree ("created_at");
  CREATE INDEX "review_cases__status_idx" ON "review_cases" USING btree ("_status");
  CREATE INDEX "_review_cases_v_parent_idx" ON "_review_cases_v" USING btree ("parent_id");
  CREATE INDEX "_review_cases_v_version_version_prompt_item_idx" ON "_review_cases_v" USING btree ("version_prompt_item_id");
  CREATE INDEX "_review_cases_v_version_version_assignee_idx" ON "_review_cases_v" USING btree ("version_assignee_id");
  CREATE INDEX "_review_cases_v_version_version_submitted_by_idx" ON "_review_cases_v" USING btree ("version_submitted_by_id");
  CREATE INDEX "_review_cases_v_version_version_reviewer_idx" ON "_review_cases_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_review_cases_v_version_version_updated_at_idx" ON "_review_cases_v" USING btree ("version_updated_at");
  CREATE INDEX "_review_cases_v_version_version_created_at_idx" ON "_review_cases_v" USING btree ("version_created_at");
  CREATE INDEX "_review_cases_v_version_version__status_idx" ON "_review_cases_v" USING btree ("version__status");
  CREATE INDEX "_review_cases_v_created_at_idx" ON "_review_cases_v" USING btree ("created_at");
  CREATE INDEX "_review_cases_v_updated_at_idx" ON "_review_cases_v" USING btree ("updated_at");
  CREATE INDEX "_review_cases_v_snapshot_idx" ON "_review_cases_v" USING btree ("snapshot");
  CREATE INDEX "_review_cases_v_published_locale_idx" ON "_review_cases_v" USING btree ("published_locale");
  CREATE INDEX "_review_cases_v_latest_idx" ON "_review_cases_v" USING btree ("latest");
  CREATE INDEX "_review_cases_v_autosave_idx" ON "_review_cases_v" USING btree ("autosave");
  CREATE INDEX "workflow_events_prompt_item_idx" ON "workflow_events" USING btree ("prompt_item_id");
  CREATE INDEX "workflow_events_actor_idx" ON "workflow_events" USING btree ("actor_id");
  CREATE INDEX "workflow_events_correlation_i_d_idx" ON "workflow_events" USING btree ("correlation_i_d");
  CREATE INDEX "workflow_events_revision_hash_idx" ON "workflow_events" USING btree ("revision_hash");
  CREATE INDEX "workflow_events_updated_at_idx" ON "workflow_events" USING btree ("updated_at");
  CREATE INDEX "workflow_events_created_at_idx" ON "workflow_events" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_concurrency_key_idx" ON "payload_jobs" USING btree ("concurrency_key");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_models_id_idx" ON "payload_locked_documents_rels" USING btree ("models_id");
  CREATE INDEX "payload_locked_documents_rels_taxonomy_terms_id_idx" ON "payload_locked_documents_rels" USING btree ("taxonomy_terms_id");
  CREATE INDEX "payload_locked_documents_rels_source_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("source_posts_id");
  CREATE INDEX "payload_locked_documents_rels_media_assets_id_idx" ON "payload_locked_documents_rels" USING btree ("media_assets_id");
  CREATE INDEX "payload_locked_documents_rels_prompt_items_id_idx" ON "payload_locked_documents_rels" USING btree ("prompt_items_id");
  CREATE INDEX "payload_locked_documents_rels_review_cases_id_idx" ON "payload_locked_documents_rels" USING btree ("review_cases_id");
  CREATE INDEX "payload_locked_documents_rels_workflow_events_id_idx" ON "payload_locked_documents_rels" USING btree ("workflow_events_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_enabled_locales" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "models_capabilities" CASCADE;
  DROP TABLE "models_aliases" CASCADE;
  DROP TABLE "models_supported_public_locales" CASCADE;
  DROP TABLE "models" CASCADE;
  DROP TABLE "models_locales" CASCADE;
  DROP TABLE "_models_v_version_capabilities" CASCADE;
  DROP TABLE "_models_v_version_aliases" CASCADE;
  DROP TABLE "_models_v_version_supported_public_locales" CASCADE;
  DROP TABLE "_models_v" CASCADE;
  DROP TABLE "_models_v_locales" CASCADE;
  DROP TABLE "taxonomy_terms" CASCADE;
  DROP TABLE "taxonomy_terms_locales" CASCADE;
  DROP TABLE "taxonomy_terms_texts" CASCADE;
  DROP TABLE "_taxonomy_terms_v" CASCADE;
  DROP TABLE "_taxonomy_terms_v_locales" CASCADE;
  DROP TABLE "_taxonomy_terms_v_texts" CASCADE;
  DROP TABLE "source_posts" CASCADE;
  DROP TABLE "media_assets" CASCADE;
  DROP TABLE "media_assets_locales" CASCADE;
  DROP TABLE "prompt_items_translation_status" CASCADE;
  DROP TABLE "prompt_items" CASCADE;
  DROP TABLE "prompt_items_locales" CASCADE;
  DROP TABLE "prompt_items_texts" CASCADE;
  DROP TABLE "prompt_items_rels" CASCADE;
  DROP TABLE "_prompt_items_v_version_translation_status" CASCADE;
  DROP TABLE "_prompt_items_v" CASCADE;
  DROP TABLE "_prompt_items_v_locales" CASCADE;
  DROP TABLE "_prompt_items_v_texts" CASCADE;
  DROP TABLE "_prompt_items_v_rels" CASCADE;
  DROP TABLE "review_cases" CASCADE;
  DROP TABLE "_review_cases_v" CASCADE;
  DROP TABLE "workflow_events" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_users_enabled_locales";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_models_capabilities";
  DROP TYPE "public"."enum_models_aliases_language";
  DROP TYPE "public"."enum_models_supported_public_locales";
  DROP TYPE "public"."enum_models_availability";
  DROP TYPE "public"."enum_models_status";
  DROP TYPE "public"."enum__models_v_version_capabilities";
  DROP TYPE "public"."enum__models_v_version_aliases_language";
  DROP TYPE "public"."enum__models_v_version_supported_public_locales";
  DROP TYPE "public"."enum__models_v_version_availability";
  DROP TYPE "public"."enum__models_v_version_status";
  DROP TYPE "public"."enum__models_v_published_locale";
  DROP TYPE "public"."enum_taxonomy_terms_kind";
  DROP TYPE "public"."enum_taxonomy_terms_lifecycle_state";
  DROP TYPE "public"."enum_taxonomy_terms_status";
  DROP TYPE "public"."enum__taxonomy_terms_v_version_kind";
  DROP TYPE "public"."enum__taxonomy_terms_v_version_lifecycle_state";
  DROP TYPE "public"."enum__taxonomy_terms_v_version_status";
  DROP TYPE "public"."enum__taxonomy_terms_v_published_locale";
  DROP TYPE "public"."enum_source_posts_source";
  DROP TYPE "public"."enum_source_posts_relation_type";
  DROP TYPE "public"."enum_source_posts_prompt_completeness";
  DROP TYPE "public"."enum_source_posts_availability";
  DROP TYPE "public"."enum_source_posts_rights_state";
  DROP TYPE "public"."enum_media_assets_origin";
  DROP TYPE "public"."enum_media_assets_rights_review_state";
  DROP TYPE "public"."enum_media_assets_role";
  DROP TYPE "public"."enum_media_assets_moderation_state";
  DROP TYPE "public"."enum_media_assets_public_decision";
  DROP TYPE "public"."enum_prompt_items_translation_status_locale";
  DROP TYPE "public"."enum_prompt_items_translation_status_state";
  DROP TYPE "public"."enum_prompt_items_workflow_state";
  DROP TYPE "public"."enum_prompt_items_reconstructed_prompt_confidence";
  DROP TYPE "public"."enum_prompt_items_canonical_noindex";
  DROP TYPE "public"."enum_prompt_items_status";
  DROP TYPE "public"."enum__prompt_items_v_version_translation_status_locale";
  DROP TYPE "public"."enum__prompt_items_v_version_translation_status_state";
  DROP TYPE "public"."enum__prompt_items_v_version_workflow_state";
  DROP TYPE "public"."enum__prompt_items_v_version_reconstructed_prompt_confidence";
  DROP TYPE "public"."enum__prompt_items_v_version_canonical_noindex";
  DROP TYPE "public"."enum__prompt_items_v_version_status";
  DROP TYPE "public"."enum__prompt_items_v_published_locale";
  DROP TYPE "public"."enum_review_cases_review_type";
  DROP TYPE "public"."enum_review_cases_state";
  DROP TYPE "public"."enum_review_cases_decision";
  DROP TYPE "public"."enum_review_cases_status";
  DROP TYPE "public"."enum__review_cases_v_version_review_type";
  DROP TYPE "public"."enum__review_cases_v_version_state";
  DROP TYPE "public"."enum__review_cases_v_version_decision";
  DROP TYPE "public"."enum__review_cases_v_version_status";
  DROP TYPE "public"."enum__review_cases_v_published_locale";
  DROP TYPE "public"."enum_workflow_events_previous_state";
  DROP TYPE "public"."enum_workflow_events_next_state";
  DROP TYPE "public"."enum_workflow_events_event_type";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
