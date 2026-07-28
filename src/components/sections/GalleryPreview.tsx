import Image from 'next/image'
import Link from 'next/link'
import { Eye, Images, Layers3, Sparkles } from 'lucide-react'
import { Button, Section, SectionHeader } from '@/components'
import { eventGalleryCategories } from '@/lib/gallery'

const featuredCategories = eventGalleryCategories.slice(0, 6)

export default function GalleryPreview() {
  return (
    <Section variant='default' size='xl'>
      <SectionHeader
        subtitle='Galería de inspiración'
        title='Visualiza tu celebración en nuestro salón'
        description='Explora estilos y montajes creados sobre la arquitectura real de Salón Campeche'
      />

      <div className='mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
        {featuredCategories.map(category => {
          const coverImage = category.images[0]

          return (
            <Link
              href='/galeria'
              key={category.id}
              aria-label={`Ver galería de ${category.name}`}
              className='group relative aspect-video overflow-hidden rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-3'
            >
              <Image
                src={coverImage.src}
                alt={coverImage.alt}
                fill
                sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
                className='object-cover transition-transform duration-700 group-hover:scale-105'
              />
              <div className='absolute inset-0 bg-linear-to-t from-background via-background/10 to-transparent' />
              <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5'>
                <div>
                  <p className='font-caveat text-2xl font-bold text-foreground'>
                    {category.name}
                  </p>
                  <p className='font-raleway text-xs text-gray-300'>
                    {category.images.length} imágenes de muestra
                  </p>
                </div>
                <span className='flex h-10 w-10 items-center justify-center rounded-full bg-accent-3 text-background transition-transform group-hover:scale-110'>
                  <Eye className='h-5 w-5' aria-hidden='true' />
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      <div className='mb-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6'>
        {[
          { value: '80', label: 'Imágenes', icon: Images },
          { value: '8', label: 'Tipos de evento', icon: Sparkles },
          { value: '15', label: 'Servicios', icon: Eye },
          { value: '2', label: 'Niveles', icon: Layers3 },
        ].map(stat => (
          <div
            key={stat.label}
            className='rounded-xl bg-gray-900/30 p-5 text-center backdrop-blur-sm'
          >
            <stat.icon
              className='mx-auto mb-2 h-5 w-5 text-accent-3'
              aria-hidden='true'
            />
            <div className='font-caveat text-3xl font-bold text-accent-3 md:text-4xl'>
              {stat.value}
            </div>
            <p className='font-raleway text-sm text-gray-300'>{stat.label}</p>
          </div>
        ))}
      </div>

      <div className='mb-10 text-center'>
        <h3 className='mb-5 font-caveat text-3xl font-bold text-foreground'>
          Ideas para cada tipo de celebración
        </h3>
        <div className='flex flex-wrap justify-center gap-3'>
          {eventGalleryCategories.map(category => (
            <span
              key={category.id}
              className='rounded-full border border-accent-3/30 bg-accent-3/10 px-4 py-2 font-raleway text-sm font-semibold text-accent-3'
            >
              {category.name}
            </span>
          ))}
        </div>
      </div>

      <div className='text-center'>
        <p className='mx-auto mb-6 max-w-2xl font-raleway text-sm text-gray-400'>
          Las imágenes son ejemplos visuales de montajes posibles y no registros
          documentales de clientes específicos.
        </p>
        <Button href='/galeria' size='lg' icon={<Eye className='h-5 w-5' />}>
          Explorar galería completa
        </Button>
      </div>
    </Section>
  )
}
