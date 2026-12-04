import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import { BrandLogoImg } from '@/components/brand/BrandLogoImg'
import { SquareAndCompassIcon } from '@/components/brand/SquareAndCompassIcon'
import { PUBLIC_DEFAULT_LOGO_URL } from '@/lib/default-brand-assets'
import { studyPieceLodgeDisplayName } from '@/lib/study-piece-lodge-name'

/** Resolução intrínseca do brasão em `public/logo-loja-default.png` (retina). */
const LODGE_CREST_INTRINSIC = 1024 as const

interface StudyPieceLetterheadProps {
  /**
   * `full` — timbrado completo (1ª folha / papel em branco).
   * `continuation` — cabeçalho enxuto nas folhas seguintes.
   */
  variant?: 'full' | 'continuation'
}

/**
 * Timbrado da folha de Estudos/Peças.
 * Brasão oficial + Esquadro e Compasso na variante completa;
 * linha de continuação nas demais folhas.
 */
export function StudyPieceLetterhead({
  variant = 'full',
}: StudyPieceLetterheadProps) {
  const { contact, siteTitle } = useSiteSettingsStore()
  const lodgeName = studyPieceLodgeDisplayName(siteTitle.trim())
  const city = contact.city?.trim() || 'Botucatu – SP'

  if (variant === 'continuation') {
    return (
      <header className="study-piece-letterhead study-piece-letterhead-continuation">
        <div className="study-piece-continuation-row">
          <p className="study-piece-continuation-name">{lodgeName}</p>
          <p className="study-piece-continuation-oriens">
            Oriente de {city} · GOB
          </p>
        </div>
        <div className="study-piece-continuation-rule" aria-hidden />
      </header>
    )
  }

  return (
    <header className="study-piece-letterhead">
      <p className="study-piece-letterhead-motto text-center">
        Sabedoria · Força · Beleza
      </p>

      <div className="flex items-center gap-2 sm:gap-3 px-1 min-w-0">
        <div className="study-piece-letterhead-crest flex-shrink-0 flex items-center justify-center">
          <BrandLogoImg
            logoUrl={PUBLIC_DEFAULT_LOGO_URL}
            alt="Brasão da Loja Templários da Paz"
            className="h-full w-full object-contain"
            fallbackClassName="h-10 w-10 text-[#c4a035]"
            width={LODGE_CREST_INTRINSIC}
            height={LODGE_CREST_INTRINSIC}
            sizes="72px"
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
      </div>
    </header>
  )
}
