import type { NuevaOpinion, Opinion } from './tipos';

/**
 * Almacén de opiniones EN MEMORIA. Basta para la misión, pero tiene límites que
 * conviene conocer: se pierde al reiniciar el servidor y, en un despliegue
 * serverless (Vercel), cada instancia tiene el suyo. Para producción haría falta
 * una base de datos. Se guarda en globalThis para sobrevivir al hot reload de `next dev`.
 */
const global = globalThis as unknown as { __opiniones?: Opinion[] };

function semilla(): Opinion[] {
  return [
    {
      id: 'o1',
      cafe: 'yirgacheffe-aricha',
      autor: 'Lucía',
      puntuacion: 5,
      comentario: 'El mejor filtrado que he probado este año: arándanos nada más abrir el paquete.',
      fecha: '2026-11-02T09:30:00.000Z'
    },
    {
      id: 'o2',
      cafe: 'yirgacheffe-aricha',
      autor: 'Marcos',
      puntuacion: 4,
      comentario: 'Muy floral. Con el agua demasiado caliente se vuelve algo astringente, ojo con la temperatura.',
      fecha: '2026-11-15T18:10:00.000Z'
    },
    {
      id: 'o3',
      cafe: 'huila-el-paraiso',
      autor: 'Irene',
      puntuacion: 4,
      comentario: 'Equilibrado y dulce, perfecto para tomar todos los días sin pensar en recetas.',
      fecha: '2026-10-21T07:45:00.000Z'
    },
    {
      id: 'o4',
      cafe: 'cerrado-fazenda-santa-luzia',
      autor: 'Pablo',
      puntuacion: 5,
      comentario: 'Mi café de espresso con leche. Cuerpo denso, cero acidez y mucho chocolate.',
      fecha: '2026-11-09T08:05:00.000Z'
    }
  ];
}

function almacen(): Opinion[] {
  return (global.__opiniones ??= semilla());
}

/** Opiniones de un café, de la más reciente a la más antigua. */
export function listarOpiniones(slug: string): Opinion[] {
  return almacen()
    .filter((o) => o.cafe === slug)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function agregarOpinion(slug: string, datos: NuevaOpinion): Opinion {
  const opinion: Opinion = {
    id: crypto.randomUUID(),
    cafe: slug,
    ...datos,
    fecha: new Date().toISOString()
  };
  almacen().push(opinion);
  return opinion;
}

/** Media de puntuaciones con un decimal; `null` si no hay ninguna (no 0, que engañaría). */
export function mediaPuntuacion(opiniones: readonly Pick<Opinion, 'puntuacion'>[]): number | null {
  if (opiniones.length === 0) return null;
  const suma = opiniones.reduce((total, o) => total + o.puntuacion, 0);
  return Math.round((suma / opiniones.length) * 10) / 10;
}

/** Solo para los tests: devuelve el almacén a su estado inicial. */
export function reiniciarOpiniones(): void {
  global.__opiniones = semilla();
}
