import 'server-only'

import { prisma } from '@/lib/db'
import { buildPopularPackages, services } from '@/lib/services'
import { defaultPriceMap, priceDefinitions } from '@/lib/pricing-catalog'
import type { Service } from '@/types'

export interface PricingSnapshot {
  prices: Record<string, number>
  services: Service[]
  packages: ReturnType<typeof buildPopularPackages>
}

export async function getPricingSnapshot(): Promise<PricingSnapshot> {
  let storedPrices: Awaited<
    ReturnType<typeof prisma.precioServicio.findMany>
  > = []
  try {
    storedPrices = await prisma.precioServicio.findMany()
  } catch {
    // Al compilar la imagen de Docker todavía no existe el archivo SQLite: el
    // sitio se construye con el catálogo por defecto y toma los precios reales
    // cuando el contenedor arranca con el volumen montado.
    // eslint-disable-next-line no-console
    console.warn(
      '[pricing] Sin acceso a la base de datos; se usan los precios por defecto.'
    )
  }
  const prices = {
    ...defaultPriceMap,
    ...Object.fromEntries(storedPrices.map(item => [item.id, item.precio])),
  }
  const pricedServices = services.map(service => ({
    ...service,
    price: prices[service.id] ?? service.price,
  }))

  return {
    prices,
    services: pricedServices,
    packages: buildPopularPackages(pricedServices),
  }
}

export async function getAdminPriceCatalog() {
  const snapshot = await getPricingSnapshot()
  return priceDefinitions.map(definition => ({
    ...definition,
    price: snapshot.prices[definition.id] ?? definition.defaultPrice,
  }))
}
