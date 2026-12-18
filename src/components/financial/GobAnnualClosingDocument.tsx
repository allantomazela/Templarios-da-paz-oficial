import { ReportHeader } from '@/components/reports/ReportHeader'
import { formatCurrencyBRL, formatDateBR } from '@/lib/format-utils'
import type { GobAnnualClosingReport } from '@/lib/gob-annual-closing'
import {
  GobAccountTable,
  GobAmountTable,
  GobCashSummaryRows,
  GobCategoryTable,
} from '@/components/financial/GobAnnualClosingTables'

interface GobAnnualClosingDocumentProps {
  data: GobAnnualClosingReport
}

export function GobAnnualClosingDocument({ data }: GobAnnualClosingDocumentProps) {
  const statusLabel = data.isPartialYear
    ? `Posição parcial em ${formatDateBR(data.generatedAt)}`
    : 'Exercício encerrado'

  return (
    <div className="balancete-document financial-summary-print-document w-full min-w-0 bg-white p-4 text-black print:p-0">
      <ReportHeader
        title={`Fechamento Anual GOB ${data.year}`}
        subtitle={data.periodLabel}
        description={statusLabel}
      />

      <section className="balancete-section">
        <h3 className="balancete-section-title">1. Identificação e alcance</h3>
        <GobAmountTable
          rows={[
            { label: 'Exercício civil', value: String(data.year) },
            { label: 'Situação', value: statusLabel },
            {
              label: 'Primeiro lançamento da tesouraria digital',
              value: data.firstTreasuryDate
                ? formatDateBR(data.firstTreasuryDate)
                : 'Sem lançamentos',
            },
            {
              label: 'Saldo consolidado das contas no fim do período',
              value: formatCurrencyBRL(data.cashAtPeriodEnd),
              strong: true,
            },
          ]}
        />
        <p className="mt-2 text-sm">
          Documento para Secretaria e prestação de contas. Mensalidades e taxas
          aparecem só em totais, sem identificação de irmãos. Os saldos bancários
          incluem todos os recursos das contas, inclusive o Tronco quando ele
          transita pelas mesmas contas do caixa ordinário.
        </p>
        {data.hasIncompleteCoverage ? (
          <p className="mt-2 text-sm">
            A tesouraria digital não cobre o exercício inteiro. Meses anteriores
            ao primeiro lançamento devem ser conferidos com o controle do
            contador e os extratos bancários.
          </p>
        ) : null}
        {data.membershipTrackingNote ? (
          <p className="mt-2 text-sm">{data.membershipTrackingNote}</p>
        ) : null}
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">
          2. Contas bancárias (movimento total, inclusive tronco)
        </h3>
        <GobAccountTable rows={data.accounts} totals={data.accountTotals} />
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">3. Caixa ordinário</h3>
        <GobAmountTable rows={GobCashSummaryRows(data.ordinaryCash)} />
        <div className="balancete-categories-grid mt-3">
          <GobCategoryTable
            title="Receitas do caixa ordinário"
            items={data.ordinaryCash.incomeByCategory}
            emptyMessage="Nenhuma receita ordinária no exercício."
          />
          <GobCategoryTable
            title="Despesas do caixa ordinário"
            items={data.ordinaryCash.expenseByCategory}
            emptyMessage="Nenhuma despesa ordinária no exercício."
          />
        </div>
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">4. Mensalidades (totais, sem nomes)</h3>
        <GobAmountTable
          rows={[
            {
              label: 'Recebido no caixa (categoria Mensalidade)',
              value: formatCurrencyBRL(data.membershipCashInTreasury),
              tone: 'credit',
            },
            {
              label: 'Quitações lançadas na tesouraria (data de pagamento)',
              value: `${data.membershipCashReceived.paidCount} · ${formatCurrencyBRL(data.membershipCashReceived.paidAmount)}`,
            },
            {
              label: 'Mensalidades quitadas no cronograma (competência)',
              value: `${data.membership.paidMonthCount} · ${formatCurrencyBRL(data.membership.paidAmount)}`,
            },
            {
              label: 'Irmãos no cronograma do exercício',
              value: String(data.membership.brothersWithSchedule),
            },
            { label: 'Em dia', value: String(data.membership.upToDateCount) },
            {
              label: 'Com pendência a vencer',
              value: String(data.membership.pendingBrotherCount),
            },
            {
              label: 'Em atraso',
              value: `${data.membership.overdueBrotherCount} irmão(s) · ${data.membership.overdueMonthCount} mês(es) · ${formatCurrencyBRL(data.membership.overdueAmount)}`,
              tone: 'debit',
            },
            {
              label: 'Prioridade de tesouraria (3+ meses)',
              value: String(data.membership.escalationCount),
            },
          ]}
        />
        <p className="mt-2 text-sm">
          O caixa registra a categoria Mensalidade. As quitações seguem a data
          de pagamento. O cronograma segue a competência do mês. Diferenças
          entre esses totais devem ser conferidas pela Tesouraria no anexo
          interno.
        </p>
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">5. Taxas de grau (totais, sem nomes)</h3>
        <GobAmountTable
          rows={[
            {
              label: 'Recebido no caixa (Iniciação, Elevação e Exaltação)',
              value: formatCurrencyBRL(data.degreeFees.cashTotal),
              tone: 'credit',
            },
            {
              label: 'Planos no exercício',
              value: String(data.degreeFees.plansCount),
            },
            {
              label: 'Planos em aberto',
              value: String(data.degreeFees.openPlansCount),
            },
            {
              label: 'Saldo a receber dos planos',
              value: formatCurrencyBRL(data.degreeFees.remainingAmount),
            },
          ]}
        />
        <div className="mt-3">
          <GobCategoryTable
            title="Receitas de grau no caixa"
            items={data.degreeFees.cashByCategory}
            emptyMessage="Nenhuma taxa de grau no caixa deste exercício."
          />
        </div>
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">6. Tronco de Beneficência</h3>
        <p className="mb-2 text-sm">
          Seção própria. Os valores abaixo não entram no resultado do caixa
          ordinário.
        </p>
        <GobAmountTable rows={GobCashSummaryRows(data.tronco)} />
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">7. Assinaturas</h3>
        <p className="mb-4 text-sm">
          A Comissão de Finanças registra o parecer neste fechamento. Os nomes
          abaixo identificam apenas os cargos responsáveis pela prestação de
          contas.
        </p>
        <div className="grid gap-8 sm:grid-cols-2">
          {data.officers.map((officer) => (
            <SignatureLine
              key={officer.roleLabel}
              roleLabel={officer.roleLabel}
              holderName={officer.holderName}
            />
          ))}
          <SignatureLine roleLabel="Comissão de Finanças" holderName={null} />
        </div>
      </section>
    </div>
  )
}

function SignatureLine({
  roleLabel,
  holderName,
}: {
  roleLabel: string
  holderName: string | null
}) {
  return (
    <div className="pt-8 text-center text-sm">
      <div className="mx-auto mb-2 w-56 border-t border-black" />
      <p className="font-semibold">{roleLabel}</p>
      <p>{holderName || 'Nome e assinatura'}</p>
    </div>
  )
}
