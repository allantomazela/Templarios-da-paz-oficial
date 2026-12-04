import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, useEffect } from 'react'
import { ThemeProvider } from 'next-themes'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import DashboardLayout from '@/components/DashboardLayout'
import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import useAuthStore from '@/stores/useAuthStore'
import { hexToHSL } from '@/lib/utils'
import { RoleGuard } from '@/components/RoleGuard'
import { applySiteFont } from '@/lib/system-fonts'
import { SeoManager } from '@/components/SeoManager'
import { RedirectHandler } from '@/components/RedirectHandler'
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { lazyPublicPage } from '@/lib/lazy-page'

// Páginas públicas (Suspense próprio — tela cheia)
const Index = lazyPublicPage(() => import('@/pages/Index'))
const Login = lazyPublicPage(() => import('@/pages/Login'))
const ResetPassword = lazyPublicPage(() => import('@/pages/ResetPassword'))
const ForceChangePassword = lazyPublicPage(
  () => import('@/pages/ForceChangePassword'),
)
const Privacy = lazyPublicPage(() => import('@/pages/Privacy'))
const TermsOfUse = lazyPublicPage(() => import('@/pages/TermsOfUse'))
const AccessDenied = lazyPublicPage(() => import('@/pages/AccessDenied'))
const CheckinPage = lazyPublicPage(() => import('@/pages/CheckinPage'))
const TempleCheckinPage = lazyPublicPage(() => import('@/pages/TempleCheckinPage'))
const ConnectivityCheck = lazyPublicPage(() => import('@/pages/ConnectivityCheck'))
const NotFound = lazyPublicPage(() => import('@/pages/NotFound'))

// Módulos do dashboard (Suspense no DashboardLayout — sidebar permanece visível)
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const Secretariat = lazy(() => import('@/pages/Secretariat'))
const Financial = lazy(() => import('@/pages/Financial'))
const Chancellor = lazy(() => import('@/pages/Chancellor'))
const Reports = lazy(() => import('@/pages/Reports'))
const Agenda = lazy(() => import('@/pages/Agenda'))
const Library = lazy(() => import('@/pages/Library'))
const Agape = lazy(() => import('@/pages/Agape'))
const MinutesDetail = lazy(() => import('@/pages/MinutesDetail'))
const Admin = lazy(() => import('@/pages/Admin'))
const MediaManager = lazy(() => import('@/pages/admin/MediaManager'))
const SiteSettings = lazy(() => import('@/pages/SiteSettings'))
const Profile = lazy(() => import('@/pages/Profile'))
const UserSettings = lazy(() => import('@/pages/UserSettings'))
const MyMessages = lazy(() => import('@/pages/MyMessages'))
const MyPayments = lazy(() => import('@/pages/MyPayments'))
const LodgePranchaPage = lazy(() => import('@/pages/LodgePranchaPage'))
const LodgePranchaNew = lazy(() => import('@/pages/LodgePranchaNew'))
const StudyPiecesPage = lazy(() => import('@/pages/StudyPiecesPage'))
const StudyPieceEditPage = lazy(() => import('@/pages/StudyPieceEditPage'))
const OradorPage = lazy(() => import('@/pages/OradorPage'))
const Notices = lazy(() => import('@/pages/Notices'))
const EssentialLinks = lazy(() => import('@/pages/EssentialLinks'))

function ThemeApplicator() {
  const {
    primaryColor,
    secondaryColor,
    fontFamily,
    typography,
    fetchSettings,
  } = useSiteSettingsStore()
  const { initialize } = useAuthStore()

  useEffect(() => {
    void initialize()
    void fetchSettings()
  }, [initialize, fetchSettings])

  useEffect(() => {
    if (primaryColor) {
      const hsl = hexToHSL(primaryColor)
      document.documentElement.style.setProperty('--primary', hsl)
    }
    if (secondaryColor) {
      const hsl = hexToHSL(secondaryColor)
      document.documentElement.style.setProperty('--secondary', hsl)
    }
  }, [primaryColor, secondaryColor])

  useEffect(() => {
    applySiteFont(fontFamily)
  }, [fontFamily])

  useEffect(() => {
    // Aplicar estilos de tipografia globalmente
    const root = document.documentElement
    root.style.setProperty(
      '--typography-letter-spacing',
      typography.letterSpacing,
    )
    root.style.setProperty('--typography-line-height', typography.lineHeight)
    root.style.setProperty(
      '--typography-font-weight-base',
      typography.fontWeightBase,
    )
    root.style.setProperty(
      '--typography-font-weight-bold',
      typography.fontWeightBold,
    )
    root.style.setProperty('--typography-font-size-base', typography.fontSizeBase)
    root.style.setProperty('--typography-text-color', typography.textColor)
    root.style.setProperty(
      '--typography-text-color-muted',
      typography.textColorMuted,
    )
    root.style.setProperty(
      '--typography-text-transform',
      typography.textTransform,
    )
    root.style.setProperty(
      '--typography-text-decoration',
      typography.textDecoration,
    )
  }, [typography])

  return null
}

const App = () => (
  <BrowserRouter>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <ThemeApplicator />
        <SeoManager />
        <RedirectHandler />
        <PWAInstallPrompt />
        <Toaster />
        <Sonner />
        <ErrorBoundary>
            <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/force-change-password"
              element={<ForceChangePassword />}
            />
            <Route path="/access-denied" element={<AccessDenied />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<TermsOfUse />} />
            {/* QR dinâmico por sessão (usado pelo Chanceler) */}
            <Route path="/checkin/:sessionRecordId" element={<CheckinPage />} />
            {/* QR fixo do Templo: usa RPC para descobrir a sessão aberta agora */}
            <Route path="/checkin-templo" element={<TempleCheckinPage />} />
            <Route path="/conectividade" element={<ConnectivityCheck />} />

            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route
                path="secretariat"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor']} requiredModule="secretariat">
                    <Secretariat />
                  </RoleGuard>
                }
              />
              <Route
                path="secretariat/minutes/:id"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor']} requiredModule="secretariat">
                    <MinutesDetail />
                  </RoleGuard>
                }
              />
              <Route
                path="financial"
                element={
                  <RoleGuard
                    allowedRoles={['admin', 'editor']}
                    requiredModule="financial"
                    alternativeModules={['agape', 'temple_sales']}
                  >
                    <Financial />
                  </RoleGuard>
                }
              />
              <Route
                path="chancellor"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor']} requiredModule="chancellor">
                    <Chancellor />
                  </RoleGuard>
                }
              />
              <Route
                path="orador"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <OradorPage />
                  </RoleGuard>
                }
              />
              <Route
                path="reports"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']} requiredModule="reports">
                    <Reports />
                  </RoleGuard>
                }
              />
              <Route
                path="agenda"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <Agenda />
                  </RoleGuard>
                }
              />
              <Route
                path="library"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <Library />
                  </RoleGuard>
                }
              />
              <Route
                path="links"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <EssentialLinks />
                  </RoleGuard>
                }
              />
              <Route
                path="agape"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']} requiredModule="agape">
                    <Agape />
                  </RoleGuard>
                }
              />

              <Route path="profile" element={<Profile />} />
              <Route path="messages" element={<MyMessages />} />
              <Route path="payments" element={<MyPayments />} />
              <Route
                path="prancha"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <LodgePranchaPage />
                  </RoleGuard>
                }
              />
              <Route
                path="prancha/nova"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <LodgePranchaNew />
                  </RoleGuard>
                }
              />
              <Route
                path="estudos"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <StudyPiecesPage />
                  </RoleGuard>
                }
              />
              <Route
                path="estudos/nova"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <StudyPieceEditPage />
                  </RoleGuard>
                }
              />
              <Route
                path="estudos/:id"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <StudyPieceEditPage />
                  </RoleGuard>
                }
              />
              <Route path="notices" element={<Notices />} />
              <Route path="settings/user" element={<UserSettings />} />
              <Route
                path="settings"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor']}>
                    <SiteSettings />
                  </RoleGuard>
                }
              />
              <Route
                path="admin"
                element={
                  <RoleGuard allowedRoles={['admin']}>
                    <Admin />
                  </RoleGuard>
                }
              />
              <Route
                path="admin/media"
                element={
                  <RoleGuard allowedRoles={['admin', 'editor', 'member']}>
                    <MediaManager />
                  </RoleGuard>
                }
              />
            </Route>

            <Route path="*" element={<NotFound />} />
            </Routes>
        </ErrorBoundary>
      </TooltipProvider>
    </ThemeProvider>
  </BrowserRouter>
)

export default App
