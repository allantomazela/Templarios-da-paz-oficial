import type { BankAccount, Transaction } from '@/lib/data'
import {
  computeAccountBalance,
  computeGlobalBalance,
} from '@/lib/financial-balance-math'
import {
  filterTransactionsInPeriod,
  filterTransactionsOnOrBeforePeriodEnd,
  isTransactionBeforePeriod,
  type CashFlowPeriod,
} from '@/lib/cash-flow'
import { isTreasuryTransaction } from '@/lib/transaction-control-only'
import { TRONCO_CATEGORY_NAME } from '@/lib/gob-annual-closing-constants'

export interface GobCategoryTotal {
  category: string
  amount: number
}

export interface GobAccountClosingRow {
  accountId: string
  accountName: string
  openingBalance: number
  periodIncome: number
  periodExpense: number
  closingBalance: number
}

export interface GobCashSection {
  income: number
  expense: number
  net: number
  incomeByCategory: GobCategoryTotal[]
  expenseByCategory: GobCategoryTotal[]
}

export function isTroncoTransaction(
  transaction: Pick<Transaction, 'category'>,
): boolean {
  return transaction.category.trim() === TRONCO_CATEGORY_NAME
}

export function filterTreasuryTransactions(
  transactions: Transaction[],
): Transaction[] {
  return transactions.filter((transaction) => isTreasuryTransaction(transaction))
}

export function splitOrdinaryAndTronco(transactions: Transaction[]): {
  ordinary: Transaction[]
  tronco: Transaction[]
} {
  const ordinary: Transaction[] = []
  const tronco: Transaction[] = []

  for (const transaction of transactions) {
    if (isTroncoTransaction(transaction)) tronco.push(transaction)
    else ordinary.push(transaction)
  }

  return { ordinary, tronco }
}

export function sumTransactionsByType(
  transactions: Transaction[],
  type: Transaction['type'],
): number {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce((sum, transaction) => sum + transaction.amount, 0)
}

export function buildCategoryTotals(
  transactions: Transaction[],
  type: Transaction['type'],
): GobCategoryTotal[] {
  const totals = new Map<string, number>()

  for (const transaction of transactions) {
    if (transaction.type !== type) continue
    const category = transaction.category.trim() || 'Sem categoria'
    totals.set(category, (totals.get(category) ?? 0) + transaction.amount)
  }

  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort(
      (left, right) =>
        right.amount - left.amount ||
        left.category.localeCompare(right.category, 'pt-BR'),
    )
}

export function buildCashSection(transactions: Transaction[]): GobCashSection {
  const income = sumTransactionsByType(transactions, 'Receita')
  const expense = sumTransactionsByType(transactions, 'Despesa')

  return {
    income,
    expense,
    net: income - expense,
    incomeByCategory: buildCategoryTotals(transactions, 'Receita'),
    expenseByCategory: buildCategoryTotals(transactions, 'Despesa'),
  }
}

export function findFirstTreasuryDate(transactions: Transaction[]): string | null {
  const dates = filterTreasuryTransactions(transactions)
    .map((transaction) => transaction.date)
    .filter(Boolean)
    .sort()

  return dates[0] ?? null
}

export function buildAccountClosingRows(
  accounts: BankAccount[],
  allTransactions: Transaction[],
  period: CashFlowPeriod,
): GobAccountClosingRow[] {
  const treasuryTransactions = filterTreasuryTransactions(allTransactions)

  return accounts.map((account) => {
    const beforePeriod = treasuryTransactions.filter((transaction) =>
      isTransactionBeforePeriod(transaction.date, period.start),
    )
    const inPeriod = filterTransactionsInPeriod(
      treasuryTransactions,
      period,
      account.id,
    )
    const untilPeriodEnd = filterTransactionsOnOrBeforePeriodEnd(
      treasuryTransactions,
      period,
    )

    return {
      accountId: account.id,
      accountName: account.name,
      openingBalance: computeAccountBalance(
        account.initialBalance,
        account.id,
        beforePeriod,
      ),
      periodIncome: sumTransactionsByType(inPeriod, 'Receita'),
      periodExpense: sumTransactionsByType(inPeriod, 'Despesa'),
      closingBalance: computeAccountBalance(
        account.initialBalance,
        account.id,
        untilPeriodEnd,
      ),
    }
  })
}

export function sumAccountClosingRows(rows: GobAccountClosingRow[]): GobAccountClosingRow {
  return rows.reduce<GobAccountClosingRow>(
    (accumulator, row) => ({
      accountId: 'total',
      accountName: 'TOTAL GERAL',
      openingBalance: accumulator.openingBalance + row.openingBalance,
      periodIncome: accumulator.periodIncome + row.periodIncome,
      periodExpense: accumulator.periodExpense + row.periodExpense,
      closingBalance: accumulator.closingBalance + row.closingBalance,
    }),
    {
      accountId: 'total',
      accountName: 'TOTAL GERAL',
      openingBalance: 0,
      periodIncome: 0,
      periodExpense: 0,
      closingBalance: 0,
    },
  )
}

export function computePeriodEndCashBalance(
  accounts: BankAccount[],
  allTransactions: Transaction[],
  period: CashFlowPeriod,
): number {
  return computeGlobalBalance(
    accounts,
    filterTreasuryTransactions(
      filterTransactionsOnOrBeforePeriodEnd(allTransactions, period),
    ),
  )
}
