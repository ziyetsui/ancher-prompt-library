import * as migration_20260814_145943_init_cms from './20260814_145943_init_cms';
import * as migration_20260814_150151_source_attribution_draftable from './20260814_150151_source_attribution_draftable';
import * as migration_20260814_152110_translation_review_locale from './20260814_152110_translation_review_locale';
import * as migration_20260815_003000_x_ingestion_operations from './20260815_003000_x_ingestion_operations';
import * as migration_20260815_004500_x_locked_document_relations from './20260815_004500_x_locked_document_relations';
import * as migration_20260815_010000_x_ingestion_hardening from './20260815_010000_x_ingestion_hardening';
import * as migration_20260815_020000_review_revision_bindings_public_checksum from './20260815_020000_review_revision_bindings_public_checksum';

export const migrations = [
  {
    up: migration_20260814_145943_init_cms.up,
    down: migration_20260814_145943_init_cms.down,
    name: '20260814_145943_init_cms',
  },
  {
    up: migration_20260814_150151_source_attribution_draftable.up,
    down: migration_20260814_150151_source_attribution_draftable.down,
    name: '20260814_150151_source_attribution_draftable',
  },
  {
    up: migration_20260814_152110_translation_review_locale.up,
    down: migration_20260814_152110_translation_review_locale.down,
    name: '20260814_152110_translation_review_locale'
  },
  {
    up: migration_20260815_003000_x_ingestion_operations.up,
    down: migration_20260815_003000_x_ingestion_operations.down,
    name: '20260815_003000_x_ingestion_operations',
  },
  {
    up: migration_20260815_004500_x_locked_document_relations.up,
    down: migration_20260815_004500_x_locked_document_relations.down,
    name: '20260815_004500_x_locked_document_relations',
  },
  {
    up: migration_20260815_010000_x_ingestion_hardening.up,
    down: migration_20260815_010000_x_ingestion_hardening.down,
    name: '20260815_010000_x_ingestion_hardening',
  },
  {
    up: migration_20260815_020000_review_revision_bindings_public_checksum.up,
    down: migration_20260815_020000_review_revision_bindings_public_checksum.down,
    name: '20260815_020000_review_revision_bindings_public_checksum',
  },
];
