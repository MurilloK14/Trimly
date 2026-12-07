import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /auth/callback
 *
 * Troca o código PKCE enviado pelo Supabase Auth (recuperação de senha ou link mágico)
 * por uma sessão autenticada em cookies e redireciona para o destino seguro.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next') ?? '/dashboard'

  // Proteção contra Open Redirect
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }

    console.error('[GET /auth/callback] Erro ao trocar código:', error.message)
  }

  return NextResponse.redirect(`${origin}/login?auth_error=link_invalido`)
}
