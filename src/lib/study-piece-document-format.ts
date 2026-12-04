import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Data por extenso em português + marca E∴V∴ (Era Vulgar). */
export function formatEraVulgarDate(date: Date = new Date()): string {
  const base = format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
  return `${base} E∴V∴`
}

export function formatStudyPieceFooterPlace(
  city: string | null | undefined,
): string {
  const trimmed = city?.trim()
  return trimmed || 'Botucatu – SP'
}
