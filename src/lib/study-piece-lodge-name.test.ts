import { describe, expect, it } from 'vitest'
import { studyPieceLodgeDisplayName } from '@/lib/study-piece-lodge-name'

describe('studyPieceLodgeDisplayName', () => {
  it('remove número da loja do título', () => {
    expect(studyPieceLodgeDisplayName('Templários da Paz Nº 3969')).toBe(
      'Templários da Paz',
    )
  })

  it('usa fallback quando vazio', () => {
    expect(studyPieceLodgeDisplayName('')).toBe('Templários da Paz')
  })
})
