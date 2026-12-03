import { supabase } from '@/lib/supabase/client'
import { sortBrothersAlphabetically } from '@/lib/contribution-brothers'
import { formatPhone } from '@/lib/format-utils'

export interface WhatsAppBrotherContact {
  id: string
  full_name: string | null
  phone: string
  phoneDisplay: string
}

/** Lista irmãos aprovados com telefone da secretaria, quando disponível. */
export async function listWhatsAppBrotherContacts(): Promise<
  WhatsAppBrotherContact[]
> {
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('status', 'approved')
    .order('full_name', { ascending: true })

  if (profilesError) {
    throw new Error(
      profilesError.message || 'Não foi possível carregar os irmãos.',
    )
  }

  const approved = (profiles ?? []) as Array<{
    id: string
    full_name: string | null
  }>
  if (approved.length === 0) return []

  const ids = approved.map((row) => row.id)
  const { data: brothers, error: brothersError } = await supabase
    .from('brothers')
    .select('profile_id, phone, email')
    .in('profile_id', ids)

  if (brothersError) {
    throw new Error(
      brothersError.message || 'Não foi possível carregar os telefones.',
    )
  }

  const phoneByProfile = new Map<string, string>()
  for (const row of (brothers ?? []) as Array<{
    profile_id: string | null
    phone: string | null
  }>) {
    if (!row.profile_id) continue
    const phone = (row.phone ?? '').trim()
    if (phone && phone !== '0000000000') {
      phoneByProfile.set(row.profile_id, phone)
    }
  }

  return sortBrothersAlphabetically(
    approved.map((profile) => {
      const phone = phoneByProfile.get(profile.id) ?? ''
      return {
        id: profile.id,
        full_name: profile.full_name,
        phone,
        phoneDisplay: phone ? formatPhone(phone) : '',
      }
    }),
  )
}
