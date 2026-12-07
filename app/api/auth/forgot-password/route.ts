import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe/client'
import { db, pgClient } from '@/lib/db'
import { barbershops } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * POST /api/auth/forgot-password
 *
 * Envia link de redefinição de senha para contas existentes OU,
 * caso o usuário tenha concluído o checkout no Stripe mas saído antes de criar a senha,
 * envia um link mágico seguro para retomar /cadastro?session_id=...
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Informe um e-mail válido.' },
        { status: 400 }
      )
    }

    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin)
      .trim()
      .replace(/\/+$/, '')

    const supabase = await createClient()

    // 1. Verifica se o usuário já existe no Supabase Auth
    const [existingUser] = await pgClient`SELECT id FROM auth.users WHERE email = ${email} LIMIT 1`

    let hasBarbershop = false
    if (existingUser?.id) {
      const [shop] = await db
        .select({ id: barbershops.id })
        .from(barbershops)
        .where(eq(barbershops.ownerId, existingUser.id as string))
        .limit(1)
      hasBarbershop = Boolean(shop)
    }

    // 2. Se ainda não tem barbearia, verifica se há checkout concluído no Stripe para retomar /cadastro
    if (!hasBarbershop && (process.env.STRIPE_SECRET_KEY || '').trim()) {
      const sessions = await stripe.checkout.sessions
        .list({
          customer_details: { email },
          status: 'complete',
          limit: 5,
        })
        .catch(() => null)

      const pendingSubSession = sessions?.data.find((s) => s.mode === 'subscription')

      if (pendingSubSession) {
        const nextPath = `/cadastro?session_id=${encodeURIComponent(pendingSubSession.id)}`
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: `${baseUrl}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        })

        if (otpError) {
          console.error('[POST /api/auth/forgot-password] Erro OTP:', otpError.message)
          return NextResponse.json(
            { error: 'Não foi possível enviar o e-mail agora. Tente novamente em alguns instantes.' },
            { status: 429 }
          )
        }

        return NextResponse.json({
          success: true,
          message:
            'Se encontrarmos esse e-mail ou uma assinatura vinculada a ele, enviaremos um link para você criar ou redefinir sua senha.',
        })
      }
    }

    // 3. Fluxo padrão para contas já cadastradas (ou resposta genérica anti-enumeração)
    if (existingUser?.id) {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${baseUrl}/auth/callback?next=/redefinir-senha`,
      })

      if (resetError) {
        console.error('[POST /api/auth/forgot-password] Erro reset:', resetError.message)
        return NextResponse.json(
          { error: 'Não foi possível enviar o e-mail de recuperação agora. Tente novamente em alguns instantes.' },
          { status: 429 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      message:
        'Se encontrarmos esse e-mail ou uma assinatura vinculada a ele, enviaremos um link para você criar ou redefinir sua senha.',
    })
  } catch (err) {
    console.error('[POST /api/auth/forgot-password] Erro:', err)
    return NextResponse.json(
      { error: 'Erro interno ao processar solicitação.' },
      { status: 500 }
    )
  }
}
