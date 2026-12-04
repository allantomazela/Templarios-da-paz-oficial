import { useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import useAuthStore from '@/stores/useAuthStore'
import { getSaveErrorMessage } from '@/lib/auth-utils'
import {
  createOradorSpeech,
  deleteOradorSpeech,
  listOradorSpeeches,
  updateOradorSpeech,
} from '@/lib/orador-api'
import { sanitizeOradorHtml } from '@/lib/orador-html'
import type { OradorPublishStatus, OradorSpeech } from '@/lib/orador-types'
import { OradorSpeechDialog } from '@/components/orador/OradorSpeechDialog'

interface OradorSpeechesPanelProps {
  canManage: boolean
}

export function OradorSpeechesPanel({ canManage }: OradorSpeechesPanelProps) {
  const { toast } = useToast()
  const user = useAuthStore((s) => s.user)
  const [items, setItems] = useState<OradorSpeech[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<OradorSpeech | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await listOradorSpeeches())
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar palavras',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  async function handleSave(input: {
    title: string
    bodyHtml: string
    status: OradorPublishStatus
  }) {
    if (!user?.id) return
    setSaving(true)
    try {
      const authorName = user.profile?.full_name?.trim() || 'Irmão'
      if (editing) {
        await updateOradorSpeech(editing.id, input)
      } else {
        await createOradorSpeech({
          ...input,
          authorId: user.id,
          authorName,
        })
      }
      toast({
        title: input.status === 'published' ? 'Publicado' : 'Rascunho salvo',
      })
      setDialogOpen(false)
      setEditing(null)
      await load()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao salvar',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item: OradorSpeech) {
    if (!window.confirm(`Excluir “${item.title}”?`)) return
    try {
      await deleteOradorSpeech(item.id)
      toast({ title: 'Palavra excluída' })
      await load()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao excluir',
        description: getSaveErrorMessage(error),
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Carregando…
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => {
              setEditing(null)
              setDialogOpen(true)
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova palavra
          </Button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma palavra publicada ainda.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-md border p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {item.author_name}
                    {item.published_at
                      ? ` · ${format(new Date(item.published_at), "dd/MM/yyyy", { locale: ptBR })}`
                      : ' · rascunho'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={item.status === 'published' ? 'default' : 'secondary'}>
                    {item.status === 'published' ? 'Publicado' : 'Rascunho'}
                  </Badge>
                  {canManage ? (
                    <>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Editar"
                        onClick={() => {
                          setEditing(item)
                          setDialogOpen(true)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Excluir"
                        onClick={() => void handleDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
              <div
                className="prose prose-sm max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{
                  __html: sanitizeOradorHtml(item.body_html),
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <OradorSpeechDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        saving={saving}
        onSave={handleSave}
      />
    </div>
  )
}
