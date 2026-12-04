import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  BookOpen,
  Download,
  FilePlus2,
  Loader2,
  Printer,
  ScrollText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { usePrintReport } from '@/hooks/use-print-report'
import { useCanCoordinateStudyPieces } from '@/hooks/use-can-coordinate-study-pieces'
import useAuthStore from '@/stores/useAuthStore'
import { StudyPieceDocument } from '@/components/study/StudyPieceDocument'
import { LODGE_STUDY_PIECE_PRINT_STYLE } from '@/lib/lodge-study-piece-print-style'
import {
  buildStudyPiecePdfFileName,
  exportStudyPiecePagesToPdf,
} from '@/lib/lodge-study-piece-pdf'
import { listLodgeStudyPieces } from '@/lib/lodge-study-pieces-api'
import {
  LODGE_STUDY_PIECE_STATUS_LABEL,
  type LodgeStudyPiece,
} from '@/lib/lodge-study-pieces'
import { getSaveErrorMessage } from '@/lib/auth-utils'
import useSiteSettingsStore from '@/stores/useSiteSettingsStore'

export default function StudyPiecesPage() {
  const { toast } = useToast()
  const user = useAuthStore((s) => s.user)
  const canCoordinate = useCanCoordinateStudyPieces()
  const fetchSettings = useSiteSettingsStore((s) => s.fetchSettings)
  const [items, setItems] = useState<LodgeStudyPiece[]>([])
  const [loading, setLoading] = useState(true)
  const [blankCount, setBlankCount] = useState(1)
  const [exporting, setExporting] = useState(false)
  const blankPrintRef = useRef<HTMLDivElement>(null)

  const handlePrintBlank = usePrintReport({
    contentRef: blankPrintRef,
    documentTitle: 'Papel_Timbrado_Estudos',
    pageStyle: LODGE_STUDY_PIECE_PRINT_STYLE,
    successTitle: 'Papel timbrado enviado à impressão',
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const rows = await listLodgeStudyPieces()
      setItems(rows)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar peças',
        description: getSaveErrorMessage(error),
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void fetchSettings()
  }, [fetchSettings])

  useEffect(() => {
    void load()
  }, [load])

  const mine = items.filter((item) => item.author_id === user?.id)
  const coordinationQueue = canCoordinate
    ? items.filter(
        (item) =>
          item.author_id !== user?.id &&
          item.status !== 'draft' &&
          item.status !== 'archived',
      )
    : []

  const safeBlankCount = Math.min(30, Math.max(1, blankCount || 1))

  async function downloadBlankPdf() {
    if (!blankPrintRef.current) return
    setExporting(true)
    try {
      await exportStudyPiecePagesToPdf(
        blankPrintRef.current,
        buildStudyPiecePdfFileName('Papel_Timbrado'),
      )
      toast({ title: 'PDF baixado', description: 'Papel timbrado em branco.' })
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="h-8 w-8" />
          Estudos / Peças
        </h2>
        <p className="text-muted-foreground">
          Escreva peças de apresentação no timbrado da Loja. Cada irmão vê
          apenas as próprias peças; a coordenação analisa, comenta e publica na
          Biblioteca.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5" />
            Papel timbrado em branco
          </CardTitle>
          <CardDescription>
            Baixe ou imprima folhas no timbrado ornamental da Loja (brasão,
            Esquadro e Compasso e afiliação ao Grande Oriente do Brasil).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="blank-pages">Quantidade de folhas</Label>
            <Input
              id="blank-pages"
              type="number"
              min={1}
              max={30}
              className="w-28"
              value={blankCount}
              onChange={(e) => setBlankCount(Number(e.target.value) || 1)}
            />
          </div>
          <Button type="button" onClick={() => void downloadBlankPdf()} disabled={exporting}>
            {exporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Baixar PDF
          </Button>
          <Button type="button" variant="secondary" onClick={() => handlePrintBlank()}>
            <Printer className="mr-2 h-4 w-4" />
            Imprimir
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/dashboard/estudos/nova">
            <FilePlus2 className="mr-2 h-4 w-4" />
            Nova peça
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Minhas peças</CardTitle>
          <CardDescription>
            Somente você acessa estes trabalhos até a coordenação publicar na
            Biblioteca.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando...
            </div>
          ) : mine.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma peça ainda. Crie a primeira para o templo de estudos.
            </p>
          ) : (
            <ul className="space-y-2">
              {mine.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/dashboard/estudos/${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 hover:bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Atualizada em{' '}
                        {format(new Date(item.updated_at), "dd/MM/yyyy HH:mm", {
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {LODGE_STUDY_PIECE_STATUS_LABEL[item.status]}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {canCoordinate ? (
        <Card>
          <CardHeader>
            <CardTitle>Coordenação de trabalhos</CardTitle>
            <CardDescription>
              Peças enviadas pelos irmãos para comentário, aprovação e publicação
              na Biblioteca (com grau).
            </CardDescription>
          </CardHeader>
          <CardContent>
            {coordinationQueue.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma peça em análise no momento.
              </p>
            ) : (
              <ul className="space-y-2">
                {coordinationQueue.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/dashboard/estudos/${item.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 hover:bg-muted/50"
                    >
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Ir∴ {item.author_name}
                        </p>
                      </div>
                      <Badge>
                        {LODGE_STUDY_PIECE_STATUS_LABEL[item.status]}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      ) : null}

      <div className="absolute -left-[9999px] top-0" aria-hidden>
        <div id="study-piece-print-container" ref={blankPrintRef}>
          <StudyPieceDocument
            blankPages={safeBlankCount}
            authorName={user?.profile?.full_name?.trim() || undefined}
          />
        </div>
      </div>
    </div>
  )
}
