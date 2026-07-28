import type { Metadata } from 'next'
import { businessInfo } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Galería de inspiración',
  description:
    'Explora 80 imágenes de inspiración para bodas, XV años, cumpleaños y otros eventos, creadas con base en los espacios de nuestro salón.',
  keywords: [
    'galeria eventos salon campeche',
    'fotos bodas ixtapaluca',
    'eventos xv años estado mexico',
    'galeria salon de fiestas',
    'inspiracion eventos campeche',
    'fotos celebraciones ixtapaluca',
    'salon fiestas galeria',
    'eventos sociales fotos',
  ],
  openGraph: {
    title: `Galería de inspiración - ${businessInfo.name}`,
    description:
      'Descubre 80 imágenes de referencia para ocho tipos de eventos y visualiza distintas posibilidades de montaje en nuestros espacios.',
    url: '/galeria',
    locale: 'es_MX',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Galería de inspiración - ${businessInfo.name}`,
    description:
      'Inspírate con 80 imágenes de referencia para bodas, XV años, cumpleaños y otras celebraciones.',
  },
  alternates: {
    canonical: '/galeria',
  },
}

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
