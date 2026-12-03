/** CSS de impressão A4 para papel timbrado / peças de estudo. */
export const LODGE_STUDY_PIECE_PRINT_STYLE = `
@page {
  size: A4;
  margin: 12mm 14mm 14mm 14mm;
}
@media print {
  html, body {
    background: white !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .study-piece-page {
    break-after: page;
    page-break-after: always;
    box-shadow: none !important;
    border: none !important;
    margin: 0 !important;
    width: 100% !important;
    min-height: auto !important;
  }
  .study-piece-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  .no-print {
    display: none !important;
  }
}
`
