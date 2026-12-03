import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Tabs, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import { ScrollableTabsList } from '@/components/ui/scrollable-tabs-list'
import { useModuleActivation } from '@/hooks/use-module-activation'
import useFinancialStore from '@/stores/useFinancialStore'
import useAuthStore from '@/stores/useAuthStore'
import { useAgapeClosingPermissions } from '@/hooks/use-agape-closing-permissions'
import { useTempleSalesPermissions } from '@/hooks/use-temple-sales-permissions'
import { usePositionsReady } from '@/hooks/use-positions-ready'
import { DashboardModuleLoader } from '@/components/DashboardModuleLoader'
import { Navigate } from 'react-router-dom'
import { isMasterAdminEmail } from '@/config/master-admin'

const FinancialOverview = lazy(() =>
  import('@/components/financial/FinancialOverview').then((m) => ({
    default: m.FinancialOverview,
  })),
)
const BankAccounts = lazy(() =>
  import('@/components/financial/BankAccounts').then((m) => ({
    default: m.BankAccounts,
  })),
)
const CashFlowReport = lazy(() =>
  import('@/components/financial/CashFlowReport').then((m) => ({
    default: m.CashFlowReport,
  })),
)
const IncomeList = lazy(() =>
  import('@/components/financial/IncomeList').then((m) => ({
    default: m.IncomeList,
  })),
)
const PayablesPanel = lazy(() =>
  import('@/components/financial/PayablesPanel').then((m) => ({
    default: m.PayablesPanel,
  })),
)
const ExpenseList = lazy(() =>
  import('@/components/financial/ExpenseList').then((m) => ({
    default: m.ExpenseList,
  })),
)
const CharityCollection = lazy(() =>
  import('@/components/financial/CharityCollection').then((m) => ({
    default: m.CharityCollection,
  })),
)
const AgapeClosing = lazy(() =>
  import('@/components/financial/AgapeClosing').then((m) => ({
    default: m.AgapeClosing,
  })),
)
const TempleSalesPanel = lazy(() =>
  import('@/components/financial/TempleSalesPanel').then((m) => ({
    default: m.TempleSalesPanel,
  })),
)
const MembershipPayments = lazy(() =>
  import('@/components/financial/MembershipPayments').then((m) => ({
    default: m.MembershipPayments,
  })),
)
const BudgetsAndGoals = lazy(() =>
  import('@/components/financial/BudgetsAndGoals').then((m) => ({
    default: m.BudgetsAndGoals,
  })),
)
const FinancialPlanningPanel = lazy(() =>
  import('@/components/financial/FinancialPlanningPanel').then((m) => ({
    default: m.FinancialPlanningPanel,
  })),
)
const FinancialReports = lazy(() =>
  import('@/components/financial/FinancialReports').then((m) => ({
    default: m.FinancialReports,
  })),
)
const FinancialLodgePresentation = lazy(() =>
  import('@/components/financial/FinancialLodgePresentation').then((m) => ({
    default: m.FinancialLodgePresentation,
  })),
)
const CategoryList = lazy(() =>
  import('@/components/financial/CategoryList').then((m) => ({
    default: m.CategoryList,
  })),
)
const FinancialSettingsPanel = lazy(() =>
  import('@/components/financial/FinancialSettingsPanel').then((m) => ({
    default: m.FinancialSettingsPanel,
  })),
)
const FinancialWhatsAppPanel = lazy(() =>
  import('@/components/financial/FinancialWhatsAppPanel').then((m) => ({
    default: m.FinancialWhatsAppPanel,
  })),
)

const FINANCIAL_TABS = [
  { value: 'overview', label: 'Dashboard' },
  { value: 'bank-accounts', label: 'Contas Bancárias' },
  { value: 'cash-flow', label: 'Fluxo de Caixa' },
  { value: 'income', label: 'Receitas' },
  { value: 'payables', label: 'Contas a pagar' },
  { value: 'expenses', label: 'Despesas' },
  { value: 'charity', label: 'Tronco de Beneficência' },
  { value: 'agape', label: 'Fechamento Ágape' },
  { value: 'temple-sales', label: 'Vendas do Templo' },
  { value: 'contributions', label: 'Mensalidades' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'budgets', label: 'Metas e Orçamentos' },
  { value: 'planning', label: 'Planejamento' },
  { value: 'reports', label: 'Relatório' },
  { value: 'presentation', label: 'Apresentação' },
  { value: 'categories', label: 'Categorias' },
  { value: 'settings', label: 'Configurações' },
] as const

type FinancialTabValue = (typeof FINANCIAL_TABS)[number]['value']

const FINANCIAL_EXTENDED_TABS = new Set<FinancialTabValue>([
  'contributions',
  'budgets',
])

function FinancialTabPanel({
  active,
  children,
}: {
  active: boolean
  children: ReactNode
}) {
  if (!active) return null
  return <Suspense fallback={<DashboardModuleLoader />}>{children}</Suspense>
}

export default function Financial() {
  const user = useAuthStore((s) => s.user)
  const positionsReady = usePositionsReady()
  const hydrateModule = useFinancialStore((s) => s.hydrateModule)
  const hydrateFinancialExtended = useFinancialStore((s) => s.hydrateFinancialExtended)
  const { canManageAgapeClosing, canAccessFullFinancial } =
    useAgapeClosingPermissions()
  const { canManageTempleSales } = useTempleSalesPermissions()
  const [activeTab, setActiveTab] = useState<FinancialTabValue>('overview')

  const isAdministration =
    Boolean(user) &&
    (isMasterAdminEmail(user?.email) ||
      user?.role === 'admin' ||
      user?.role === 'editor')

  useModuleActivation(
    '/dashboard/financial',
    () => {
      if (!canAccessFullFinancial && !isAdministration) return
      void hydrateModule().catch(() => {
        useFinancialStore.getState().resetLoadingFlags()
      })
    },
    { refreshOnVisible: true, visibilityRefreshTtlMs: 3 * 60 * 1000 },
  )

  // Quando cargos carregam e liberam financeiro completo, hidrata se ainda não rodou.
  useEffect(() => {
    if (!canAccessFullFinancial && !isAdministration) return
    void hydrateModule().catch(() => {
      useFinancialStore.getState().resetLoadingFlags()
    })
  }, [canAccessFullFinancial, isAdministration, hydrateModule])

  useEffect(() => {
    if (!FINANCIAL_EXTENDED_TABS.has(activeTab)) return
    void hydrateFinancialExtended().catch(() => {
      useFinancialStore.getState().resetLoadingFlags()
    })
  }, [activeTab, hydrateFinancialExtended])

  const visibleTabs = useMemo(() => {
    if (canAccessFullFinancial || isAdministration) return FINANCIAL_TABS
    const limited: FinancialTabValue[] = []
    if (canManageAgapeClosing) limited.push('agape')
    if (canManageTempleSales) limited.push('temple-sales')
    return FINANCIAL_TABS.filter((tab) => limited.includes(tab.value))
  }, [
    canAccessFullFinancial,
    canManageAgapeClosing,
    canManageTempleSales,
    isAdministration,
  ])

  useEffect(() => {
    if (visibleTabs.length === 0) return
    const isCurrentVisible = visibleTabs.some((tab) => tab.value === activeTab)
    if (!isCurrentVisible) {
      setActiveTab(visibleTabs[0].value)
    }
  }, [visibleTabs, activeTab])

  // Admin/editor não dependem de cargos para entrar — evita tela presa no fetch de positions
  if (!positionsReady && !isAdministration) {
    return <DashboardModuleLoader />
  }

  if (
    !canManageAgapeClosing &&
    !canManageTempleSales &&
    !isAdministration
  ) {
    return <Navigate to="/access-denied" replace />
  }

  const limitedOnly =
    !canAccessFullFinancial && !isAdministration
  const pageTitle = limitedOnly
    ? visibleTabs.length === 1 && visibleTabs[0].value === 'agape'
      ? 'Fechamento do Ágape'
      : visibleTabs.length === 1 && visibleTabs[0].value === 'temple-sales'
        ? 'Vendas do Templo'
        : 'Financeiro (módulos)'
    : 'Financeiro'
  const pageDescription = limitedOnly
    ? visibleTabs.length === 1 && visibleTabs[0].value === 'agape'
      ? 'Controle mensal dos consumos e pagamentos do ágape.'
      : visibleTabs.length === 1 && visibleTabs[0].value === 'temple-sales'
        ? 'Controle de vendas por irmão, à vista ou a prazo, com vínculo ao caixa.'
        : 'Acesso aos módulos liberados pelo seu cargo.'
    : 'Controle de receitas, despesas, fluxo de caixa e gestão bancária.'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{pageTitle}</h2>
        <p className="text-muted-foreground">{pageDescription}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as FinancialTabValue)}
        className="space-y-4"
      >
        {visibleTabs.length > 1 && (
          <ScrollableTabsList>
            {visibleTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </ScrollableTabsList>
        )}

        <TabsContent value="overview">
          <FinancialTabPanel active={activeTab === 'overview'}>
            <FinancialOverview />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="bank-accounts">
          <FinancialTabPanel active={activeTab === 'bank-accounts'}>
            <BankAccounts />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="cash-flow">
          <FinancialTabPanel active={activeTab === 'cash-flow'}>
            <CashFlowReport />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="income">
          <FinancialTabPanel active={activeTab === 'income'}>
            <IncomeList />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="payables">
          <FinancialTabPanel active={activeTab === 'payables'}>
            <PayablesPanel />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="expenses">
          <FinancialTabPanel active={activeTab === 'expenses'}>
            <ExpenseList />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="charity">
          <FinancialTabPanel active={activeTab === 'charity'}>
            <CharityCollection />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="agape">
          <FinancialTabPanel active={activeTab === 'agape'}>
            <AgapeClosing />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="temple-sales">
          <FinancialTabPanel active={activeTab === 'temple-sales'}>
            <TempleSalesPanel />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="contributions">
          <FinancialTabPanel active={activeTab === 'contributions'}>
            <MembershipPayments />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="whatsapp">
          <FinancialTabPanel active={activeTab === 'whatsapp'}>
            <FinancialWhatsAppPanel />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="budgets">
          <FinancialTabPanel active={activeTab === 'budgets'}>
            <BudgetsAndGoals />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="planning">
          <FinancialTabPanel active={activeTab === 'planning'}>
            <FinancialPlanningPanel />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="reports">
          <FinancialTabPanel active={activeTab === 'reports'}>
            <FinancialReports />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="presentation">
          <FinancialTabPanel active={activeTab === 'presentation'}>
            <FinancialLodgePresentation />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="categories">
          <FinancialTabPanel active={activeTab === 'categories'}>
            <CategoryList />
          </FinancialTabPanel>
        </TabsContent>

        <TabsContent value="settings">
          <FinancialTabPanel active={activeTab === 'settings'}>
            <FinancialSettingsPanel />
          </FinancialTabPanel>
        </TabsContent>
      </Tabs>
    </div>
  )
}
