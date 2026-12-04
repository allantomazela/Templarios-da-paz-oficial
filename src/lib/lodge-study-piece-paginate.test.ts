import { describe, expect, it } from 'vitest'
import {
  paginateStudyPieceHtml,
  splitStudyPieceHtmlBlocks,
} from '@/lib/lodge-study-piece-paginate'

describe('splitStudyPieceHtmlBlocks', () => {
  it('separa parágrafos em blocos', () => {
    const blocks = splitStudyPieceHtmlBlocks('<p>Um</p><p>Dois</p>')
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toContain('Um')
    expect(blocks[1]).toContain('Dois')
  })
})

describe('paginateStudyPieceHtml', () => {
  it('mantém texto curto em uma página', () => {
    const pages = paginateStudyPieceHtml({
      html: '<p>Peça breve.</p>',
      maxBodyHeightPx: 800,
      widthPx: 600,
    })
    expect(pages).toHaveLength(1)
    expect(pages[0]).toContain('Peça breve')
  })

  it('divide quando a altura máxima é muito pequena', () => {
    const paragraphs = Array.from(
      { length: 8 },
      (_, i) => `<p>Parágrafo número ${i + 1} com texto suficiente.</p>`,
    ).join('')
    const pages = paginateStudyPieceHtml({
      html: paragraphs,
      maxBodyHeightPx: 50,
      widthPx: 400,
      // jsdom não calcula layout; simula ~24px por parágrafo
      measureHeight: (html) => (html.match(/<p\b/gi)?.length ?? 0) * 24,
    })
    expect(pages.length).toBeGreaterThan(1)
  })
})
