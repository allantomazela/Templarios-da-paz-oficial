import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { StudyPieceLetterhead } from '@/components/study/StudyPieceLetterhead'
import { StudyPieceFooter } from '@/components/study/StudyPieceFooter'
import { sanitizeStudyPieceHtml } from '@/lib/lodge-study-piece-html'
import { paginateStudyPieceHtml } from '@/lib/lodge-study-piece-paginate'

interface StudyPieceDocumentProps {
  title?: string
  authorName?: string
  bodyHtml?: string
  /** Folhas em branco (sem corpo). */
  blankPages?: number
}

function BlankPageBody() {
  return <div className="study-piece-blank-body" aria-hidden />
}

function StudyPiecePageShell({
  children,
  probe = false,
}: {
  children: ReactNode
  probe?: boolean
}) {
  return (
    <article
      className={
        probe ? 'study-piece-page study-piece-page-probe' : 'study-piece-page'
      }
      aria-hidden={probe || undefined}
    >
      {children}
    </article>
  )
}

function pageNumberLabel(index: number, total: number): string {
  return total > 1 ? `${index + 1} / ${total}` : `${index + 1}`
}

export function StudyPieceDocument({
  title,
  authorName,
  bodyHtml = '',
  blankPages = 0,
}: StudyPieceDocumentProps) {
  const safeHtml = useMemo(
    () => sanitizeStudyPieceHtml(bodyHtml),
    [bodyHtml],
  )
  const [bodyPages, setBodyPages] = useState<string[]>([
    safeHtml || '<p></p>',
  ])
  const probeBodyFirstRef = useRef<HTMLDivElement>(null)
  const probeBodyNextRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (blankPages > 0) return

    const firstSlot = probeBodyFirstRef.current
    const nextSlot = probeBodyNextRef.current
    if (!firstSlot || !nextSlot) return

    const runPaginate = () => {
      const widthPx = firstSlot.clientWidth
      const firstMax = firstSlot.clientHeight
      const nextMax = nextSlot.clientHeight
      if (widthPx < 40 || firstMax < 40 || nextMax < 40) {
        setBodyPages([safeHtml || '<p></p>'])
        return
      }

      const firstBatch = paginateStudyPieceHtml({
        html: safeHtml || '<p></p>',
        maxBodyHeightPx: firstMax,
        widthPx,
      })

      if (firstBatch.length <= 1) {
        setBodyPages(firstBatch)
        return
      }

      const [firstPage, ...restHtmlParts] = firstBatch
      const remainderHtml = restHtmlParts.join('')
      const restPages = paginateStudyPieceHtml({
        html: remainderHtml,
        maxBodyHeightPx: nextMax,
        widthPx,
      })
      setBodyPages([firstPage, ...restPages])
    }

    runPaginate()
    // Re-mede após fontes/brasão (altura do cabeçalho pode mudar).
    const timer = window.setTimeout(runPaginate, 120)
    return () => window.clearTimeout(timer)
  }, [blankPages, safeHtml, title, authorName])

  if (blankPages > 0) {
    return (
      <div className="study-piece-document">
        {Array.from({ length: blankPages }, (_, index) => (
          <StudyPiecePageShell key={`blank-${index}`}>
            <StudyPieceLetterhead variant="full" />
            <BlankPageBody />
            <StudyPieceFooter
              authorName={authorName}
              showClosing
              pageNumber={pageNumberLabel(index, blankPages)}
            />
          </StudyPiecePageShell>
        ))}
      </div>
    )
  }

  const total = bodyPages.length

  return (
    <div className="study-piece-document">
      {/*
        Sondas: mesma tipografia/timbrado completo das folhas reais.
        Rodapé com altura reservada (fechamento) para o corpo ir até o limite.
      */}
      <div className="study-piece-paginate-probe" aria-hidden>
        <StudyPiecePageShell probe>
          <StudyPieceLetterhead variant="full" />
          {title ? <h1 className="study-piece-title">{title}</h1> : null}
          <div ref={probeBodyFirstRef} className="study-piece-body" />
          <StudyPieceFooter
            authorName={authorName}
            showClosing
            pageNumber="1 / 1"
          />
        </StudyPiecePageShell>
        <StudyPiecePageShell probe>
          <StudyPieceLetterhead variant="full" />
          <div ref={probeBodyNextRef} className="study-piece-body" />
          <StudyPieceFooter
            authorName={authorName}
            showClosing
            pageNumber="2 / 2"
          />
        </StudyPiecePageShell>
      </div>

      {bodyPages.map((chunk, index) => {
        const isFirst = index === 0
        const isLast = index === total - 1
        return (
          <StudyPiecePageShell key={`page-${index}`}>
            <StudyPieceLetterhead variant="full" />
            {isFirst && title ? (
              <h1 className="study-piece-title">{title}</h1>
            ) : null}
            <div
              className="study-piece-body"
              dangerouslySetInnerHTML={{ __html: chunk || '<p></p>' }}
            />
            <StudyPieceFooter
              authorName={authorName}
              showClosing={isLast}
              pageNumber={pageNumberLabel(index, total)}
            />
          </StudyPiecePageShell>
        )
      })}
    </div>
  )
}
