import { z } from 'zod'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const TIPOS_EVENTO = [
  'Boda',
  'XV Años',
  'Cumpleaños',
  'Baby Shower',
  'Aniversario',
  'Graduación',
  'Corporativo',
  'Otro',
] as const

const fechaISOValida = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

const fechaHoyMexico = (): string => {
  const parts = new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(part => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

const fechaMaxima = (): string => {
  const [year, month, day] = fechaHoyMexico().split('-').map(Number)
  const targetYear = year + 2
  const lastDay = new Date(Date.UTC(targetYear, month, 0)).getUTCDate()
  return `${targetYear}-${String(month).padStart(2, '0')}-${String(Math.min(day, lastDay)).padStart(2, '0')}`
}

export const fechaEventoSchema = z
  .string()
  .refine(fechaISOValida, 'Fecha inválida')
  .refine(
    value => value >= fechaHoyMexico(),
    'La fecha no puede estar en el pasado'
  )
  .refine(value => value <= fechaMaxima(), 'La fecha no puede superar dos años')

export const solicitudSchema = z.object({
  fecha: fechaEventoSchema,
  clienteNombre: z
    .string()
    .trim()
    .min(2, 'Nombre requerido')
    .max(100, 'El nombre es demasiado largo'),
  clienteTelefono: z
    .string()
    .max(30, 'Teléfono inválido')
    .transform(v => v.replace(/\D/g, ''))
    .refine(v => v.length === 10, 'Teléfono de 10 dígitos'),
  clienteEmail: z
    .union([
      z
        .string()
        .trim()
        .max(254, 'Email demasiado largo')
        .regex(emailRegex, 'Email inválido'),
      z.literal(''),
    ])
    .optional(),
  tipoEvento: z.enum(TIPOS_EVENTO, 'Selecciona un tipo de evento válido'),
  numInvitados: z.coerce.number().int().positive().max(250).optional(),
  espacio: z.enum(['PRIMER_PISO', 'AMBOS_PISOS']).optional(),
  mensajeCliente: z.string().trim().max(1000).optional(),
})

export type SolicitudInput = z.infer<typeof solicitudSchema>
