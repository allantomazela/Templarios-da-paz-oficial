import type { Contribution } from '@/lib/data'
import type { CeremonyPaymentPlan } from '@/lib/ceremony-payment-types'
import { CEREMONY_PAYMENT_TYPE_LABELS } from '@/lib/ceremony-payment-types'
import { MEMBERSHIP_OVERDUE_ESCALATION_MONTHS } from '@/lib/membership-alerts'
import type { BrotherMembershipSchedule } from '@/lib/membership-schedule-types'
import {
  DEGREE_FEE_CATEGORIES,
  GOB_SIGNATURE_ROLES,
} from '@/lib/gob-annual-closing-constants'
import type { GobCategoryTotal } from '@/lib/gob-annual-closing-cash'

export interface GobMembershipSummary {
  brothersWithSchedule: number
  upToDateCount: number
  overdueBrotherCount: number
  pendingBrotherCount: number
  paidMonthCount: number
  overdueMonthCount: number
  openMonthCount: number
  paidAmount: number
  overdueAmount: number
  openAmount: number
  escalationCount: number
}

export interface GobDegreeFeeSummary {
  cashByCategory: GobCategoryTotal[]
  cashTotal: number
  plansCount: number
  paidAmount: number
  remainingAmount: number
  openPlansCount: number
  byType: {
    typeLabel: string
    plansCount: number
    paidAmount: number
    remainingAmount: number
  }[]
}

export interface GobOfficerSignature {
  roleLabel: string
  holderName: string | null
}

export function buildMembershipSummaryForYear(
  schedules: BrotherMembershipSchedule[],
  year: number,
): GobMembershipSummary {
  let brothersWithSchedule = 0
  let upToDateCount = 0
  let overdueBrotherCount = 0
  let pendingBrotherCount = 0
  let paidMonthCount = 0
  let overdueMonthCount = 0
  let openMonthCount = 0
  let paidAmount = 0
  let overdueAmount = 0
  let openAmount = 0
  let escalationCount = 0

  for (const schedule of schedules) {
    const yearEntries = schedule.entries.filter((entry) => entry.year === year)
    if (yearEntries.length === 0) continue

    brothersWithSchedule += 1

    const yearOverdue = yearEntries.filter((entry) => entry.status === 'overdue')
    const yearOpen = yearEntries.filter(
      (entry) => entry.status === 'upcoming' || entry.status === 'partial',
    )
    const yearPaid = yearEntries.filter((entry) => entry.status === 'paid')

    paidMonthCount += yearPaid.length
    overdueMonthCount += yearOverdue.length
    openMonthCount += yearOpen.length
    paidAmount += yearEntries.reduce((sum, entry) => sum + entry.paidAmount, 0)
    overdueAmount += yearOverdue.reduce(
      (sum, entry) => sum + entry.remainingAmount,
      0,
    )
    openAmount += yearOpen.reduce((sum, entry) => sum + entry.remainingAmount, 0)

    if (yearOverdue.length > 0) overdueBrotherCount += 1
    else if (yearOpen.length > 0) pendingBrotherCount += 1
    else upToDateCount += 1

    if (yearOverdue.length >= MEMBERSHIP_OVERDUE_ESCALATION_MONTHS) {
      escalationCount += 1
    }
  }

  return {
    brothersWithSchedule,
    upToDateCount,
    overdueBrotherCount,
    pendingBrotherCount,
    paidMonthCount,
    overdueMonthCount,
    openMonthCount,
    paidAmount,
    overdueAmount,
    openAmount,
    escalationCount,
  }
}

export function sumMembershipCashReceivedInYear(
  contributions: Contribution[],
  year: number,
): { paidCount: number; paidAmount: number } {
  const paid = contributions.filter((contribution) => {
    if (contribution.status !== 'Pago') return false
    if (contribution.paymentDate) {
      return contribution.paymentDate.startsWith(`${year}-`)
    }
    return contribution.year === year
  })

  return {
    paidCount: paid.length,
    paidAmount: paid.reduce((sum, contribution) => sum + contribution.amount, 0),
  }
}

export function filterCeremonyPlansForYear(
  plans: CeremonyPaymentPlan[],
  year: number,
): CeremonyPaymentPlan[] {
  const yearPrefix = `${year}-`

  return plans.filter((plan) => {
    if (plan.ceremonyDate?.startsWith(yearPrefix)) return true
    if ((plan.installments ?? []).some((installment) =>
      installment.paymentDate?.startsWith(yearPrefix),
    )) {
      return true
    }
    if (plan.status !== 'open') return false
    if (!plan.ceremonyDate) return true
    return Number(plan.ceremonyDate.slice(0, 4)) <= year
  })
}

export function buildDegreeFeeSummary(
  plans: CeremonyPaymentPlan[],
  cashIncomeByCategory: GobCategoryTotal[],
): GobDegreeFeeSummary {
  const cashByCategory = DEGREE_FEE_CATEGORIES.map((category) => ({
    category,
    amount:
      cashIncomeByCategory.find((item) => item.category === category)?.amount ?? 0,
  }))

  const byTypeMap = new Map<
    string,
    { typeLabel: string; plansCount: number; paidAmount: number; remainingAmount: number }
  >()

  for (const plan of plans) {
    const typeLabel = CEREMONY_PAYMENT_TYPE_LABELS[plan.paymentType]
    const current = byTypeMap.get(typeLabel) ?? {
      typeLabel,
      plansCount: 0,
      paidAmount: 0,
      remainingAmount: 0,
    }
    current.plansCount += 1
    current.paidAmount += plan.paidAmount
    current.remainingAmount += plan.remainingAmount
    byTypeMap.set(typeLabel, current)
  }

  return {
    cashByCategory,
    cashTotal: cashByCategory.reduce((sum, item) => sum + item.amount, 0),
    plansCount: plans.length,
    paidAmount: plans.reduce((sum, plan) => sum + plan.paidAmount, 0),
    remainingAmount: plans.reduce((sum, plan) => sum + plan.remainingAmount, 0),
    openPlansCount: plans.filter((plan) => plan.status === 'open').length,
    byType: [...byTypeMap.values()],
  }
}

export function buildOfficerSignatures(
  positions: { position_type: string; user?: { full_name?: string | null } | null }[],
): GobOfficerSignature[] {
  return GOB_SIGNATURE_ROLES.map((role) => {
    const holder = positions.find(
      (position) => position.position_type === role.positionType,
    )
    const holderName = holder?.user?.full_name?.trim() || null
    return { roleLabel: role.roleLabel, holderName }
  })
}
