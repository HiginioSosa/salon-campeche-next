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

- Node.js 26.
- npm 11.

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

Monta un volumen persistente en `/data`. El contenedor aplica las migraciones al arrancar, así que no hay que ejecutar `npm run db:deploy` a mano. Haz copias de seguridad periódicas del archivo SQLite y prueba su restauración.

Prisma se conecta a SQLite mediante `@prisma/adapter-better-sqlite3`. `prisma/database-url.ts` resuelve las rutas relativas desde la carpeta `prisma/`, tanto para el CLI como para la aplicación, y `prisma/adapter.ts` guarda las fechas como enteros en milisegundos (`unixepoch-ms`). No cambies ese formato: las fechas existentes dejarían de compararse bien con las nuevas.

En un proyecto existente que todavía use `file:./prisma/dev.db`, Prisma puede haber creado `prisma/prisma/dev.db`. No cambies la ruta en producción sin mover o respaldar primero el archivo correcto.

### Despliegue con Docker (Dokploy)

El `Dockerfile` compila en varias etapas y produce una imagen que se ejecuta como usuario sin privilegios. Al arrancar, `docker-entrypoint.sh` aplica las migraciones pendientes y crea o actualiza el administrador antes de levantar el servidor; si algo falla, el contenedor no inicia y la versión anterior sigue en pie.

Detalles que conviene conocer antes de tocar el `Dockerfile`:

- El CLI de Prisma se instala en una etapa aparte (`migrator`) y vive en `/app/prisma-cli`. Copiar `node_modules/prisma` desde la etapa de compilación no funciona: el CLI necesita dependencias transitivas que el árbol de producción no incluye. Tampoco se pueden borrar motores de `@prisma/engines` para ahorrar espacio, porque el CLI intenta descargar el que falte y el contenedor no tiene permisos de escritura.
- `prisma.config.ts` no se copia a la imagen porque carga `dotenv` y `prisma/config`. El entrypoint usa `prisma.config.docker.mjs`, que no tiene dependencias.
- El cliente de Prisma generado, el adaptador de SQLite y `bcryptjs` se copian por separado: Next los empaqueta dentro de los chunks del servidor y no quedan disponibles como paquetes sueltos para `scripts/seed-admin.mjs`. Node ejecuta directamente el TypeScript del cliente generado.
- Las variables `NEXT_PUBLIC_*` se insertan en el bundle del navegador durante la compilación, por lo que se declaran como `ARG`. Si no se pasan, el sitio usa los valores por defecto de `src/lib/brand.ts`.

Prueba local de la imagen:

```bash
docker build -t salon-campeche .
docker run -d --name salon -p 3000:3000 -v salon-data:/data \
  -e DATABASE_URL="file:/data/salon-campeche.db" \
  -e AUTH_SECRET="..." -e AUTH_TRUST_HOST=true \
  -e ADMIN_EMAIL="..." -e ADMIN_PASSWORD="..." \
  salon-campeche
```

### Respaldo de la base de datos

El archivo vive en el volumen, no en el contenedor. Para respaldarlo desde el servidor:

```bash
docker run --rm -v salon-campeche-data:/data -v $(pwd):/backup alpine \
  tar czf /backup/salon-$(date +%F).tar.gz -C /data .
```

Restaurar es el proceso inverso con `tar xzf` sobre el volumen, con la aplicación detenida.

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
