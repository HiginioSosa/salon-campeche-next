import type { Metadata } from 'next'
import { businessInfo } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Cotizador de paquetes',
  description:
    'Cotiza tu evento personalizado con nuestro sistema interactivo. Combina servicios, obtén precios actualizados y descarga tu cotización en PDF.',
  keywords: [
    'cotizador eventos',
    'paquetes salon de fiestas',
    'precio evento personalizado',
    'cotizacion bodas xv años',
    'salon campeche precios',
    'calculadora eventos ixtapaluca',
    'cotizar salon de fiestas',
    'paquetes eventos mexico',
  ],
  alternates: {
    canonical: '/paquetes',
  },
  openGraph: {
    title: `Cotizador Interactivo para Eventos - ${businessInfo.name}`,
    description:
      'Crea el paquete perfecto para tu evento. Sistema inteligente de cotización con recomendaciones automáticas y descarga de PDF.',
    url: '/paquetes',
  },
}

export default function PaquetesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
