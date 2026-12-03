import { StudyPieceLetterhead } from '@/components/study/StudyPieceLetterhead'
import { sanitizeStudyPieceHtml } from '@/lib/lodge-study-piece-html'

interface StudyPieceDocumentProps {
  title?: string
  authorName?: string
  bodyHtml?: string
  /** Folhas em branco (sem corpo). */
  blankPages?: number
}

function BlankPageBody() {
  return (
    <div
      className="flex-1 min-h-[220mm] print:min-h-[240mm]"
      aria-hidden
    />
  )
}

export function StudyPieceDocument({
  title,
  authorName,
  bodyHtml = '',
  blankPages = 0,
}: StudyPieceDocumentProps) {
  if (blankPages > 0) {
    return (
      <div className="study-piece-document space-y-6">
        {Array.from({ length: blankPages }, (_, index) => (
          <article
            key={`blank-${index}`}
            className="study-piece-page bg-white text-black mx-auto w-full max-w-[210mm] min-h-[297mm] p-8 shadow-sm border border-border print:shadow-none print:border-0 print:max-w-none"
          >
            <StudyPieceLetterhead />
            <BlankPageBody />
            <footer className="mt-4 pt-2 border-t border-gray-200 text-[10px] text-gray-500 text-right print:border-black">
              Folha {index + 1} de {blankPages}
            </footer>
          </article>
        ))}
      </div>
    )
  }

  const safeHtml = sanitizeStudyPieceHtml(bodyHtml)

  return (
    <div className="study-piece-document">
      <article className="study-piece-page bg-white text-black mx-auto w-full max-w-[210mm] min-h-[297mm] p-8 shadow-sm border border-border print:shadow-none print:border-0 print:max-w-none">
        <StudyPieceLetterhead />
        {title ? (
          <h1 className="text-center text-lg font-bold mb-2 print:text-base">
            {title}
          </h1>
        ) : null}
        {authorName ? (
          <p className="text-center text-sm text-gray-700 mb-6 print:text-xs print:text-black">
            Ir∴ {authorName}
          </p>
        ) : null}
        <div
          className="prose prose-sm max-w-none text-gray-900 print:text-black study-piece-body"
          dangerouslySetInnerHTML={{ __html: safeHtml || '<p></p>' }}
        />
      </article>
    </div>
  )
}
