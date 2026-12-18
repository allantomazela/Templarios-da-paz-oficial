import { describe, expect, it } from 'vitest'
import type { BankAccount, Contribution, Transaction } from '@/lib/data'
import type { CeremonyPaymentPlan } from '@/lib/ceremony-payment-types'
import type { BrotherMembershipSchedule } from '@/lib/membership-schedule-types'
import {
  buildGobAnnualClosingReport,
  gobAnnualClosingContainsPersonalRoster,
} from '@/lib/gob-annual-closing'
import { TRONCO_CATEGORY_NAME } from '@/lib/gob-annual-closing-constants'

const accounts: BankAccount[] = [
  { id: 'itau', name: 'Banco Itaú', type: 'Corrente', initialBalance: 1000 },
]

const transactions: Transaction[] = [
  {
    id: 'm1',
    date: '2026-06-10',
    description: 'Mensalidade — João Silva (06/2026)',
    category: 'Mensalidade',
    type: 'Receita',
    amount: 290,
    accountId: 'itau',
  },
  {
    id: 't1',
    date: '2026-06-12',
    description: 'Tronco de Beneficência - Sessão',
    category: TRONCO_CATEGORY_NAME,
    type: 'Receita',
    amount: 80,
    accountId: 'itau',
  },
  {
    id: 'd1',
    date: '2026-06-15',
    description: 'Aluguel do templo',
    category: 'Despesas Templo',
    type: 'Despesa',
    amount: 150,
    accountId: 'itau',
  },
  {
    id: 'c1',
    date: '2026-07-01',
    description: 'Ajuste só controle',
    category: 'Mensalidade',
    type: 'Receita',
    amount: 50,
    controlOnly: true,
  },
]

function schedule(
  overrides: Partial<BrotherMembershipSchedule> &
    Pick<BrotherMembershipSchedule, 'brotherId' | 'brotherName'>,
): BrotherMembershipSchedule {
  return {
    entries: [],
    overdueEntries: [],
    openEntries: [],
    paidEntries: [],
    totalPaid: 0,
    totalOverdue: 0,
    totalOpen: 0,
    overdueMonthCount: 0,
    isUpToDate: true,
    ...overrides,
  }
}

const ceremonyPlans: CeremonyPaymentPlan[] = [
  {
    id: 'p1',
    brotherId: 'b1',
    brotherName: 'João Silva',
    paymentType: 'Iniciacao',
    totalAmount: 4863,
    installmentsCount: 3,
    ceremonyDate: '2026-11-14',
    status: 'open',
    paidAmount: 1621,
    remainingAmount: 3242,
    paidInstallmentsCount: 1,
    installments: [
      {
        id: 'i1',
        planId: 'p1',
        installmentNumber: 1,
        amount: 1621,
        status: 'Pago',
        paymentDate: '2026-11-19',
      },
    ],
  },
]

describe('gob-annual-closing', () => {
  it('separa tronco do caixa ordinário e ignora lançamento só controle', () => {
    const report = buildGobAnnualClosingReport({
      year: 2026,
      generatedAt: new Date('2026-12-18T12:00:00'),
      accounts,
      transactions,
      schedules: [],
      contributions: [],
      ceremonyPlans: [],
      positions: [],
    })

    expect(report.ordinaryCash.income).toBe(290)
    expect(report.ordinaryCash.expense).toBe(150)
    expect(report.tronco.income).toBe(80)
    expect(report.tronco.expense).toBe(0)
    expect(report.accountTotals.closingBalance).toBe(1220)
    expect(report.hasIncompleteCoverage).toBe(true)
    expect(report.isPartialYear).toBe(true)
  })

  it('agrega mensalidades sem carregar nomes no dossiê', () => {
    const contributions: Contribution[] = [
      {
        id: 'c-joao',
        brotherId: 'b1',
        brotherName: 'João Silva',
        month: 'Junho',
        year: 2026,
        amount: 290,
        status: 'Pago',
        paymentDate: '2026-06-10',
      },
    ]

    const report = buildGobAnnualClosingReport({
      year: 2026,
      generatedAt: new Date('2026-12-18T12:00:00'),
      accounts,
      transactions,
      schedules: [
        schedule({
          brotherId: 'b1',
          brotherName: 'João Silva',
          entries: [
            {
              month: 6,
              year: 2026,
              periodLabel: 'Junho/2026',
              dueDate: '2026-06-10',
              expectedAmount: 290,
              paidAmount: 290,
              pendingAmount: 0,
              remainingAmount: 0,
              status: 'paid',
              paymentsCount: 1,
            },
            {
              month: 7,
              year: 2026,
              periodLabel: 'Julho/2026',
              dueDate: '2026-07-10',
              expectedAmount: 290,
              paidAmount: 0,
              pendingAmount: 290,
              remainingAmount: 290,
              status: 'overdue',
              paymentsCount: 0,
            },
          ],
        }),
      ],
      contributions,
      ceremonyPlans,
      positions: [
        {
          position_type: 'tesoureiro',
          user: { full_name: 'Tesoureiro da Loja' },
        },
      ],
    })

    expect(report.membership.brothersWithSchedule).toBe(1)
    expect(report.membership.overdueBrotherCount).toBe(1)
    expect(report.membership.paidAmount).toBe(290)
    expect(report.membership.overdueAmount).toBe(290)
    expect(report.membershipCashReceived.paidAmount).toBe(290)
    expect(report.degreeFees.remainingAmount).toBe(3242)
    expect(report.officers[0]?.holderName).toBe('Tesoureiro da Loja')

    expect(
      gobAnnualClosingContainsPersonalRoster(
        { ...report, officers: [] },
        ['João Silva', 'b1'],
      ),
    ).toBe(false)
  })
})
