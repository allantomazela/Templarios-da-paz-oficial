import { endOfYear, startOfYear } from 'date-fns'
import type { BankAccount, Contribution, Transaction } from '@/lib/data'
import type { CeremonyPaymentPlan } from '@/lib/ceremony-payment-types'
import type { BrotherMembershipSchedule } from '@/lib/membership-schedule-types'
import {
  GOB_CLOSING_TRACKING_START_MONTH,
  GOB_CLOSING_TRACKING_START_YEAR,
  MEMBERSHIP_CASH_CATEGORY,
} from '@/lib/gob-annual-closing-constants'
import {
  buildAccountClosingRows,
  buildCashSection,
  computePeriodEndCashBalance,
  filterTreasuryTransactions,
  findFirstTreasuryDate,
  splitOrdinaryAndTronco,
  sumAccountClosingRows,
  type GobAccountClosingRow,
  type GobCashSection,
} from '@/lib/gob-annual-closing-cash'
import {
  buildDegreeFeeSummary,
  buildMembershipSummaryForYear,
  buildOfficerSignatures,
  filterCeremonyPlansForYear,
  sumMembershipCashReceivedInYear,
  type GobDegreeFeeSummary,
  type GobMembershipSummary,
  type GobOfficerSignature,
} from '@/lib/gob-annual-closing-aggregates'
import { filterTransactionsInPeriod } from '@/lib/cash-flow'

export type {
  GobAccountClosingRow,
  GobCashSection,
  GobCategoryTotal,
} from '@/lib/gob-annual-closing-cash'
export type {
  GobDegreeFeeSummary,
  GobMembershipSummary,
  GobOfficerSignature,
} from '@/lib/gob-annual-closing-aggregates'

export interface GobAnnualClosingInput {
  year: number
  generatedAt: Date
  accounts: BankAccount[]
  transactions: Transaction[]
  schedules: BrotherMembershipSchedule[]
  contributions: Contribution[]
  ceremonyPlans: CeremonyPaymentPlan[]
  positions: { position_type: string; user?: { full_name?: string | null } | null }[]
}

export interface GobAnnualClosingReport {
  year: number
  generatedAt: string
  periodLabel: string
  isPartialYear: boolean
  firstTreasuryDate: string | null
  hasIncompleteCoverage: boolean
  membershipTrackingNote: string | null
  accounts: GobAccountClosingRow[]
  accountTotals: GobAccountClosingRow
  cashAtPeriodEnd: number
  ordinaryCash: GobCashSection
  tronco: GobCashSection
  membership: GobMembershipSummary
  membershipCashReceived: { paidCount: number; paidAmount: number }
  membershipCashInTreasury: number
  degreeFees: GobDegreeFeeSummary
  officers: GobOfficerSignature[]
}

export function resolveGobClosingYearPeriod(year: number) {
  const start = startOfYear(new Date(year, 0, 1))
  const end = endOfYear(new Date(year, 0, 1))
  return { start, end }
}

export function buildGobAnnualClosingReport(
  input: GobAnnualClosingInput,
): GobAnnualClosingReport {
  const period = resolveGobClosingYearPeriod(input.year)
  const periodTransactions = filterTreasuryTransactions(
    filterTransactionsInPeriod(input.transactions, period),
  )
  const { ordinary, tronco } = splitOrdinaryAndTronco(periodTransactions)
  const accounts = buildAccountClosingRows(
    input.accounts,
    input.transactions,
    period,
  )
  const firstTreasuryDate = findFirstTreasuryDate(input.transactions)
  const yearStartIso = `${input.year}-01-01`
  const yearEnd = period.end
  const ordinaryCash = buildCashSection(ordinary)
  const membershipCash = sumMembershipCashReceivedInYear(
    input.contributions,
    input.year,
  )

  return {
    year: input.year,
    generatedAt: input.generatedAt.toISOString(),
    periodLabel: `01/01/${input.year} a 31/12/${input.year}`,
    isPartialYear: input.generatedAt.getTime() < yearEnd.getTime(),
    firstTreasuryDate,
    hasIncompleteCoverage: Boolean(
      firstTreasuryDate && firstTreasuryDate > yearStartIso,
    ),
    membershipTrackingNote: buildMembershipTrackingNote(input.year),
    accounts,
    accountTotals: sumAccountClosingRows(accounts),
    cashAtPeriodEnd: computePeriodEndCashBalance(
      input.accounts,
      input.transactions,
      period,
    ),
    ordinaryCash,
    tronco: buildCashSection(tronco),
    membership: buildMembershipSummaryForYear(input.schedules, input.year),
    membershipCashReceived: membershipCash,
    membershipCashInTreasury:
      ordinaryCash.incomeByCategory.find(
        (item) => item.category === MEMBERSHIP_CASH_CATEGORY,
      )?.amount ?? 0,
    degreeFees: buildDegreeFeeSummary(
      filterCeremonyPlansForYear(input.ceremonyPlans, input.year),
      ordinaryCash.incomeByCategory,
    ),
    officers: buildOfficerSignatures(input.positions),
  }
}

function buildMembershipTrackingNote(year: number): string | null {
  if (year < GOB_CLOSING_TRACKING_START_YEAR) {
    return 'O cronograma digital de mensalidades começa em junho de 2026.'
  }
  if (year === GOB_CLOSING_TRACKING_START_YEAR) {
    return `O cronograma digital de mensalidades vale a partir de ${String(GOB_CLOSING_TRACKING_START_MONTH).padStart(2, '0')}/${GOB_CLOSING_TRACKING_START_YEAR}. Meses anteriores devem ser conferidos com o controle do contador.`
  }
  return null
}

export function gobAnnualClosingContainsPersonalRoster(
  report: GobAnnualClosingReport,
  forbiddenTokens: string[],
): boolean {
  const serialized = JSON.stringify(report).toLowerCase()
  return forbiddenTokens.some((token) =>
    serialized.includes(token.trim().toLowerCase()),
  )
}
