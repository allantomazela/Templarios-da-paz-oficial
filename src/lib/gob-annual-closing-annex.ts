import type { Contribution } from '@/lib/data'
import type { CeremonyPaymentPlan } from '@/lib/ceremony-payment-types'
import { CEREMONY_PAYMENT_TYPE_LABELS } from '@/lib/ceremony-payment-types'
import { monthNameToNumber } from '@/lib/contribution-months'
import { filterCeremonyPlansForYear } from '@/lib/gob-annual-closing-aggregates'

export interface GobTreasuryAnnexBrotherRow {
  brotherId: string
  brotherName: string
  monthAmounts: number[]
  total: number
}

export interface GobTreasuryMembershipAnnex {
  year: number
  rows: GobTreasuryAnnexBrotherRow[]
  monthTotals: number[]
  grandTotal: number
}

export interface GobTreasuryDegreeAnnexRow {
  brotherName: string
  typeLabel: string
  paidInYear: number
  remainingAmount: number
}

export interface GobTreasuryAnnex {
  membership: GobTreasuryMembershipAnnex
  degreeFees: GobTreasuryDegreeAnnexRow[]
  degreePaidTotal: number
}

export function buildGobTreasuryAnnex(params: {
  year: number
  contributions: Contribution[]
  brotherNames: Record<string, string>
  ceremonyPlans: CeremonyPaymentPlan[]
}): GobTreasuryAnnex {
  const membership = buildMembershipAnnex(
    params.contributions,
    params.brotherNames,
    params.year,
  )
  const degreeFees = buildDegreeAnnex(params.ceremonyPlans, params.year)

  return {
    membership,
    degreeFees,
    degreePaidTotal: degreeFees.reduce((sum, row) => sum + row.paidInYear, 0),
  }
}

function buildMembershipAnnex(
  contributions: Contribution[],
  brotherNames: Record<string, string>,
  year: number,
): GobTreasuryMembershipAnnex {
  const rowsByBrother = new Map<string, GobTreasuryAnnexBrotherRow>()

  for (const contribution of contributions) {
    if (contribution.status !== 'Pago') continue
    const month = resolvePaymentMonthInYear(contribution, year)
    if (!month) continue

    const current = rowsByBrother.get(contribution.brotherId) ?? {
      brotherId: contribution.brotherId,
      brotherName:
        contribution.brotherName?.trim() ||
        brotherNames[contribution.brotherId] ||
        'Sem nome',
      monthAmounts: Array.from({ length: 12 }, () => 0),
      total: 0,
    }

    current.monthAmounts[month - 1] += contribution.amount
    current.total += contribution.amount
    rowsByBrother.set(contribution.brotherId, current)
  }

  const rows = [...rowsByBrother.values()].sort((left, right) =>
    left.brotherName.localeCompare(right.brotherName, 'pt-BR'),
  )
  const monthTotals = Array.from({ length: 12 }, (_, index) =>
    rows.reduce((sum, row) => sum + row.monthAmounts[index], 0),
  )

  return {
    year,
    rows,
    monthTotals,
    grandTotal: rows.reduce((sum, row) => sum + row.total, 0),
  }
}

function resolvePaymentMonthInYear(
  contribution: Contribution,
  year: number,
): number | null {
  if (contribution.paymentDate) {
    if (!contribution.paymentDate.startsWith(`${year}-`)) return null
    const month = Number(contribution.paymentDate.slice(5, 7))
    return month >= 1 && month <= 12 ? month : null
  }

  if (contribution.year !== year) return null
  const month = monthNameToNumber(contribution.month)
  return month >= 1 && month <= 12 ? month : null
}

function buildDegreeAnnex(
  plans: CeremonyPaymentPlan[],
  year: number,
): GobTreasuryDegreeAnnexRow[] {
  return filterCeremonyPlansForYear(plans, year)
    .map((plan) => ({
      brotherName: plan.brotherName?.trim() || 'Sem nome',
      typeLabel: CEREMONY_PAYMENT_TYPE_LABELS[plan.paymentType],
      paidInYear: sumInstallmentsPaidInYear(plan, year),
      remainingAmount: plan.remainingAmount,
    }))
    .sort((left, right) =>
      left.brotherName.localeCompare(right.brotherName, 'pt-BR'),
    )
}

function sumInstallmentsPaidInYear(
  plan: CeremonyPaymentPlan,
  year: number,
): number {
  const paidInstallments = (plan.installments ?? []).filter(
    (installment) =>
      installment.status === 'Pago' &&
      installment.paymentDate?.startsWith(`${year}-`),
  )

  if (paidInstallments.length > 0) {
    return paidInstallments.reduce((sum, installment) => sum + installment.amount, 0)
  }

  return plan.ceremonyDate?.startsWith(`${year}-`) ? plan.paidAmount : 0
}
