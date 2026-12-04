import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import {
  formatEraVulgarDate,
  formatStudyPieceFooterPlace,
} from '@/lib/study-piece-document-format'

interface StudyPieceFooterProps {
  authorName?: string
  /** Ex.: "1" ou "1 / 3" — exibido no canto inferior direito. */
  pageNumber?: string
  /**
   * Quando true, mostra autor + oriente/data (última folha da peça
   * ou papel timbrado em branco).
   */
  showClosing?: boolean
}

/**
 * Rodapé formal: fechamento (Ir∴ + local + data E∴V∴) e numeração no canto.
 * Ancorado na base da página via CSS Grid.
 */
export function StudyPieceFooter({
  authorName,
  pageNumber,
  showClosing = false,
}: StudyPieceFooterProps) {
  const city = useSiteSettingsStore((s) => s.contact.city)
  const place = formatStudyPieceFooterPlace(city)
  const dateLabel = formatEraVulgarDate()
  const brother = authorName?.trim()
  const hasClosing = showClosing && Boolean(brother || place)

  return (
    <footer className="study-piece-footer">
      {hasClosing ? (
        <div className="study-piece-footer-closing">
          <div className="study-piece-footer-rule" aria-hidden />
          {brother ? (
            <p className="study-piece-footer-author">Ir∴ {brother}</p>
          ) : null}
          <p className="study-piece-footer-place-date">
            {place}, {dateLabel}
          </p>
        </div>
      ) : (
        <div className="study-piece-footer-closing-spacer" aria-hidden />
      )}
      {pageNumber ? (
        <p className="study-piece-footer-page-number">{pageNumber}</p>
      ) : null}
    </footer>
  )
}
