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
  const resend = new Resend(apiKey)
  await resend.emails.send({
    from: 'Salón Campeche <onboarding@resend.dev>',
    to: destino,
    subject: asunto,
    text: texto,
  })
}
