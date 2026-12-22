import { describe, it, expect, beforeEach, vi } from 'vitest'
import { prisma } from '@/lib/db'
import {
  crearSolicitud,
  autorizar,
  confirmarAnticipo,
  rechazar,
  cancelar,
  bloquearFecha,
  crearReservaManual,
  disponibilidadMes,
  listarActivasFuturas,
  listarSolicitudesPendientes,
  reservasDelMes,
} from './service'
import { FechaNoDisponibleError, TransicionInvalidaError } from './errors'

const testYear = new Date().getFullYear() + 1
const testDate = (month: number, day: number) =>
  `${testYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const input = {
  fecha: testDate(9, 10),
  clienteNombre: 'Ana López',
  clienteTelefono: '5512345678',
  tipoEvento: 'Boda' as const,
}

beforeEach(async () => {
  await prisma.reserva.deleteMany()
})

describe('crearSolicitud', () => {
  it('crea una reserva en estado SOLICITADA', async () => {
    const r = await crearSolicitud(input)
    expect(r.estado).toBe('SOLICITADA')
    expect(r.fecha).toBe(testDate(9, 10))
    expect(r.clienteNombre).toBe('Ana López')
    expect(r.solicitadaEn).toBeInstanceOf(Date)
  })

  it('rechaza una segunda solicitud para la misma fecha', async () => {
    await crearSolicitud(input)
    await expect(crearSolicitud(input)).rejects.toBeInstanceOf(
      FechaNoDisponibleError
    )
  })
})

describe('transiciones de admin', () => {
  it('autorizar: SOLICITADA -> EN_ESPERA y fija expiraEn', async () => {
    const s = await crearSolicitud(input)
    const r = await autorizar(s.id, { diasApartado: 5 })
    expect(r.estado).toBe('EN_ESPERA')
    expect(r.expiraEn).toBeInstanceOf(Date)
    expect(r.autorizadaEn).toBeInstanceOf(Date)
  })

  it('confirmarAnticipo: EN_ESPERA -> CONFIRMADA con monto', async () => {
    const s = await crearSolicitud(input)
    await autorizar(s.id)
    const r = await confirmarAnticipo(s.id, 12000)
    expect(r.estado).toBe('CONFIRMADA')
    expect(r.anticipoMonto).toBe(12000)
    expect(r.anticipoRecibidoEn).toBeInstanceOf(Date)
  })

  it('confirmarAnticipo sobre SOLICITADA lanza TransicionInvalidaError', async () => {
    const s = await crearSolicitud(input)
    await expect(confirmarAnticipo(s.id)).rejects.toBeInstanceOf(
      TransicionInvalidaError
    )
  })

  it('confirmarAnticipo rechaza montos negativos o desproporcionados', async () => {
    const s = await crearSolicitud(input)
    await autorizar(s.id)
    expect(() => confirmarAnticipo(s.id, -1)).toThrow(
      'Monto de anticipo inválido'
    )
    expect(() => confirmarAnticipo(s.id, 10_000_001)).toThrow(
      'Monto de anticipo inválido'
    )
  })

  it('rechazar libera la fecha para una nueva solicitud', async () => {
    const s = await crearSolicitud(input)
    await rechazar(s.id)
    await expect(crearSolicitud(input)).resolves.toMatchObject({
      estado: 'SOLICITADA',
    })
  })

  it('bloquearFecha ocupa la fecha', async () => {
    await bloquearFecha(testDate(10, 1), 'Mantenimiento')
    await expect(
      crearSolicitud({ ...input, fecha: testDate(10, 1) })
    ).rejects.toBeInstanceOf(FechaNoDisponibleError)
  })

  it('crearReservaManual confirmada ocupa la fecha', async () => {
    const r = await crearReservaManual({
      ...input,
      fecha: testDate(11, 1),
      estado: 'CONFIRMADA',
    })
    expect(r.estado).toBe('CONFIRMADA')
    await expect(
      crearSolicitud({ ...input, fecha: testDate(11, 1) })
    ).rejects.toBeInstanceOf(FechaNoDisponibleError)
  })

  it('cancelar libera una reserva confirmada', async () => {
    const r = await crearReservaManual({
      ...input,
      fecha: testDate(11, 2),
      estado: 'CONFIRMADA',
    })
    await cancelar(r.id)
    await expect(
      crearSolicitud({ ...input, fecha: testDate(11, 2) })
    ).resolves.toMatchObject({ estado: 'SOLICITADA' })
  })

  it('libera un apartado EN_ESPERA vencido al re-solicitar la fecha (fix expiración)', async () => {
    const s = await crearSolicitud(input)
    await autorizar(s.id)
    // Forzar expiración en el pasado.
    await prisma.reserva.update({
      where: { id: s.id },
      data: { expiraEn: new Date('2020-01-01') },
    })
    const nueva = await crearSolicitud(input)
    expect(nueva.estado).toBe('SOLICITADA')
    const viejo = await prisma.reserva.findUnique({ where: { id: s.id } })
    expect(viejo?.estado).toBe('EXPIRADA')
  })
})

describe('lecturas', () => {
  it('listarActivasFuturas incluye la reserva de hoy hasta la medianoche del salón', async () => {
    await prisma.reserva.createMany({
      data: ['2026-12-30', '2026-12-31', '2027-01-01'].map(fecha => ({
        ...input,
        fecha,
        estado: 'CONFIRMADA',
      })),
    })
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      // 20:00 del 31 de diciembre en el salón; en UTC ya es 1 de enero.
      vi.setSystemTime('2027-01-01T02:00:00.000Z')
      const fechas = (await listarActivasFuturas()).map(r => r.fecha)
      expect(fechas).toEqual(['2026-12-31', '2027-01-01'])
    } finally {
      vi.useRealTimers()
    }
  })

  it('disponibilidadMes marca una fecha CONFIRMADA como reservada', async () => {
    const s = await crearSolicitud({ ...input, fecha: testDate(9, 10) })
    await autorizar(s.id)
    await confirmarAnticipo(s.id)
    const dias = await disponibilidadMes(testYear, 9)
    expect(dias).toContainEqual({ fecha: testDate(9, 10), estado: 'reservada' })
  })

  it('disponibilidadMes no incluye fechas de otro mes', async () => {
    await crearSolicitud({ ...input, fecha: testDate(9, 10) })
    const dias = await disponibilidadMes(testYear, 10)
    expect(dias).toHaveLength(0)
  })

  it('listarSolicitudesPendientes devuelve solo las SOLICITADA', async () => {
    await crearSolicitud({ ...input, fecha: testDate(9, 11) })
    const s2 = await crearSolicitud({ ...input, fecha: testDate(9, 12) })
    await autorizar(s2.id)
    const p = await listarSolicitudesPendientes()
    expect(p).toHaveLength(1)
    expect(p[0].estado).toBe('SOLICITADA')
  })

  it('reservasDelMes devuelve todas las del mes (incluido histórico) ordenadas por fecha', async () => {
    const s1 = await crearSolicitud({ ...input, fecha: testDate(9, 20) })
    await rechazar(s1.id) // histórico
    await crearSolicitud({ ...input, fecha: testDate(9, 5) })
    await crearSolicitud({ ...input, fecha: testDate(10, 1) }) // otro mes
    const delMes = await reservasDelMes(testYear, 9)
    expect(delMes).toHaveLength(2)
    expect(delMes.map(r => r.fecha)).toEqual([testDate(9, 5), testDate(9, 20)])
    expect(delMes.some(r => r.estado === 'RECHAZADA')).toBe(true)
  })
})
