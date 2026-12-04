import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import { corsHeaders } from '../_shared/cors.ts'
import { sendViaResend } from '../_shared/resend-mail.ts'

const DASHBOARD_ORADOR_URL =
  'https://templariosdapazoficial.com.br/dashboard/orador'

function degreeRank(degree: string | null | undefined): number {
  if (degree === 'Aprendiz') return 1
  if (degree === 'Companheiro') return 2
  if (degree === 'Mestre') return 3
  return 0
}

function canAccessDegree(
  userDegree: string | null | undefined,
  materialDegree: string,
): boolean {
  return degreeRank(userDegree) >= degreeRank(materialDegree)
}

function isServiceRoleBearer(bearer: string, serviceRoleKey: string): boolean {
  if (!bearer) return false
  if (serviceRoleKey && bearer === serviceRoleKey) return true
  try {
    const parts = bearer.split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')),
    ) as { role?: string }
    return payload.role === 'service_role'
  } catch {
    return false
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildEmail(params: {
  fullName: string
  speechTitles: string[]
  lawTitles: string[]
}): { subject: string; html: string; text: string } {
  const parts: string[] = []
  if (params.speechTitles.length > 0) {
    parts.push(`Palavras: ${params.speechTitles.join(' · ')}`)
  }
  if (params.lawTitles.length > 0) {
    parts.push(`Normas no seu grau: ${params.lawTitles.join(' · ')}`)
  }
  const summary = parts.join(' | ')
  const subject = 'Resumo semanal do Orador — Templários da Paz'
  const greeting = params.fullName.trim() || 'Irmão'
  const text =
    `V∴ M∴ / Ir∴ ${greeting},\n\n` +
    `Resumo semanal do Orador (últimos 7 dias):\n${summary}\n\n` +
    `Acesse: ${DASHBOARD_ORADOR_URL}\n`
  const html = `<!DOCTYPE html>
<html lang="pt-BR"><body style="font-family:Georgia,serif;color:#1a140c;line-height:1.5">
  <p>V∴ M∴ / Ir∴ ${escapeHtml(greeting)},</p>
  <p><strong>Resumo semanal do Orador</strong> (últimos 7 dias):</p>
  <ul>
    ${
      params.speechTitles.length
        ? `<li><strong>Palavras:</strong> ${params.speechTitles
            .map(escapeHtml)
            .join(' · ')}</li>`
        : ''
    }
    ${
      params.lawTitles.length
        ? `<li><strong>Normas no seu grau:</strong> ${params.lawTitles
            .map(escapeHtml)
            .join(' · ')}</li>`
        : ''
    }
  </ul>
  <p><a href="${DASHBOARD_ORADOR_URL}">Abrir módulo Orador</a></p>
  <p style="color:#666;font-size:12px">ARLS Templários da Paz</p>
</body></html>`
  return { subject, html, text }
}

serve(async (req) => {
  const headers = corsHeaders(req.headers.get('Origin'), 'POST, OPTIONS')
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers })
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Método não permitido' }), {
      status: 405,
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const authHeader = req.headers.get('Authorization')
  const bearer = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : ''

  if (!isServiceRoleBearer(bearer, serviceRoleKey)) {
    return new Response(JSON.stringify({ error: 'Não autorizado' }), {
      status: 401,
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const sinceMs = Date.now() - 7 * 24 * 60 * 60 * 1000
  const isRecent = (publishedAt: string | null, createdAt: string | null) => {
    const raw = publishedAt || createdAt
    if (!raw) return false
    return new Date(raw).getTime() >= sinceMs
  }

  const { data: speeches, error: speechesError } = await admin
    .from('orador_speeches')
    .select('title, published_at, created_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(30)

  if (speechesError) {
    return new Response(JSON.stringify({ error: speechesError.message }), {
      status: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }

  const { data: laws, error: lawsError } = await admin
    .from('orador_laws')
    .select('title, degree, published_at, created_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(60)

  if (lawsError) {
    return new Response(JSON.stringify({ error: lawsError.message }), {
      status: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }

  const recentSpeeches = (speeches ?? []).filter((row) =>
    isRecent(
      (row.published_at as string | null) ?? null,
      (row.created_at as string | null) ?? null,
    ),
  )
  const recentLaws = (laws ?? []).filter((row) =>
    isRecent(
      (row.published_at as string | null) ?? null,
      (row.created_at as string | null) ?? null,
    ),
  )

  const speechTitles = recentSpeeches
    .map((row) => String(row.title ?? '').trim())
    .filter(Boolean)
    .slice(0, 8)

  if (speechTitles.length === 0 && recentLaws.length === 0) {
    return new Response(
      JSON.stringify({
        ok: true,
        sent_count: 0,
        skipped_count: 0,
        message: 'Sem conteúdo novo para e-mail.',
      }),
      { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } },
    )
  }

  const { data: profiles, error: profilesError } = await admin
    .from('profiles')
    .select('id, full_name, email, masonic_degree')
    .eq('status', 'approved')

  if (profilesError) {
    return new Response(JSON.stringify({ error: profilesError.message }), {
      status: 500,
      headers: { ...headers, 'Content-Type': 'application/json' },
    })
  }

  const { data: brothers } = await admin
    .from('brothers')
    .select('profile_id, degree, updated_at')
    .not('profile_id', 'is', null)

  const degreeByProfile = new Map<string, string>()
  for (const brother of brothers ?? []) {
    const profileId = brother.profile_id as string | null
    if (!profileId) continue
    if (!degreeByProfile.has(profileId)) {
      degreeByProfile.set(profileId, String(brother.degree ?? ''))
    }
  }

  let sent = 0
  let skipped = 0
  let failed = 0

  for (const profile of profiles ?? []) {
    const email = String(profile.email ?? '').trim().toLowerCase()
    if (!email || !email.includes('@')) {
      skipped += 1
      continue
    }

    const userDegree =
      degreeByProfile.get(String(profile.id)) ||
      (profile.masonic_degree as string | null) ||
      null

    const lawTitles = recentLaws
      .filter((law) =>
        canAccessDegree(userDegree, String(law.degree ?? 'Aprendiz')),
      )
      .map((law) => String(law.title ?? '').trim())
      .filter(Boolean)
      .slice(0, 6)

    if (speechTitles.length === 0 && lawTitles.length === 0) {
      skipped += 1
      continue
    }

    const mail = buildEmail({
      fullName: String(profile.full_name ?? ''),
      speechTitles,
      lawTitles,
    })

    const result = await sendViaResend({
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    })

    if (result.ok) {
      sent += 1
    } else {
      failed += 1
      console.error('orador digest email failed:', email, result.error)
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      sent_count: sent,
      skipped_count: skipped,
      failed_count: failed,
      message: `E-mails do digest: ${sent} enviados, ${skipped} ignorados, ${failed} falhas.`,
    }),
    { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } },
  )
})
