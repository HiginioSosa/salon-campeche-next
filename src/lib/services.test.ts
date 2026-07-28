import { describe, expect, it } from 'vitest'
import { buildPopularPackages, services } from './services'

describe('precios dinámicos de paquetes', () => {
  it('conserva los totales base del catálogo', () => {
    const packages = buildPopularPackages(services)
    expect(packages.map(pkg => pkg.basePrice)).toEqual([8200, 14650, 25150])
  })

  it('recalcula los paquetes al cambiar un servicio', () => {
    const repricedServices = services.map(service =>
      service.id === 'dj-sonido' ? { ...service, price: 3000 } : service
    )
    const packages = buildPopularPackages(repricedServices)

    expect(packages.find(pkg => pkg.id === 'basico-150')?.basePrice).toBe(8200)
    expect(packages.find(pkg => pkg.id === 'completo-150')?.basePrice).toBe(
      14950
    )
    expect(packages.find(pkg => pkg.id === 'premium-250')?.basePrice).toBe(
      25450
    )
  })

  it('multiplica correctamente servicios cobrados por unidad', () => {
    const repricedServices = services.map(service =>
      service.id === 'mesas-sencillas' ? { ...service, price: 250 } : service
    )
    const basic = buildPopularPackages(repricedServices).find(
      pkg => pkg.id === 'basico-150'
    )

    expect(basic?.basePrice).toBe(8950)
  })
})
