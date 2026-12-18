import { ReportHeader } from '@/components/reports/ReportHeader'
import { formatCurrencyBRL } from '@/lib/format-utils'
import type { GobTreasuryAnnex } from '@/lib/gob-annual-closing-annex'

const MONTH_LABELS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
]

interface GobAnnualClosingAnnexDocumentProps {
  year: number
  data: GobTreasuryAnnex
}

export function GobAnnualClosingAnnexDocument({
  year,
  data,
}: GobAnnualClosingAnnexDocumentProps) {
  return (
    <div className="balancete-document financial-summary-print-document w-full min-w-0 bg-white p-4 text-black print:p-0">
      <ReportHeader
        title={`Anexo interno da Tesouraria ${year}`}
        subtitle="Uso interno — não enviar ao GOB"
        description="Conferência nominativa com o controle do contador"
      />

      <p className="mb-3 text-sm">
        Este anexo identifica irmãos e valores. Serve só para a Tesouraria
        conferir o fechamento. O dossiê oficial da Secretaria permanece sem
        nomes. Os meses seguem a data de pagamento.
      </p>

      <section className="balancete-section">
        <h3 className="balancete-section-title">Mensalidades por irmão</h3>
        {data.membership.rows.length === 0 ? (
          <p className="text-sm">Nenhuma mensalidade paga neste exercício.</p>
        ) : (
          <MembershipAnnexTable data={data.membership} />
        )}
      </section>

      <section className="balancete-section">
        <h3 className="balancete-section-title">Taxas de grau por irmão</h3>
        {data.degreeFees.length === 0 ? (
          <p className="text-sm">Nenhuma taxa de grau neste exercício.</p>
        ) : (
          <DegreeAnnexTable
            rows={data.degreeFees}
            paidTotal={data.degreePaidTotal}
          />
        )}
      </section>
    </div>
  )
}

function MembershipAnnexTable({
  data,
}: {
  data: GobTreasuryAnnex['membership']
}) {
  return (
    <div className="balancete-table-wrap">
      <table className="balancete-table balancete-table-compact">
        <thead>
          <tr>
            <th>Irmão</th>
            {MONTH_LABELS.map((label) => (
              <th key={label} className="balancete-num">
                {label}
              </th>
            ))}
            <th className="balancete-num">Total</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.brotherId}>
              <td>{row.brotherName}</td>
              {row.monthAmounts.map((amount, index) => (
                <td key={`${row.brotherId}-${index}`} className="balancete-num">
                  {amount ? formatCurrencyBRL(amount) : '—'}
                </td>
              ))}
              <td className="balancete-num balancete-strong">
                {formatCurrencyBRL(row.total)}
              </td>
            </tr>
          ))}
          <tr>
            <td className="balancete-strong">Total</td>
            {data.monthTotals.map((amount, index) => (
              <td key={`total-${index}`} className="balancete-num balancete-strong">
                {formatCurrencyBRL(amount)}
              </td>
            ))}
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(data.grandTotal)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function DegreeAnnexTable({
  rows,
  paidTotal,
}: {
  rows: GobTreasuryAnnex['degreeFees']
  paidTotal: number
}) {
  return (
    <div className="balancete-table-wrap">
      <table className="balancete-table balancete-table-compact">
        <thead>
          <tr>
            <th>Irmão</th>
            <th>Taxa</th>
            <th className="balancete-num">Pago no exercício</th>
            <th className="balancete-num">Saldo a receber</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.brotherName}-${row.typeLabel}`}>
              <td>{row.brotherName}</td>
              <td>{row.typeLabel}</td>
              <td className="balancete-num">{formatCurrencyBRL(row.paidInYear)}</td>
              <td className="balancete-num">
                {formatCurrencyBRL(row.remainingAmount)}
              </td>
            </tr>
          ))}
          <tr>
            <td className="balancete-strong" colSpan={2}>
              Total pago no exercício
            </td>
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(paidTotal)}
            </td>
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  )
}
