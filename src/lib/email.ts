import { Resend } from 'resend'

type AvisoInput = {
  clienteNombre: string
  clienteTelefono: string
  tipoEvento: string
  fecha: string
}

export function construirAvisoSolicitud(r: AvisoInput) {
  const asunto = `Nueva solicitud de fecha (${r.fecha})`
  const texto = [
    'Recibiste una nueva solicitud de reserva:',
    `• Fecha: ${r.fecha}`,
    `• Cliente: ${r.clienteNombre}`,
    `• Teléfono: ${r.clienteTelefono}`,
    `• Tipo de evento: ${r.tipoEvento}`,
    '',
    'Entra al panel para autorizar o rechazar.',
  ].join('\n')
  return { asunto, texto }
}

export async function enviarAvisoNuevaSolicitud(r: AvisoInput): Promise<void> {
  const { asunto, texto } = construirAvisoSolicitud(r)
  const apiKey = process.env.RESEND_API_KEY
  const destino = process.env.CORREO_AVISOS
  if (!apiKey || !destino) {
    // La solicitud ya está disponible en el panel. No incluir datos personales
    // en los logs cuando el servicio de correo todavía no está configurado.
    // eslint-disable-next-line no-console
    console.warn(
      '[aviso solicitud — configura RESEND_API_KEY/CORREO_AVISOS]',
      '[aviso solicitud] Correo no configurado; consulta la nueva solicitud en el panel.'
    )
    return
  }
  // Remitente configurable: en producción debe ser una dirección de un dominio
  // verificado en Resend (p. ej. avisos@saloncampeche.com). El dominio de prueba
  // onboarding@resend.dev solo permite enviar al correo de la cuenta de Resend.
  const remitente =
    process.env.CORREO_REMITENTE?.trim() ||
    'Salón Campeche <onboarding@resend.dev>'
  const resend = new Resend(apiKey)
  await resend.emails.send({
    from: remitente,
    to: destino,
    subject: asunto,
    text: texto,
  })
}
