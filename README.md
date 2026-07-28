# Salón Campeche

Sitio público y panel privado de Salón Campeche, desarrollado con Next.js 16, React 19, TypeScript, Prisma y SQLite.

## Funcionalidades

- Catálogo de servicios con precios administrables y galerías de muestra.
- Paquetes y cotizador recalculados desde una sola fuente de precios.
- Descarga de cotizaciones en PDF.
- Galería de inspiración por tipo de evento.
- Calendario público de disponibilidad y solicitudes de fecha.
- Panel privado para revisar, autorizar, confirmar, cancelar y bloquear fechas.
- Administración centralizada de todos los precios.
- Integración con WhatsApp y avisos opcionales mediante Resend.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.

## Configuración local

```bash
npm install
Copy-Item .env.example .env.local
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Completa `.env.local` antes de ejecutar la siembra. Como mínimo configura:

- `AUTH_SECRET`: secreto largo y aleatorio para Auth.js.
- `ADMIN_EMAIL` y `ADMIN_PASSWORD`: acceso inicial al panel.
- `DATABASE_URL`: para desarrollo se recomienda `file:./salon.db`. Prisma lo resolverá como `prisma/salon.db`.
- `NEXT_PUBLIC_SITE_URL`: dominio público, sin diagonal final.

Las redes sociales son opcionales. Los botones solo aparecen cuando `NEXT_PUBLIC_FACEBOOK_URL` o `NEXT_PUBLIC_INSTAGRAM_URL` contienen URLs verificadas.

## Comandos

```bash
npm run dev          # desarrollo
npm run build        # compilación de producción
npm run start        # servidor de producción
npm run lint         # análisis estático
npm test             # pruebas automatizadas
npm run db:deploy    # aplica migraciones existentes
npm run db:seed      # crea/actualiza el administrador inicial
npm run db:studio    # inspección local de la base de datos
```

## Base de datos y despliegue

La aplicación usa SQLite y se compila con `output: 'standalone'`. En producción el archivo de base de datos debe vivir en un volumen persistente; no debe quedar solamente dentro de la imagen o contenedor.

Configuración sugerida:

```env
DATABASE_URL=file:/data/salon-campeche.db
```

Monta un volumen persistente en `/data` y ejecuta `npm run db:deploy` antes de iniciar una nueva versión. Haz copias de seguridad periódicas del archivo SQLite y prueba su restauración.

En un proyecto existente que todavía use `file:./prisma/dev.db`, Prisma puede haber creado `prisma/prisma/dev.db`. No cambies la ruta en producción sin mover o respaldar primero el archivo correcto.

## Correo de solicitudes

Cuando `RESEND_API_KEY` y `CORREO_AVISOS` están configurados, cada solicitud genera un aviso. Si faltan, la solicitud sigue guardándose y aparece en el panel, sin imprimir datos personales en los logs.

Para producción configura también un remitente verificado en Resend; el remitente de prueba no debe considerarse definitivo.

## Verificación antes de publicar

```bash
npm run lint
npm test
npx tsc --noEmit
npx prisma validate
npm run build
npm audit --omit=dev
```

Consulta [PENDIENTES-LEGALES-Y-NEGOCIO.md](./PENDIENTES-LEGALES-Y-NEGOCIO.md) antes de habilitar la indexación de las páginas legales.
