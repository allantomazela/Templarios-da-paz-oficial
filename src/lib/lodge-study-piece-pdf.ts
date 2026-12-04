import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297

function sanitizeFileName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w.-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 80)
}

export function buildStudyPiecePdfFileName(title: string): string {
  const date = new Date().toISOString().slice(0, 10)
  const safe = sanitizeFileName(title) || 'Peca'
  return `Peca_${safe}_${date}.pdf`
}

async function waitForImages(element: HTMLElement): Promise<void> {
  const images = Array.from(element.querySelectorAll('img'))
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.onload = () => resolve()
          img.onerror = () => resolve()
        })
      }
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => undefined)
      }
    }),
  )
}

function appendCanvasAsA4Pages(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  isFirstDocumentPage: boolean,
): void {
  const pageHeightPx = Math.max(
    1,
    Math.floor((canvas.width * A4_HEIGHT_MM) / A4_WIDTH_MM),
  )
  let offsetY = 0
  let sliceIndex = 0

  while (offsetY < canvas.height) {
    const sliceHeight = Math.min(pageHeightPx, canvas.height - offsetY)
    const sliceCanvas = document.createElement('canvas')
    sliceCanvas.width = canvas.width
    sliceCanvas.height = sliceHeight
    const ctx = sliceCanvas.getContext('2d')
    if (!ctx) throw new Error('Não foi possível montar a página do PDF.')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height)
    ctx.drawImage(
      canvas,
      0,
      offsetY,
      canvas.width,
      sliceHeight,
      0,
      0,
      canvas.width,
      sliceHeight,
    )

    const imgData = sliceCanvas.toDataURL('image/jpeg', 0.92)
    const sliceHeightMm = (sliceHeight * A4_WIDTH_MM) / canvas.width
    const needsNewPage = !(isFirstDocumentPage && sliceIndex === 0)
    if (needsNewPage) pdf.addPage()
    pdf.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, sliceHeightMm)

    offsetY += sliceHeight
    sliceIndex += 1
  }
}

/** Gera PDF A4 a partir de páginas `.study-piece-page` (somente leitura/export). */
export async function exportStudyPiecePagesToPdf(
  root: HTMLElement,
  fileName: string,
): Promise<Blob> {
  await waitForImages(root)
  const pages = Array.from(
    root.querySelectorAll<HTMLElement>(
      '.study-piece-page:not(.study-piece-page-probe)',
    ),
  )
  if (pages.length === 0) {
    throw new Error('Nenhuma página para exportar.')
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  for (let index = 0; index < pages.length; index += 1) {
    const canvas = await html2canvas(pages[index], {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
    })
    appendCanvasAsA4Pages(pdf, canvas, index === 0)
  }

  const blob = pdf.output('blob')
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`
  anchor.click()
  URL.revokeObjectURL(url)
  return blob
}
