// Crea o actualiza el usuario administrador a partir de ADMIN_EMAIL y
// ADMIN_PASSWORD. Se ejecuta en cada arranque del contenedor y es idempotente:
// como el panel no permite cambiar la contraseña, rotarla consiste en editar la
// variable en Dokploy y reiniciar la aplicación.
//
// Equivale a `prisma/seed.ts` pero sin tsx ni dotenv, que son dependencias de
// desarrollo y no existen en la imagen de producción.
import bcrypt from 'bcryptjs'
import { crearAdaptador } from '../prisma/adapter.ts'
import { PrismaClient } from '../src/generated/prisma/client.ts'

const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD

if (!email || !password) {
  // eslint-disable-next-line no-console
  console.warn(
    '[seed-admin] ADMIN_EMAIL o ADMIN_PASSWORD sin definir; no se creó ningún administrador.'
  )
  process.exit(0)
}

const prisma = new PrismaClient({ adapter: crearAdaptador() })

try {
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.usuarioAdmin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  })
  // eslint-disable-next-line no-console
  console.log('[seed-admin] Administrador listo:', email)
} finally {
  await prisma.$disconnect()
}
