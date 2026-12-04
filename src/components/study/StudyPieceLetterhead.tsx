import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import { BrandLogoImg } from '@/components/brand/BrandLogoImg'
import { SquareAndCompassIcon } from '@/components/brand/SquareAndCompassIcon'
import { PUBLIC_DEFAULT_LOGO_URL } from '@/lib/default-brand-assets'
import {
  LetterheadBottomRule,
  LetterheadColumnMark,
  LetterheadCornerFlourish,
  LetterheadTopRule,
} from '@/components/study/StudyPieceLetterheadOrnaments'

/** Resolução intrínseca do brasão em `public/logo-loja-default.png` (retina). */
const LODGE_CREST_INTRINSIC = 1024 as const

/** Remove “Nº …” do título — o número já consta no brasão. */
function lodgeDisplayName(siteTitle: string): string {
  const cleaned = siteTitle
    .replace(/\s*N[ºo°.]?\s*\d+\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return cleaned || 'Templários da Paz'
}

/**
 * Timbrado ornamental da folha de Estudos/Peças.
 * Brasão oficial + Esquadro e Compasso, tipografia clássica e adornos maçônicos.
 */
export function StudyPieceLetterhead() {
  const { contact, siteTitle } = useSiteSettingsStore()
  const lodgeName = lodgeDisplayName(siteTitle.trim())
  const city = contact.city?.trim() || 'Botucatu – SP'

  return (
    <header className="study-piece-letterhead relative mb-5 print:mb-4">
      <LetterheadCornerFlourish position="tl" />
      <LetterheadCornerFlourish position="tr" />
      <LetterheadCornerFlourish position="bl" />
      <LetterheadCornerFlourish position="br" />

      <LetterheadTopRule />

      <p className="study-piece-letterhead-motto text-center mt-2 mb-2 print:mt-1.5 print:mb-1.5">
        Sabedoria · Força · Beleza
      </p>

      <div className="flex items-center gap-2 sm:gap-3 px-1">
        <LetterheadColumnMark side="left" />

        <div className="study-piece-letterhead-crest flex-shrink-0 flex items-center justify-center">
          <BrandLogoImg
            logoUrl={PUBLIC_DEFAULT_LOGO_URL}
            alt="Brasão da Loja Templários da Paz"
            className="h-full w-full object-contain"
            fallbackClassName="h-14 w-14 text-[#a6843d]"
            width={LODGE_CREST_INTRINSIC}
            height={LODGE_CREST_INTRINSIC}
            sizes="112px"
            loading="eager"
            decoding="sync"
            crossOrigin="anonymous"
            fetchPriority="high"
          />
        </div>

        <div className="min-w-0 flex-1 text-center px-1">
          <p className="study-piece-letterhead-eyebrow">
            Augusta e Respeitável Loja Simbólica
          </p>
          <p className="study-piece-letterhead-name">{lodgeName}</p>
          <p className="study-piece-letterhead-oriens">
            Oriente de {city}
          </p>
          <p className="study-piece-letterhead-auspices">
            Sob os auspícios do Grande Oriente do Brasil
          </p>
        </div>

        <div className="study-piece-letterhead-symbol flex-shrink-0 flex items-center justify-center">
          <SquareAndCompassIcon
            className="h-full w-full"
            title="Esquadro e Compasso"
          />
        </div>

        <LetterheadColumnMark side="right" />
      </div>

      <LetterheadBottomRule />
    </header>
  )
}
