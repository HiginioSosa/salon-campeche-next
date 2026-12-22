/**
 * Zona horaria del salón (Ixtapaluca, Estado de México). Todo lo que dependa de
 * «hoy» o muestre el día de un instante la usa de forma explícita: el servidor
 * corre en UTC y el navegador en la zona del visitante.
 */
export const ZONA_NEGOCIO = 'America/Mexico_City'

/** Día de hoy en el salón, en formato 'YYYY-MM-DD'. */
export const hoyISO = (): string => {
  const parts = new Intl.DateTimeFormat('es-MX', {
    timeZone: ZONA_NEGOCIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(part => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** Año y mes (1-12) en curso en el salón. */
export const mesEnCurso = (): { anio: number; mes: number } => {
  const [anio, mes] = hoyISO().split('-').map(Number)
  return { anio, mes }
}

/** Día (d/m/aaaa) al que corresponde un instante en el salón. */
export const formatearDia = (instante: Date | string): string =>
  new Date(instante).toLocaleDateString('es-MX', { timeZone: ZONA_NEGOCIO })
