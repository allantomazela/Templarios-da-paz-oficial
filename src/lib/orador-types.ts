import type { MasonicDegree } from '@/lib/masonic-degree'

export type OradorPublishStatus = 'draft' | 'published'

export type OradorLawCategory = 'lei' | 'decreto' | 'outro'

export const ORADOR_LAW_CATEGORY_LABEL: Record<OradorLawCategory, string> = {
  lei: 'Lei',
  decreto: 'Decreto',
  outro: 'Outro',
}

export const ORADOR_MANAGE_POSITIONS = [
  'orador',
  'secretario',
  'veneravel_mestre',
] as const

export interface OradorSpeech {
  id: string
  title: string
  body_html: string
  author_id: string
  author_name: string
  status: OradorPublishStatus
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface OradorLaw {
  id: string
  title: string
  category: OradorLawCategory
  degree: MasonicDegree
  body_html: string | null
  file_url: string | null
  file_name: string | null
  file_size: number | null
  uploaded_by: string
  author_name: string
  status: OradorPublishStatus
  published_at: string | null
  created_at: string
  updated_at: string
}
