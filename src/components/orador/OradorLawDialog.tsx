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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RichTextEditor } from '@/components/minutes/RichTextEditor'
import { MASONIC_DEGREE_OPTIONS, type MasonicDegree } from '@/lib/masonic-degree'
import {
  ORADOR_LAW_CATEGORY_LABEL,
  type OradorLaw,
  type OradorLawCategory,
  type OradorPublishStatus,
} from '@/lib/orador-types'

export interface OradorLawSaveInput {
  title: string
  category: OradorLawCategory
  degree: MasonicDegree
  bodyHtml: string
  file: File | null
  keepExistingFile: boolean
  status: OradorPublishStatus
}

interface OradorLawDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: OradorLaw | null
  saving?: boolean
  onSave: (input: OradorLawSaveInput) => Promise<void>
}

export function OradorLawDialog({
  open,
  onOpenChange,
  initial,
  saving = false,
  onSave,
}: OradorLawDialogProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<OradorLawCategory>('lei')
  const [degree, setDegree] = useState<MasonicDegree>('Aprendiz')
  const [bodyHtml, setBodyHtml] = useState('<p></p>')
  const [file, setFile] = useState<File | null>(null)
  const [keepExistingFile, setKeepExistingFile] = useState(true)

  useEffect(() => {
    if (!open) return
    setTitle(initial?.title ?? '')
    setCategory(initial?.category ?? 'lei')
    setDegree(initial?.degree ?? 'Aprendiz')
    setBodyHtml(initial?.body_html || '<p></p>')
    setFile(null)
    setKeepExistingFile(true)
  }, [open, initial])

  async function handleSave(status: OradorPublishStatus) {
    await onSave({
      title,
      category,
      degree,
      bodyHtml,
      file,
      keepExistingFile,
      status,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initial ? 'Editar lei/decreto' : 'Nova lei ou decreto'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orador-law-title">Título</Label>
            <Input
              id="orador-law-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Decreto nº …"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as OradorLawCategory)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ORADOR_LAW_CATEGORY_LABEL) as OradorLawCategory[]).map(
                    (key) => (
                      <SelectItem key={key} value={key}>
                        {ORADOR_LAW_CATEGORY_LABEL[key]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Grau</Label>
              <Select
                value={degree}
                onValueChange={(v) => setDegree(v as MasonicDegree)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MASONIC_DEGREE_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Texto (opcional se houver PDF)</Label>
            <RichTextEditor
              content={bodyHtml}
              onChange={setBodyHtml}
              placeholder="Texto da norma…"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="orador-law-file">Arquivo PDF (opcional se houver texto)</Label>
            <Input
              id="orador-law-file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null)
                setKeepExistingFile(false)
              }}
            />
            {initial?.file_name && keepExistingFile && !file ? (
              <p className="text-xs text-muted-foreground">
                Arquivo atual: {initial.file_name}
              </p>
            ) : null}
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
