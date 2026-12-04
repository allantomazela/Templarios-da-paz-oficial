import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RichTextEditor } from '@/components/minutes/RichTextEditor'
import type { OradorPublishStatus, OradorSpeech } from '@/lib/orador-types'

interface OradorSpeechDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: OradorSpeech | null
  saving?: boolean
  onSave: (input: {
    title: string
    bodyHtml: string
    status: OradorPublishStatus
  }) => Promise<void>
}

export function OradorSpeechDialog({
  open,
  onOpenChange,
  initial,
  saving = false,
  onSave,
}: OradorSpeechDialogProps) {
  const [title, setTitle] = useState('')
  const [bodyHtml, setBodyHtml] = useState('<p></p>')

  useEffect(() => {
    if (!open) return
    setTitle(initial?.title ?? '')
    setBodyHtml(initial?.body_html || '<p></p>')
  }, [open, initial])

  async function handleSave(status: OradorPublishStatus) {
    await onSave({ title, bodyHtml, status })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initial ? 'Editar palavra do Orador' : 'Nova palavra do Orador'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orador-speech-title">Título</Label>
            <Input
              id="orador-speech-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Palavra do Orador — Sessão de março"
            />
          </div>
          <div className="space-y-2">
            <Label>Texto</Label>
            <RichTextEditor
              content={bodyHtml}
              onChange={setBodyHtml}
              placeholder="Escreva a palavra do Orador…"
            />
          </div>
        </div>
        <DialogFooter className="flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={saving || !title.trim()}
            onClick={() => void handleSave('draft')}
          >
            Salvar rascunho
          </Button>
          <Button
            type="button"
            disabled={saving || !title.trim()}
            onClick={() => void handleSave('published')}
          >
            Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
