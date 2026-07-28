export interface GalleryImage {
  src: string
  title: string
  alt: string
}

export interface EventGalleryCategory {
  id: string
  name: string
  description: string
  images: GalleryImage[]
}

const wordLabels: Record<string, string> = {
  anos: 'años',
  atencion: 'atención',
  cafe: 'café',
  celebracion: 'celebración',
  circulo: 'círculo',
  coctel: 'cóctel',
  decoracion: 'decoración',
  dj: 'DJ',
  estrategica: 'estratégica',
  fria: 'fría',
  generacion: 'generación',
  generico: 'genérico',
  iluminacion: 'iluminación',
  instalacion: 'instalación',
  microfono: 'micrófono',
  musica: 'música',
  ninos: 'niños',
  petroleo: 'petróleo',
  planeacion: 'planeación',
  recepcion: 'recepción',
  renovacion: 'renovación',
  romantica: 'romántica',
  salon: 'salón',
  trampolin: 'trampolín',
  vacio: 'vacío',
}

function titleFromFile(fileName: string) {
  const parts = fileName.replace(/\.webp$/i, '').split('-')
  const numberIndex = parts.findIndex(part => /^\d+$/.test(part))
  const descriptiveParts =
    numberIndex >= 0 ? parts.slice(numberIndex + 1) : parts
  const title = descriptiveParts.map(part => wordLabels[part] ?? part).join(' ')

  return title.charAt(0).toUpperCase() + title.slice(1)
}

function image(src: string, context: string): GalleryImage {
  const title = titleFromFile(src.split('/').at(-1) ?? src)

  return {
    src,
    title,
    alt: `${context}: ${title.toLocaleLowerCase('es-MX')} en el Salón Campeche`,
  }
}

function eventCategory(
  id: string,
  name: string,
  folder: string,
  description: string,
  files: string[]
): EventGalleryCategory {
  return {
    id,
    name,
    description,
    images: files.map(file =>
      image(`/images/gallery/events/${folder}/${file}`, name)
    ),
  }
}

export const eventGalleryCategories: EventGalleryCategory[] = [
  eventCategory(
    'boda',
    'Bodas',
    'bodas',
    'Recepciones elegantes, ceremonias civiles y momentos familiares.',
    [
      'boda-01-primer-baile.webp',
      'boda-02-montaje-elegante.webp',
      'boda-03-brindis-recepcion.webp',
      'boda-04-mesa-principal-salvia.webp',
      'boda-05-pastel-terracota.webp',
      'boda-06-recepcion-ambos-pisos.webp',
      'boda-07-pista-dj-romantica.webp',
      'boda-08-detalles-mesa.webp',
      'boda-09-ceremonia-civil.webp',
      'boda-10-brindis-familiar.webp',
    ]
  ),
  eventCategory(
    'xv-anos',
    'XV años',
    'xv-anos',
    'Montajes, vals, fiesta y retratos con diferentes paletas de color.',
    [
      'xv-01-gran-entrada.webp',
      'xv-02-vals-familiar.webp',
      'xv-03-montaje-completo.webp',
      'xv-04-mesa-principal-lila.webp',
      'xv-05-pastel-rojo-vino.webp',
      'xv-06-fiesta-dj-plata.webp',
      'xv-07-mesa-dulces-vintage.webp',
      'xv-08-vista-segundo-piso.webp',
      'xv-09-velas-pastel-familiar.webp',
      'xv-10-retrato-familiar-lavanda.webp',
    ]
  ),
  eventCategory(
    'aniversario',
    'Aniversarios',
    'aniversarios',
    'Celebraciones románticas, cenas y reuniones de varias generaciones.',
    [
      'aniversario-01-brindis.webp',
      'aniversario-02-baile.webp',
      'aniversario-03-renovacion-votos.webp',
      'aniversario-06-pastel-plata.webp',
      'aniversario-07-recepcion-ambos-pisos.webp',
      'aniversario-08-detalle-mesa-romantica.webp',
      'aniversario-09-retrato-multigeneracional.webp',
      'aniversario-10-bienvenida-familiar.webp',
      'aniversario-11-cena-multigeneracional.webp',
      'aniversario-12-cafe-y-postres.webp',
    ]
  ),
  eventCategory(
    'cumpleanos-adultos',
    'Cumpleaños de adultos',
    'cumpleanos-adultos',
    'Cenas, brindis y fiestas con estilos modernos y tropicales.',
    [
      'cumpleadulto-01-pastel-brindis.webp',
      'cumpleadulto-02-fiesta-dj.webp',
      'cumpleadulto-03-montaje-tropical.webp',
      'cumpleadulto-04-cena-azul-petroleo.webp',
      'cumpleadulto-05-coctel-terracota.webp',
      'cumpleadulto-06-mesa-dulces-minimalista.webp',
      'cumpleadulto-07-vista-elevada-fiesta.webp',
      'cumpleadulto-08-detalle-brindis.webp',
      'cumpleadulto-09-discurso-familiar.webp',
      'cumpleadulto-10-retrato-amigos.webp',
    ]
  ),
  eventCategory(
    'cumpleanos-infantiles',
    'Cumpleaños infantiles',
    'cumpleanos-infantiles',
    'Juegos, inflables, trampolín y mesas temáticas para toda la familia.',
    [
      'infantil-01-selva-pastel.webp',
      'infantil-02-inflable-aventura.webp',
      'infantil-03-pastel-mesa-dulces.webp',
      'infantil-04-trampolin-espacio.webp',
      'infantil-05-mesas-bosque.webp',
      'infantil-06-juegos-y-pastel.webp',
      'infantil-07-momento-velitas.webp',
      'infantil-08-detalle-mesa-dulces.webp',
      'infantil-09-actividad-creativa.webp',
      'infantil-10-juego-en-circulo.webp',
    ]
  ),
  eventCategory(
    'graduacion',
    'Graduaciones',
    'graduaciones',
    'Banquetes, discursos, retratos de generación y celebración familiar.',
    [
      'graduacion-01-birrete-celebracion.webp',
      'graduacion-02-familia-banquete.webp',
      'graduacion-03-montaje-elegante.webp',
      'graduacion-04-mesa-honor-azul.webp',
      'graduacion-05-brindis-generacion.webp',
      'graduacion-06-discurso-sonido.webp',
      'graduacion-08-detalle-birrete-vajilla.webp',
      'graduacion-09-retrato-generacion.webp',
      'graduacion-10-felicitacion-familiar.webp',
      'graduacion-11-entrada-generacion.webp',
    ]
  ),
  eventCategory(
    'baby-shower',
    'Baby shower',
    'baby-shower',
    'Montajes suaves, mesas de dulces y celebraciones familiares.',
    [
      'babyshower-01-montaje-salvia.webp',
      'babyshower-02-arco-rosa-empolvado.webp',
      'babyshower-03-mesa-dulces-azul.webp',
      'babyshower-04-brindis-familiar.webp',
      'babyshower-05-juegos-invitados.webp',
      'babyshower-06-boho-neutro.webp',
      'babyshower-09-retrato-familiar-salvia.webp',
      'babyshower-10-apertura-regalos.webp',
      'babyshower-11-brunch-familiar.webp',
      'babyshower-12-corte-pastel-familiar.webp',
    ]
  ),
  eventCategory(
    'corporativo',
    'Eventos corporativos',
    'corporativos',
    'Seminarios, talleres, reuniones, premiaciones y networking.',
    [
      'corporativo-02-networking.webp',
      'corporativo-05-lanzamiento-generico.webp',
      'corporativo-06-cena-empresa.webp',
      'corporativo-07-premiacion.webp',
      'corporativo-09-seminario.webp',
      'corporativo-10-taller-colaborativo.webp',
      'corporativo-11-coffee-break.webp',
      'corporativo-12-registro.webp',
      'corporativo-13-planeacion-estrategica.webp',
      'corporativo-14-retrato-equipo.webp',
    ]
  ),
]

function serviceImages(
  serviceName: string,
  folder: string,
  files: string[]
): GalleryImage[] {
  return files.map(file =>
    image(`/images/gallery/services/${folder}/${file}`, serviceName)
  )
}

function eventImages(
  serviceName: string,
  folder: string,
  files: string[]
): GalleryImage[] {
  return files.map(file =>
    image(`/images/gallery/events/${folder}/${file}`, serviceName)
  )
}

export const serviceGalleryImages: Record<string, GalleryImage[]> = {
  'salon-primer-piso': serviceImages(
    'Renta del primer piso',
    'renta-primer-piso',
    [
      'renta-primer-piso-01-vacio-frontal.webp',
      'renta-primer-piso-02-vacio-lateral.webp',
      'renta-primer-piso-03-montaje-100.webp',
      'renta-primer-piso-04-montaje-150.webp',
      'renta-primer-piso-05-ambiente-nocturno.webp',
    ]
  ),
  'salon-ambos-pisos': [
    ...serviceImages('Renta de ambos pisos', 'renta-ambos-pisos', [
      'renta-ambos-pisos-04-montaje-250.webp',
    ]),
    ...eventImages('Renta de ambos pisos', 'bodas', [
      'boda-06-recepcion-ambos-pisos.webp',
    ]),
    ...eventImages('Renta de ambos pisos', 'xv-anos', [
      'xv-08-vista-segundo-piso.webp',
    ]),
    ...eventImages('Renta de ambos pisos', 'aniversarios', [
      'aniversario-07-recepcion-ambos-pisos.webp',
    ]),
    ...eventImages('Renta de ambos pisos', 'cumpleanos-adultos', [
      'cumpleadulto-07-vista-elevada-fiesta.webp',
    ]),
  ],
  'mesas-vestidas': [
    ...serviceImages('Mesas vestidas', 'mesas-vestidas', [
      'servicio-02-mesas-vestidas.webp',
      'mesas-vestidas-04-esmeralda.webp',
      'mesas-vestidas-05-montaje-completo.webp',
    ]),
    ...eventImages('Mesas vestidas', 'bodas', [
      'boda-02-montaje-elegante.webp',
    ]),
    ...eventImages('Mesas vestidas', 'xv-anos', [
      'xv-03-montaje-completo.webp',
    ]),
  ],
  'mesas-sencillas': [
    ...serviceImages('Mesas sencillas', 'mesas-sencillas', [
      'servicio-01-mesas-sencillas.webp',
      'mesas-sencillas-02-circular.webp',
      'mesas-sencillas-03-rectangular.webp',
      'mesas-sencillas-05-en-uso.webp',
    ]),
    ...serviceImages('Mesas sencillas', 'renta-primer-piso', [
      'renta-primer-piso-03-montaje-100.webp',
    ]),
  ],
  vajilla: serviceImages('Vajilla completa', 'vajilla-completa', [
    'vajilla-01-lugar-completo.webp',
    'vajilla-02-detalle-cristal.webp',
    'vajilla-03-mesa-diez.webp',
    'vajilla-04-tres-tiempos.webp',
    'vajilla-05-mesero-montando.webp',
  ]),
  'dj-sonido': [
    ...eventImages('DJ con sonido y luces', 'bodas', [
      'boda-07-pista-dj-romantica.webp',
    ]),
    ...eventImages('DJ con sonido y luces', 'xv-anos', [
      'xv-06-fiesta-dj-plata.webp',
    ]),
    ...eventImages('DJ con sonido y luces', 'cumpleanos-adultos', [
      'cumpleadulto-02-fiesta-dj.webp',
    ]),
    ...eventImages('DJ con sonido y luces', 'graduaciones', [
      'graduacion-06-discurso-sonido.webp',
    ]),
    ...eventImages('DJ con sonido y luces', 'corporativos', [
      'corporativo-09-seminario.webp',
    ]),
  ],
  'inflable-ninos': [
    ...serviceImages('Inflable para niños', 'inflable-ninos', [
      'inflable-01-instalacion-completa.webp',
      'inflable-02-vista-lateral.webp',
      'inflable-04-seguridad.webp',
      'inflable-05-fiesta-infantil.webp',
    ]),
    ...eventImages('Inflable para niños', 'cumpleanos-infantiles', [
      'infantil-02-inflable-aventura.webp',
    ]),
  ],
  trampolin: [
    ...serviceImages('Trampolín grande', 'trampolin-grande', [
      'trampolin-01-instalacion-completa.webp',
      'trampolin-02-vista-lateral.webp',
      'trampolin-03-en-uso.webp',
      'trampolin-04-acceso-seguro.webp',
    ]),
    ...eventImages('Trampolín grande', 'cumpleanos-infantiles', [
      'infantil-04-trampolin-espacio.webp',
    ]),
  ],
  'adornos-sencillos': serviceImages('Adornos sencillos', 'adornos-sencillos', [
    'adornos-sencillos-01-conjunto.webp',
    'adornos-sencillos-02-arco.webp',
    'adornos-sencillos-03-cuatro-torres.webp',
    'adornos-sencillos-04-barandal.webp',
    'adornos-sencillos-05-variante-terracota.webp',
  ]),
  'adornos-con-luz': [
    ...serviceImages('Adornos con luz', 'adornos-con-luz', [
      'adornos-luz-01-conjunto-nocturno.webp',
      'adornos-luz-02-arco-led.webp',
      'adornos-luz-03-torres.webp',
    ]),
    ...eventImages('Adornos con luz', 'bodas', [
      'boda-07-pista-dj-romantica.webp',
    ]),
    ...eventImages('Adornos con luz', 'xv-anos', [
      'xv-06-fiesta-dj-plata.webp',
    ]),
  ],
  'mesa-dulces': serviceImages('Mesa de dulces', 'mesa-dulces', [
    'mesa-dulces-01-boda.webp',
    'mesa-dulces-02-xv.webp',
    'mesa-dulces-03-infantil.webp',
    'mesa-dulces-04-adulto.webp',
    'mesa-dulces-05-detalle.webp',
  ]),
  meseros: [
    ...serviceImages('Servicio de meseros', 'meseros', [
      'servicio-03-meseros.webp',
      'meseros-02-montaje-mesa.webp',
      'meseros-03-servicio-bandeja.webp',
      'meseros-04-atencion-mesa.webp',
    ]),
    ...serviceImages('Servicio de meseros', 'vajilla-completa', [
      'vajilla-05-mesero-montando.webp',
    ]),
  ],
  'cerveza-corona': serviceImages('Cerveza Corona o Victoria', 'cervezas', [
    'cerveza-corona-victoria-01-fria.webp',
    'cerveza-corona-victoria-02-carton.webp',
    'cerveza-corona-victoria-03-barra.webp',
    'cerveza-corona-victoria-04-mesero.webp',
    'cerveza-corona-victoria-05-evento.webp',
  ]),
  'cerveza-indio': serviceImages('Cerveza Indio o Tecate', 'cervezas', [
    'cerveza-corona-victoria-03-barra.webp',
    'cerveza-corona-victoria-05-evento.webp',
    'cerveza-xx-01-fria.webp',
    'cerveza-xx-03-barra.webp',
    'cerveza-xx-05-mesa-adultos.webp',
  ]),
  'cerveza-xx': serviceImages('Cerveza XX Lager', 'cervezas', [
    'cerveza-xx-01-fria.webp',
    'cerveza-xx-02-carton.webp',
    'cerveza-xx-03-barra.webp',
    'cerveza-xx-04-mesero.webp',
    'cerveza-xx-05-mesa-adultos.webp',
  ]),
}

export const allEventGalleryImages = eventGalleryCategories.flatMap(category =>
  category.images.map((galleryImage, index) => ({
    ...galleryImage,
    id: `${category.id}-${index + 1}`,
    categoryId: category.id,
    categoryName: category.name,
    categoryDescription: category.description,
  }))
)
