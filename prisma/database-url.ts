import { resolve } from 'node:path'

const PREFIJO = 'file:'

/**
 * Convierte en absoluta la ruta relativa de una URL `file:`, tomando como base la
 * carpeta `prisma/`. El CLI de Prisma y el adaptador de SQLite usan cada uno un
 * directorio base distinto; con esta función ambos abren el mismo archivo.
 */
export function resolverUrlSqlite(url: string): string {
  if (!url.startsWith(PREFIJO)) return url
  const ruta = url.slice(PREFIJO.length)
  return PREFIJO + resolve(process.cwd(), 'prisma', ruta)
}
