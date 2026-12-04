import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import {
  formatEraVulgarDate,
  formatStudyPieceFooterPlace,
} from '@/lib/study-piece-document-format'

interface StudyPieceFooterProps {
  authorName?: string
  pageLabel?: string
}

/** Rodapé ABNT/maçônico: autor, oriente e data da Era Vulgar. */
export function StudyPieceFooter({
  authorName,
  pageLabel,
}: StudyPieceFooterProps) {
  const city = useSiteSettingsStore((s) => s.contact.city)
  const place = formatStudyPieceFooterPlace(city)
  const dateLabel = formatEraVulgarDate()

  return (
    <footer className="study-piece-footer mt-auto pt-6">
      <div className="study-piece-footer-rule" aria-hidden />
      {authorName ? (
        <p className="study-piece-footer-author">Ir∴ {authorName}</p>
      ) : null}
      <p className="study-piece-footer-place-date">
        {place}, {dateLabel}
      </p>
      {pageLabel ? (
        <p className="study-piece-footer-page">{pageLabel}</p>
      ) : null}
    </footer>
  )
}
