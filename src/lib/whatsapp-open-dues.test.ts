import { describe, expect, it } from 'vitest'
import { formatCurrencyBRL } from './format-utils'
import { buildWhatsAppOpenDuesSuggestion } from './whatsapp-open-dues'

describe('buildWhatsAppOpenDuesSuggestion', () => {
  it('retorna null sem saldos', () => {
    expect(buildWhatsAppOpenDuesSuggestion([])).toBeNull()
  })

  it('usa uma competência e o saldo restante', () => {
    const suggestion = buildWhatsAppOpenDuesSuggestion([
      { periodLabel: 'Novembro/2026', remainingAmount: 50 },
    ])
    expect(suggestion).toEqual({
      periodLabel: 'Novembro/2026',
      amountLabel: formatCurrencyBRL(50),
      openCount: 1,
      totalRemaining: 50,
    })
  })

  it('soma vários meses e limita o rótulo', () => {
    const suggestion = buildWhatsAppOpenDuesSuggestion([
      { periodLabel: 'Setembro/2026', remainingAmount: 100 },
      { periodLabel: 'Outubro/2026', remainingAmount: 100 },
      { periodLabel: 'Novembro/2026', remainingAmount: 50 },
      { periodLabel: 'Dezembro/2026', remainingAmount: 50 },
    ])
    expect(suggestion?.periodLabel).toBe(
      'Setembro/2026, Outubro/2026, Novembro/2026 e mais 1',
    )
    expect(suggestion?.amountLabel).toBe(formatCurrencyBRL(300))
    expect(suggestion?.openCount).toBe(4)
  })
})
