import { useMemo, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useGobAnnualClosingData } from '@/hooks/use-gob-annual-closing-data'
import { usePrintReport } from '@/hooks/use-print-report'
import {
  MEMBERSHIP_PRINT_STYLE,
  MEMBERSHIP_PRINT_STYLE_LANDSCAPE,
} from '@/lib/membership-print-style'
import type { BankAccount, Transaction } from '@/lib/data'
import { GOB_ANNUAL_CLOSING_DEFAULT_YEAR } from '@/lib/gob-annual-closing-constants'
import { buildGobAnnualClosingReport } from '@/lib/gob-annual-closing'
import { buildGobTreasuryAnnex } from '@/lib/gob-annual-closing-annex'
import { GobAnnualClosingDocument } from '@/components/financial/GobAnnualClosingDocument'
import { GobAnnualClosingAnnexDocument } from '@/components/financial/GobAnnualClosingAnnexDocument'

interface GobAnnualClosingReportProps {
  accounts: BankAccount[]
  transactions: Transaction[]
}

export function GobAnnualClosingReport({
  accounts,
  transactions,
}: GobAnnualClosingReportProps) {
  const officialPrintRef = useRef<HTMLDivElement>(null)
  const annexPrintRef = useRef<HTMLDivElement>(null)
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)
  const [showAnnex, setShowAnnex] = useState(false)
  const {
    loading,
    schedules,
    contributions,
    brotherNames,
    ceremonyPlans,
    positions,
  } = useGobAnnualClosingData()

  const yearOptions = useMemo(() => {
    const startYear = Math.min(GOB_ANNUAL_CLOSING_DEFAULT_YEAR, currentYear)
    const years: number[] = []
    for (let value = startYear; value <= currentYear; value += 1) {
      years.push(value)
    }
    return years
  }, [currentYear])

  const report = useMemo(
    () =>
      buildGobAnnualClosingReport({
        year,
        generatedAt: new Date(),
        accounts,
        transactions,
        schedules,
        contributions,
        ceremonyPlans,
        positions,
      }),
    [
      year,
      accounts,
      transactions,
      schedules,
      contributions,
      ceremonyPlans,
      positions,
    ],
  )

  const annex = useMemo(
    () =>
      buildGobTreasuryAnnex({
        year,
        contributions,
        brotherNames,
        ceremonyPlans,
      }),
    [year, contributions, brotherNames, ceremonyPlans],
  )

  const handlePrintOfficial = usePrintReport({
    contentRef: officialPrintRef,
    documentTitle: `Fechamento_Anual_GOB_${year}`,
    pageStyle: MEMBERSHIP_PRINT_STYLE,
    successDescription:
      'Use "Salvar como PDF" na janela de impressão para gerar o arquivo.',
    errorDescription: 'Não foi possível exportar o fechamento anual.',
  })

  const handlePrintAnnex = usePrintReport({
    contentRef: annexPrintRef,
    documentTitle: `Anexo_Interno_Tesouraria_${year}`,
    pageStyle: MEMBERSHIP_PRINT_STYLE_LANDSCAPE,
    successDescription:
      'Anexo interno. Não envie este arquivo ao GOB.',
    errorDescription: 'Não foi possível exportar o anexo interno.',
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Carregando fechamento anual...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col gap-4 rounded-lg border bg-card p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Label htmlFor="gob-closing-year">Exercício</Label>
            <Select
              value={String(year)}
              onValueChange={(value) => setYear(Number(value))}
            >
              <SelectTrigger id="gob-closing-year" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Dossiê para Secretaria e GOB, com totais sem nomes. Os relatórios
              nominativos da Tesouraria permanecem na aba Mensalidades.
            </p>
          </div>
          <Button
            onClick={() => handlePrintOfficial()}
            variant="outline"
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Imprimir dossiê GOB
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              id="gob-closing-annex"
              checked={showAnnex}
              onCheckedChange={(checked) => setShowAnnex(checked === true)}
            />
            <Label htmlFor="gob-closing-annex" className="text-sm font-normal">
              Mostrar anexo interno da Tesouraria (com nomes)
            </Label>
          </div>
          {showAnnex ? (
            <Button
              onClick={() => handlePrintAnnex()}
              variant="outline"
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Imprimir anexo interno
            </Button>
          ) : null}
        </div>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-4">
          <div id="gob-annual-closing-container" ref={officialPrintRef}>
            <GobAnnualClosingDocument data={report} />
          </div>
        </CardContent>
      </Card>

      {showAnnex ? (
        <Card>
          <CardContent className="overflow-x-auto p-4">
            <div id="gob-annual-closing-annex-container" ref={annexPrintRef}>
              <GobAnnualClosingAnnexDocument year={year} data={annex} />
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}
