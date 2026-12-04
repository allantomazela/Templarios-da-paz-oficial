import { useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Loader2, Megaphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { getSaveErrorMessage } from '@/lib/auth-utils'
import {
  getLatestOradorDigestRun,
  sendOradorWeeklyDigest,
} from '@/lib/orador-api'

export function OradorDigestPanel() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [lastRun, setLastRun] = useState<
    Awaited<ReturnType<typeof getLatestOradorDigestRun>>
  >(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setLastRun(await getLatestOradorDigestRun())
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar resumo',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  async function handleSend(force: boolean) {
    setSending(true)
    try {
      const count = await sendOradorWeeklyDigest(force)
      toast({
        title: count > 0 ? 'Resumo enviado' : 'Nada a notificar',
        description:
          count > 0
            ? `${count} irmão(s) notificado(s).`
            : force
              ? 'Não há publicações dos últimos 7 dias (ou ninguém elegível).'
              : 'Já houve envio nesta semana, ou não há conteúdo novo. Use “Reenviar” se precisar.',
      })
      await load()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao enviar resumo',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Megaphone className="h-5 w-5" />
          Resumo semanal
        </CardTitle>
        <CardDescription>
          Envia resumo dos últimos 7 dias por notificação no app e por e-mail
          (leis filtradas por grau). Automático às segundas ~9h; também pode
          enviar manualmente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando…
          </div>
        ) : lastRun ? (
          <p className="text-sm text-muted-foreground">
            Último envio: semana de{' '}
            {format(new Date(`${lastRun.week_start}T12:00:00`), 'dd/MM/yyyy', {
              locale: ptBR,
            })}{' '}
            ({lastRun.source === 'cron' ? 'automático' : 'manual'}) —{' '}
            {lastRun.notified_count} notificação(ões), {lastRun.speeches_count}{' '}
            palavra(s), {lastRun.laws_count} norma(s).
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Ainda não houve envio de resumo semanal.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={sending}
            onClick={() => void handleSend(false)}
          >
            {sending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Enviar resumo
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={sending}
            onClick={() => void handleSend(true)}
          >
            Reenviar (forçar)
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
