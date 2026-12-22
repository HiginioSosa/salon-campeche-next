import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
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

describe('caducidad del apartado', () => {
  // Fecha fija: el reloj también lo es y solo se admiten eventos a dos años vista.
  const solicitud = { ...input, fecha: '2027-09-10' }

  /** Fija el reloj en una hora de la Ciudad de México. */
  const reloj = (hora: string) => vi.setSystemTime(`${hora}-06:00`)

  const estadoDeLaFecha = async () =>
    (await disponibilidadMes(2027, 9)).find(d => d.fecha === solicitud.fecha)
      ?.estado ?? 'disponible'

  /** Las dos formas de crear un apartado; ambas usan los 5 días por defecto. */
  const apartar = {
    autorizar: async () => autorizar((await crearSolicitud(solicitud)).id),
    crearReservaManual: () =>
      crearReservaManual({ ...solicitud, estado: 'EN_ESPERA' }),
  }

  const casos = [
    ['10:00', '2027-03-10T10:00:00', '2027-03-15'],
    ['17:59', '2027-03-10T17:59:00', '2027-03-15'],
    ['18:01', '2027-03-10T18:01:00', '2027-03-15'],
    ['23:59', '2027-03-10T23:59:00', '2027-03-15'],
    ['00:00', '2027-03-11T00:00:00', '2027-03-16'],
    ['fin de mes', '2027-02-26T18:01:00', '2027-03-03'],
    ['fin de año', '2026-12-29T23:59:00', '2027-01-03'],
  ]

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe.each(['autorizar', 'crearReservaManual'] as const)('%s', forma => {
    it.each(casos)(
      'a las %s (%s) vence al terminar el %s en el salón',
      async (_caso, ahora, dia) => {
        reloj(ahora)
        const r = await apartar[forma]()
        expect(r.estado).toBe('EN_ESPERA')
        expect(r.expiraEn).toEqual(new Date(`${dia}T23:59:59.999-06:00`))
      }
    )
  })

  it('ocupa la fecha hasta el último instante y después la libera', async () => {
    reloj('2027-03-10T18:01:00')
    const apartado = await apartar.autorizar()

    for (const hora of ['23:58:59.999', '23:59:59.999']) {
      reloj(`2027-03-15T${hora}`)
      expect(await estadoDeLaFecha()).toBe('apartada')
      await expect(crearSolicitud(solicitud)).rejects.toBeInstanceOf(
        FechaNoDisponibleError
      )
    }

    for (const hora of ['00:00:00.000', '00:00:59.999']) {
      reloj(`2027-03-16T${hora}`)
      expect(await estadoDeLaFecha()).toBe('disponible')
    }
    await expect(crearSolicitud(solicitud)).resolves.toMatchObject({
      estado: 'SOLICITADA',
    })
    expect(
      await prisma.reserva.findUnique({ where: { id: apartado.id } })
    ).toMatchObject({ estado: 'EXPIRADA' })
  })

  it('respeta el valor guardado de los apartados existentes', async () => {
    reloj('2027-03-10T10:00:00')
    const apartado = await apartar.autorizar()
    const expiraEn = new Date('2027-03-15T23:59:59.999Z')
    await prisma.reserva.update({
      where: { id: apartado.id },
      data: { expiraEn },
    })
    reloj('2027-03-15T17:59:59.999')
    expect(await estadoDeLaFecha()).toBe('apartada')
    reloj('2027-03-15T18:00:00')
    expect(await estadoDeLaFecha()).toBe('disponible')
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
