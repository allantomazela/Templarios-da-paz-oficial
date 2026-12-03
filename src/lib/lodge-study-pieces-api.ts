import { supabase } from '@/lib/supabase/client'
import { sanitizeStudyPieceHtml } from '@/lib/lodge-study-piece-html'
import type {
  LodgeStudyPiece,
  LodgeStudyPieceComment,
  LodgeStudyPieceStatus,
  StudyTargetDegree,
} from '@/lib/lodge-study-pieces'

function mapPiece(row: Record<string, unknown>): LodgeStudyPiece {
  return {
    id: String(row.id),
    author_id: String(row.author_id),
    author_name: String(row.author_name ?? ''),
    title: String(row.title ?? ''),
    body_html: String(row.body_html ?? ''),
    status: row.status as LodgeStudyPieceStatus,
    target_degree: (row.target_degree as StudyTargetDegree | null) ?? null,
    submitted_at: row.submitted_at ? String(row.submitted_at) : null,
    approved_at: row.approved_at ? String(row.approved_at) : null,
    approved_by: row.approved_by ? String(row.approved_by) : null,
    published_at: row.published_at ? String(row.published_at) : null,
    published_by: row.published_by ? String(row.published_by) : null,
    library_item_id: row.library_item_id ? String(row.library_item_id) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

function mapComment(row: Record<string, unknown>): LodgeStudyPieceComment {
  return {
    id: String(row.id),
    piece_id: String(row.piece_id),
    author_id: String(row.author_id),
    author_name: String(row.author_name ?? ''),
    body: String(row.body ?? ''),
    created_at: String(row.created_at),
  }
}

export async function listLodgeStudyPieces(): Promise<LodgeStudyPiece[]> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((row) => mapPiece(row as Record<string, unknown>))
}

export async function getLodgeStudyPiece(
  id: string,
): Promise<LodgeStudyPiece | null> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data ? mapPiece(data as Record<string, unknown>) : null
}

export async function createLodgeStudyPieceDraft(input: {
  authorId: string
  authorName: string
  title: string
  bodyHtml: string
}): Promise<LodgeStudyPiece> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .insert({
      author_id: input.authorId,
      author_name: input.authorName.trim() || 'Irmão',
      title: input.title.trim() || 'Sem título',
      body_html: sanitizeStudyPieceHtml(input.bodyHtml),
      status: 'draft',
    })
    .select('*')
    .single()

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}

export async function updateLodgeStudyPieceDraft(
  id: string,
  input: { title: string; bodyHtml: string; authorName?: string },
): Promise<LodgeStudyPiece> {
  const payload: Record<string, unknown> = {
    title: input.title.trim() || 'Sem título',
    body_html: sanitizeStudyPieceHtml(input.bodyHtml),
  }
  if (input.authorName) payload.author_name = input.authorName.trim()

  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}

export async function submitLodgeStudyPiece(
  id: string,
): Promise<LodgeStudyPiece> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .update({
      status: 'submitted',
      submitted_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}

export async function approveLodgeStudyPiece(
  id: string,
  approvedBy: string,
): Promise<LodgeStudyPiece> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: approvedBy,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}

export async function rejectLodgeStudyPiece(
  id: string,
): Promise<LodgeStudyPiece> {
  const { data, error } = await supabase
    .from('lodge_study_pieces')
    .update({
      status: 'rejected',
      approved_at: null,
      approved_by: null,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}

export async function deleteLodgeStudyPiece(id: string): Promise<void> {
  const { error } = await supabase
    .from('lodge_study_pieces')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function listLodgeStudyPieceComments(
  pieceId: string,
): Promise<LodgeStudyPieceComment[]> {
  const { data, error } = await supabase
    .from('lodge_study_piece_comments')
    .select('*')
    .eq('piece_id', pieceId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []).map((row) => mapComment(row as Record<string, unknown>))
}

export async function addLodgeStudyPieceComment(input: {
  pieceId: string
  authorId: string
  authorName: string
  body: string
}): Promise<LodgeStudyPieceComment> {
  const body = input.body.trim()
  if (!body) throw new Error('Escreva um comentário.')

  const { data, error } = await supabase
    .from('lodge_study_piece_comments')
    .insert({
      piece_id: input.pieceId,
      author_id: input.authorId,
      author_name: input.authorName.trim() || 'Irmão',
      body,
    })
    .select('*')
    .single()

  if (error) throw error
  return mapComment(data as Record<string, unknown>)
}

export async function publishLodgeStudyPieceToLibrary(input: {
  pieceId: string
  title: string
  degree: StudyTargetDegree
  fileUrl: string
  fileName?: string
  fileSize?: number
}): Promise<LodgeStudyPiece> {
  const { data, error } = await supabase.rpc('publish_study_piece_to_library', {
    p_piece_id: input.pieceId,
    p_title: input.title,
    p_degree: input.degree,
    p_file_url: input.fileUrl,
    p_file_name: input.fileName ?? null,
    p_file_size: input.fileSize ?? null,
  })

  if (error) throw error
  return mapPiece(data as Record<string, unknown>)
}
