import { useEffect, useRef } from 'react'
import { Bell, Search, Menu, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useLocation, Link } from 'react-router-dom'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { AppSidebar } from './AppSidebar'
import { Badge } from '@/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import useAdminNotificationStore from '@/stores/useAdminNotificationStore'
import useAuthStore from '@/stores/useAuthStore'
import { supabase } from '@/lib/supabase/client'
import { selectFreshNotifications } from '@/lib/incoming-notifications'
import { showDeviceNotification } from '@/lib/device-notification'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ScrollArea } from '@/components/ui/scroll-area'

export function AppHeader() {
  const location = useLocation()
  const userId = useAuthStore((state) => state.user?.id)
  const {
    notifications,
    unreadCount,
    initialized,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useAdminNotificationStore()
  const knownNotificationIds = useRef<Set<string> | null>(null)

  useEffect(() => {
    fetchNotifications()
    // Poll for new notifications every minute
    const interval = setInterval(fetchNotifications, 60000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `profile_id=eq.${userId}`,
        },
        () => {
          void fetchNotifications()
        },
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [userId, fetchNotifications])

  useEffect(() => {
    if (!initialized) return

    if (!knownNotificationIds.current) {
      knownNotificationIds.current = new Set(
        notifications.map((notification) => notification.id),
      )
      return
    }

    const fresh = selectFreshNotifications(
      knownNotificationIds.current,
      notifications,
    )
    for (const notification of notifications) {
      knownNotificationIds.current.add(notification.id)
    }
    for (const notification of fresh) {
      void showDeviceNotification(
        notification.title,
        notification.message,
        'lodge-broadcast',
      )
    }
  }, [initialized, notifications])

  const getPageTitle = () => {
    const path = location.pathname
    if (path.includes('/dashboard/secretariat/minutes'))
      return 'Atas e Balaústres'
    if (path.includes('/dashboard/secretariat')) return 'Secretaria'
    if (path.includes('/dashboard/financial')) return 'Financeiro'
    if (path.includes('/dashboard/chancellor')) return 'Chanceler'
    if (path.includes('/dashboard/orador')) return 'Orador'
    if (path.includes('/dashboard/estudos')) return 'Estudos / Peças'
    if (path.includes('/dashboard/agenda')) return 'Agenda'
    if (path.includes('/dashboard/library')) return 'Biblioteca Virtual'
    if (path.includes('/dashboard/links')) return 'Links Essenciais'
    if (path.includes('/dashboard/agape')) return 'Ágape'
    if (path.includes('/dashboard/notices')) return 'Mural de Avisos'
    if (path.includes('/dashboard/prancha/nova')) return 'Nova prancha'
    if (path.includes('/dashboard/prancha')) return 'Prancha'
    if (path.includes('/dashboard/messages')) return 'Minhas Mensagens'
    if (path.includes('/dashboard/payments')) return 'Meus Pagamentos'
    if (path.includes('/dashboard/profile')) return 'Meu Perfil'
    if (path.includes('/dashboard/admin/media')) return 'Mídia e Notícias'
    if (path.includes('/dashboard/admin')) return 'Gestão de Usuários'
    if (path.includes('/dashboard/settings/user')) return 'Configurações'
    if (path.includes('/dashboard/settings')) return 'Configurações do Site'
    if (path.includes('/dashboard/reports')) return 'Central de Relatórios'
    return 'Painel Principal'
  }

  return (
    <header className="sticky top-0 z-10 flex min-h-16 shrink-0 items-center justify-between border-b border-border bg-background/50 px-4 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 lg:hidden"
              aria-label="Abrir menu de navegação"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex h-[100dvh] max-h-[100dvh] w-[min(100vw-1rem,280px)] flex-col overflow-hidden border-r-sidebar-border bg-sidebar p-0 text-sidebar-foreground sm:max-w-sm"
          >
            <SheetHeader className="sr-only shrink-0">
              <SheetTitle>Menu de navegação</SheetTitle>
              <SheetDescription>
                Painel da loja: acesse as seções pelo menu lateral.
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col">
              <AppSidebar variant="mobileDrawer" />
            </div>
          </SheetContent>
        </Sheet>
        <h1 className="truncate text-lg font-bold text-foreground sm:text-xl">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 flex-1 justify-end">
        <div className="relative w-full max-w-[300px] hidden lg:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar..."
            className="pl-9 h-9 bg-secondary/50 border-transparent focus:border-primary focus:bg-background transition-all"
          />
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-secondary/50"
            >
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-primary text-[10px]">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="end">
            <div className="p-4 font-semibold border-b flex justify-between items-center">
              <span>Notificações</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-normal">
                  {unreadCount} novas
                </span>
                {unreadCount > 0 && (
                  <Button
                    variant="link"
                    className="h-auto p-0 text-xs"
                    onClick={() => markAllAsRead()}
                  >
                    Ler todas
                  </Button>
                )}
              </div>
            </div>
            <ScrollArea className="max-h-[300px]">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Nenhuma notificação.
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b last:border-0 hover:bg-muted/50 transition-colors relative group ${notification.is_read ? 'opacity-60 bg-muted/20' : 'bg-background'}`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <Link
                        to={notification.link || '#'}
                        className="flex-1 block"
                        onClick={() =>
                          !notification.is_read && markAsRead(notification.id)
                        }
                      >
                        <p className="text-sm font-medium leading-none mb-1">
                          {notification.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-2">
                          {format(
                            new Date(notification.created_at),
                            "dd 'de' MMM, HH:mm",
                            { locale: ptBR },
                          )}
                        </p>
                      </Link>
                      {!notification.is_read && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 shrink-0 text-primary"
                          onClick={() => markAsRead(notification.id)}
                          title="Marcar como lida"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </ScrollArea>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  )
}
