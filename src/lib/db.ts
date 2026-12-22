import { PrismaClient } from '@/generated/prisma/client'
import { crearAdaptador } from '../../prisma/adapter'

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter: crearAdaptador() })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
