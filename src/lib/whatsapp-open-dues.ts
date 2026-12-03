import { formatCurrencyBRL } from '@/lib/format-utils'
import type { MembershipScheduleEntry } from '@/lib/membership-schedule-types'

export interface WhatsAppOpenDuesSuggestion {
  periodLabel: string
  amountLabel: string
  openCount: number
  totalRemaining: number
}

const MAX_PERIOD_LABELS = 3

/** Monta competência/valor a partir dos meses com saldo em aberto (somente leitura). */
export function buildWhatsAppOpenDuesSuggestion(
  openEntries: Array<
    Pick<MembershipScheduleEntry, 'periodLabel' | 'remainingAmount'>
  >,
): WhatsAppOpenDuesSuggestion | null {
  if (openEntries.length === 0) return null

  const totalRemaining = openEntries.reduce(
    (sum, entry) => sum + entry.remainingAmount,
    0,
  )
  const labels = openEntries.map((entry) => entry.periodLabel)
  const periodLabel =
    labels.length <= MAX_PERIOD_LABELS
      ? labels.join(', ')
      : `${labels.slice(0, MAX_PERIOD_LABELS).join(', ')} e mais ${
          labels.length - MAX_PERIOD_LABELS
        }`

  return {
    periodLabel,
    amountLabel: formatCurrencyBRL(totalRemaining),
    openCount: openEntries.length,
    totalRemaining,
  }
}
