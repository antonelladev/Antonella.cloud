import { useEffect, useState } from 'react'
import defaults from '../content/defaults.json'
import { backend, backendConfigured } from './backend'

export type Content = typeof defaults
export type SectionKey = keyof Content
export const defaultContent: Content = defaults

/** Reads every section from the backend; falls back to the bundled defaults. */
export async function fetchContent(): Promise<Content> {
  if (!backendConfigured) return structuredClone(defaultContent)
  const { data, error } = await backend().from('site_content').select('section, data')
  if (error || !data) {
    console.warn('No se pudo leer el contenido', error)
    return structuredClone(defaultContent)
  }
  const merged: Record<string, unknown> = structuredClone(defaultContent)
  for (const row of data as { section: string; data: Record<string, unknown> }[]) {
    const base = (merged[row.section] ?? {}) as Record<string, unknown>
    merged[row.section] = { ...base, ...row.data }
  }
  return merged as Content
}

export async function saveSection(section: SectionKey, data: unknown) {
  const { error } = await backend()
    .from('site_content')
    .upsert({ section, data, updated_at: new Date().toISOString() })
    .select('section')
  return error
}

export function useContent() {
  const [content, setContent] = useState<Content | null>(null)
  useEffect(() => {
    let alive = true
    fetchContent().then((c) => alive && setContent(c))
    return () => {
      alive = false
    }
  }, [])
  return content
}
