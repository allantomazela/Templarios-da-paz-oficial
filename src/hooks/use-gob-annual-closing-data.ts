import { useEffect, useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { logError } from '@/lib/logger'
import {
  fetchApprovedBrothers,
  fetchContributionsWithProfiles,
  fetchMembershipFeeSettings,
} from '@/lib/contribution-payments'
import { fetchCeremonyPaymentPlans } from '@/lib/ceremony-payments'
import { buildAllMembershipSchedules } from '@/lib/membership-schedule'
import { useLodgePositionsStore } from '@/stores/useLodgePositionsStore'

export function useGobAnnualClosingData() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [schedules, setSchedules] = useState<
    ReturnType<typeof buildAllMembershipSchedules>
  >([])
  const [contributions, setContributions] = useState<
    Awaited<ReturnType<typeof fetchContributionsWithProfiles>>['contributions']
  >([])
  const [brotherNames, setBrotherNames] = useState<Record<string, string>>({})
  const [ceremonyPlans, setCeremonyPlans] = useState<
    Awaited<ReturnType<typeof fetchCeremonyPaymentPlans>>
  >([])

  const positions = useLodgePositionsStore((state) => state.positions)
  const fetchPositions = useLodgePositionsStore((state) => state.fetchPositions)

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      setLoading(true)
      try {
        const [contribResult, brothers, feeSettings, plans] = await Promise.all([
          fetchContributionsWithProfiles(),
          fetchApprovedBrothers(),
          fetchMembershipFeeSettings(),
          fetchCeremonyPaymentPlans(),
          fetchPositions(),
        ])

        if (!isMounted) return

        setContributions(contribResult.contributions)
        setBrotherNames(contribResult.brotherNames)
        setCeremonyPlans(plans)
        setSchedules(
          buildAllMembershipSchedules(
            contribResult.contributions,
            brothers,
            contribResult.brotherNames,
            feeSettings,
          ),
        )
      } catch (error) {
        logError('Error loading GOB annual closing', error)
        toast({
          title: 'Erro',
          description: 'Falha ao carregar o fechamento anual.',
          variant: 'destructive',
        })
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    void load()
    return () => {
      isMounted = false
    }
  }, [fetchPositions, toast])

  return {
    loading,
    schedules,
    contributions,
    brotherNames,
    ceremonyPlans,
    positions,
  }
}
