import type { CollectionConfig } from 'payload'

import { editorialWrite, noOne, publicMediaRead, rawEvidenceRead } from '@/access'
import { revokeForMediaEvidenceChange } from '@/hooks'

export const MediaAssets: CollectionConfig = {
  slug: 'mediaAssets',
  upload: true,
  admin: { useAsTitle: 'originalURL', defaultColumns: ['origin', 'role', 'publicDecision', 'rightsReviewState'] },
  access: { create: editorialWrite, read: publicMediaRead, update: editorialWrite, delete: noOne },
  hooks: { afterChange: [revokeForMediaEvidenceChange] },
  fields: [
    { name: 'origin', type: 'select', required: true, options: ['source_embed', 'permitted_download', 'creator_upload', 'derived'] },
    { name: 'originalURL', type: 'text', required: true, access: { read: rawEvidenceRead } },
    { name: 'sourcePost', type: 'relationship', relationTo: 'sourcePosts', required: true },
    { name: 'permissionLicenseBasis', type: 'textarea', required: true, access: { read: rawEvidenceRead } },
    { name: 'rightsReviewState', type: 'select', required: true, defaultValue: 'pending', options: ['pending', 'approved', 'rejected', 'hold'] },
    { name: 'sha256', type: 'text', required: true, index: true, access: { read: rawEvidenceRead } },
    { name: 'perceptualHash', type: 'text', access: { read: rawEvidenceRead } },
    // Payload upload metadata supplies filename, mimeType, filesize, width and height.
    { name: 'durationSeconds', type: 'number', min: 0 },
    { name: 'role', type: 'select', required: true, options: ['output', 'reference', 'before', 'after', 'frame', 'poster', 'supplemental'] },
    { name: 'moderationState', type: 'select', defaultValue: 'pending', options: ['pending', 'approved', 'rejected', 'hold'] },
    { name: 'lastSourceCheckAt', type: 'date' },
    { name: 'altText', type: 'textarea', localized: true },
    { name: 'publicDecision', type: 'select', required: true, defaultValue: 'link_only', options: ['link_only', 'allowed', 'rights_hold', 'withdrawn', 'removed'] },
    { name: 'publicURL', type: 'text' },
    {
      name: 'publicChecksum',
      type: 'text',
      index: true,
      validate: (value: unknown, args: { siblingData?: Record<string, unknown> }) => {
        const publicURL = args.siblingData?.publicURL
        const hasPublicURL = typeof publicURL === 'string' && publicURL.trim().length > 0
        if (!hasPublicURL && !value) return true
        return typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value)
          ? true
          : 'publicChecksum must be the SHA-256 of the publicURL resource.'
      },
      admin: { description: 'SHA-256 of the public resource; never the private source evidence hash.' },
    },
  ],
}
