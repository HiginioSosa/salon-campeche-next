import { describe, it, expect } from 'vitest'
import { solicitudSchema } from './validators'

const futureDate = (() => {
  const date = new Date()
  date.setFullYear(date.getFullYear() + 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
})()

const base = {
  fecha: futureDate,
  clienteNombre: 'Ana López',
  clienteTelefono: '5512345678',
  tipoEvento: 'Boda',
}

describe('solicitudSchema', () => {
  it('acepta una solicitud válida', () => {
    expect(solicitudSchema.safeParse(base).success).toBe(true)
  })
  it('normaliza el teléfono a 10 dígitos', () => {
    const r = solicitudSchema.safeParse({
      ...base,
      clienteTelefono: '55 1234 5678',
    })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.clienteTelefono).toBe('5512345678')
  })
  it('rechaza teléfono que no tenga 10 dígitos', () => {
    expect(
      solicitudSchema.safeParse({ ...base, clienteTelefono: '123' }).success
    ).toBe(false)
  })
  it('rechaza fecha con formato inválido', () => {
    expect(
      solicitudSchema.safeParse({ ...base, fecha: '10/09/2026' }).success
    ).toBe(false)
  })
  it('rechaza una fecha inexistente', () => {
    expect(
      solicitudSchema.safeParse({ ...base, fecha: '2026-99-99' }).success
    ).toBe(false)
  })
  it('rechaza una fecha pasada', () => {
    expect(
      solicitudSchema.safeParse({ ...base, fecha: '2020-01-01' }).success
    ).toBe(false)
  })
  it('rechaza nombre vacío', () => {
    expect(
      solicitudSchema.safeParse({ ...base, clienteNombre: '' }).success
    ).toBe(false)
  })
  it('acepta email vacío', () => {
    expect(
      solicitudSchema.safeParse({ ...base, clienteEmail: '' }).success
    ).toBe(true)
  })
  it('rechaza campos de texto desproporcionados', () => {
    expect(
      solicitudSchema.safeParse({ ...base, clienteNombre: 'A'.repeat(101) })
        .success
    ).toBe(false)
    expect(
      solicitudSchema.safeParse({
        ...base,
        clienteEmail: `${'a'.repeat(250)}@x.com`,
      }).success
    ).toBe(false)
  })
  it('rechaza un tipo de evento fuera del catálogo', () => {
    expect(
      solicitudSchema.safeParse({ ...base, tipoEvento: 'texto arbitrario' })
        .success
    ).toBe(false)
  })
})
