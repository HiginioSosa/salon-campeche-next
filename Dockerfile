# syntax=docker/dockerfile:1

# Imagen de producción para Dokploy. Aprovecha `output: 'standalone'` de
# next.config.ts para copiar al runtime solo el servidor y las dependencias que
# Next detecta como necesarias.

# ---------- Dependencias ----------
FROM node:22-alpine AS deps
# libc6-compat y openssl son requisitos de los motores de Prisma en Alpine.
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- CLI de Prisma para las migraciones ----------
# Copiar node_modules/prisma desde el stage de compilación no basta: el CLI
# necesita dependencias transitivas (@prisma/config, effect...) que el árbol de
# producción no incluye. Se instala aislado, con la versión de package.json.
FROM node:22-alpine AS migrator
RUN apk add --no-cache libc6-compat openssl
WORKDIR /migrator
# El manifiesto se copia con otro nombre a propósito: si npm lo encuentra en el
# directorio de instalación intenta resolver el bloque `overrides` (que usa la
# referencia $postcss) y falla. Aquí solo se usa para leer la versión.
COPY package.json /tmp/app-package.json
# No eliminar motores de @prisma/engines para ahorrar espacio: si falta alguno,
# el CLI intenta descargarlo al arrancar y falla porque el contenedor corre como
# usuario sin permisos de escritura.
RUN PRISMA_VERSION=$(node -p "require('/tmp/app-package.json').devDependencies.prisma.replace(/[^0-9.]/g,'')") \
    && npm install --no-save --omit=optional prisma@$PRISMA_VERSION

# ---------- Compilación ----------
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next inserta las variables NEXT_PUBLIC_* en el bundle del navegador durante la
# compilación, por lo que deben existir aquí y no solo al ejecutar. Si no se
# pasan, el sitio usa los valores por defecto de src/lib/brand.ts.
# Llevan valor por defecto porque un ARG declarado y no recibido deja la
# variable como cadena vacía, no como indefinida.
ARG NEXT_PUBLIC_SITE_URL=https://www.saloncampeche.com
ARG NEXT_PUBLIC_FACEBOOK_URL=https://www.facebook.com/Saloncampeche
ARG NEXT_PUBLIC_INSTAGRAM_URL
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_FACEBOOK_URL=$NEXT_PUBLIC_FACEBOOK_URL \
    NEXT_PUBLIC_INSTAGRAM_URL=$NEXT_PUBLIC_INSTAGRAM_URL \
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION \
    NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate
RUN npm run build

# ---------- Ejecución ----------
FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nextjs -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Esquema y migraciones. No se copia prisma.config.ts a propósito: carga dotenv
# y TypeScript, que no existen aquí. El entrypoint pasa --schema explícitamente.
COPY --from=builder /app/prisma ./prisma

# Cliente de Prisma generado. Suele venir en el paquete standalone, pero se
# copia explícitamente porque el rastreo de dependencias de Next a veces omite
# los binarios del motor de consultas.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma

# bcryptjs lo usa scripts/seed-admin.mjs. Next lo empaqueta dentro de los chunks
# del servidor, así que no queda disponible como paquete suelto.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/bcryptjs ./node_modules/bcryptjs

# CLI aislado para aplicar migraciones al arrancar.
COPY --from=migrator /migrator/node_modules ./prisma-cli/node_modules

COPY scripts/seed-admin.mjs ./scripts/seed-admin.mjs
COPY docker-entrypoint.sh ./
# sed elimina los retornos de carro por si el archivo se clonó desde Windows con
# finales de línea CRLF, que impedirían ejecutarlo.
RUN sed -i 's/\r$//' docker-entrypoint.sh && chmod +x docker-entrypoint.sh

# Punto de montaje del volumen persistente donde vive la base de datos SQLite.
RUN mkdir -p /data && chown nextjs:nodejs /data
VOLUME /data

# Caché de imágenes optimizadas. Se crea con el dueño correcto para que, al
# montar un volumen encima, Docker herede estos permisos y el proceso pueda
# escribir. Sin volumen el caché se pierde en cada despliegue y el primer
# visitante paga la optimización de toda la galería.
RUN mkdir -p /app/.next/cache/images && chown -R nextjs:nodejs /app/.next/cache

USER nextjs
EXPOSE 3000

ENTRYPOINT ["/bin/sh", "/app/docker-entrypoint.sh"]
CMD ["node", "server.js"]
