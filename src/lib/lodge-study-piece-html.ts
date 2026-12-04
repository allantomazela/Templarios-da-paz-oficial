import DOMPurify from 'dompurify'

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'a',
  'span',
  'blockquote',
] as const

/** Mantém só text-align no style (TipTap); evita classes/prose que estouram a folha. */
function stripUnsafeInlineStyles(html: string): string {
  if (typeof document === 'undefined') {
    return html.replace(/\sstyle="(?![^"]*text-align)[^"]*"/gi, '')
  }
  const wrap = document.createElement('div')
  wrap.innerHTML = html
  wrap.querySelectorAll('[style]').forEach((el) => {
    const align = (el as HTMLElement).style.textAlign
    el.removeAttribute('style')
    if (align === 'center' || align === 'right' || align === 'justify') {
      ;(el as HTMLElement).style.textAlign = align
    }
  })
  wrap.querySelectorAll('[class]').forEach((el) => {
    el.removeAttribute('class')
  })
  return wrap.innerHTML
}

export function sanitizeStudyPieceHtml(html: string): string {
  const cleaned = DOMPurify.sanitize(html || '', {
    ALLOWED_TAGS: [...ALLOWED_TAGS],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'style'],
  })
  return stripUnsafeInlineStyles(cleaned)
}

export function studyPieceHtmlToPlainText(html: string): string {
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  }
  const el = document.createElement('div')
  el.innerHTML = sanitizeStudyPieceHtml(html)
  return (el.textContent || '').replace(/\s+/g, ' ').trim()
}
