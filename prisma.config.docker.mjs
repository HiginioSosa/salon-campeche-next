// Configuración del CLI de Prisma dentro de la imagen de producción. No usa
// dotenv ni `prisma/config`, que no se pueden resolver desde /app.
import { resolverUrlSqlite } from './prisma/database-url.ts'

const config = {
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: resolverUrlSqlite(process.env.DATABASE_URL ?? '') },
}

export default config
