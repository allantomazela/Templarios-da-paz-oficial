import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { buildGobTreasuryAnnex } from '@/lib/gob-annual-closing-annex'
import { GobAnnualClosingAnnexDocument } from '@/components/financial/GobAnnualClosingAnnexDocument'

describe('GobAnnualClosingAnnexDocument', () => {
  it('marca o anexo como uso interno e exibe o nome do irmão', () => {
    const data = buildGobTreasuryAnnex({
      year: 2026,
      contributions: [
        {
          id: 'c1',
          brotherId: 'b1',
          brotherName: 'João Silva',
          month: 'Junho',
          year: 2026,
          amount: 290,
          status: 'Pago',
          paymentDate: '2026-06-10',
        },
      ],
      brotherNames: { b1: 'João Silva' },
      ceremonyPlans: [],
    })

    render(<GobAnnualClosingAnnexDocument year={2026} data={data} />)

    expect(screen.getByText('Anexo interno da Tesouraria 2026')).toBeTruthy()
    expect(screen.getByText('Uso interno — não enviar ao GOB')).toBeTruthy()
    expect(screen.getByText('João Silva')).toBeTruthy()
  })
})
