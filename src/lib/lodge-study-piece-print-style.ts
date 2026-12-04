/**
 * CSS injetado no iframe do react-to-print.
 * Precisa forçar visibility (main.css esconde body *) e tipografia da folha.
 */
export const LODGE_STUDY_PIECE_PRINT_STYLE = `
@page {
  size: A4 portrait;
  margin: 12mm 14mm 14mm 14mm;
}
@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    color: #1a140c !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body, body * {
    visibility: visible !important;
  }
  .no-print {
    display: none !important;
  }
  #study-piece-print-container,
  .study-piece-document {
    position: static !important;
    left: auto !important;
    top: auto !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    box-shadow: none !important;
  }
  .study-piece-page {
    break-after: page;
    page-break-after: always;
    box-shadow: none !important;
    border: none !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    max-width: none !important;
    min-height: auto !important;
    background: #fff !important;
    color: #1a140c !important;
  }
  .study-piece-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  .study-piece-page,
  .study-piece-page * {
    letter-spacing: normal !important;
    word-spacing: normal !important;
  }
  .study-piece-page .study-piece-body,
  .study-piece-page .study-piece-body p,
  .study-piece-page .study-piece-body li,
  .study-piece-page .study-piece-body h1,
  .study-piece-page .study-piece-body h2,
  .study-piece-page .study-piece-body h3,
  .study-piece-page .study-piece-body span,
  .study-piece-page .study-piece-body strong,
  .study-piece-page .study-piece-body em {
    color: #1a140c !important;
  }
  .study-piece-page .study-piece-title {
    color: #5b0303 !important;
  }
  .study-piece-page .study-piece-author {
    color: #1a140c !important;
  }
}
`
