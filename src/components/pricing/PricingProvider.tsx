'use client'

import { createContext, useContext } from 'react'
import type { Service } from '@/types'
import type { PopularPackage } from '@/lib/services'

interface PricingContextValue {
  prices: Record<string, number>
  services: Service[]
  packages: PopularPackage[]
}

const PricingContext = createContext<PricingContextValue | null>(null)

export function PricingProvider({
  value,
  children,
}: {
  value: PricingContextValue
  children: React.ReactNode
}) {
  return (
    <PricingContext.Provider value={value}>{children}</PricingContext.Provider>
  )
}

export function usePricing(): PricingContextValue {
  const context = useContext(PricingContext)
  if (!context) throw new Error('usePricing requiere PricingProvider')
  return context
}
