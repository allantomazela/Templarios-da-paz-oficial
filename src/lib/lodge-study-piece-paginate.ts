/**
 * Divide o HTML sanitizado da peça em páginas que cabem na área útil do corpo.
 * Preenche até o limite do rodapé; parágrafos longos podem ser partidos.
 */

function wrapLooseText(root: HTMLElement): void {
  const nodes = Array.from(root.childNodes)
  for (const node of nodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue
    const text = node.textContent?.trim()
    if (!text) {
      root.removeChild(node)
      continue
    }
    const p = document.createElement('p')
    p.textContent = text
    root.replaceChild(p, node)
  }
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function splitStudyPieceHtmlBlocks(html: string): string[] {
  if (typeof document === 'undefined') {
    return html.trim() ? [html] : ['<p></p>']
  }
  const root = document.createElement('div')
  root.innerHTML = html || ''
  wrapLooseText(root)
  const blocks = Array.from(root.children).map((el) => el.outerHTML)
  return blocks.length > 0 ? blocks : ['<p></p>']
}

/**
 * Mede com o mesmo contexto tipográfico da folha (.study-piece-page),
 * senão a altura fica diferente do preview/impressão e a página “sobra” vazia.
 */
export function measureStudyPieceHtmlHeight(
  html: string,
  widthPx: number,
): number {
  if (typeof document === 'undefined' || widthPx <= 0) return 0

  const page = document.createElement('div')
  page.className = 'study-piece-page'
  page.setAttribute(
    'style',
    [
      'position:absolute',
      'left:-99999px',
      'top:0',
      'width:210mm',
      'height:auto',
      'min-height:0',
      'max-height:none',
      'margin:0',
      'padding:0',
      'border:none',
      'box-shadow:none',
      'display:block',
      'overflow:visible',
      'visibility:hidden',
      'pointer-events:none',
    ].join(';'),
  )

  const body = document.createElement('div')
  body.className = 'study-piece-body'
  body.style.width = `${Math.floor(widthPx)}px`
  body.style.maxWidth = `${Math.floor(widthPx)}px`
  body.innerHTML = html

  page.appendChild(body)
  document.body.appendChild(page)
  const height = body.getBoundingClientRect().height
  document.body.removeChild(page)
  return height
}

type MeasureFn = (html: string, widthPx: number) => number

/** Parte um <p> por palavras para aproveitar o espaço restante da folha. */
export function splitParagraphToFit(
  blockHtml: string,
  maxHeightPx: number,
  widthPx: number,
  measure: MeasureFn = measureStudyPieceHtmlHeight,
): { fitted: string; rest: string } | null {
  if (maxHeightPx < 24) return null
  if (measure(blockHtml, widthPx) <= maxHeightPx + 1) return null

  if (typeof document === 'undefined') return null
  const wrap = document.createElement('div')
  wrap.innerHTML = blockHtml
  const el = wrap.firstElementChild
  if (!el || el.tagName !== 'P') return null

  const words = (el.textContent || '').trim().split(/\s+/).filter(Boolean)
  if (words.length < 2) return null

  let low = 1
  let high = words.length - 1
  let best = 0
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const trial = `<p>${escapeText(words.slice(0, mid).join(' '))}</p>`
    if (measure(trial, widthPx) <= maxHeightPx + 1) {
      best = mid
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  if (best < 1) return null
  return {
    fitted: `<p>${escapeText(words.slice(0, best).join(' '))}</p>`,
    rest: `<p>${escapeText(words.slice(best).join(' '))}</p>`,
  }
}

export function paginateStudyPieceHtml(input: {
  html: string
  maxBodyHeightPx: number
  widthPx: number
  /** Injetável para testes (jsdom não mede layout real). */
  measureHeight?: MeasureFn
}): string[] {
  const { html, maxBodyHeightPx, widthPx } = input
  const measure = input.measureHeight ?? measureStudyPieceHtmlHeight
  if (maxBodyHeightPx < 40 || widthPx < 40) {
    return [html.trim() ? html : '<p></p>']
  }

  const queue = splitStudyPieceHtmlBlocks(html)
  const pages: string[] = []
  let current: string[] = []
  let guard = 0
  const maxSteps = Math.max(64, queue.length * 8)

  while (queue.length > 0 && guard < maxSteps) {
    guard += 1
    const block = queue.shift()!
    const candidate = [...current, block].join('')
    const candidateHeight = measure(candidate, widthPx)

    if (current.length === 0) {
      if (candidateHeight <= maxBodyHeightPx + 1) {
        current.push(block)
        continue
      }
      const split = splitParagraphToFit(
        block,
        maxBodyHeightPx,
        widthPx,
        measure,
      )
      if (split) {
        pages.push(split.fitted)
        queue.unshift(split.rest)
        continue
      }
      // Bloco inseparável maior que a folha: empurra sozinho.
      pages.push(block)
      continue
    }

    if (candidateHeight <= maxBodyHeightPx + 1) {
      current.push(block)
      continue
    }

    const usedHeight = measure(current.join(''), widthPx)
    const remaining = maxBodyHeightPx - usedHeight
    const split = splitParagraphToFit(block, remaining, widthPx, measure)
    if (split) {
      current.push(split.fitted)
      pages.push(current.join(''))
      current = []
      queue.unshift(split.rest)
      continue
    }

    pages.push(current.join(''))
    current = []
    queue.unshift(block)
  }

  if (current.length > 0) {
    pages.push(current.join(''))
  }

  return pages.length > 0 ? pages : ['<p></p>']
}
