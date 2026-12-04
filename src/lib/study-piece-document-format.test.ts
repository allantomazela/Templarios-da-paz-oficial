import { describe, expect, it } from 'vitest'
import {
  formatEraVulgarDate,
  formatStudyPieceFooterPlace,
} from './study-piece-document-format'

describe('formatEraVulgarDate', () => {
  it('inclui mês por extenso e marca E∴V∴', () => {
    const label = formatEraVulgarDate(new Date(2026, 11, 4))
    expect(label).toMatch(/4 de dezembro de 2026/)
    expect(label).toContain('E∴V∴')
  })
})

describe('formatStudyPieceFooterPlace', () => {
  it('usa cidade informada ou fallback', () => {
    expect(formatStudyPieceFooterPlace('Campinas – SP')).toBe('Campinas – SP')
    expect(formatStudyPieceFooterPlace('')).toBe('Botucatu – SP')
  })
})
