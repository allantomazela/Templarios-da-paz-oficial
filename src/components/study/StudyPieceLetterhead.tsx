import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import {
  BrandLogoImg,
  BRAND_LOGO_INTRINSIC_SIZE,
} from '@/components/brand/BrandLogoImg'

/**
 * Timbrado da folha de Estudos/Peças.
 * O brasão da Loja já traz afiliação GOB e símbolos maçônicos —
 * evita repetir selos à direita (ilegíveis em ~56px e visualmente saturados).
 */
export function StudyPieceLetterhead() {
  const { logoUrl, contact, siteTitle } = useSiteSettingsStore()
  const lodgeName = siteTitle.trim() || 'Templários da Paz'
  const city = contact.city?.trim() || 'Botucatu – SP'

  return (
    <header className="study-piece-letterhead border-b border-gray-400 pb-3 mb-4 print:border-black">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="h-20 w-20 print:h-[72px] print:w-[72px] flex-shrink-0 flex items-center justify-center">
          <BrandLogoImg
            logoUrl={logoUrl}
            alt="Logo da Loja"
            className="h-full w-full object-contain"
            fallbackClassName="h-12 w-12 text-gray-400"
            width={BRAND_LOGO_INTRINSIC_SIZE}
            height={BRAND_LOGO_INTRINSIC_SIZE}
            sizes="80px"
            loading="eager"
            decoding="sync"
            crossOrigin="anonymous"
            fetchPriority="high"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-base print:text-sm font-bold tracking-wide text-gray-900 print:text-black leading-tight uppercase">
            {lodgeName}
          </p>
          <p className="text-xs print:text-[10px] text-gray-700 print:text-black mt-1">
            Oriente de {city}
          </p>
        </div>

        <div className="flex-shrink-0 text-right max-w-[8.5rem]">
          <p className="text-[10px] print:text-[9px] font-semibold uppercase tracking-wider text-gray-800 print:text-black leading-snug">
            Grande Oriente
            <br />
            do Brasil
          </p>
        </div>
      </div>
    </header>
  )
}
