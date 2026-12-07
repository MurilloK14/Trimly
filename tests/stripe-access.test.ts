import test from 'node:test'
import assert from 'node:assert/strict'
import { hasActiveAccess, getSubscriptionMessage } from '@/lib/stripe/access'
import { getStripe } from '@/lib/stripe/client'

test('hasActiveAccess libera apenas active e trialing', () => {
  assert.equal(hasActiveAccess('active'), true)
  assert.equal(hasActiveAccess('trialing'), true)

  for (const status of ['past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired', null, undefined, '']) {
    assert.equal(hasActiveAccess(status), false, `Esperava acesso negado para status=${String(status)}`)
  }
})

test('getSubscriptionMessage retorna mensagens corretas para cada status', () => {
  assert.match(getSubscriptionMessage('trialing'), /teste gratuito/i)
  assert.match(getSubscriptionMessage('active'), /ativa/i)
  assert.match(getSubscriptionMessage('past_due'), /problema/i)
  assert.match(getSubscriptionMessage('canceled'), /cancelada/i)
  assert.match(getSubscriptionMessage('unpaid'), /suspensa/i)
  assert.match(getSubscriptionMessage('incomplete'), /não foi concluído/i)
  assert.match(getSubscriptionMessage('incomplete_expired'), /não foi concluído/i)
  assert.match(getSubscriptionMessage(null), /não possui uma assinatura ativa/i)
})

test('getStripe reutiliza instância singleton quando a chave não muda e recria quando muda', () => {
  const prevKey = process.env.STRIPE_SECRET_KEY
  try {
    process.env.STRIPE_SECRET_KEY = 'sk_test_key_one'
    const a = getStripe()
    const b = getStripe()
    assert.equal(a, b)

    process.env.STRIPE_SECRET_KEY = 'sk_test_key_two'
    const c = getStripe()
    assert.notEqual(a, c)
  } finally {
    if (prevKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY
    } else {
      process.env.STRIPE_SECRET_KEY = prevKey
    }
  }
})
