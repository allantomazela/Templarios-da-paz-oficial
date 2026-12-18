import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { BankAccount, Transaction } from '@/lib/data'
import { buildGobAnnualClosingReport } from '@/lib/gob-annual-closing'
import { GobAnnualClosingDocument } from '@/components/financial/GobAnnualClosingDocument'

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
    category: 'Tronco de Beneficência',
    type: 'Receita',
    amount: 80,
    accountId: 'itau',
  },
]

describe('GobAnnualClosingDocument', () => {
  it('imprime totais sem nomes de irmãos e mantém o tronco em seção própria', () => {
    const data = buildGobAnnualClosingReport({
      year: 2026,
      generatedAt: new Date('2026-12-18T12:00:00'),
      accounts,
      transactions,
      schedules: [],
      contributions: [],
      ceremonyPlans: [],
      positions: [
        {
          position_type: 'tesoureiro',
          user: { full_name: 'Tesoureiro da Loja' },
        },
      ],
    })

    render(<GobAnnualClosingDocument data={data} />)

    expect(screen.getByText('Fechamento Anual GOB 2026')).toBeTruthy()
    expect(screen.getByText('3. Caixa ordinário')).toBeTruthy()
    expect(
      screen.getByText('Quitações lançadas na tesouraria (data de pagamento)'),
    ).toBeTruthy()
    expect(
      screen.getByText('Mensalidades quitadas no cronograma (competência)'),
    ).toBeTruthy()
    expect(screen.getByText('6. Tronco de Beneficência')).toBeTruthy()
    expect(screen.getByText('Tesoureiro da Loja')).toBeTruthy()
    expect(screen.queryByText('João Silva')).toBeNull()
    expect(screen.queryByText('Mensalidade — João Silva (06/2026)')).toBeNull()
  })
})
