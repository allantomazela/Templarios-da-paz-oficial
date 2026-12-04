import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Download,
  Loader2,
  Printer,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { usePrintReport } from '@/hooks/use-print-report'
import { useCanCoordinateStudyPieces } from '@/hooks/use-can-coordinate-study-pieces'
import useAuthStore from '@/stores/useAuthStore'
import useSiteSettingsStore from '@/stores/useSiteSettingsStore'
import { StudyPieceEditor } from '@/components/study/StudyPieceEditor'
import { StudyPieceDocument } from '@/components/study/StudyPieceDocument'
import { LODGE_STUDY_PIECE_PRINT_STYLE } from '@/lib/lodge-study-piece-print-style'
import {
  buildStudyPiecePdfFileName,
  exportStudyPiecePagesToPdf,
} from '@/lib/lodge-study-piece-pdf'
import {
  addLodgeStudyPieceComment,
  approveLodgeStudyPiece,
  createLodgeStudyPieceDraft,
  deleteLodgeStudyPiece,
  getLodgeStudyPiece,
  listLodgeStudyPieceComments,
  publishLodgeStudyPieceToLibrary,
  rejectLodgeStudyPiece,
  submitLodgeStudyPiece,
  updateLodgeStudyPieceDraft,
} from '@/lib/lodge-study-pieces-api'
import {
  canAuthorEditPiece,
  LODGE_STUDY_PIECE_STATUS_LABEL,
  type LodgeStudyPiece,
  type LodgeStudyPieceComment,
  type StudyTargetDegree,
} from '@/lib/lodge-study-pieces'
import { getSaveErrorMessage } from '@/lib/auth-utils'
import { uploadToStorage } from '@/lib/upload-utils'
import { MASONIC_DEGREE_OPTIONS } from '@/lib/masonic-degree'

export default function StudyPieceEditPage() {
  const { id } = useParams<{ id: string }>()
  const isNew = !id || id === 'nova'
  const navigate = useNavigate()
  const { toast } = useToast()
  const user = useAuthStore((s) => s.user)
  const canCoordinate = useCanCoordinateStudyPieces()
  const fetchSettings = useSiteSettingsStore((s) => s.fetchSettings)

  const [piece, setPiece] = useState<LodgeStudyPiece | null>(null)
  const [title, setTitle] = useState('')
  const [bodyHtml, setBodyHtml] = useState('<p></p>')
  const [comments, setComments] = useState<LodgeStudyPieceComment[]>([])
  const [commentBody, setCommentBody] = useState('')
  const [publishDegree, setPublishDegree] =
    useState<StudyTargetDegree>('Aprendiz')
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)

  const isAuthor = Boolean(user?.id && piece?.author_id === user.id)
  // Só o autor edita o texto; coordenação comenta/aprova/publica.
  const canEditBody =
    isNew || (piece ? canAuthorEditPiece(piece.status, isAuthor) : false)

  const handlePrint = usePrintReport({
    contentRef: printRef,
    documentTitle: title || 'Peca',
    pageStyle: LODGE_STUDY_PIECE_PRINT_STYLE,
    successTitle: 'Peça enviada à impressão',
  })

  const loadPiece = useCallback(async () => {
    if (isNew || !id) return
    setLoading(true)
    try {
      const row = await getLodgeStudyPiece(id)
      if (!row) {
        toast({
          variant: 'destructive',
          title: 'Peça não encontrada',
          description: 'Sem permissão ou registro inexistente.',
        })
        navigate('/dashboard/estudos')
        return
      }
      setPiece(row)
      setTitle(row.title)
      setBodyHtml(row.body_html || '<p></p>')
      if (row.target_degree) setPublishDegree(row.target_degree)
      const rows = await listLodgeStudyPieceComments(id)
      setComments(rows)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao abrir peça',
        description: getSaveErrorMessage(error),
      })
      navigate('/dashboard/estudos')
    } finally {
      setLoading(false)
    }
  }, [id, isNew, navigate, toast])

  useEffect(() => {
    void fetchSettings()
  }, [fetchSettings])

  useEffect(() => {
    void loadPiece()
  }, [loadPiece])

  async function saveDraft() {
    if (!user?.id) return
    setSaving(true)
    try {
      const authorName = user.profile?.full_name?.trim() || 'Irmão'
      if (isNew) {
        const created = await createLodgeStudyPieceDraft({
          authorId: user.id,
          authorName,
          title,
          bodyHtml,
        })
        toast({ title: 'Rascunho salvo' })
        navigate(`/dashboard/estudos/${created.id}`, { replace: true })
      } else if (piece) {
        const updated = await updateLodgeStudyPieceDraft(piece.id, {
          title,
          bodyHtml,
          authorName,
        })
        setPiece(updated)
        toast({ title: 'Peça atualizada' })
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Não foi possível salvar',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function submitForReview() {
    if (!piece || !canEditBody) return
    setSaving(true)
    try {
      await updateLodgeStudyPieceDraft(piece.id, { title, bodyHtml })
      const updated = await submitLodgeStudyPiece(piece.id)
      setPiece(updated)
      toast({
        title: 'Enviada para a coordenação',
        description: 'Aguarde comentários e aprovação.',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao enviar',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleApprove() {
    if (!piece || !user?.id || !canCoordinate) return
    setSaving(true)
    try {
      const updated = await approveLodgeStudyPiece(piece.id, user.id)
      setPiece(updated)
      toast({ title: 'Peça aprovada' })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao aprovar',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleReject() {
    if (!piece || !canCoordinate) return
    setSaving(true)
    try {
      const updated = await rejectLodgeStudyPiece(piece.id)
      setPiece(updated)
      toast({
        title: 'Peça devolvida',
        description: 'O autor pode editar e reenviar.',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao devolver',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handlePublish() {
    if (!piece || !canCoordinate || !printRef.current) return
    if (piece.status !== 'approved' && piece.status !== 'submitted') {
      toast({
        variant: 'destructive',
        title: 'Aprove a peça antes de publicar',
      })
      return
    }
    setExporting(true)
    try {
      if (piece.status === 'submitted') {
        await approveLodgeStudyPiece(piece.id, user!.id)
      }
      const blob = await exportStudyPiecePagesToPdf(
        printRef.current,
        buildStudyPiecePdfFileName(title || piece.title),
      )
      const file = new File(
        [blob],
        buildStudyPiecePdfFileName(title || piece.title),
        { type: 'application/pdf' },
      )
      const fileUrl = await uploadToStorage(file, 'site-assets', 'library')
      const updated = await publishLodgeStudyPieceToLibrary({
        pieceId: piece.id,
        title: title || piece.title,
        degree: publishDegree,
        fileUrl,
        fileName: file.name,
        fileSize: file.size,
      })
      setPiece(updated)
      toast({
        title: 'Publicada na Biblioteca',
        description: `Grau: ${publishDegree}. Os irmãos acessam conforme a regra de grau.`,
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao publicar',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setExporting(false)
    }
  }

  async function handleDelete() {
    if (!piece || !canEditBody) return
    if (!window.confirm('Excluir este rascunho?')) return
    setSaving(true)
    try {
      await deleteLodgeStudyPiece(piece.id)
      toast({ title: 'Peça excluída' })
      navigate('/dashboard/estudos')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao excluir',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleComment() {
    if (!piece || !user?.id || !commentBody.trim()) return
    if (!canCoordinate && !isAuthor) return
    setSaving(true)
    try {
      const row = await addLodgeStudyPieceComment({
        pieceId: piece.id,
        authorId: user.id,
        authorName: user.profile?.full_name?.trim() || 'Irmão',
        body: commentBody,
      })
      setComments((prev) => [...prev, row])
      setCommentBody('')
      toast({ title: 'Comentário registrado' })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha no comentário',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setSaving(false)
    }
  }

  async function downloadPdf() {
    if (!printRef.current) return
    setExporting(true)
    try {
      await exportStudyPiecePagesToPdf(
        printRef.current,
        buildStudyPiecePdfFileName(title || 'Peca'),
      )
      toast({ title: 'PDF baixado' })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Falha ao gerar PDF',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <Loader2 className="h-4 w-4 animate-spin" />
        Carregando peça...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/estudos">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        {piece ? (
          <Badge variant="secondary">
            {LODGE_STUDY_PIECE_STATUS_LABEL[piece.status]}
          </Badge>
        ) : (
          <Badge variant="outline">Nova</Badge>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {isNew ? 'Nova peça' : title || 'Peça'}
        </h2>
        <p className="text-muted-foreground text-sm">
          Editor no sistema com timbrado padronizado. PDF e impressão disponíveis
          a qualquer momento.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="piece-title">Título</Label>
        <Input
          id="piece-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={!canEditBody}
          placeholder="Tema da peça / trabalho"
        />
      </div>

      <StudyPieceEditor
        content={bodyHtml}
        onChange={setBodyHtml}
        disabled={!canEditBody}
      />

      <div className="flex flex-wrap gap-2">
        {canEditBody ? (
          <Button type="button" onClick={() => void saveDraft()} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Salvar rascunho
          </Button>
        ) : null}
        {canEditBody && piece ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => void submitForReview()}
            disabled={saving}
          >
            <Send className="mr-2 h-4 w-4" />
            Enviar à coordenação
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={() => void downloadPdf()}
          disabled={exporting}
        >
          <Download className="mr-2 h-4 w-4" />
          Baixar PDF
        </Button>
        <Button type="button" variant="outline" onClick={() => handlePrint()}>
          <Printer className="mr-2 h-4 w-4" />
          Imprimir
        </Button>
        {canEditBody && piece ? (
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleDelete()}
            disabled={saving}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir
          </Button>
        ) : null}
      </div>

      {canCoordinate && piece && piece.status !== 'published' ? (
        <Card>
          <CardHeader>
            <CardTitle>Coordenação</CardTitle>
            <CardDescription>
              Comentar, aprovar, devolver ou publicar na Biblioteca (somente
              coordenação).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => void handleApprove()}
                disabled={saving || piece.status === 'approved'}
              >
                <Check className="mr-2 h-4 w-4" />
                Aprovar
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleReject()}
                disabled={saving}
              >
                <X className="mr-2 h-4 w-4" />
                Devolver ao autor
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-end">
              <div className="space-y-2">
                <Label>Grau na Biblioteca</Label>
                <Select
                  value={publishDegree}
                  onValueChange={(v) =>
                    setPublishDegree(v as StudyTargetDegree)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MASONIC_DEGREE_OPTIONS.map((degree) => (
                      <SelectItem key={degree} value={degree}>
                        {degree}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                onClick={() => void handlePublish()}
                disabled={exporting || saving}
              >
                {exporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Publicar na Biblioteca
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {piece ? (
        <Card>
          <CardHeader>
            <CardTitle>Comentários</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum comentário.</p>
            ) : (
              <ul className="space-y-2">
                {comments.map((c) => (
                  <li key={c.id} className="rounded-md border p-3 text-sm">
                    <p className="font-medium">{c.author_name}</p>
                    <p className="whitespace-pre-wrap">{c.body}</p>
                  </li>
                ))}
              </ul>
            )}
            {(canCoordinate || isAuthor) && piece.status !== 'archived' ? (
              <div className="space-y-2">
                <Label htmlFor="piece-comment">Novo comentário</Label>
                <Textarea
                  id="piece-comment"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  rows={3}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleComment()}
                  disabled={saving || !commentBody.trim()}
                >
                  Comentar
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Pré-visualização timbrada</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div id="study-piece-print-container" ref={printRef}>
            <StudyPieceDocument
              title={title || 'Sem título'}
              authorName={
                piece?.author_name ||
                user?.profile?.full_name?.trim() ||
                'Irmão'
              }
              bodyHtml={bodyHtml}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
