import { formatCurrencyBRL } from '@/lib/format-utils'
import type {
  GobAccountClosingRow,
  GobCashSection,
  GobCategoryTotal,
} from '@/lib/gob-annual-closing'

export function GobAmountTable({
  rows,
}: {
  rows: { label: string; value: string; strong?: boolean; tone?: 'credit' | 'debit' }[]
}) {
  return (
    <div className="balancete-table-wrap">
      <table className="balancete-table balancete-table-compact">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td
                className={`balancete-num ${row.strong ? 'balancete-strong' : ''} ${
                  row.tone === 'credit'
                    ? 'balancete-credit'
                    : row.tone === 'debit'
                      ? 'balancete-debit'
                      : ''
                }`}
              >
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function GobCategoryTable({
  title,
  items,
  emptyMessage,
}: {
  title: string
  items: GobCategoryTotal[]
  emptyMessage: string
}) {
  return (
    <div>
      <h4 className="balancete-subsection-title">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm">{emptyMessage}</p>
      ) : (
        <div className="balancete-table-wrap">
          <table className="balancete-table balancete-table-compact">
            <thead>
              <tr>
                <th>Categoria</th>
                <th className="balancete-num">Valor</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.category}>
                  <td>{item.category}</td>
                  <td className="balancete-num">{formatCurrencyBRL(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function GobAccountTable({
  rows,
  totals,
}: {
  rows: GobAccountClosingRow[]
  totals: GobAccountClosingRow
}) {
  return (
    <div className="balancete-table-wrap">
      <table className="balancete-table balancete-table-compact">
        <thead>
          <tr>
            <th>Conta</th>
            <th className="balancete-num">Saldo inicial</th>
            <th className="balancete-num">Receitas</th>
            <th className="balancete-num">Despesas</th>
            <th className="balancete-num">Saldo final</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.accountId}>
              <td>{row.accountName}</td>
              <td className="balancete-num">{formatCurrencyBRL(row.openingBalance)}</td>
              <td className="balancete-num">{formatCurrencyBRL(row.periodIncome)}</td>
              <td className="balancete-num">{formatCurrencyBRL(row.periodExpense)}</td>
              <td className="balancete-num">{formatCurrencyBRL(row.closingBalance)}</td>
            </tr>
          ))}
          <tr>
            <td className="balancete-strong">{totals.accountName}</td>
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(totals.openingBalance)}
            </td>
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(totals.periodIncome)}
            </td>
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(totals.periodExpense)}
            </td>
            <td className="balancete-num balancete-strong">
              {formatCurrencyBRL(totals.closingBalance)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function GobCashSummaryRows(section: GobCashSection) {
  return [
    {
      label: 'Receitas',
      value: formatCurrencyBRL(section.income),
      tone: 'credit' as const,
    },
    {
      label: 'Despesas',
      value: formatCurrencyBRL(section.expense),
      tone: 'debit' as const,
    },
    {
      label: 'Resultado',
      value: formatCurrencyBRL(section.net),
      strong: true,
    },
  ]
}
