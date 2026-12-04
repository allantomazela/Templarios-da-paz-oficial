import { describe, expect, it } from 'vitest'
import { oradorHtmlIsEmpty, sanitizeOradorHtml } from '@/lib/orador-html'

describe('sanitizeOradorHtml', () => {
  it('remove script', () => {
    const html = sanitizeOradorHtml('<p>Ok</p><script>alert(1)</script>')
    expect(html).toContain('Ok')
    expect(html.toLowerCase()).not.toContain('script')
  })
})

describe('oradorHtmlIsEmpty', () => {
  it('detecta parágrafo vazio', () => {
    expect(oradorHtmlIsEmpty('<p></p>')).toBe(true)
    expect(oradorHtmlIsEmpty('<p>Texto</p>')).toBe(false)
  })
})
