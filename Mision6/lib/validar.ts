import type { NuevaOpinion, ResultadoValidacion } from './datos';

export const LIMITES = {
  autor: { min: 2, max: 40 },
  comentario: { min: 10, max: 500 },
  puntuacion: { min: 1, max: 5 }
} as const;

/**
 * Valida el cuerpo de una opinión. Se usa en el servidor (Route Handler, que es la
 * autoridad) y en el cliente (para avisar antes de enviar). Acepta `unknown` porque
 * lo que llega por red nunca está tipado.
 */
export function validarOpinion(entrada: unknown): ResultadoValidacion<NuevaOpinion> {
  const errores: Partial<Record<keyof NuevaOpinion, string>> = {};

  if (typeof entrada !== 'object' || entrada === null || Array.isArray(entrada)) {
    return { ok: false, errores: { autor: 'El cuerpo debe ser un objeto JSON.' } };
  }
  const bruto = entrada as Record<string, unknown>;

  const autor = typeof bruto.autor === 'string' ? bruto.autor.trim() : '';
  if (autor.length < LIMITES.autor.min || autor.length > LIMITES.autor.max) {
    errores.autor = `El nombre debe tener entre ${LIMITES.autor.min} y ${LIMITES.autor.max} caracteres.`;
  }

  // Los formularios envían strings; la API acepta también números.
  const p = bruto.puntuacion;
  const puntuacion = typeof p === 'string' && p.trim() !== '' ? Number(p) : p;
  if (
    typeof puntuacion !== 'number' ||
    !Number.isInteger(puntuacion) ||
    puntuacion < LIMITES.puntuacion.min ||
    puntuacion > LIMITES.puntuacion.max
  ) {
    errores.puntuacion = 'La puntuación debe ser un número entero del 1 al 5.';
  }

  const comentario = typeof bruto.comentario === 'string' ? bruto.comentario.trim() : '';
  if (comentario.length < LIMITES.comentario.min || comentario.length > LIMITES.comentario.max) {
    errores.comentario = `El comentario debe tener entre ${LIMITES.comentario.min} y ${LIMITES.comentario.max} caracteres.`;
  }

  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return { ok: true, datos: { autor, puntuacion: puntuacion as number, comentario } };
}
