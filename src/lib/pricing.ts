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
  const storedPrices = await prisma.precioServicio.findMany()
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
