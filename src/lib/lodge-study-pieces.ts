export const LODGE_STUDY_PIECE_STATUSES = [
  'draft',
  'submitted',
  'approved',
  'rejected',
  'published',
  'archived',
] as const

export type LodgeStudyPieceStatus = (typeof LODGE_STUDY_PIECE_STATUSES)[number]

export const LODGE_STUDY_PIECE_STATUS_LABEL: Record<
  LodgeStudyPieceStatus,
  string
> = {
  draft: 'Rascunho',
  submitted: 'Em análise',
  approved: 'Aprovada',
  rejected: 'Devolvida',
  published: 'Na Biblioteca',
  archived: 'Arquivada',
}

export const STUDY_COORDINATION_POSITIONS = [
  'veneravel_mestre',
  'secretario',
  'primeiro_vigilante',
  'segundo_vigilante',
] as const

export type StudyTargetDegree = 'Aprendiz' | 'Companheiro' | 'Mestre'

export interface LodgeStudyPiece {
  id: string
  author_id: string
  author_name: string
  title: string
  body_html: string
  status: LodgeStudyPieceStatus
  target_degree: StudyTargetDegree | null
  submitted_at: string | null
  approved_at: string | null
  approved_by: string | null
  published_at: string | null
  published_by: string | null
  library_item_id: string | null
  created_at: string
  updated_at: string
}

export interface LodgeStudyPieceComment {
  id: string
  piece_id: string
  author_id: string
  author_name: string
  body: string
  created_at: string
}

export function canAuthorEditPiece(
  status: LodgeStudyPieceStatus,
  isAuthor: boolean,
): boolean {
  return isAuthor && (status === 'draft' || status === 'rejected')
}
