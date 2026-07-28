'use client'

import { useEffect, useId, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Eye, X } from 'lucide-react'
import type { GalleryImage } from '@/lib/gallery'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

interface ServiceGalleryButtonProps {
  serviceName: string
  images: GalleryImage[]
}

export default function ServiceGalleryButton({
  serviceName,
  images,
}: ServiceGalleryButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const titleId = useId()

  const showPrevious = () => {
    setCurrentIndex(current =>
      current === 0 ? images.length - 1 : current - 1
    )
  }

  const showNext = () => {
    setCurrentIndex(current => (current + 1) % images.length)
  }

  useEffect(() => {
    if (!isOpen || images.length < 2) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setCurrentIndex(current =>
          current === 0 ? images.length - 1 : current - 1
        )
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setCurrentIndex(current => (current + 1) % images.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [images.length, isOpen])

  if (images.length === 0) return null

  const currentImage = images[currentIndex]

  return (
    <>
      <Button
        type='button'
        variant='outline'
        fullWidth
        icon={<Eye className='h-5 w-5' aria-hidden='true' />}
        onClick={() => {
          setCurrentIndex(0)
          setIsOpen(true)
        }}
        aria-haspopup='dialog'
        aria-label={`Ver imágenes de ${serviceName}`}
      >
        Ver imágenes
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        labelledBy={titleId}
        className='relative w-full max-w-5xl'
      >
        <div className='flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-gray-700 bg-gray-950 shadow-2xl'>
          <div className='flex shrink-0 items-center justify-between border-b border-gray-800 px-5 py-4'>
            <div>
              <h2
                id={titleId}
                className='font-caveat text-2xl font-bold text-foreground md:text-3xl'
              >
                {serviceName}
              </h2>
              <p className='font-raleway text-sm text-gray-400'>
                Imagen {currentIndex + 1} de {images.length} · Ejemplo visual
              </p>
            </div>
            <button
              type='button'
              onClick={() => setIsOpen(false)}
              aria-label='Cerrar galería'
              className='flex h-11 w-11 items-center justify-center rounded-full bg-gray-800 text-foreground transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
            >
              <X className='h-5 w-5' aria-hidden='true' />
            </button>
          </div>

          <div className='relative aspect-video min-h-0 w-full shrink overflow-hidden bg-black'>
            <Image
              key={currentImage.src}
              src={currentImage.src}
              alt={currentImage.alt}
              fill
              sizes='(max-width: 1024px) 100vw, 1024px'
              className='object-contain'
              priority
              loading='eager'
            />

            {images.length > 1 && (
              <>
                <button
                  type='button'
                  onClick={showPrevious}
                  aria-label='Imagen anterior'
                  className='absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-lg transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
                >
                  <ChevronLeft className='h-6 w-6' aria-hidden='true' />
                </button>
                <button
                  type='button'
                  onClick={showNext}
                  aria-label='Imagen siguiente'
                  className='absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-lg transition-colors hover:bg-accent-3 hover:text-background focus:outline-none focus:ring-2 focus:ring-accent-3'
                >
                  <ChevronRight className='h-6 w-6' aria-hidden='true' />
                </button>
              </>
            )}
          </div>

          <div className='shrink-0 px-5 py-4'>
            <p className='mb-4 font-raleway text-sm text-gray-300'>
              {currentImage.title}. Las imágenes muestran configuraciones de
              referencia; el montaje final se adapta a cada evento.
            </p>

            <div
              className='flex snap-x gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0'
              aria-label='Miniaturas'
            >
              {images.map((galleryImage, index) => (
                <button
                  type='button'
                  key={galleryImage.src}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Ver imagen ${index + 1}: ${galleryImage.title}`}
                  aria-current={index === currentIndex ? 'true' : undefined}
                  className={`relative h-14 w-24 shrink-0 snap-start overflow-hidden rounded-lg border-2 bg-black/40 transition-all focus:outline-none focus:ring-2 focus:ring-accent-3 sm:aspect-video sm:h-auto sm:w-auto sm:min-h-14 ${
                    index === currentIndex
                      ? 'border-accent-3 opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={galleryImage.src}
                    alt=''
                    fill
                    sizes='180px'
                    loading='eager'
                    className='object-contain p-0.5'
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
