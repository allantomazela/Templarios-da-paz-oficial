import { useCallback, useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ExternalLink, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import useAuthStore from '@/stores/useAuthStore'
import { useEffectiveMasonicDegree } from '@/hooks/use-effective-masonic-degree'
import { getSaveErrorMessage } from '@/lib/auth-utils'
import { canAccessDegree } from '@/lib/masonic-degree'
import { uploadToStorage } from '@/lib/upload-utils'
import {
  createOradorLaw,
  deleteOradorLaw,
  listOradorLaws,
  updateOradorLaw,
} from '@/lib/orador-api'
import { oradorHtmlIsEmpty, sanitizeOradorHtml } from '@/lib/orador-html'
import {
  ORADOR_LAW_CATEGORY_LABEL,
  type OradorLaw,
} from '@/lib/orador-types'
import {
  OradorLawDialog,
  type OradorLawSaveInput,
} from '@/components/orador/OradorLawDialog'

interface OradorLawsPanelProps {
  canManage: boolean
}

export function OradorLawsPanel({ canManage }: OradorLawsPanelProps) {
  const { toast } = useToast()
  const user = useAuthStore((s) => s.user)
  const { effectiveDegree } = useEffectiveMasonicDegree()
  const [items, setItems] = useState<OradorLaw[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<OradorLaw | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await listOradorLaws())
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar leis e decretos',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  const visibleItems = useMemo(() => {
    if (canManage) return items
    return items.filter(
      (item) =>
        item.status === 'published' &&
        canAccessDegree(effectiveDegree, item.degree),
    )
  }, [canManage, effectiveDegree, items])

  async function handleSave(input: OradorLawSaveInput) {
    if (!user?.id) return
    setSaving(true)
    try {
      let fileUrl = editing?.file_url ?? null
      let fileName = editing?.file_name ?? null
      let fileSize = editing?.file_size ?? null

      if (input.file) {
        fileUrl = await uploadToStorage(input.file, 'site-assets', 'orador')
        fileName = input.file.name
        fileSize = input.file.size
      } else if (!input.keepExistingFile) {
        fileUrl = null
        fileName = null
        fileSize = null
      }

      const authorName = user.profile?.full_name?.trim() || 'Irmão'
      const payload = {
        title: input.title,
        category: input.category,
        degree: input.degree,
        bodyHtml: input.bodyHtml,
        fileUrl,
        fileName,
        fileSize,
        status: input.status,
      }

      if (editing) {
        await updateOradorLaw(editing.id, payload)
      } else {
        await createOradorLaw({
          ...payload,
          uploadedBy: user.id,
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

  async function handleDelete(item: OradorLaw) {
    if (!window.confirm(`Excluir “${item.title}”?`)) return
    try {
      await deleteOradorLaw(item.id)
      toast({ title: 'Item excluído' })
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
      <p className="text-sm text-muted-foreground">
        {canManage
          ? 'Gestores veem todos os graus e rascunhos. O banco também restringe a leitura por grau.'
          : effectiveDegree
            ? `Exibindo normas acessíveis ao grau ${effectiveDegree} (filtro no servidor e na tela).`
            : 'Exibindo normas conforme o grau do cadastro (filtro no servidor).'}
      </p>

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
            Nova norma
          </Button>
        </div>
      ) : null}

      {visibleItems.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma lei ou decreto disponível para o seu grau.
        </p>
      ) : (
        <ul className="space-y-3">
          {visibleItems.map((item) => (
            <li key={item.id} className="rounded-md border p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {ORADOR_LAW_CATEGORY_LABEL[item.category]} · {item.degree}
                    {item.published_at
                      ? ` · ${format(new Date(item.published_at), 'dd/MM/yyyy', { locale: ptBR })}`
                      : ' · rascunho'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.status === 'published' ? 'default' : 'secondary'}>
                    {item.status === 'published' ? 'Publicado' : 'Rascunho'}
                  </Badge>
                  {item.file_url ? (
                    <Button type="button" size="sm" variant="outline" asChild>
                      <a href={item.file_url} target="_blank" rel="noreferrer">
                        <ExternalLink className="mr-1 h-3.5 w-3.5" />
                        PDF
                      </a>
                    </Button>
                  ) : null}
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
              {!oradorHtmlIsEmpty(item.body_html) ? (
                <div
                  className="prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeOradorHtml(item.body_html || ''),
                  }}
                />
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <OradorLawDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        saving={saving}
        onSave={handleSave}
      />
    </div>
  )
}
