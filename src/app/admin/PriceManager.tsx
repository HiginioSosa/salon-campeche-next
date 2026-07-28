'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Tag } from 'lucide-react'
import { Button, Card, CardContent } from '@/components'
import { updatePricesAction, type PriceActionState } from './price-actions'
import type { PriceCategory } from '@/lib/pricing-catalog'

interface AdminPriceItem {
  id: string
  name: string
  price: number
  defaultPrice: number
  unit?: string
  category: PriceCategory
}

const initialState: PriceActionState = { ok: false, message: '' }

export default function PriceManager({ items }: { items: AdminPriceItem[] }) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(
    updatePricesAction,
    initialState
  )
  const categories = [...new Set(items.map(item => item.category))]

  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state.ok])

  return (
    <Card variant='outlined' padding='md'>
      <CardContent>
        <div className='mb-6 flex items-start gap-3'>
          <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-3/20 text-accent-3'>
            <Tag className='h-5 w-5' aria-hidden='true' />
          </div>
          <div>
            <h2 className='font-caveat text-3xl font-bold text-foreground'>
              Precios de servicios
            </h2>
            <p className='font-raleway text-sm leading-relaxed text-gray-400'>
              Los paquetes, cotizaciones, PDF y páginas públicas se recalculan
              automáticamente al guardar.
            </p>
          </div>
        </div>

        <form action={formAction} className='space-y-8'>
          {categories.map(category => (
            <fieldset key={category} className='space-y-4'>
              <legend className='mb-3 font-raleway text-base font-bold text-accent-3'>
                {category}
              </legend>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
                {items
                  .filter(item => item.category === category)
                  .map(item => {
                    const inputId = `admin-price-${item.id}`
                    return (
                      <div
                        key={item.id}
                        className='rounded-xl border border-gray-800 bg-gray-950/40 p-4'
                      >
                        <label
                          htmlFor={inputId}
                          className='mb-2 block font-raleway text-sm font-semibold text-foreground'
                        >
                          {item.name}
                        </label>
                        <div className='relative'>
                          <span className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>
                            $
                          </span>
                          <input
                            id={inputId}
                            name={`price_${item.id}`}
                            type='number'
                            inputMode='numeric'
                            min='0'
                            max='10000000'
                            step='1'
                            defaultValue={item.price}
                            className='input-custom w-full pl-7'
                            required
                          />
                        </div>
                        <div className='mt-2 flex flex-wrap justify-between gap-2 font-raleway text-xs text-gray-500'>
                          <span>
                            {item.unit ? `Por ${item.unit}` : 'Precio fijo'}
                          </span>
                          <span>
                            Base: ${item.defaultPrice.toLocaleString('es-MX')}
                          </span>
                        </div>
                      </div>
                    )
                  })}
              </div>
            </fieldset>
          ))}

          {state.message && (
            <p
              role={state.ok ? 'status' : 'alert'}
              className={`rounded-lg border p-3 font-raleway text-sm ${
                state.ok
                  ? 'border-green-500/40 bg-green-500/10 text-green-300'
                  : 'border-red-500/40 bg-red-500/10 text-red-300'
              }`}
            >
              {state.message}
            </p>
          )}

          <div className='flex justify-end'>
            <Button
              type='submit'
              loading={pending}
              icon={<Save className='h-4 w-4' aria-hidden='true' />}
              className='w-full sm:w-auto'
            >
              Guardar todos los precios
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
