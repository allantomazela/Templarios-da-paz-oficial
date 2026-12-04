/** Adornos tipográficos do timbrado (SVG vetorial — nítidos na impressão/PDF). */

export function LetterheadTopRule() {
  return (
    <svg
      className="study-piece-ornament w-full h-3 print:h-2.5"
      viewBox="0 0 640 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line
        x1="0"
        y1="6"
        x2="640"
        y2="6"
        stroke="currentColor"
        strokeWidth="0.6"
      />
      <line
        x1="0"
        y1="9"
        x2="640"
        y2="9"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="320" cy="6" r="2.2" fill="currentColor" />
      <circle cx="312" cy="6" r="1.1" fill="currentColor" />
      <circle cx="328" cy="6" r="1.1" fill="currentColor" />
    </svg>
  )
}

export function LetterheadBottomRule() {
  return (
    <svg
      className="study-piece-ornament w-full h-4 print:h-3 mt-1"
      viewBox="0 0 640 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line
        x1="0"
        y1="4"
        x2="260"
        y2="4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="380"
        y1="4"
        x2="640"
        y2="4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="0"
        y1="7"
        x2="250"
        y2="7"
        stroke="currentColor"
        strokeWidth="0.5"
        opacity="0.7"
      />
      <line
        x1="390"
        y1="7"
        x2="640"
        y2="7"
        stroke="currentColor"
        strokeWidth="0.5"
        opacity="0.7"
      />
      {/* Triple dots ∴ */}
      <circle cx="308" cy="4" r="1.6" fill="currentColor" />
      <circle cx="320" cy="4" r="1.6" fill="currentColor" />
      <circle cx="332" cy="4" r="1.6" fill="currentColor" />
      <circle cx="320" cy="11" r="1.6" fill="currentColor" />
      {/* Small diamond accents */}
      <path
        d="M270 4 L276 0 L282 4 L276 8 Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M358 4 L364 0 L370 4 L364 8 Z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  )
}

/** Colunas estilizadas (Boaz / Jachin) — marcações laterais discretas. */
export function LetterheadColumnMark({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right' ? 'scale-x-[-1]' : ''
  return (
    <svg
      className={`study-piece-ornament study-piece-column-mark h-16 w-4 print:h-14 print:w-3.5 flex-shrink-0 ${flip}`}
      viewBox="0 0 16 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="5"
        y="10"
        width="6"
        height="42"
        rx="0.5"
        stroke="currentColor"
        strokeWidth="1"
      />
      <rect x="3" y="8" width="10" height="3" fill="currentColor" />
      <rect x="2" y="52" width="12" height="4" fill="currentColor" />
      <circle cx="8" cy="5" r="2.5" stroke="currentColor" strokeWidth="1" />
      <circle cx="8" cy="5" r="1" fill="currentColor" />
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
      className={`study-piece-ornament absolute w-7 h-7 print:w-6 print:h-6 ${transform} ${
        position.startsWith('t') ? 'top-0' : 'bottom-0'
      } ${position.endsWith('l') ? 'left-0' : 'right-0'}`}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M2 18 C2 8 8 2 18 2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M2 12 C2 6 6 2 12 2"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="3" cy="19" r="1.3" fill="currentColor" />
      <circle cx="19" cy="3" r="1.3" fill="currentColor" />
    </svg>
  )
}
