import { config } from 'dotenv'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../src/generated/prisma/client'
import { crearAdaptador } from './adapter'

// Cargar variables (DATABASE_URL en .env; ADMIN_* en .env.local).
config({ path: '.env' })
config({ path: '.env.local' })

const prisma = new PrismaClient({ adapter: crearAdaptador() })

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    throw new Error('Define ADMIN_EMAIL y ADMIN_PASSWORD en el entorno')
  }
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.usuarioAdmin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  })
  // eslint-disable-next-line no-console
  console.log('Admin sembrado:', email)
}

main()
  .catch(e => {
    // eslint-disable-next-line no-console
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
