import { describe, expect, it } from 'vitest'
import type { Contribution } from '@/lib/data'
import type { CeremonyPaymentPlan } from '@/lib/ceremony-payment-types'
import { buildGobTreasuryAnnex } from '@/lib/gob-annual-closing-annex'

const contributions: Contribution[] = [
  {
    id: 'c1',
    brotherId: 'b1',
    brotherName: 'João Silva',
    month: 'Maio',
    year: 2026,
    amount: 290,
    status: 'Pago',
    paymentDate: '2026-06-02',
  },
  {
    id: 'c2',
    brotherId: 'b1',
    brotherName: 'João Silva',
    month: 'Junho',
    year: 2026,
    amount: 290,
    status: 'Pago',
    paymentDate: '2026-06-10',
  },
  {
    id: 'c3',
    brotherId: 'b2',
    brotherName: 'Pedro Souza',
    month: 'Junho',
    year: 2026,
    amount: 290,
    status: 'Pendente',
  },
]

const ceremonyPlans: CeremonyPaymentPlan[] = [
  {
    id: 'p1',
    brotherId: 'b3',
    brotherName: 'Luciano Morceli',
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

describe('gob-annual-closing-annex', () => {
  it('agrupa mensalidades pagas pelo mês de pagamento e mantém nomes só no anexo interno', () => {
    const annex = buildGobTreasuryAnnex({
      year: 2026,
      contributions,
      brotherNames: { b1: 'João Silva', b2: 'Pedro Souza' },
      ceremonyPlans,
    })

    expect(annex.membership.rows).toHaveLength(1)
    expect(annex.membership.rows[0]?.brotherName).toBe('João Silva')
    expect(annex.membership.rows[0]?.monthAmounts[5]).toBe(580)
    expect(annex.membership.grandTotal).toBe(580)
    expect(annex.degreeFees[0]?.brotherName).toBe('Luciano Morceli')
    expect(annex.degreePaidTotal).toBe(1621)
  })
})
