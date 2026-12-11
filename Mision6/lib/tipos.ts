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
