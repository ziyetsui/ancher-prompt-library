import type { CollectionBeforeChangeHook, CollectionBeforeLoginHook, CollectionConfig } from 'payload'

import { adminsOnly, noOne } from '@/access'
import { DomainValidationError, SUPPORTED_LOCALES, USER_ROLES } from '@/domain'

const adminOrBootstrap: NonNullable<CollectionConfig['access']>['create'] = async (args) => {
  if (adminsOnly(args)) return true
  if (process.env.NODE_ENV === 'production') return false
  const result = await args.req.payload.count({ collection: 'users', overrideAccess: true, req: args.req })
  return result.totalDocs === 0
}

const forceBootstrapRole: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || req.user) return data
  const result = await req.payload.count({ collection: 'users', overrideAccess: true, req })
  return result.totalDocs === 0 ? { ...data, active: true, role: 'admin' } : data
}

/** Disabled identities cannot mint a new auth token; existing sessions fail closed in access predicates. */
const rejectInactiveLogin: CollectionBeforeLoginHook = ({ user }) => {
  if (user.active !== true) {
    throw new DomainValidationError('USER_INACTIVE', 'This user account is inactive.')
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'role', 'updatedAt'] },
  access: { create: adminOrBootstrap, read: adminsOnly, update: adminsOnly, delete: noOne, unlock: adminsOnly },
  hooks: { beforeChange: [forceBootstrapRole], beforeLogin: [rejectInactiveLogin] },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: USER_ROLES.map((role) => ({ label: role, value: role })),
    },
    { name: 'displayName', type: 'text', required: true },
    { name: 'active', type: 'checkbox', required: true, defaultValue: true },
    {
      name: 'enabledLocales',
      type: 'select',
      hasMany: true,
      options: [...SUPPORTED_LOCALES],
      defaultValue: ['en'],
      admin: { description: 'Locales this user may be assigned to edit or review.' },
    },
  ],
}
