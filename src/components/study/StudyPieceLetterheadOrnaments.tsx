/** Adornos tipográficos do timbrado (SVG vetorial — nítidos na impressão/PDF). */

export function LetterheadTopRule() {
  return (
    <svg
      className="study-piece-ornament study-piece-ornament-gold w-full h-4 print:h-3.5"
      viewBox="0 0 720 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line x1="10" y1="7.5" x2="288" y2="7.5" stroke="currentColor" strokeWidth="1.4" />
      <line x1="10" y1="10.5" x2="276" y2="10.5" stroke="currentColor" strokeWidth="0.55" opacity="0.55" />
      <line x1="432" y1="7.5" x2="710" y2="7.5" stroke="currentColor" strokeWidth="1.4" />
      <line x1="444" y1="10.5" x2="710" y2="10.5" stroke="currentColor" strokeWidth="0.55" opacity="0.55" />

      {/* Laurel tips */}
      <path
        d="M288 7.5 C298 1.5 312 1 322 4.5 C312 7.5 298 11 288 7.5 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M432 7.5 C422 1.5 408 1 398 4.5 C408 7.5 422 11 432 7.5 Z"
        fill="currentColor"
        opacity="0.9"
      />

      {/* Center: Templar cross + eye hint */}
      <g transform="translate(360 8)">
        <circle r="6.2" stroke="currentColor" strokeWidth="0.95" fill="none" />
        <path
          d="M0 -4.2 L1.1 -1.1 L4.2 -1.1 L1.7 0.9 L2.6 4 L0 2.2 L-2.6 4 L-1.7 0.9 L-4.2 -1.1 L-1.1 -1.1 Z"
          fill="currentColor"
          opacity="0.92"
        />
        <circle r="1.05" fill="#5b0303" />
      </g>

      <path d="M10 7.5 L14 3.5 L18 7.5 L14 11.5 Z" fill="currentColor" />
      <path d="M702 7.5 L706 3.5 L710 7.5 L706 11.5 Z" fill="currentColor" />
    </svg>
  )
}

export function LetterheadBottomRule() {
  return (
    <svg
      className="study-piece-ornament study-piece-ornament-gold w-full h-5 print:h-4 mt-1"
      viewBox="0 0 720 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <line x1="18" y1="6" x2="276" y2="6" stroke="currentColor" strokeWidth="1.35" />
      <line x1="444" y1="6" x2="702" y2="6" stroke="currentColor" strokeWidth="1.35" />
      <line x1="26" y1="9.5" x2="268" y2="9.5" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />
      <line x1="452" y1="9.5" x2="694" y2="9.5" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />

      <path
        d="M276 6 C286 0.5 298 0.5 308 5 C298 8.5 286 11 276 6 Z"
        fill="currentColor"
        opacity="0.88"
      />
      <path
        d="M444 6 C434 0.5 422 0.5 412 5 C422 8.5 434 11 444 6 Z"
        fill="currentColor"
        opacity="0.88"
      />

      {/* Triple dots ∴ em ouro */}
      <circle cx="340" cy="5" r="1.75" fill="currentColor" />
      <circle cx="360" cy="5" r="1.75" fill="currentColor" />
      <circle cx="380" cy="5" r="1.75" fill="currentColor" />
      <circle cx="360" cy="13.5" r="1.75" fill="currentColor" />

      <path d="M18 6 L22 2 L26 6 L22 10 Z" fill="currentColor" />
      <path d="M694 6 L698 2 L702 6 L698 10 Z" fill="currentColor" />
    </svg>
  )
}

/** Colunas estilizadas (Boaz / Jachin). */
export function LetterheadColumnMark({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right' ? 'scale-x-[-1]' : ''
  return (
    <svg
      className={`study-piece-ornament study-piece-ornament-gold study-piece-column-mark h-[4.25rem] w-4 print:h-14 print:w-3.5 flex-shrink-0 ${flip}`}
      viewBox="0 0 20 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="10" cy="6" r="3.2" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="10" cy="6" r="1.2" fill="currentColor" />
      <rect x="4" y="10" width="12" height="3.2" fill="currentColor" />
      <path
        d="M6.5 14.5 C6.5 14.5 5.5 22 5.5 30 C5.5 42 6.2 52 6.5 58"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M13.5 14.5 C13.5 14.5 14.5 22 14.5 30 C14.5 42 13.8 52 13.5 58"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <line x1="7.2" y1="20" x2="12.8" y2="20" stroke="currentColor" strokeWidth="0.55" opacity="0.75" />
      <line x1="7.2" y1="28" x2="12.8" y2="28" stroke="currentColor" strokeWidth="0.55" opacity="0.75" />
      <line x1="7.2" y1="36" x2="12.8" y2="36" stroke="currentColor" strokeWidth="0.55" opacity="0.75" />
      <line x1="7.2" y1="44" x2="12.8" y2="44" stroke="currentColor" strokeWidth="0.55" opacity="0.75" />
      <line x1="7.2" y1="52" x2="12.8" y2="52" stroke="currentColor" strokeWidth="0.55" opacity="0.75" />
      <rect x="3" y="58" width="14" height="3.4" fill="currentColor" />
      <rect x="1.5" y="62.5" width="17" height="4.5" rx="0.4" fill="currentColor" />
      <line x1="3" y1="70" x2="17" y2="70" stroke="currentColor" strokeWidth="0.85" />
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
      className={`study-piece-ornament study-piece-ornament-gold absolute w-8 h-8 print:w-7 print:h-7 ${transform} ${
        position.startsWith('t') ? 'top-0.5' : 'bottom-0.5'
      } ${position.endsWith('l') ? 'left-0.5' : 'right-0.5'}`}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M3 25 C3 12 12 3 25 3"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M3 17.5 C3 9 9 3 17.5 3"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.8"
      />
      {/* Acácia / louro */}
      <path
        d="M20 4 C23 1.8 27 2.2 29 5 C26.8 5.4 24 5.8 20 4 Z"
        fill="currentColor"
      />
      <path
        d="M16 7 C18.5 5.2 21.5 5 24 6.5"
        stroke="currentColor"
        strokeWidth="0.65"
        opacity="0.7"
      />
      <circle cx="3.5" cy="26" r="1.5" fill="#5b0303" />
      <circle cx="26" cy="3.5" r="1.5" fill="#5b0303" />
      <circle cx="10.5" cy="10.5" r="0.9" fill="currentColor" opacity="0.85" />
    </svg>
  )
}
