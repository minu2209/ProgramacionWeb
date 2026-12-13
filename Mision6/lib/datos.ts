export type Proceso = 'Lavado' | 'Natural' | 'Honey';
export type Tueste = 'Claro' | 'Medio' | 'Oscuro';

export interface Cafe {
  slug: string;
  nombre: string;
  origen: string;
  region: string;
  proceso: Proceso;
  tueste: Tueste;
  altitud: number; // metros sobre el nivel del mar
  precio: number; // euros por 250 g
  notas: string[];
  descripcion: string;
  tostador: string;
}

export interface Opinion {
  id: string;
  cafe: string; // slug del café
  autor: string;
  puntuacion: number; // 1..5
  comentario: string;
  fecha: string; // ISO 8601
}

export interface NuevaOpinion {
  autor: string;
  puntuacion: number;
  comentario: string;
}

export type ResultadoValidacion<T> =
  | { ok: true; datos: T }
  | { ok: false; errores: Partial<Record<keyof T, string>> };

/** Forma de los errores que devuelve la API (siempre con "error"). */
export interface CuerpoError {
  error: string;
  errores?: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Catálogo y filtrado
// ---------------------------------------------------------------------------

export const CAFES: readonly Cafe[] = [
  {
    slug: 'yirgacheffe-aricha',
    nombre: 'Yirgacheffe Aricha',
    origen: 'Etiopía',
    region: 'Yirgacheffe',
    proceso: 'Natural',
    tueste: 'Claro',
    altitud: 1950,
    precio: 13.9,
    notas: ['arándano', 'jazmín', 'bergamota'],
    descripcion:
      'Un natural floral y jugoso de pequeños productores de Aricha. Se seca al sol sobre camas africanas durante tres semanas, de ahí su dulzor a fruta madura.',
    tostador: 'Tostadores del Norte'
  },
  {
    slug: 'huila-el-paraiso',
    nombre: 'Huila El Paraíso',
    origen: 'Colombia',
    region: 'Huila',
    proceso: 'Lavado',
    tueste: 'Medio',
    altitud: 1750,
    precio: 12.5,
    notas: ['panela', 'manzana roja', 'cacao'],
    descripcion:
      'Limpio, redondo y muy dulce. Una taza equilibrada pensada para el filtro de cada día y también para espresso con leche.',
    tostador: 'Tostadores del Norte'
  },
  {
    slug: 'cerrado-fazenda-santa-luzia',
    nombre: 'Cerrado Santa Luzia',
    origen: 'Brasil',
    region: 'Cerrado Mineiro',
    proceso: 'Natural',
    tueste: 'Oscuro',
    altitud: 1100,
    precio: 10.9,
    notas: ['chocolate negro', 'avellana', 'caramelo'],
    descripcion:
      'Cuerpo denso y acidez baja. El café de las mañanas largas: aguanta bien la leche y se defiende en moka y espresso.',
    tostador: 'Brasa y Ceniza'
  },
  {
    slug: 'antigua-finca-la-azotea',
    nombre: 'Antigua La Azotea',
    origen: 'Guatemala',
    region: 'Antigua',
    proceso: 'Lavado',
    tueste: 'Medio',
    altitud: 1600,
    precio: 12.9,
    notas: ['cacao', 'naranja', 'almendra'],
    descripcion:
      'Cultivado a la sombra de los volcanes de Antigua. Acidez cítrica suave y final largo a chocolate con naranja.',
    tostador: 'Brasa y Ceniza'
  },
  {
    slug: 'kirinyaga-gaturiri',
    nombre: 'Kirinyaga Gaturiri',
    origen: 'Kenia',
    region: 'Kirinyaga',
    proceso: 'Lavado',
    tueste: 'Claro',
    altitud: 1800,
    precio: 15.5,
    notas: ['grosella negra', 'pomelo', 'tomate dulce'],
    descripcion:
      'Intenso y vibrante, con esa acidez jugosa tan característica de Kenia. Para quien quiere que el café le despierte antes que la cafeína.',
    tostador: 'Tostadores del Norte'
  },
  {
    slug: 'tarrazu-santa-teresa',
    nombre: 'Tarrazú Santa Teresa',
    origen: 'Costa Rica',
    region: 'Tarrazú',
    proceso: 'Honey',
    tueste: 'Medio',
    altitud: 1700,
    precio: 13.5,
    notas: ['miel', 'melocotón', 'azúcar moreno'],
    descripcion:
      'Proceso honey: se seca con parte de la pulpa, lo que le da un cuerpo sedoso y un dulzor casi de postre.',
    tostador: 'Casa Brisa'
  },
  {
    slug: 'sidamo-guji-hambela',
    nombre: 'Guji Hambela',
    origen: 'Etiopía',
    region: 'Guji',
    proceso: 'Lavado',
    tueste: 'Claro',
    altitud: 2100,
    precio: 14.5,
    notas: ['té negro', 'limón', 'flor de azahar'],
    descripcion:
      'Elegante y ligero, casi como un té. Muy buen filtrado en V60: se nota cada matiz cuando se enfría.',
    tostador: 'Casa Brisa'
  },
  {
    slug: 'chiapas-triunfo',
    nombre: 'Chiapas El Triunfo',
    origen: 'México',
    region: 'Chiapas',
    proceso: 'Lavado',
    tueste: 'Oscuro',
    altitud: 1500,
    precio: 11.9,
    notas: ['nuez', 'caramelo tostado', 'cacao'],
    descripcion:
      'Una reserva de la biosfera y un café de cuerpo medio con mucho carácter tostado. Muy agradecido y poco ácido.',
    tostador: 'Brasa y Ceniza'
  }
];

/** Quita tildes y pasa a minúsculas para comparar texto sin que importen los acentos. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface FiltrosCafes {
  q?: string;
  origen?: string;
}

/**
 * Filtra el catálogo. Todos los filtros son opcionales y se combinan con «y».
 * `q` busca en nombre, origen, región y notas de cata, sin distinguir tildes ni mayúsculas.
 */
export function filtrarCafes(cafes: readonly Cafe[], { q, origen }: FiltrosCafes = {}): Cafe[] {
  const texto = q ? normalizar(q) : '';
  const origenNorm = origen ? normalizar(origen) : '';

  return cafes.filter((cafe) => {
    if (origenNorm && normalizar(cafe.origen) !== origenNorm) return false;
    if (!texto) return true;
    const pajar = normalizar([cafe.nombre, cafe.origen, cafe.region, ...cafe.notas].join(' '));
    return pajar.includes(texto);
  });
}

export function buscarCafe(slug: string): Cafe | undefined {
  return CAFES.find((cafe) => cafe.slug === slug);
}

/** Orígenes sin repetir, ordenados alfabéticamente (con la ñ y las tildes bien). */
export function listarOrigenes(cafes: readonly Cafe[] = CAFES): string[] {
  return [...new Set(cafes.map((c) => c.origen))].sort((a, b) => a.localeCompare(b, 'es'));
}
