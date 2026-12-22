# syntax=docker/dockerfile:1

# Imagen de producción para Dokploy. Aprovecha `output: 'standalone'` de
# next.config.ts para copiar al runtime solo el servidor y las dependencias que
# Next detecta como necesarias.

# ---------- Dependencias ----------
FROM node:26-alpine AS deps
# libc6-compat y openssl son requisitos del motor de migraciones de Prisma.
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- CLI de Prisma para las migraciones ----------
# Copiar node_modules/prisma desde el stage de compilación no basta: el CLI
# necesita dependencias transitivas (@prisma/config, effect...) que el árbol de
# producción no incluye. Se instala aislado, con la versión de package.json.
FROM node:26-alpine AS migrator
RUN apk add --no-cache libc6-compat openssl
WORKDIR /migrator
# El manifiesto se copia fuera del directorio de instalación para que npm no
# instale toda la aplicación. Aquí solo se usa para leer la versión y los
# `overrides`, que corrigen dependencias vulnerables del propio CLI.
COPY package.json /tmp/app-package.json
# No eliminar motores de @prisma/engines para ahorrar espacio: si falta alguno,
# el CLI intenta descargarlo al arrancar y falla porque el contenedor corre como
# usuario sin permisos de escritura.
RUN node -e "const { devDependencies, overrides } = require('/tmp/app-package.json'); \
      const prisma = devDependencies.prisma.replace(/[^0-9.]/g, ''); \
      require('fs').writeFileSync('package.json', JSON.stringify({ private: true, dependencies: { prisma }, overrides }))" \
    && npm install --omit=optional

# ---------- Compilación ----------
FROM node:26-alpine AS builder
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
FROM node:26-alpine AS runner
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

# Esquema, migraciones y adaptador de SQLite. No se copia prisma.config.ts a
# propósito: carga dotenv y `prisma/config`, que no se pueden resolver aquí. El
# entrypoint usa prisma.config.docker.mjs.
COPY --from=builder /app/prisma ./prisma
COPY prisma.config.docker.mjs ./

# Todo lo que necesita scripts/seed-admin.mjs. Next empaqueta estas dependencias
# dentro de los chunks del servidor, así que no quedan disponibles como paquetes
# sueltos. bindings y file-uri-to-path cargan el binario de better-sqlite3.
COPY --from=builder /app/src/generated/prisma ./src/generated/prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client-runtime-utils ./node_modules/@prisma/client-runtime-utils
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/adapter-better-sqlite3 ./node_modules/@prisma/adapter-better-sqlite3
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/driver-adapter-utils ./node_modules/@prisma/driver-adapter-utils
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/debug ./node_modules/@prisma/debug
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/better-sqlite3 ./node_modules/better-sqlite3
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/bindings ./node_modules/bindings
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/file-uri-to-path ./node_modules/file-uri-to-path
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
