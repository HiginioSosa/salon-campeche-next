'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { parsePriceUpdates } from '@/lib/pricing-validation'

export type PriceActionState = {
  ok: boolean
  message: string
}

export async function updatePricesAction(
  _previousState: PriceActionState,
  formData: FormData
): Promise<PriceActionState> {
  const session = await auth()
  if (!session?.user) return { ok: false, message: 'No autorizado.' }

  const values = parsePriceUpdates(formData)
  if (!values) {
    return {
      ok: false,
      message:
        'Todos los precios deben ser números enteros entre $0 y $10,000,000.',
    }
  }

  try {
    await prisma.$transaction(
      values.map(item =>
        prisma.precioServicio.upsert({
          where: { id: item.id },
          update: { precio: item.price },
          create: { id: item.id, precio: item.price },
        })
      )
    )
  } catch {
    return {
      ok: false,
      message: 'No se pudieron guardar los precios. Inténtalo nuevamente.',
    }
  }

  revalidatePath('/', 'layout')
  revalidatePath('/admin')
  return {
    ok: true,
    message: 'Precios actualizados. Ya se reflejan en el sitio y el cotizador.',
  }
}
