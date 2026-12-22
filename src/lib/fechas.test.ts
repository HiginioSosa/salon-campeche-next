import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatearDia, hoyISO, mesEnCurso } from './fechas'
import {
  generateSmartRecommendations,
  startOfToday,
  validateEventDate,
} from './validators'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('fechas del salón', () => {
  // 20:00 del 31 de diciembre en Ixtapaluca: en UTC ya es 1 de enero.
  it('usa el día del salón aunque en UTC ya sea el siguiente', () => {
    vi.setSystemTime('2027-01-01T02:00:00.000Z')
    expect(hoyISO()).toBe('2026-12-31')
    expect(mesEnCurso()).toEqual({ anio: 2026, mes: 12 })
    expect(formatearDia(new Date())).toBe('31/12/2026')
  })

  it('cambia de día a la medianoche del salón', () => {
    vi.setSystemTime('2027-01-01T05:59:59.999Z')
    expect(hoyISO()).toBe('2026-12-31')
    vi.setSystemTime('2027-01-01T06:00:00.000Z')
    expect(hoyISO()).toBe('2027-01-01')
    expect(mesEnCurso()).toEqual({ anio: 2027, mes: 1 })
  })
})

describe('validadores de fecha del evento', () => {
  it('aceptan el día en curso del salón y rechazan el anterior', () => {
    vi.setSystemTime('2027-01-01T02:00:00.000Z')
    expect(startOfToday()).toEqual(new Date(2026, 11, 31))
    expect(validateEventDate('2026-12-31').isValid).toBe(true)
    expect(validateEventDate('2026-12-30').isValid).toBe(false)
  })

  it.each([
    ['2027-05-01', true],
    ['2027-07-31', true],
    ['2027-08-01', false],
  ])('la temporada alta se decide por el mes de %s', (eventDate, esperado) => {
    const sugerencias = generateSmartRecommendations(
      { guestCount: 130, eventDate },
      {}
    )
    expect(sugerencias.some(s => s.startsWith('Temporada alta'))).toBe(esperado)
  })
})
