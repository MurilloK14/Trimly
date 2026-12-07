import test from 'node:test'
import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { POST as checkoutPost } from '@/app/api/stripe/checkout/route'
import { GET as sessionInfoGet } from '@/app/api/stripe/session-info/route'
import { POST as webhookPost } from '@/app/api/stripe/webhook/route'
import { POST as registerPost } from '@/app/api/auth/register-subscriber/route'
import { POST as forgotPasswordPost } from '@/app/api/auth/forgot-password/route'

test('POST /api/stripe/checkout retorna 500 se STRIPE_SECRET_KEY ou STRIPE_PRICE_ID estiver ausente', async () => {
  const prevKey = process.env.STRIPE_SECRET_KEY
  const prevPrice = process.env.STRIPE_PRICE_ID
  try {
    process.env.STRIPE_SECRET_KEY = ''
    process.env.STRIPE_PRICE_ID = 'price_123'
    const res1 = await checkoutPost(new NextRequest('http://localhost:3000/api/stripe/checkout', { method: 'POST' }))
    assert.equal(res1.status, 500)

    process.env.STRIPE_SECRET_KEY = 'sk_test_123'
    process.env.STRIPE_PRICE_ID = ''
    const res2 = await checkoutPost(new NextRequest('http://localhost:3000/api/stripe/checkout', { method: 'POST' }))
    assert.equal(res2.status, 500)
  } finally {
    process.env.STRIPE_SECRET_KEY = prevKey
    process.env.STRIPE_PRICE_ID = prevPrice
  }
})

test('GET /api/stripe/session-info rejeita session_id ausente ou inválido com 400', async () => {
  const res1 = await sessionInfoGet(new NextRequest('http://localhost:3000/api/stripe/session-info'))
  assert.equal(res1.status, 400)

  const res2 = await sessionInfoGet(new NextRequest('http://localhost:3000/api/stripe/session-info?session_id=invalido'))
  assert.equal(res2.status, 400)
})

test('POST /api/stripe/webhook exige stripe-signature e STRIPE_WEBHOOK_SECRET', async () => {
  const prevSecret = process.env.STRIPE_WEBHOOK_SECRET
  try {
    const reqNoSig = new NextRequest('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      body: '{}',
    })
    const res1 = await webhookPost(reqNoSig)
    assert.equal(res1.status, 400)

    delete process.env.STRIPE_WEBHOOK_SECRET
    const reqNoSecret = new NextRequest('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      headers: { 'stripe-signature': 't=123,v1=abc' },
      body: '{}',
    })
    const res2 = await webhookPost(reqNoSecret)
    assert.equal(res2.status, 500)
  } finally {
    if (prevSecret === undefined) {
      delete process.env.STRIPE_WEBHOOK_SECRET
    } else {
      process.env.STRIPE_WEBHOOK_SECRET = prevSecret
    }
  }
})

test('POST /api/auth/register-subscriber valida campos obrigatórios com 400', async () => {
  const makeReq = (payload: Record<string, unknown>) =>
    new NextRequest('http://localhost:3000/api/auth/register-subscriber', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })

  const resNoSession = await registerPost(makeReq({}))
  assert.equal(resNoSession.status, 400)

  const resShortPass = await registerPost(makeReq({ sessionId: 'cs_test_1234567890', senha: '123' }))
  assert.equal(resShortPass.status, 400)

  const resNoBarber = await registerPost(
    makeReq({ sessionId: 'cs_test_1234567890', senha: '123456', nomeBarbeiro: '   ' }),
  )
  assert.equal(resNoBarber.status, 400)

  const resNoShop = await registerPost(
    makeReq({ sessionId: 'cs_test_1234567890', senha: '123456', nomeBarbeiro: 'Murilo', nomeBarbearia: '' }),
  )
  assert.equal(resNoShop.status, 400)
})

test('POST /api/auth/forgot-password rejeita e-mail inválido com 400', async () => {
  const makeReq = (payload: Record<string, unknown>) =>
    new NextRequest('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })

  const resEmpty = await forgotPasswordPost(makeReq({ email: '' }))
  assert.equal(resEmpty.status, 400)

  const resBad = await forgotPasswordPost(makeReq({ email: 'nao-e-email' }))
  assert.equal(resBad.status, 400)
})
