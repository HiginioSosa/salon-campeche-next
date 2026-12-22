import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { resolverUrlSqlite } from './database-url.ts'

/** Adaptador de SQLite que comparten la aplicación y los scripts de siembra. */
export function crearAdaptador(): PrismaBetterSqlite3 {
  return new PrismaBetterSqlite3(
    {
      // Se evalúa al conectar y no al importar: la compilación carga este módulo
      // sin DATABASE_URL y solo debe fallar quien intente consultar.
      get url() {
        const url = process.env.DATABASE_URL
        if (!url) throw new Error('Define DATABASE_URL en el entorno')
        return resolverUrlSqlite(url)
      },
      // Sin esto, una ruta equivocada crearía una base vacía en silencio.
      fileMustExist: true,
    },
    // Las fechas están guardadas como enteros en milisegundos. El formato por
    // defecto (texto ISO) no se puede comparar ni ordenar junto con ellas.
    { timestampFormat: 'unixepoch-ms' }
  )
}
