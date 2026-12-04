import { supabase } from '@/lib/supabase/client'
import { sanitizeOradorHtml, oradorHtmlIsEmpty } from '@/lib/orador-html'
import type { MasonicDegree } from '@/lib/masonic-degree'
import type {
  OradorLaw,
  OradorLawCategory,
  OradorPublishStatus,
  OradorSpeech,
} from '@/lib/orador-types'

function mapSpeech(row: Record<string, unknown>): OradorSpeech {
  return {
    id: String(row.id),
    title: String(row.title),
    body_html: String(row.body_html ?? ''),
    author_id: String(row.author_id),
    author_name: String(row.author_name),
    status: row.status as OradorPublishStatus,
    published_at: (row.published_at as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

function mapLaw(row: Record<string, unknown>): OradorLaw {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as OradorLawCategory,
    degree: row.degree as MasonicDegree,
    body_html: (row.body_html as string | null) ?? null,
    file_url: (row.file_url as string | null) ?? null,
    file_name: (row.file_name as string | null) ?? null,
    file_size: row.file_size == null ? null : Number(row.file_size),
    uploaded_by: String(row.uploaded_by),
    author_name: String(row.author_name),
    status: row.status as OradorPublishStatus,
    published_at: (row.published_at as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function listOradorSpeeches(): Promise<OradorSpeech[]> {
  const { data, error } = await supabase
    .from('orador_speeches')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((row) => mapSpeech(row as Record<string, unknown>))
}

export async function createOradorSpeech(input: {
  title: string
  bodyHtml: string
  authorId: string
  authorName: string
  status: OradorPublishStatus
}): Promise<OradorSpeech> {
  const body_html = sanitizeOradorHtml(input.bodyHtml)
  const published_at = input.status === 'published' ? new Date().toISOString() : null
  const { data, error } = await supabase
    .from('orador_speeches')
    .insert({
      title: input.title.trim(),
      body_html,
      author_id: input.authorId,
      author_name: input.authorName.trim() || 'Irmão',
      status: input.status,
      published_at,
    })
    .select('*')
    .single()
  if (error) throw error
  return mapSpeech(data as Record<string, unknown>)
}

export async function updateOradorSpeech(
  id: string,
  input: {
    title: string
    bodyHtml: string
    status: OradorPublishStatus
  },
): Promise<OradorSpeech> {
  const body_html = sanitizeOradorHtml(input.bodyHtml)
  const payload: Record<string, unknown> = {
    title: input.title.trim(),
    body_html,
    status: input.status,
  }
  if (input.status === 'published') {
    payload.published_at = new Date().toISOString()
  } else {
    payload.published_at = null
  }
  const { data, error } = await supabase
    .from('orador_speeches')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return mapSpeech(data as Record<string, unknown>)
}

export async function deleteOradorSpeech(id: string): Promise<void> {
  const { error } = await supabase.from('orador_speeches').delete().eq('id', id)
  if (error) throw error
}

export async function listOradorLaws(): Promise<OradorLaw[]> {
  const { data, error } = await supabase
    .from('orador_laws')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((row) => mapLaw(row as Record<string, unknown>))
}

export async function createOradorLaw(input: {
  title: string
  category: OradorLawCategory
  degree: MasonicDegree
  bodyHtml?: string | null
  fileUrl?: string | null
  fileName?: string | null
  fileSize?: number | null
  uploadedBy: string
  authorName: string
  status: OradorPublishStatus
}): Promise<OradorLaw> {
  const body_html = input.bodyHtml ? sanitizeOradorHtml(input.bodyHtml) : null
  const file_url = input.fileUrl?.trim() || null
  if (oradorHtmlIsEmpty(body_html) && !file_url) {
    throw new Error('Informe o texto da norma ou anexe um arquivo PDF.')
  }
  const published_at = input.status === 'published' ? new Date().toISOString() : null
  const { data, error } = await supabase
    .from('orador_laws')
    .insert({
      title: input.title.trim(),
      category: input.category,
      degree: input.degree,
      body_html: oradorHtmlIsEmpty(body_html) ? null : body_html,
      file_url,
      file_name: input.fileName ?? null,
      file_size: input.fileSize ?? null,
      uploaded_by: input.uploadedBy,
      author_name: input.authorName.trim() || 'Irmão',
      status: input.status,
      published_at,
    })
    .select('*')
    .single()
  if (error) throw error
  return mapLaw(data as Record<string, unknown>)
}

export async function updateOradorLaw(
  id: string,
  input: {
    title: string
    category: OradorLawCategory
    degree: MasonicDegree
    bodyHtml?: string | null
    fileUrl?: string | null
    fileName?: string | null
    fileSize?: number | null
    status: OradorPublishStatus
  },
): Promise<OradorLaw> {
  const body_html = input.bodyHtml ? sanitizeOradorHtml(input.bodyHtml) : null
  const file_url = input.fileUrl?.trim() || null
  if (oradorHtmlIsEmpty(body_html) && !file_url) {
    throw new Error('Informe o texto da norma ou anexe um arquivo PDF.')
  }
  const payload: Record<string, unknown> = {
    title: input.title.trim(),
    category: input.category,
    degree: input.degree,
    body_html: oradorHtmlIsEmpty(body_html) ? null : body_html,
    file_url,
    file_name: input.fileName ?? null,
    file_size: input.fileSize ?? null,
    status: input.status,
    published_at:
      input.status === 'published' ? new Date().toISOString() : null,
  }
  const { data, error } = await supabase
    .from('orador_laws')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return mapLaw(data as Record<string, unknown>)
}

export async function deleteOradorLaw(id: string): Promise<void> {
  const { error } = await supabase.from('orador_laws').delete().eq('id', id)
  if (error) throw error
}

/** Dispara o resumo semanal (gestores). `force` reenvia na mesma semana ISO. */
export async function sendOradorWeeklyDigest(
  force = false,
): Promise<number> {
  const { data, error } = await supabase.rpc('send_orador_weekly_digest', {
    p_source: 'manual',
    p_force: force,
  })
  if (error) throw error
  return Number(data ?? 0)
}

export async function getLatestOradorDigestRun(): Promise<{
  week_start: string
  source: string
  notified_count: number
  speeches_count: number
  laws_count: number
  created_at: string
} | null> {
  const { data, error } = await supabase
    .from('orador_digest_runs')
    .select(
      'week_start, source, notified_count, speeches_count, laws_count, created_at',
    )
    .order('week_start', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    week_start: String(data.week_start),
    source: String(data.source),
    notified_count: Number(data.notified_count),
    speeches_count: Number(data.speeches_count),
    laws_count: Number(data.laws_count),
    created_at: String(data.created_at),
  }
}
