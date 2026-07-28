import { priceDefinitions } from '@/lib/pricing-catalog'

export type PriceUpdate = { id: string; price: number }

export function parsePriceUpdates(formData: FormData): PriceUpdate[] | null {
  const values = priceDefinitions.map(definition => {
    const rawValue = formData.get(`price_${definition.id}`)
    const price =
      typeof rawValue === 'string' && rawValue.trim() !== ''
        ? Number(rawValue)
        : Number.NaN
    return { id: definition.id, price }
  })

  return values.every(
    item =>
      Number.isInteger(item.price) &&
      item.price >= 0 &&
      item.price <= 10_000_000
  )
    ? values
    : null
}
