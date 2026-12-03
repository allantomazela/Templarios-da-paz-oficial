import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, ExternalLink, Loader2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BrotherSearchCombobox } from '@/components/financial/BrotherSearchCombobox'
import { useToast } from '@/hooks/use-toast'
import {
  listWhatsAppBrotherContacts,
  type WhatsAppBrotherContact,
} from '@/lib/whatsapp-contacts-api'
import {
  buildWhatsAppUrl,
  renderWhatsAppTemplate,
  templatesForAudience,
  toWhatsAppBrazilDigits,
  WHATSAPP_TEMPLATE_LABELS,
  type WhatsAppAudience,
  type WhatsAppTemplateId,
} from '@/lib/whatsapp-message'
import { fetchWhatsAppOpenDuesSuggestion } from '@/lib/whatsapp-open-dues-api'
import type { WhatsAppOpenDuesSuggestion } from '@/lib/whatsapp-open-dues'
import useSiteSettingsStore from '@/stores/useSiteSettingsStore'

export function FinancialWhatsAppPanel() {
  const { toast } = useToast()
  const siteTitle = useSiteSettingsStore((s) => s.siteTitle)
  const fetchSettings = useSiteSettingsStore((s) => s.fetchSettings)

  const [audience, setAudience] = useState<WhatsAppAudience>('brother')
  const [templateId, setTemplateId] = useState<WhatsAppTemplateId>(
    'membership_friendly',
  )
  const [contacts, setContacts] = useState<WhatsAppBrotherContact[]>([])
  const [loadingContacts, setLoadingContacts] = useState(true)
  const [brotherId, setBrotherId] = useState('')
  const [phone, setPhone] = useState('')
  const [amountLabel, setAmountLabel] = useState('')
  const [periodLabel, setPeriodLabel] = useState('')
  const [sessionLabel, setSessionLabel] = useState('')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const [loadingOpenDues, setLoadingOpenDues] = useState(false)
  const [openDuesHint, setOpenDuesHint] = useState<string | null>(null)
  const [lastOpenDues, setLastOpenDues] =
    useState<WhatsAppOpenDuesSuggestion | null>(null)

  useEffect(() => {
    void fetchSettings()
  }, [fetchSettings])

  useEffect(() => {
    let active = true
    setLoadingContacts(true)
    void listWhatsAppBrotherContacts()
      .then((rows) => {
        if (!active) return
        setContacts(rows)
      })
      .catch((error) => {
        if (!active) return
        toast({
          variant: 'destructive',
          title: 'Não foi possível carregar os irmãos',
          description:
            error instanceof Error ? error.message : 'Tente novamente.',
        })
      })
      .finally(() => {
        if (active) setLoadingContacts(false)
      })
    return () => {
      active = false
    }
  }, [toast])

  const selectedBrother = useMemo(
    () => contacts.find((row) => row.id === brotherId) ?? null,
    [contacts, brotherId],
  )

  const availableTemplates = useMemo(
    () => templatesForAudience(audience),
    [audience],
  )

  useEffect(() => {
    if (!availableTemplates.includes(templateId)) {
      setTemplateId(availableTemplates[0] ?? 'custom')
    }
  }, [availableTemplates, templateId])

  useEffect(() => {
    if (selectedBrother?.phone) {
      setPhone(selectedBrother.phoneDisplay || selectedBrother.phone)
    }
  }, [selectedBrother])

  useEffect(() => {
    if (!brotherId || audience !== 'brother') {
      setLastOpenDues(null)
      setOpenDuesHint(null)
      setLoadingOpenDues(false)
      return
    }

    let active = true
    setLoadingOpenDues(true)
    setOpenDuesHint(null)

    void fetchWhatsAppOpenDuesSuggestion(brotherId)
      .then((suggestion) => {
        if (!active) return
        setLastOpenDues(suggestion)
        if (!suggestion) {
          setPeriodLabel('')
          setAmountLabel('')
          setOpenDuesHint('Sem saldo em aberto no cronograma deste irmão.')
          return
        }
        setPeriodLabel(suggestion.periodLabel)
        setAmountLabel(suggestion.amountLabel)
        setOpenDuesHint(
          suggestion.openCount === 1
            ? 'Competência e valor preenchidos a partir do saldo em aberto.'
            : `${suggestion.openCount} competências em aberto — total sugerido no valor.`,
        )
      })
      .catch((error) => {
        if (!active) return
        setLastOpenDues(null)
        setOpenDuesHint(null)
        toast({
          variant: 'destructive',
          title: 'Não foi possível sugerir a mensalidade',
          description:
            error instanceof Error
              ? error.message
              : 'Você ainda pode preencher manualmente.',
        })
      })
      .finally(() => {
        if (active) setLoadingOpenDues(false)
      })

    return () => {
      active = false
    }
  }, [audience, brotherId, toast])

  const lodgeName = siteTitle.trim() || 'Templários da Paz'

  const applyTemplate = () => {
    const text = renderWhatsAppTemplate(templateId, {
      lodgeName,
      brotherName: selectedBrother?.full_name ?? undefined,
      amountLabel,
      periodLabel,
      sessionLabel,
    })
    setMessage(text)
  }

  const applyOpenDuesSuggestion = () => {
    if (!lastOpenDues) return
    setPeriodLabel(lastOpenDues.periodLabel)
    setAmountLabel(lastOpenDues.amountLabel)
  }

  useEffect(() => {
    if (templateId === 'custom') return
    applyTemplate()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- regenera ao trocar contexto do modelo
  }, [
    templateId,
    audience,
    selectedBrother?.full_name,
    amountLabel,
    periodLabel,
    sessionLabel,
    lodgeName,
  ])

  const handleOpenWhatsApp = () => {
    const digits = toWhatsAppBrazilDigits(phone)
    if (!digits) {
      toast({
        variant: 'destructive',
        title: 'Telefone inválido',
        description: 'Informe um celular com DDD (10 ou 11 dígitos).',
      })
      return
    }
    if (!message.trim()) {
      toast({
        variant: 'destructive',
        title: 'Mensagem vazia',
        description: 'Escreva ou escolha um modelo antes de enviar.',
      })
      return
    }
    window.open(buildWhatsAppUrl(digits, message), '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    if (!message.trim()) {
      toast({
        variant: 'destructive',
        title: 'Mensagem vazia',
        description: 'Monte o texto antes de copiar.',
      })
      return
    }
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      toast({
        title: 'Texto copiado',
        description:
          audience === 'group'
            ? 'Cole no grupo oficial da Loja no WhatsApp.'
            : 'Mensagem pronta para colar onde precisar.',
      })
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        variant: 'destructive',
        title: 'Não foi possível copiar',
        description: 'Copie o texto manualmente do campo abaixo.',
      })
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            WhatsApp
          </CardTitle>
          <CardDescription>
            Monte a mensagem com modelo ou texto livre. Para irmão, abre o
            WhatsApp Web/App. Para o grupo oficial, copie e cole na conversa do
            grupo — envio automático a grupos não está disponível de forma
            gratuita e segura.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Destino</Label>
              <Select
                value={audience}
                onValueChange={(value) => setAudience(value as WhatsAppAudience)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brother">Irmão (individual)</SelectItem>
                  <SelectItem value="group">Grupo oficial (copiar)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Modelo</Label>
              <Select
                value={templateId}
                onValueChange={(value) =>
                  setTemplateId(value as WhatsAppTemplateId)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableTemplates.map((id) => (
                    <SelectItem key={id} value={id}>
                      {WHATSAPP_TEMPLATE_LABELS[id]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {audience === 'brother' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Irmão</Label>
                <BrotherSearchCombobox
                  brothers={contacts}
                  value={brotherId}
                  onChange={setBrotherId}
                  loading={loadingContacts}
                  placeholder="Selecione o irmão"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wa-phone">Telefone</Label>
                <Input
                  id="wa-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(14) 99999-9999"
                />
                {selectedBrother && !selectedBrother.phone ? (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Cadastro sem telefone. Informe o número para abrir o
                    WhatsApp.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="wa-period">Competência (opcional)</Label>
              <Input
                id="wa-period"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                placeholder="ex.: Novembro/2026"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wa-amount">Valor (opcional)</Label>
              <Input
                id="wa-amount"
                value={amountLabel}
                onChange={(e) => setAmountLabel(e.target.value)}
                placeholder="ex.: R$ 50,00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wa-session">Sessão / tema (opcional)</Label>
              <Input
                id="wa-session"
                value={sessionLabel}
                onChange={(e) => setSessionLabel(e.target.value)}
                placeholder="ex.: Sessão de 14/11"
              />
            </div>
          </div>

          {audience === 'brother' && (loadingOpenDues || openDuesHint) ? (
            <p className="text-xs text-muted-foreground">
              {loadingOpenDues
                ? 'Consultando saldo em aberto no cronograma...'
                : openDuesHint}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={applyTemplate}>
              Aplicar modelo
            </Button>
            {audience === 'brother' && lastOpenDues ? (
              <Button
                type="button"
                variant="outline"
                onClick={applyOpenDuesSuggestion}
                disabled={loadingOpenDues}
              >
                Usar saldo em aberto
              </Button>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="wa-message">Mensagem</Label>
            <Textarea
              id="wa-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={10}
              placeholder="Escreva a mensagem ou escolha um modelo."
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {audience === 'brother' ? (
              <Button type="button" onClick={handleOpenWhatsApp}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Abrir WhatsApp
              </Button>
            ) : null}
            <Button type="button" variant="secondary" onClick={() => void handleCopy()}>
              {copied ? (
                <Check className="mr-2 h-4 w-4" />
              ) : (
                <Copy className="mr-2 h-4 w-4" />
              )}
              {audience === 'group' ? 'Copiar para o grupo' : 'Copiar texto'}
            </Button>
            {loadingContacts ? (
              <span className="inline-flex items-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Carregando irmãos...
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
