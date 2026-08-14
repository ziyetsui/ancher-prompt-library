import '@payloadcms/next/css'

import config from '@payload-config'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { importMap } from './admin/importMap'

export const metadata: Metadata = {
  title: 'Ancher CMS',
  robots: { index: false, follow: false },
}

const serverFunction = async (args: Parameters<typeof handleServerFunctions>[0] extends infer HandlerArgs
  ? Omit<HandlerArgs, 'config' | 'importMap'>
  : never) => {
  'use server'
  return handleServerFunctions({ ...args, config, importMap })
}

export default function PayloadLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}
