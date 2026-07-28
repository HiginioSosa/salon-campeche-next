import { describe, expect, it } from 'vitest'
import { priceDefinitions } from './pricing-catalog'
import { parsePriceUpdates } from './pricing-validation'

const validForm = () => {
  const formData = new FormData()
  priceDefinitions.forEach(item => {
    formData.set(`price_${item.id}`, String(item.defaultPrice))
  })
  return formData
}

describe('parsePriceUpdates', () => {
  it('acepta todos los precios completos y enteros', () => {
    const result = parsePriceUpdates(validForm())
    expect(result).toHaveLength(priceDefinitions.length)
  })

  it('rechaza un formulario incompleto en vez de convertir faltantes en cero', () => {
    const formData = validForm()
    formData.delete(`price_${priceDefinitions[0].id}`)
    expect(parsePriceUpdates(formData)).toBeNull()
  })

  it('rechaza negativos, decimales y valores desproporcionados', () => {
    for (const invalid of ['-1', '10.5', '10000001']) {
      const formData = validForm()
      formData.set(`price_${priceDefinitions[0].id}`, invalid)
      expect(parsePriceUpdates(formData)).toBeNull()
    }
  })
})
