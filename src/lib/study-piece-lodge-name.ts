/** Remove “Nº …” do título — o número já consta no brasão. */
export function studyPieceLodgeDisplayName(siteTitle: string): string {
  const cleaned = siteTitle
    .replace(/\s*N[ºo°.]?\s*\d+\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return cleaned || 'Templários da Paz'
}
