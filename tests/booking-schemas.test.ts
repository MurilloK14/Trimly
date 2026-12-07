import test from 'node:test'
import assert from 'node:assert/strict'
import {
  slugSchema,
  getBarbersSchema,
  getAvailableSlotsSchema,
  createAppointmentSchema,
} from '@/lib/actions/booking/schemas'
import { cn } from '@/lib/utils'

const VALID_UUID = '11111111-1111-4111-8111-111111111111'

test('slugSchema normaliza espaços e maiúsculas e rejeita vazio', () => {
  assert.equal(slugSchema.parse('Barbearia Top'), 'barbearia-top')
  assert.throws(() => slugSchema.parse(''))
})

test('getBarbersSchema e getAvailableSlotsSchema validam UUID e formato YYYY-MM-DD', () => {
  assert.ok(getBarbersSchema.parse({ barbershopId: VALID_UUID, serviceId: VALID_UUID }))
  assert.throws(() => getBarbersSchema.parse({ barbershopId: 'invalido', serviceId: VALID_UUID }))

  assert.ok(getAvailableSlotsSchema.parse({ barberId: VALID_UUID, serviceId: VALID_UUID, date: '2026-12-07' }))
  assert.throws(() => getAvailableSlotsSchema.parse({ barberId: VALID_UUID, serviceId: VALID_UUID, date: '07/12/2026' }))
})

test('createAppointmentSchema valida campos do agendamento público', () => {
  const valid = createAppointmentSchema.parse({
    barbershopId: VALID_UUID,
    barberId: VALID_UUID,
    serviceId: VALID_UUID,
    clientName: 'João Silva',
    clientPhone: '81999999999',
    clientEmail: '',
    date: '2026-12-07',
    time: '14:00',
  })
  assert.equal(valid.clientName, 'João Silva')

  assert.throws(() =>
    createAppointmentSchema.parse({
      barbershopId: VALID_UUID,
      barberId: VALID_UUID,
      serviceId: VALID_UUID,
      clientName: 'J',
      clientPhone: '123',
      clientEmail: 'email-invalido',
      date: '2026-12-07',
      time: '14:00',
    }),
  )
})

test('cn combina e resolve conflitos de classes Tailwind', () => {
  assert.equal(cn('px-2 py-1', 'px-4'), 'py-1 px-4')
  assert.equal(cn('text-sm', false && 'hidden', 'font-bold'), 'text-sm font-bold')
})
