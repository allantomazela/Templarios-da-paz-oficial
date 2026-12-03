import {
  inferMembershipSituation,
  type MembershipSituation,
} from '@/lib/brother-membership-situation'
import { fetchMembershipFeeSettings } from '@/lib/contribution-fee-settings'
import { fetchContributionsForProfile } from '@/lib/contribution-queries'
import { getOpenBalanceEntries } from '@/lib/membership-open-paid-report'
import { buildMembershipScheduleForBrother } from '@/lib/membership-schedule'
import { supabase } from '@/lib/supabase/client'
import {
  buildWhatsAppOpenDuesSuggestion,
  type WhatsAppOpenDuesSuggestion,
} from '@/lib/whatsapp-open-dues'

interface BrotherScheduleContext {
  fullName: string | null
  createdAt: string | null
  membershipSituation: ReturnType<typeof inferMembershipSituation>
  membershipDuesStartDate: string | null
}

async function fetchBrotherScheduleContext(
  profileId: string,
): Promise<BrotherScheduleContext | null> {
  const [{ data: profile, error: profileError }, { data: brother, error: brotherError }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, created_at')
        .eq('id', profileId)
        .maybeSingle(),
      supabase
        .from('brothers')
        .select(
          'status, regular_status, membership_situation, membership_dues_start_date',
        )
        .eq('profile_id', profileId)
        .maybeSingle(),
    ])

  if (profileError) {
    throw new Error(
      profileError.message || 'Não foi possível carregar o irmão.',
    )
  }
  if (brotherError) {
    throw new Error(
      brotherError.message || 'Não foi possível carregar o cadastro.',
    )
  }
  if (!profile) return null

  return {
    fullName: profile.full_name ?? null,
    createdAt: profile.created_at ?? null,
    membershipSituation: inferMembershipSituation({
      status: (brother?.status as 'Ativo' | 'Inativo') || 'Ativo',
      regularStatus: brother?.regular_status
        ? String(brother.regular_status)
        : undefined,
      membershipSituation: brother?.membership_situation
        ? (String(brother.membership_situation) as MembershipSituation)
        : undefined,
    }),
    membershipDuesStartDate: brother?.membership_dues_start_date
      ? String(brother.membership_dues_start_date)
      : null,
  }
}

/**
 * Sugere competência/valor do WhatsApp a partir do cronograma de mensalidades.
 * Apenas SELECT + cálculo puro — não grava contribuições.
 */
export async function fetchWhatsAppOpenDuesSuggestion(
  profileId: string,
): Promise<WhatsAppOpenDuesSuggestion | null> {
  const [contributions, feeSettings, context] = await Promise.all([
    fetchContributionsForProfile(profileId),
    fetchMembershipFeeSettings(),
    fetchBrotherScheduleContext(profileId),
  ])

  if (!context) return null

  const schedule = buildMembershipScheduleForBrother(
    profileId,
    context.fullName?.trim() || 'Sem nome',
    contributions,
    feeSettings,
    context.createdAt,
    context.membershipSituation,
    context.membershipDuesStartDate,
  )

  return buildWhatsAppOpenDuesSuggestion(getOpenBalanceEntries(schedule))
}
