import type { Metadata } from 'next'
import { businessInfo } from '@/lib/brand'
import { getPricingSnapshot } from '@/lib/pricing'

export async function generateMetadata(): Promise<Metadata> {
  const { prices } = await getPricingSnapshot()

  return {
    title: 'Servicios para eventos',
    description:
      'Renta de salón, DJ, decoración, mesa de dulces, juegos y personal para tu evento en Ixtapaluca. Consulta precios y ejemplos visuales.',
    keywords: [
      'servicios salon de fiestas',
      'renta salon ixtapaluca',
      'dj bodas estado mexico',
      'decoracion eventos sociales',
      'mesa dulces xv años',
      'juegos infantiles fiestas',
      'meseros eventos',
      'salon campeche servicios',
    ],
    alternates: {
      canonical: '/servicios',
    },
    openGraph: {
      title: `Servicios Completos para Eventos - ${businessInfo.name}`,
      description: `Conoce todos nuestros servicios profesionales para hacer de tu evento una celebración perfecta. Renta desde $${prices['salon-primer-piso'].toLocaleString('es-MX')} pesos.`,
      url: '/servicios',
    },
  }
}

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
