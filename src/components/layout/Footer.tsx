'use client'

import Link from 'next/link'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import { businessInfo } from '@/lib/brand'
import { mesEnCurso } from '@/lib/fechas'
import Image from 'next/image'
import { Facebook, Instagram } from '../ui/Icons'
import { usePricing } from '@/components/pricing/PricingProvider'

const footerNavigation = {
  servicios: [
    { name: 'Renta de Salón', href: '/servicios#salon' },
    { name: 'DJ y Sonido', href: '/servicios#entretenimiento' },
    { name: 'Decoración', href: '/servicios#decoracion' },
    { name: 'Mesa de Dulces', href: '/servicios#decoracion' },
    { name: 'Juegos Infantiles', href: '/servicios#entretenimiento' },
  ],
  informacion: [
    { name: 'Acerca de Nosotros', href: '/contacto' },
    { name: 'Galería de Eventos', href: '/galeria' },
    { name: 'Testimonios', href: '/#testimonios' },
    { name: 'Preguntas Frecuentes', href: '/faq' },
    { name: 'Política de Privacidad', href: '/privacidad' },
  ],
  eventos: [
    { name: 'Bodas', href: '/galeria' },
    { name: 'XV Años', href: '/galeria' },
    { name: 'Cumpleaños', href: '/galeria' },
    { name: 'Eventos Corporativos', href: '/galeria' },
    { name: 'Baby Shower', href: '/galeria' },
  ],
}

export default function Footer() {
  const { prices } = usePricing()
  const currentYear = mesEnCurso().anio

  return (
    <footer className='bg-gray-900/50 border-t border-gray-800'>
      <div className='container-section'>
        {/* Main Footer Content */}
        <div className='py-12 lg:py-16'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12'>
            {/* Información de la empresa */}
            <div className='lg:col-span-1'>
              <div className='flex justify-center items-center mb-6'>
                {/* Logo vertical del salón */}
                <Image
                  src='/logo-vertical.svg'
                  alt='Salón Campeche'
                  width={144}
                  height={144}
                  className='h-32 w-32 lg:h-36 lg:w-36'
                />
              </div>

              <p className='text-gray-300 font-raleway text-sm mb-6 leading-relaxed'>
                El escenario perfecto para celebrar tus momentos más
                importantes. Eventos sociales inolvidables en Ixtapaluca, Estado
                de México.
              </p>

              {/* Capacidades */}
              <div className='space-y-2 mb-6'>
                <div className='flex items-center text-sm text-gray-300'>
                  <span className='w-2 h-2 bg-accent-3 rounded-full mr-3'></span>
                  Hasta {businessInfo.capacity.firstFloor} personas (1 piso)
                </div>
                <div className='flex items-center text-sm text-gray-300'>
                  <span className='w-2 h-2 bg-accent-3 rounded-full mr-3'></span>
                  Hasta {businessInfo.capacity.bothFloors} personas (2 pisos)
                </div>
              </div>

              {/* Social Media */}
              {(businessInfo.contact.social.facebookUrl ||
                businessInfo.contact.social.instagramUrl) && (
                <div className='flex space-x-4'>
                  {businessInfo.contact.social.facebookUrl && (
                    <a
                      href={businessInfo.contact.social.facebookUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='w-10 h-10 bg-gray-800 hover:bg-accent-3 rounded-lg flex items-center justify-center transition-all duration-300 group'
                      aria-label='Facebook'
                    >
                      <Facebook className='w-5 h-5 text-gray-300 group-hover:text-background' />
                    </a>
                  )}
                  {businessInfo.contact.social.instagramUrl && (
                    <a
                      href={businessInfo.contact.social.instagramUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='w-10 h-10 bg-gray-800 hover:bg-accent-3 rounded-lg flex items-center justify-center transition-all duration-300 group'
                      aria-label='Instagram'
                    >
                      <Instagram className='w-5 h-5 text-gray-300 group-hover:text-background' />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Servicios */}
            <div>
              <h3 className='font-raleway font-bold text-lg text-foreground mb-6'>
                Servicios
              </h3>
              <ul className='space-y-3'>
                {footerNavigation.servicios.map(item => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className='text-gray-300 hover:text-accent-3 font-raleway text-sm transition-colors duration-200 flex items-center group'
                    >
                      <span className='w-1 h-1 bg-gray-500 rounded-full mr-3 group-hover:bg-accent-3 transition-colors duration-200'></span>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tipos de Eventos */}
            <div>
              <h3 className='font-raleway font-bold text-lg text-foreground mb-6'>
                Tipos de Eventos
              </h3>
              <ul className='space-y-3'>
                {footerNavigation.eventos.map(item => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className='text-gray-300 hover:text-accent-3 font-raleway text-sm transition-colors duration-200 flex items-center group'
                    >
                      <span className='w-1 h-1 bg-gray-500 rounded-full mr-3 group-hover:bg-accent-3 transition-colors duration-200'></span>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Información de Contacto */}
            <div>
              <h3 className='font-raleway font-bold text-lg text-foreground mb-6'>
                Contacto
              </h3>

              <div className='space-y-4'>
                <div className='flex items-start space-x-3'>
                  <MapPin className='w-5 h-5 text-accent-3 mt-0.5 shrink-0' />
                  <div>
                    <p className='text-gray-300 font-raleway text-sm leading-relaxed'>
                      {businessInfo.contact.address.full}
                    </p>
                  </div>
                </div>

                <div className='flex items-center space-x-3'>
                  <Phone className='w-5 h-5 text-accent-3 shrink-0' />
                  <a
                    href={`tel:${businessInfo.contact.phone}`}
                    className='text-gray-300 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
                  >
                    {businessInfo.contact.phone}
                  </a>
                </div>

                <div className='flex items-center space-x-3'>
                  <Mail className='w-5 h-5 text-accent-3 shrink-0' />
                  <a
                    href={`mailto:${businessInfo.contact.email}`}
                    className='text-gray-300 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
                  >
                    {businessInfo.contact.email}
                  </a>
                </div>

                <div className='flex items-start space-x-3'>
                  <Clock className='w-5 h-5 text-accent-3 mt-0.5 shrink-0' />
                  <div className='text-gray-300 font-raleway text-sm'>
                    <p>Eventos hasta las 2:00 AM</p>
                    <p>
                      Horas extras: $
                      {prices['hora-extra'].toLocaleString('es-MX')}/hora
                    </p>
                  </div>
                </div>
              </div>

              {/* Links de información */}
              <div className='mt-6'>
                <h4 className='font-raleway font-semibold text-foreground mb-3 text-sm'>
                  Información
                </h4>
                <ul className='space-y-2'>
                  {footerNavigation.informacion.slice(0, 3).map(item => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className='text-gray-300 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className='border-t border-gray-800 py-6'>
          <div className='flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0'>
            <div className='text-center md:text-left'>
              <p className='text-gray-400 font-raleway text-sm'>
                © {currentYear} {businessInfo.name}. Todos los derechos
                reservados.
              </p>
              <p className='text-gray-400 font-raleway text-xs mt-1'>
                Desarrollado con ❤️ para celebrar sin límites
              </p>
            </div>

            <div className='flex flex-wrap items-center justify-center gap-x-6 gap-y-2'>
              <Link
                href='/privacidad'
                className='text-gray-400 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
              >
                Privacidad
              </Link>
              <Link
                href='/terminos'
                className='text-gray-400 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
              >
                Términos
              </Link>
              <Link
                href='/faq'
                className='text-gray-400 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
              >
                Preguntas Frecuentes
              </Link>
              <a
                href='/sitemap.xml'
                className='text-gray-400 hover:text-accent-3 font-raleway text-sm transition-colors duration-200'
              >
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
