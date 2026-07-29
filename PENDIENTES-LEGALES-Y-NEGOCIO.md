# Pendientes legales y de negocio

Las páginas `/privacidad` y `/terminos` ya están completas, indexables e incluidas en el sitemap. Este documento conserva únicamente lo que sigue abierto y el registro de las decisiones tomadas.

## Pendiente

- **Revisión por un profesional legal.** Especialmente la política de cancelación (cláusula 6 de los términos), que es la condición más reclamable ante PROFECO. El resto del texto es coherente y está completo, pero no sustituye una revisión profesional.
- **Plazo de reembolso.** Los términos indican que el reembolso se hace por el mismo medio de pago, sin comprometer un número de días. Si se quiere dar certeza al cliente, definir el plazo (p. ej. 15 días naturales) y agregarlo a la cláusula 6.
- **Aplicar la política de conservación.** El aviso de privacidad promete eliminar las solicitudes no concretadas a los 6 meses y los datos de eventos realizados a los 12 meses. Hoy la eliminación es manual desde el panel; hay que hacerla periódicamente para que lo publicado sea cierto.
- **Dominio verificado en Resend.** Verificar `saloncampeche.com` en Resend y configurar `CORREO_REMITENTE` con una dirección de ese dominio. Mientras no se haga, los avisos de nuevas solicitudes no se envían y la solicitud queda visible únicamente en el panel.
- **Respaldos de la base de datos.** Definir la política de respaldo del archivo SQLite en el volumen persistente del servidor y probar una restauración.
- **Credenciales de producción.** Generar `AUTH_SECRET` exclusivo y definir `ADMIN_EMAIL` y `ADMIN_PASSWORD` propios del entorno de producción.
- **Perfil de Instagram.** No existe todavía. Cuando se cree, configurar `NEXT_PUBLIC_INSTAGRAM_URL`; mientras esté vacía el sitio no muestra el botón.

## Decisiones tomadas (julio de 2026)

- **Responsable del tratamiento:** José Higinio Sosa Vazquez, persona física que opera bajo el nombre comercial Salón Campeche.
- **Conservación de datos:** 6 meses para solicitudes no concretadas, canceladas o rechazadas; 12 meses después del evento para eventos realizados.
- **Facturación:** el negocio no emite facturas. Se eliminaron del aviso de privacidad las referencias a RFC, domicilio fiscal y CFDI.
- **Autoridad competente:** Secretaría Anticorrupción y Buen Gobierno, a través de su Dirección General de Protección de Datos Personales del Sector Privado. Sustituye al extinto INAI conforme a la LFPDPPP publicada el 20 de marzo de 2025. Se retiraron las citas a artículos por número, que correspondían a la ley derogada de 2010.
- **Vigencia de cotizaciones:** 15 días naturales.
- **Precios:** finales en pesos mexicanos, sin impuestos ni cargos adicionales.
- **Anticipo:** 50% para apartar la fecha; el 50% restante a más tardar un día antes del evento.
- **Formas de pago:** efectivo y transferencia bancaria.
- **Depósito en garantía:** no se solicita. Se eliminó la cláusula y su definición; los daños se cuantifican al término del evento conforme a la cláusula 10.
- **Cancelación:** más de 60 días, 100% del anticipo; entre 30 y 60 días, 50%; menos de 30 días, no reembolsable.
- **Reprogramación:** un cambio de fecha sin costo avisando con 30 días naturales, sujeto a disponibilidad. Un segundo cambio se trata como cancelación.
- **Testimonios:** confirmados como reales y con autorización del cliente para publicar nombre y comentario.
- **Horarios de atención, estacionamiento gratuito, cierre a las 2:00 AM, dirección, teléfono y coordenadas del mapa:** confirmados como correctos.

## Seguimiento técnico

- La auditoría de dependencias de producción (`npm audit --omit=dev`) está limpia. La auditoría que incluye herramientas de desarrollo todavía reporta `brace-expansion` dentro de la cadena de ESLint; forzar la versión corregida rompe ESLint. Actualizar esa cadena cuando sus paquetes publiquen rangos compatibles, sin usar `npm audit fix --force`.
- Los límites de intentos se conservan en memoria y son adecuados para una sola instancia. Si el sitio se escala a varias réplicas, migrarlos a un almacén compartido como Redis.
- La cláusula 7 de los términos inyecta el precio vigente de la hora extra mediante `section.title.startsWith('7.')`. Si se renumeran las cláusulas, actualizar ese prefijo.
