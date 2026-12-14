import test from 'node:test'
import assert from 'node:assert/strict'
import {
  timeToMinutes,
  minutesToTime,
  toTimezoneDate,
  formatInSaoPaulo,
  getDayOfWeekInSaoPaulo,
  rangesOverlap,
  generateCandidateSlots,
  filterAvailableSlots,
  DEFAULT_DAY_SCHEDULE,
} from '@/lib/booking/availability'

test('timeToMinutes e minutesToTime convertem horários corretamente', () => {
  assert.equal(timeToMinutes('00:00'), 0)
  assert.equal(timeToMinutes('09:30'), 570)
  assert.equal(timeToMinutes('18:00:00'), 1080)
  assert.equal(minutesToTime(0), '00:00')
  assert.equal(minutesToTime(570), '09:30')
  assert.equal(minutesToTime(1080), '18:00')
})

test('toTimezoneDate normaliza HH:mm e HH:mm:ss para o mesmo instante em -03:00', () => {
  const d1 = toTimezoneDate('2026-12-07', '09:00')
  const d2 = toTimezoneDate('2026-12-07', '09:00:00')
  assert.equal(d1.getTime(), d2.getTime())
  assert.equal(d1.toISOString(), '2026-12-07T12:00:00.000Z')
})

test('rangesOverlap detecta sobreposição sem conflitar nas bordas exatas', () => {
  const base = {
    start: toTimezoneDate('2026-12-07', '09:00'),
    end: toTimezoneDate('2026-12-07', '10:00'),
  }
  const overlapping = {
    start: toTimezoneDate('2026-12-07', '09:30'),
    end: toTimezoneDate('2026-12-07', '10:30'),
  }
  const touchingEnd = {
    start: toTimezoneDate('2026-12-07', '10:00'),
    end: toTimezoneDate('2026-12-07', '11:00'),
  }
  const separate = {
    start: toTimezoneDate('2026-12-07', '11:00'),
    end: toTimezoneDate('2026-12-07', '12:00'),
  }

  assert.equal(rangesOverlap(base, overlapping), true)
  assert.equal(rangesOverlap(base, touchingEnd), false)
  assert.equal(rangesOverlap(base, separate), false)
})

test('generateCandidateSlots respeita expediente, pausa e duração do serviço', () => {
  assert.deepEqual(generateCandidateSlots({ ...DEFAULT_DAY_SCHEDULE, active: false }, 30), [])
  assert.deepEqual(generateCandidateSlots({ ...DEFAULT_DAY_SCHEDULE, opensAt: null }, 30), [])

  const slots30 = generateCandidateSlots(DEFAULT_DAY_SCHEDULE, 30)
  assert.equal(slots30[0], '09:00')
  assert.equal(slots30.includes('11:30'), true)
  assert.equal(slots30.includes('12:00'), false)
  assert.equal(slots30.includes('12:30'), false)
  assert.equal(slots30.includes('13:00'), true)
  assert.equal(slots30[slots30.length - 1], '17:30')

  const slots60 = generateCandidateSlots(DEFAULT_DAY_SCHEDULE, 60)
  assert.equal(slots60.includes('11:30'), false) // cruzaria a pausa 12:00-13:00
  assert.equal(slots60.includes('17:30'), false) // passaria do fechamento 18:00
  assert.equal(slots60.includes('17:00'), true)
})

test('filterAvailableSlots remove horários com bloqueios ou agendamentos existentes', () => {
  const candidates = ['09:00', '09:30', '10:00', '10:30']
  const blocked = [
    { start: toTimezoneDate('2026-12-07', '09:30'), end: toTimezoneDate('2026-12-07', '10:00') },
  ]
  const appointments = [
    { start: toTimezoneDate('2026-12-07', '10:30'), end: toTimezoneDate('2026-12-07', '11:00') },
  ]

  const available = filterAvailableSlots(candidates, '2026-12-07', 30, blocked, appointments)
  assert.deepEqual(available, ['09:00', '10:00'])
})

test('formatInSaoPaulo e getDayOfWeekInSaoPaulo formatam corretamente independente do fuso do servidor', () => {
  // 2026-12-08 01:30 UTC == 2026-12-07 22:30 America/Sao_Paulo (segunda-feira = 1)
  const lateNightBr = new Date('2026-12-08T01:30:00.000Z')
  assert.equal(formatInSaoPaulo(lateNightBr, 'yyyy-MM-dd'), '2026-12-07')
  assert.equal(formatInSaoPaulo(lateNightBr, 'dd/MM/yyyy'), '07/12/2026')
  assert.equal(formatInSaoPaulo(lateNightBr, 'HH:mm'), '22:30')
  assert.equal(formatInSaoPaulo(lateNightBr, 'dd/MM HH:mm'), '07/12 22:30')
  assert.equal(formatInSaoPaulo(lateNightBr, 'dd/MM - HH:mm'), '07/12 - 22:30')
  assert.equal(getDayOfWeekInSaoPaulo(lateNightBr), 1)
})
