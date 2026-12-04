import { describe, expect, it } from 'vitest'
import {
  canAuthorEditPiece,
  LODGE_STUDY_PIECE_STATUS_LABEL,
} from './lodge-study-pieces'
import { sanitizeStudyPieceHtml } from './lodge-study-piece-html'

describe('lodge-study-pieces', () => {
  it('autor edita só rascunho ou devolvida', () => {
    expect(canAuthorEditPiece('draft', true)).toBe(true)
    expect(canAuthorEditPiece('rejected', true)).toBe(true)
    expect(canAuthorEditPiece('submitted', true)).toBe(false)
    expect(canAuthorEditPiece('draft', false)).toBe(false)
  })

  it('tem rótulos de status', () => {
    expect(LODGE_STUDY_PIECE_STATUS_LABEL.approved).toBe('Aprovada')
  })
})

describe('sanitizeStudyPieceHtml', () => {
  it('remove script', () => {
    const html = sanitizeStudyPieceHtml(
      '<p>Ok</p><script>alert(1)</script><img src=x onerror=alert(1)>',
    )
    expect(html).toContain('Ok')
    expect(html.toLowerCase()).not.toContain('script')
    expect(html.toLowerCase()).not.toContain('onerror')
  })

  it('remove classes do TipTap/prose que estouram a folha', () => {
    const html = sanitizeStudyPieceHtml(
      '<p class="prose text-xl" style="font-size: 48px; text-align: center">Texto</p>',
    )
    expect(html).toContain('Texto')
    expect(html).not.toContain('prose')
    expect(html).not.toContain('font-size')
    expect(html).toContain('text-align: center')
  })
})
