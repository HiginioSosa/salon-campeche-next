import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

// Content-Security-Policy. Usa 'unsafe-inline' para los estilos/scripts inline que
// inyecta Next.js (no hay middleware con nonce) y permite el iframe de Google Maps
// de la página de contacto. Las directivas estructurales (object-src, base-uri,
// frame-ancestors, form-action) aportan protección real contra clickjacking e
// inyección aunque se permita inline.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  'frame-src https://www.google.com https://maps.google.com',
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')

const nextConfig: NextConfig = {
  // Imagen Docker más ligera para el despliegue en el VPS (Dokploy).
  output: 'standalone',

  // Optimización de imágenes. Las fuentes de public/ ya son WebP de 300 KB o
  // menos, así que aquí solo interesa el redimensionado para cada pantalla.
  images: {
    // Sin AVIF a propósito: codificarlo cuesta más de diez veces lo que cuesta
    // WebP y, partiendo de originales que ya son WebP, el ahorro de bytes no
    // compensa. Con la galería pidiendo veinte imágenes a la vez, ese coste se
    // convertía en decenas de segundos de espera en un servidor de 2 núcleos.
    formats: ['image/webp'],
    // Cada ancho de esta lista es una variante que hay que codificar y guardar.
    // Se recortan los tamaños que ninguna pantalla real solicita en este sitio.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 128, 256, 384],
    // 30 días: una vez optimizada, la imagen no vuelve a procesarse. Las fuentes
    // son estáticas y cambian solo con un despliegue nuevo.
    minimumCacheTTL: 2592000,
  },

  // Optimización de compilación. Conserva warn/error en producción para no perder
  // avisos importantes (p.ej. el respaldo del correo de nuevas solicitudes).
  compiler: {
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
  },

  // No exponer la tecnología del servidor
  poweredByHeader: false,

  // Configuración experimental para mejor performance
  experimental: {
    optimizeCss: true,
    scrollRestoration: true,
  },

  // Headers de seguridad
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'same-origin',
          },
          {
            // Fuerza HTTPS en navegadores durante 2 años.
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            // Desactiva APIs del navegador que el sitio no usa.
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
    ]
  },
}

export default nextConfig
