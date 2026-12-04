/**
 * Divide o HTML sanitizado da peça em páginas que cabem na área útil do corpo.
 * Blocos (p, h1–h3, ul, ol, blockquote) não são partidos ao meio.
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

export function measureStudyPieceHtmlHeight(
  html: string,
  widthPx: number,
  className = 'study-piece-body',
): number {
  if (typeof document === 'undefined' || widthPx <= 0) return 0
  const probe = document.createElement('div')
  probe.className = className
  probe.setAttribute(
    'style',
    [
      'position:absolute',
      'left:-99999px',
      'top:0',
      `width:${Math.floor(widthPx)}px`,
      'visibility:hidden',
      'pointer-events:none',
    ].join(';'),
  )
  probe.innerHTML = html
  document.body.appendChild(probe)
  const height = probe.getBoundingClientRect().height
  document.body.removeChild(probe)
  return height
}

export function paginateStudyPieceHtml(input: {
  html: string
  maxBodyHeightPx: number
  widthPx: number
  /** Injetável para testes (jsdom não mede layout real). */
  measureHeight?: (html: string, widthPx: number) => number
}): string[] {
  const { html, maxBodyHeightPx, widthPx } = input
  const measure = input.measureHeight ?? measureStudyPieceHtmlHeight
  if (maxBodyHeightPx < 40 || widthPx < 40) {
    return [html.trim() ? html : '<p></p>']
  }

  const blocks = splitStudyPieceHtmlBlocks(html)
  const pages: string[] = []
  let current: string[] = []

  for (const block of blocks) {
    const candidate = [...current, block].join('')
    const height = measure(candidate, widthPx)
    if (current.length > 0 && height > maxBodyHeightPx + 1) {
      pages.push(current.join(''))
      current = [block]
      continue
    }
    current.push(block)
  }

  if (current.length > 0) {
    pages.push(current.join(''))
  }

  return pages.length > 0 ? pages : ['<p></p>']
}
