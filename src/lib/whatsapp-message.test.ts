import { describe, expect, it } from 'vitest'
import {
  buildWhatsAppUrl,
  renderWhatsAppTemplate,
  templatesForAudience,
  toWhatsAppBrazilDigits,
} from './whatsapp-message'

describe('toWhatsAppBrazilDigits', () => {
  it('adiciona DDI 55 em celular com DDD', () => {
    expect(toWhatsAppBrazilDigits('(14) 99999-8888')).toBe('5514999998888')
  })

  it('mantém número já com 55', () => {
    expect(toWhatsAppBrazilDigits('5514999998888')).toBe('5514999998888')
  })

  it('rejeita telefone incompleto', () => {
    expect(toWhatsAppBrazilDigits('1499')).toBeNull()
  })
})

describe('buildWhatsAppUrl', () => {
  it('monta wa.me com texto', () => {
    expect(buildWhatsAppUrl('5514999998888', 'Olá Ir∴')).toBe(
      'https://wa.me/5514999998888?text=Ol%C3%A1%20Ir%E2%88%B4',
    )
  })
})

describe('renderWhatsAppTemplate', () => {
  it('monta lembrete de mensalidade', () => {
    const text = renderWhatsAppTemplate('membership_friendly', {
      lodgeName: 'Templários da Paz',
      brotherName: 'João',
      amountLabel: 'R$ 50,00',
      periodLabel: 'nov/2026',
    })
    expect(text).toContain('João')
    expect(text).toContain('nov/2026')
    expect(text).toContain('R$ 50,00')
  })
})

describe('templatesForAudience', () => {
  it('grupo não lista cobrança formal', () => {
    expect(templatesForAudience('group')).not.toContain('membership_formal')
    expect(templatesForAudience('brother')).toContain('membership_formal')
  })
})
