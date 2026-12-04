import { useMemo } from 'react'
import useAuthStore from '@/stores/useAuthStore'
import { useLodgePositionsStore } from '@/stores/useLodgePositionsStore'
import { isMasterAdminEmail } from '@/config/master-admin'
import { ORADOR_MANAGE_POSITIONS } from '@/lib/orador-types'

/** Orador, Secretário, VM, admin/editor ou master admin. */
export function useCanManageOrador(): boolean {
  const user = useAuthStore((s) => s.user)
  const positions = useLodgePositionsStore((s) => s.positions)

  return useMemo(() => {
    if (isMasterAdminEmail(user?.email)) return true
    if (user?.role === 'admin' || user?.role === 'editor') return true
    if (!user?.id) return false
    const today = new Date().toISOString().slice(0, 10)
    return positions.some(
      (position) =>
        ORADOR_MANAGE_POSITIONS.includes(
          position.position_type as (typeof ORADOR_MANAGE_POSITIONS)[number],
        ) &&
        position.user_id === user.id &&
        position.start_date <= today &&
        position.end_date >= today,
    )
  }, [positions, user?.email, user?.id, user?.role])
}
