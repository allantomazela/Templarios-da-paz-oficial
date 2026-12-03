import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import {
  BrandLogoImg,
  BRAND_LOGO_INTRINSIC_SIZE,
} from '@/components/brand/BrandLogoImg'
import { SquareAndCompassIcon } from '@/components/brand/SquareAndCompassIcon'

const GOB_LOGO_SRC = '/gob-logo.png'

export function StudyPieceLetterhead() {
  const { logoUrl, contact, siteTitle } = useSiteSettingsStore()
  const lodgeName = siteTitle.trim() || 'Templários da Paz'
  const city = contact.city?.trim() || 'Botucatu – SP'

  return (
    <header className="study-piece-letterhead border-b border-gray-400 pb-3 mb-4 print:border-black">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-14 w-14 print:h-12 print:w-12 flex-shrink-0 flex items-center justify-center">
            <BrandLogoImg
              logoUrl={logoUrl}
              alt="Logo da Loja"
              className="h-full w-full object-contain"
              fallbackClassName="h-10 w-10 text-gray-400"
              width={BRAND_LOGO_INTRINSIC_SIZE}
              height={BRAND_LOGO_INTRINSIC_SIZE}
              sizes="56px"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm print:text-xs font-bold text-gray-900 print:text-black leading-tight">
              {lodgeName}
            </p>
            <p className="text-xs print:text-[10px] text-gray-700 print:text-black mt-0.5">
              {city}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <SquareAndCompassIcon className="h-12 w-12 print:h-10 print:w-10 text-gray-800" />
          <img
            src={GOB_LOGO_SRC}
            alt="Grande Oriente do Brasil"
            className="h-14 w-14 print:h-12 print:w-12 object-contain"
            width={112}
            height={112}
          />
        </div>
      </div>
    </header>
  )
}
