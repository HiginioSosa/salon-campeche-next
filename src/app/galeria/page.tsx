'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Images,
  Sparkles,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  MainLayout,
  Modal,
  Section,
  SectionHeader,
} from '@/components'
import { allEventGalleryImages, eventGalleryCategories } from '@/lib/gallery'

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)

  const filteredImages = useMemo(
    () =>
      selectedCategory === 'all'
        ? allEventGalleryImages
        : allEventGalleryImages.filter(
            galleryImage => galleryImage.categoryId === selectedCategory
          ),
    [selectedCategory]
  )

  const selectedImage = selectedImageId
    ? (filteredImages.find(
        galleryImage => galleryImage.id === selectedImageId
      ) ?? null)
    : null

  const navigateImage = (direction: 'previous' | 'next') => {
    if (!selectedImage) return
    const currentIndex = filteredImages.findIndex(
      galleryImage => galleryImage.id === selectedImage.id
    )
    const nextIndex =
      direction === 'previous'
        ? (currentIndex - 1 + filteredImages.length) % filteredImages.length
        : (currentIndex + 1) % filteredImages.length

    setSelectedImageId(filteredImages[nextIndex].id)
  }

  useEffect(() => {
    if (!selectedImage) return

    const handleArrows = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()

      const currentIndex = filteredImages.findIndex(
        galleryImage => galleryImage.id === selectedImage.id
      )
      const increment = event.key === 'ArrowLeft' ? -1 : 1
      const nextIndex =
        (currentIndex + increment + filteredImages.length) %
        filteredImages.length
      setSelectedImageId(filteredImages[nextIndex].id)
    }

    window.addEventListener('keydown', handleArrows)
    return () => window.removeEventListener('keydown', handleArrows)
  }, [filteredImages, selectedImage])

  return (
    <MainLayout whatsAppMessage='¡Hola! Vi sus imágenes de muestra y me gustaría cotizar una celebración en Salón Campeche.'>
      <Section variant='gradient' size='lg'>
        <SectionHeader
          as='h1'
          subtitle='Galería de inspiración'
          title='Imagina tu evento en Salón Campeche'
          description='Explora montajes, celebraciones y estilos creados sobre la arquitectura real de nuestro salón'
        />

        <div className='grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6'>
          {[
            { value: '80', label: 'Imágenes de eventos', icon: Images },
            { value: '8', label: 'Tipos de celebración', icon: Sparkles },
            { value: '15', label: 'Servicios disponibles', icon: Eye },
            { value: '2', label: 'Niveles del salón', icon: Images },
          ].map(stat => (
            <div
              key={stat.label}
              className='rounded-xl bg-background/50 p-4 text-center backdrop-blur-sm'
            >
              <stat.icon
                className='mx-auto mb-2 h-5 w-5 text-accent-3'
                aria-hidden='true'
              />
              <div className='font-caveat text-3xl font-bold text-accent-3'>
                {stat.value}
              </div>
              <p className='font-raleway text-sm text-gray-300'>{stat.label}</p>
            </div>
          ))}
        </div>

        <p className='mx-auto mt-6 max-w-3xl text-center font-raleway text-xs leading-relaxed text-gray-400'>
          Imágenes de muestra creadas a partir de referencias del espacio real.
          El resultado final depende de los servicios, colores y montaje que
          elijas.
        </p>
      </Section>

      <Section variant='dark' size='md'>
        <div className='mb-6 flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <Filter className='h-5 w-5 text-accent-3' aria-hidden='true' />
            <h2 className='font-raleway font-semibold text-foreground'>
              Filtrar por evento
            </h2>
          </div>
          <p className='font-raleway text-sm text-gray-300'>
            {filteredImages.length} imágenes
          </p>
        </div>

        <div className='flex flex-wrap justify-center gap-3'>
          <button
            type='button'
            onClick={() => {
              setSelectedCategory('all')
              setSelectedImageId(null)
            }}
            aria-pressed={selectedCategory === 'all'}
            className={`rounded-full px-4 py-2 font-raleway text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent-3 ${
              selectedCategory === 'all'
                ? 'bg-accent-3 text-background'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Todas ({allEventGalleryImages.length})
          </button>
          {eventGalleryCategories.map(category => (
            <button
              type='button'
              key={category.id}
              onClick={() => {
                setSelectedCategory(category.id)
                setSelectedImageId(null)
              }}
              aria-pressed={selectedCategory === category.id}
              className={`rounded-full px-4 py-2 font-raleway text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-accent-3 ${
                selectedCategory === category.id
                  ? 'bg-accent-3 text-background'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category.name} ({category.images.length})
            </button>
          ))}
        </div>
      </Section>

      <Section variant='default' size='xl'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'>
          {filteredImages.map((galleryImage, index) => (
            <Card
              key={galleryImage.id}
              role='button'
              tabIndex={0}
              aria-label={`Ampliar ${galleryImage.title} de ${galleryImage.categoryName}`}
              className='group cursor-pointer overflow-hidden transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-accent-3'
              onClick={() => setSelectedImageId(galleryImage.id)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedImageId(galleryImage.id)
                }
              }}
            >
              <CardContent className='p-0'>
                <div className='relative aspect-video overflow-hidden'>
                  <Image
                    src={galleryImage.src}
                    alt={galleryImage.alt}
                    fill
                    sizes='(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw'
                    className='object-cover transition-transform duration-700 group-hover:scale-105'
                    priority={index < 3}
                  />
                  <div className='absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent' />
                  <div className='absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 backdrop-blur-sm'>
                    <span className='font-raleway text-xs font-semibold text-accent-3'>
                      {galleryImage.categoryName}
                    </span>
                  </div>
                  <div className='absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-5'>
                    <div>
                      <h3 className='font-caveat text-2xl font-bold text-foreground'>
                        {galleryImage.title}
                      </h3>
                      <p className='font-raleway text-xs text-gray-300'>
                        Imagen de inspiración
                      </p>
                    </div>
                    <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-3 text-background transition-transform group-hover:scale-110'>
                      <Eye className='h-5 w-5' aria-hidden='true' />
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section variant='gradient' size='lg'>
        <div className='text-center'>
          <h2 className='mb-4 font-caveat text-4xl font-bold text-foreground'>
            ¿Encontraste un estilo para tu evento?
          </h2>
          <p className='mx-auto mb-8 max-w-2xl font-raleway text-lg text-gray-300'>
            Cuéntanos qué imágenes te gustaron y armamos una cotización con los
            servicios que necesitas.
          </p>
          <div className='flex flex-col justify-center gap-4 sm:flex-row'>
            <Button href='/paquetes' size='lg'>
              Cotizar mi evento
            </Button>
            <Button href='/contacto' variant='secondary' size='lg'>
              Hablar con nosotros
            </Button>
          </div>
        </div>
      </Section>

      <Modal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImageId(null)}
        labelledBy='gallery-modal-title'
        className='relative w-full max-w-6xl'
      >
        {selectedImage && (
          <div className='flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-gray-700 bg-gray-950 shadow-2xl'>
            <button
              type='button'
              onClick={() => setSelectedImageId(null)}
              aria-label='Cerrar imagen'
              className='absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-background/90 text-foreground transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
            >
              <X className='h-5 w-5' aria-hidden='true' />
            </button>

            <div className='relative aspect-video min-h-0 w-full shrink overflow-hidden bg-black'>
              <Image
                key={selectedImage.src}
                src={selectedImage.src}
                alt={selectedImage.alt}
                fill
                sizes='(max-width: 1200px) 100vw, 1200px'
                className='object-contain'
                priority
              />
              <button
                type='button'
                onClick={() => navigateImage('previous')}
                aria-label='Imagen anterior'
                className='absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
              >
                <ChevronLeft className='h-6 w-6' aria-hidden='true' />
              </button>
              <button
                type='button'
                onClick={() => navigateImage('next')}
                aria-label='Imagen siguiente'
                className='absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
              >
                <ChevronRight className='h-6 w-6' aria-hidden='true' />
              </button>
            </div>

            <div className='shrink-0 p-5 md:p-6'>
              <div className='flex flex-col justify-between gap-2 sm:flex-row sm:items-end'>
                <div>
                  <p className='font-raleway text-sm font-semibold text-accent-3'>
                    {selectedImage.categoryName}
                  </p>
                  <h2
                    id='gallery-modal-title'
                    className='font-caveat text-3xl font-bold text-foreground'
                  >
                    {selectedImage.title}
                  </h2>
                  <p className='mt-1 max-w-2xl font-raleway text-sm text-gray-400'>
                    {selectedImage.categoryDescription}
                  </p>
                </div>
                <p className='font-raleway text-sm text-gray-400'>
                  {filteredImages.findIndex(
                    galleryImage => galleryImage.id === selectedImage.id
                  ) + 1}{' '}
                  de {filteredImages.length}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </MainLayout>
  )
}
