import { config as loadEnv } from 'dotenv'
import { defineConfig } from 'prisma/config'
import { resolverUrlSqlite } from './prisma/database-url'

loadEnv({ path: '.env' })
loadEnv({ path: '.env.local', override: true })

const databaseUrl = process.env.DATABASE_URL

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // `prisma generate` funciona sin DATABASE_URL (compilación de la imagen).
  datasource: {
    url: databaseUrl ? resolverUrlSqlite(databaseUrl) : undefined,
  },
})
