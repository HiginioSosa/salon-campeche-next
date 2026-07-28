# Pendientes legales y de negocio antes de publicar

Las páginas `/privacidad` y `/terminos` están configuradas temporalmente con `noindex` y fuera del sitemap. Cuando completes y valides los puntos siguientes, se puede retirar esa protección.

## Aviso de privacidad

- Sustituir `[Razón social o nombre completo del responsable]` por el nombre legal correcto.
- Definir cuánto tiempo se conservarán solicitudes, reservas canceladas y datos de clientes, así como el procedimiento de eliminación.
- Confirmar finalidades secundarias, proveedores, transferencias y mecanismo para ejercer derechos ARCO.
- Revisar la autoridad competente y la numeración de los artículos conforme a la legislación vigente.
- Confirmar si se solicitarán datos fiscales o de pago desde el sitio; actualmente no existe un formulario web para esos datos.
- Solicitar revisión profesional del texto final. El contenido actual continúa identificado como plantilla.

## Términos y contratación

- Vigencia real de las cotizaciones.
- Formas de pago aceptadas.
- Porcentaje y momento del anticipo.
- Fecha límite del saldo restante.
- Monto, plazo y condiciones del depósito en garantía.
- Política completa de cancelación, porcentajes de devolución y plazos.
- Reglas y costos de reprogramación.
- Horario final del evento y condiciones de horas extra.
- Impuestos incluidos o no incluidos.
- Revisar que estas condiciones coincidan con el PDF, el cotizador, FAQ y contrato físico.

## Información comercial que requiere evidencia

- Confirmar que los testimonios, nombres, fechas y comentarios publicados son reales y que existe autorización para mostrarlos.
- Si se desean publicar métricas como calificación, número de eventos, satisfacción, años de experiencia o tiempo de respuesta, conservar una fuente verificable y actualizar el sitio con los valores correctos.
- Confirmar que “estacionamiento gratuito en la calle” y el horario hasta las 2:00 AM aplican en todos los eventos.
- Confirmar domicilio, teléfono, correo y coordenadas del mapa.
- Confirmar los horarios de atención publicados en la página de contacto.

## Configuración pendiente del propietario

- Proporcionar URLs reales de Facebook e Instagram en las variables de entorno; mientras estén vacías no se muestran botones.
- Configurar un dominio/remitente verificado para los correos de Resend.
- Definir el volumen persistente y la política de respaldos de SQLite en el servidor.
- Cambiar `AUTH_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` por valores exclusivos de producción.

## Seguimiento técnico

- La auditoría de dependencias de producción (`npm audit --omit=dev`) está limpia. La auditoría que incluye herramientas de desarrollo todavía reporta `brace-expansion` dentro de la cadena de ESLint; forzar la versión corregida rompe ESLint. Actualizar esa cadena cuando sus paquetes publiquen rangos compatibles, sin usar `npm audit fix --force`.
- Los límites de intentos se conservan en memoria y son adecuados para una sola instancia. Si el sitio se escala a varias réplicas, migrarlos a un almacén compartido como Redis.
