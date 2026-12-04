/** Adornos tipográficos do timbrado (SVG vetorial — nítidos na impressão/PDF). */

export function LetterheadTopRule() {
  return (
    <svg
      className="study-piece-ornament w-full h-4 print:h-3.5"
      viewBox="0 0 720 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line x1="8" y1="8" x2="292" y2="8" stroke="currentColor" strokeWidth="1.35" />
      <line x1="8" y1="11" x2="280" y2="11" stroke="currentColor" strokeWidth="0.55" opacity="0.65" />
      <line x1="428" y1="8" x2="712" y2="8" stroke="currentColor" strokeWidth="1.35" />
      <line x1="440" y1="11" x2="712" y2="11" stroke="currentColor" strokeWidth="0.55" opacity="0.65" />

      {/* Laurel arcs flanking the center */}
      <path
        d="M292 8 C300 2 312 1 320 4 C312 7 300 10 292 8 Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M428 8 C420 2 408 1 400 4 C408 7 420 10 428 8 Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M300 8 C308 3 316 2.5 322 5"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.7"
      />
      <path
        d="M420 8 C412 3 404 2.5 398 5"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.7"
      />

      {/* Center: square & compass micro-mark */}
      <g transform="translate(360 8)">
        <circle r="5.8" stroke="currentColor" strokeWidth="0.9" fill="none" />
        <path
          d="M0 -3.2 L-2.8 2.6 L2.8 2.6 Z"
          stroke="currentColor"
          strokeWidth="0.85"
          fill="none"
          strokeLinejoin="round"
        />
        <path
          d="M-3.1 1.1 L3.1 1.1 L3.1 2.8"
          stroke="currentColor"
          strokeWidth="0.85"
          fill="none"
          strokeLinejoin="round"
        />
        <circle r="0.7" fill="currentColor" />
      </g>

      {/* End diamonds */}
      <path d="M8 8 L12 4 L16 8 L12 12 Z" fill="currentColor" />
      <path d="M704 8 L708 4 L712 8 L708 12 Z" fill="currentColor" />
    </svg>
  )
}

export function LetterheadBottomRule() {
  return (
    <svg
      className="study-piece-ornament w-full h-5 print:h-4 mt-1.5"
      viewBox="0 0 720 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line x1="16" y1="6" x2="278" y2="6" stroke="currentColor" strokeWidth="1.3" />
      <line x1="442" y1="6" x2="704" y2="6" stroke="currentColor" strokeWidth="1.3" />
      <line x1="24" y1="9.5" x2="270" y2="9.5" stroke="currentColor" strokeWidth="0.5" opacity="0.65" />
      <line x1="450" y1="9.5" x2="696" y2="9.5" stroke="currentColor" strokeWidth="0.5" opacity="0.65" />

      {/* Flourish leaves */}
      <path
        d="M278 6 C286 1 296 1 304 5 C296 8 286 10 278 6 Z"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M442 6 C434 1 424 1 416 5 C424 8 434 10 442 6 Z"
        fill="currentColor"
        opacity="0.8"
      />

      {/* Triple dots ∴ */}
      <circle cx="340" cy="5" r="1.7" fill="currentColor" />
      <circle cx="360" cy="5" r="1.7" fill="currentColor" />
      <circle cx="380" cy="5" r="1.7" fill="currentColor" />
      <circle cx="360" cy="13.5" r="1.7" fill="currentColor" />

      {/* Side diamonds */}
      <path d="M16 6 L20 2 L24 6 L20 10 Z" fill="currentColor" />
      <path d="M696 6 L700 2 L704 6 L700 10 Z" fill="currentColor" />
    </svg>
  )
}

/** Colunas estilizadas (Boaz / Jachin). */
export function LetterheadColumnMark({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right' ? 'scale-x-[-1]' : ''
  return (
    <svg
      className={`study-piece-ornament study-piece-column-mark h-[4.75rem] w-5 print:h-16 print:w-4 flex-shrink-0 ${flip}`}
      viewBox="0 0 20 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="10" cy="6" r="3.2" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="10" cy="6" r="1.15" fill="currentColor" />
      <rect x="4" y="10" width="12" height="3.2" fill="currentColor" />
      <path
        d="M6.5 14.5 C6.5 14.5 5.5 22 5.5 30 C5.5 42 6.2 52 6.5 58"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path
        d="M13.5 14.5 C13.5 14.5 14.5 22 14.5 30 C14.5 42 13.8 52 13.5 58"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <line x1="7.2" y1="20" x2="12.8" y2="20" stroke="currentColor" strokeWidth="0.55" opacity="0.7" />
      <line x1="7.2" y1="28" x2="12.8" y2="28" stroke="currentColor" strokeWidth="0.55" opacity="0.7" />
      <line x1="7.2" y1="36" x2="12.8" y2="36" stroke="currentColor" strokeWidth="0.55" opacity="0.7" />
      <line x1="7.2" y1="44" x2="12.8" y2="44" stroke="currentColor" strokeWidth="0.55" opacity="0.7" />
      <line x1="7.2" y1="52" x2="12.8" y2="52" stroke="currentColor" strokeWidth="0.55" opacity="0.7" />
      <rect x="3" y="58" width="14" height="3.4" fill="currentColor" />
      <rect x="1.5" y="62.5" width="17" height="4.5" rx="0.4" fill="currentColor" />
      <line x1="3" y1="70" x2="17" y2="70" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  )
}

export function LetterheadCornerFlourish({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br'
}) {
  const transform =
    position === 'tr'
      ? 'scale-x-[-1]'
      : position === 'bl'
        ? 'scale-y-[-1]'
        : position === 'br'
          ? 'scale-x-[-1] scale-y-[-1]'
          : ''

  return (
    <svg
      className={`study-piece-ornament absolute w-9 h-9 print:w-8 print:h-8 ${transform} ${
        position.startsWith('t') ? 'top-0.5' : 'bottom-0.5'
      } ${position.endsWith('l') ? 'left-0.5' : 'right-0.5'}`}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M3 24 C3 12 12 3 24 3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M3 17 C3 9 9 3 17 3"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M8 8 C12 5 16 4 20 4"
        stroke="currentColor"
        strokeWidth="0.6"
        opacity="0.55"
      />
      {/* Acacia-like leaf tip */}
      <path
        d="M22 4 C24 2.5 27 3 28 5 C26.5 5.2 24.5 5.5 22 4 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <circle cx="3.5" cy="25" r="1.45" fill="currentColor" />
      <circle cx="25" cy="3.5" r="1.45" fill="currentColor" />
      <circle cx="10" cy="10" r="0.85" fill="currentColor" opacity="0.8" />
    </svg>
  )
}
