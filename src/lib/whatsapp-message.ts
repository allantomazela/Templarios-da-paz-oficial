import { unformatPhone } from '@/lib/format-utils'

export const WHATSAPP_TEMPLATE_IDS = [
  'membership_friendly',
  'membership_formal',
  'session_notice',
  'group_notice',
  'custom',
] as const

export type WhatsAppTemplateId = (typeof WHATSAPP_TEMPLATE_IDS)[number]

export const WHATSAPP_TEMPLATE_LABELS: Record<WhatsAppTemplateId, string> = {
  membership_friendly: 'Mensalidade (amigável)',
  membership_formal: 'Mensalidade (formal)',
  session_notice: 'Aviso de sessão',
  group_notice: 'Comunicado ao grupo',
  custom: 'Personalizada',
}

export type WhatsAppAudience = 'brother' | 'group'

export interface WhatsAppTemplateContext {
  lodgeName: string
  brotherName?: string
  amountLabel?: string
  periodLabel?: string
  sessionLabel?: string
}

/** Converte telefone BR para dígitos com DDI 55 (WhatsApp). */
export function toWhatsAppBrazilDigits(phone: string): string | null {
  let digits = unformatPhone(phone)
  if (!digits) return null

  if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
    return digits
  }

  // Remove zero à esquerda do DDD, se houver.
  if (digits.startsWith('0') && digits.length >= 11) {
    digits = digits.slice(1)
  }

  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`
  }

  return null
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const text = encodeURIComponent(message)
  return `https://wa.me/${phoneDigits}?text=${text}`
}

export function renderWhatsAppTemplate(
  templateId: WhatsAppTemplateId,
  ctx: WhatsAppTemplateContext,
): string {
  const lodge = ctx.lodgeName.trim() || 'Loja'
  const brother = (ctx.brotherName || 'Irmão').trim() || 'Irmão'
  const amount = (ctx.amountLabel || '').trim()
  const period = (ctx.periodLabel || '').trim()
  const session = (ctx.sessionLabel || '').trim()

  switch (templateId) {
    case 'membership_friendly':
      return [
        `Olá, Ir∴ ${brother}.`,
        '',
        `Passando para lembrar da mensalidade${period ? ` de ${period}` : ''}${
          amount ? ` no valor de ${amount}` : ''
        }.`,
        '',
        `Quando puder, confirme o pagamento conosco.`,
        '',
        `Fraternalmente,`,
        `Tesouraria — ${lodge}`,
      ].join('\n')

    case 'membership_formal':
      return [
        `Prezado Ir∴ ${brother},`,
        '',
        `Informamos sobre a mensalidade${period ? ` referente a ${period}` : ''}${
          amount ? `, no valor de ${amount}` : ''
        }.`,
        '',
        `Solicitamos a regularização quando possível e permanecemos à disposição.`,
        '',
        `Atenciosamente,`,
        `Tesouraria — ${lodge}`,
      ].join('\n')

    case 'session_notice':
      return [
        `Olá, Ir∴ ${brother}.`,
        '',
        session
          ? `Lembrete da ${session}.`
          : `Lembrete da próxima sessão da ${lodge}.`,
        '',
        `Contamos com a sua presença.`,
        '',
        `Fraternalmente,`,
        lodge,
      ].join('\n')

    case 'group_notice':
      return [
        `Comunicado — ${lodge}`,
        '',
        session || 'Informamos aos IIr∴ sobre as orientações da Loja.',
        '',
        `Fraternalmente.`,
      ].join('\n')

    case 'custom':
    default:
      return ''
  }
}

export function templatesForAudience(
  audience: WhatsAppAudience,
): WhatsAppTemplateId[] {
  if (audience === 'group') {
    return ['group_notice', 'session_notice', 'custom']
  }
  return [
    'membership_friendly',
    'membership_formal',
    'session_notice',
    'custom',
  ]
}
