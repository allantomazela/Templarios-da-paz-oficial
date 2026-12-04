import { StudyPieceLetterhead } from '@/components/study/StudyPieceLetterhead'
import { StudyPieceFooter } from '@/components/study/StudyPieceFooter'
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
    <div className="flex-1 min-h-[180mm] print:min-h-[200mm]" aria-hidden />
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
            className="study-piece-page bg-white text-black mx-auto w-full max-w-[210mm] min-h-[297mm] p-8 shadow-sm border border-border print:shadow-none print:border-0 print:max-w-none flex flex-col"
          >
            <StudyPieceLetterhead />
            <BlankPageBody />
            <StudyPieceFooter
              pageLabel={`Folha ${index + 1} de ${blankPages}`}
            />
          </article>
        ))}
      </div>
    )
  }

  const safeHtml = sanitizeStudyPieceHtml(bodyHtml)

  return (
    <div className="study-piece-document">
      <article className="study-piece-page bg-white text-black mx-auto w-full max-w-[210mm] min-h-[297mm] p-8 shadow-sm border border-border print:shadow-none print:border-0 print:max-w-none flex flex-col">
        <StudyPieceLetterhead />
        {title ? (
          <h1 className="study-piece-title">{title}</h1>
        ) : null}
        <div
          className="study-piece-body flex-1 max-w-none"
          dangerouslySetInnerHTML={{ __html: safeHtml || '<p></p>' }}
        />
        <StudyPieceFooter authorName={authorName} />
      </article>
    </div>
  )
}
