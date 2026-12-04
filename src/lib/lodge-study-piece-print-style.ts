/**
 * CSS injetado no iframe do react-to-print.
 * Força visibility (main.css esconde body *) + tipografia ABNT da peça.
 */
export const LODGE_STUDY_PIECE_PRINT_STYLE = `
@page {
  size: A4 portrait;
  margin: 20mm 20mm 20mm 30mm;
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
    --study-piece-burgundy: #5b0303;
    --study-piece-gold: #c4a035;
    --study-piece-ink: #1a140c;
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
    display: flex !important;
    flex-direction: column !important;
  }
  .study-piece-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  .study-piece-page .study-piece-title {
    color: #5b0303 !important;
    font-family: 'Times New Roman', Times, Georgia, serif !important;
    font-size: 14pt !important;
    font-weight: 700 !important;
    text-align: center !important;
    text-transform: uppercase !important;
    margin: 10pt 0 14pt 0 !important;
  }
  .study-piece-page .study-piece-body,
  .study-piece-page .study-piece-body p,
  .study-piece-page .study-piece-body li {
    color: #1a140c !important;
    font-family: 'Times New Roman', Times, Georgia, serif !important;
    font-size: 12pt !important;
    line-height: 1.5 !important;
  }
  .study-piece-page .study-piece-body p {
    text-align: justify !important;
    text-indent: 1.25cm !important;
    margin: 0 !important;
  }
  .study-piece-page .study-piece-footer {
    margin-top: auto !important;
    text-align: center !important;
  }
  .study-piece-page .study-piece-footer-author {
    font-family: 'Times New Roman', Times, Georgia, serif !important;
    font-size: 12pt !important;
    font-weight: 700 !important;
    color: #1a140c !important;
  }
  .study-piece-page .study-piece-footer-place-date {
    font-family: 'Times New Roman', Times, Georgia, serif !important;
    font-size: 11pt !important;
    font-style: italic !important;
    color: #1a140c !important;
  }
  .study-piece-letterhead .study-piece-ornament,
  .study-piece-letterhead .study-piece-ornament-gold {
    color: #c4a035 !important;
  }
}
`
