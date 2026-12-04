/**
 * CSS injetado no iframe do react-to-print.
 * Folha A4 com margens ABNT NBR 14724 (3cm / 2cm / 2cm / 3cm).
 */
export const LODGE_STUDY_PIECE_PRINT_STYLE = `
@page {
  size: A4 portrait;
  margin: 0;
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
    width: 210mm !important;
    max-width: 210mm !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    box-shadow: none !important;
  }
  .study-piece-paginate-probe,
  .study-piece-page-probe {
    display: none !important;
  }
  .study-piece-page {
    --study-piece-burgundy: #5b0303;
    --study-piece-gold: #c4a035;
    --study-piece-ink: #1a140c;
    width: 210mm !important;
    max-width: 210mm !important;
    min-width: 210mm !important;
    height: 297mm !important;
    min-height: 297mm !important;
    max-height: 297mm !important;
    margin: 0 !important;
    padding: 3cm 2cm 2cm 3cm !important;
    box-sizing: border-box !important;
    break-after: page;
    page-break-after: always;
    box-shadow: none !important;
    border: none !important;
    background: #fff !important;
    color: #1a140c !important;
    display: grid !important;
    grid-template-rows: auto auto minmax(0, 1fr) auto !important;
    grid-template-areas:
      'letterhead'
      'title'
      'body'
      'footer' !important;
    overflow: hidden !important;
  }
  .study-piece-page > .study-piece-letterhead { grid-area: letterhead !important; }
  .study-piece-page > .study-piece-title { grid-area: title !important; }
  .study-piece-page > .study-piece-body,
  .study-piece-page > .study-piece-blank-body { grid-area: body !important; min-height: 0 !important; }
  .study-piece-page > .study-piece-footer { grid-area: footer !important; align-self: end !important; }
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
    line-height: 1.5 !important;
    margin: 0 0 18pt 0 !important;
  }
  .study-piece-page .study-piece-body,
  .study-piece-page .study-piece-body p,
  .study-piece-page .study-piece-body li,
  .study-piece-page .study-piece-body h1,
  .study-piece-page .study-piece-body h2,
  .study-piece-page .study-piece-body h3 {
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
  .study-piece-page .study-piece-body blockquote {
    margin-left: 4cm !important;
    font-size: 10pt !important;
  }
  .study-piece-page .study-piece-footer {
    position: relative !important;
    margin: 0 !important;
    padding-top: 10pt !important;
    min-height: 4.75rem !important;
    text-align: center !important;
  }
  .study-piece-page .study-piece-footer-closing-spacer {
    min-height: 3.6rem !important;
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
  .study-piece-page .study-piece-footer-page-number {
    position: absolute !important;
    right: 0 !important;
    bottom: 0 !important;
    margin: 0 !important;
    font-family: 'Times New Roman', Times, Georgia, serif !important;
    font-size: 10pt !important;
    color: #1a140c !important;
    text-align: right !important;
  }
  .study-piece-letterhead-continuation {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
  }
  .study-piece-continuation-name {
    color: #5b0303 !important;
    font-size: 10pt !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
  }
  .study-piece-continuation-oriens {
    color: #1a140c !important;
    font-size: 9pt !important;
    font-style: italic !important;
  }
  .study-piece-continuation-rule {
    background: #c4a035 !important;
  }
}
`
