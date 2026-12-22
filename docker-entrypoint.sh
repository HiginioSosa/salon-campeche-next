#!/bin/sh
# Arranque del contenedor: deja la base de datos al día antes de levantar el
# servidor. Si algo falla aquí, el contenedor no inicia y Dokploy conserva la
# versión anterior en ejecución.
set -e

echo "[entrypoint] Aplicando migraciones pendientes..."
node /app/prisma-cli/node_modules/prisma/build/index.js migrate deploy \
  --config /app/prisma.config.docker.mjs

echo "[entrypoint] Verificando usuario administrador..."
# El aviso silenciado solo indica que Node detecta por sí mismo que los .ts son ESM.
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/seed-admin.mjs

echo "[entrypoint] Iniciando la aplicacion..."
exec "$@"
