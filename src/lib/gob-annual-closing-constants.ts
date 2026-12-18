import { MEMBERSHIP_TRACKING_START_MONTH, MEMBERSHIP_TRACKING_START_YEAR } from '@/lib/membership-contribution-rules'

export const GOB_ANNUAL_CLOSING_DEFAULT_YEAR = 2026

export const TRONCO_CATEGORY_NAME = 'Tronco de Beneficência'

export const DEGREE_FEE_CATEGORIES = ['Iniciação', 'Elevação', 'Exaltação'] as const

export const MEMBERSHIP_CASH_CATEGORY = 'Mensalidade'

export const GOB_CLOSING_TRACKING_START_YEAR = MEMBERSHIP_TRACKING_START_YEAR
export const GOB_CLOSING_TRACKING_START_MONTH = MEMBERSHIP_TRACKING_START_MONTH

export const GOB_SIGNATURE_ROLES = [
  { positionType: 'tesoureiro', roleLabel: 'Tesoureiro' },
  { positionType: 'veneravel_mestre', roleLabel: 'Venerável Mestre' },
  { positionType: 'secretario', roleLabel: 'Secretário' },
] as const
