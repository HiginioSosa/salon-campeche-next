import { services } from '@/lib/services'

export type PriceCategory =
  | 'Salón y mobiliario'
  | 'Entretenimiento'
  | 'Decoración'
  | 'Personal y bebidas'
  | 'Servicios adicionales'
  | 'Políticas del salón'

export interface PriceDefinition {
  id: string
  name: string
  defaultPrice: number
  unit?: string
  category: PriceCategory
}

const categoryByService = (
  category: (typeof services)[number]['category']
): PriceCategory => {
  if (category === 'venue' || category === 'equipment')
    return 'Salón y mobiliario'
  if (category === 'entertainment') return 'Entretenimiento'
  if (category === 'decoration') return 'Decoración'
  return 'Personal y bebidas'
}

export const servicePriceDefinitions: PriceDefinition[] = services.map(
  service => ({
    id: service.id,
    name: service.name,
    defaultPrice: service.price,
    unit: service.unit,
    category: categoryByService(service.category),
  })
)

export const supplementalPriceDefinitions: PriceDefinition[] = [
  {
    id: 'animacion-infantil',
    name: 'Animación Infantil',
    defaultPrice: 800,
    unit: 'hora',
    category: 'Servicios adicionales',
  },
  {
    id: 'seguridad-evento',
    name: 'Seguridad Privada',
    defaultPrice: 300,
    unit: 'hora por guardia',
    category: 'Servicios adicionales',
  },
  {
    id: 'valet-parking',
    name: 'Valet Parking',
    defaultPrice: 200,
    unit: 'hora por persona',
    category: 'Servicios adicionales',
  },
  {
    id: 'hora-extra',
    name: 'Hora extra del salón',
    defaultPrice: 250,
    unit: 'hora',
    category: 'Políticas del salón',
  },
]

export const priceDefinitions: PriceDefinition[] = [
  ...servicePriceDefinitions,
  ...supplementalPriceDefinitions,
]

export const defaultPriceMap = Object.fromEntries(
  priceDefinitions.map(item => [item.id, item.defaultPrice])
) as Record<string, number>
