// @vitest-environment node
// Lógica pura: catálogo y filtrado, validación de opiniones y almacén en memoria.
import { beforeEach, describe, expect, it } from 'vitest';
import { CAFES, buscarCafe, filtrarCafes, listarOrigenes, normalizar } from '@/lib/datos';
import { LIMITES, validarOpinion } from '@/lib/validar';
import { agregarOpinion, listarOpiniones, mediaPuntuacion, reiniciarOpiniones } from '@/lib/opiniones';

describe('normalizar', () => {
  it('quita tildes y pasa a minúsculas', () => {
    expect(normalizar('  ETIOPÍA ')).toBe('etiopia');
  });
});

describe('filtrarCafes', () => {
  it('sin filtros devuelve todo el catálogo', () => {
    expect(filtrarCafes(CAFES)).toHaveLength(CAFES.length);
    expect(filtrarCafes(CAFES, {})).toHaveLength(CAFES.length);
  });

  it('una búsqueda vacía o de solo espacios no filtra', () => {
    expect(filtrarCafes(CAFES, { q: '' })).toHaveLength(CAFES.length);
    expect(filtrarCafes(CAFES, { q: '   ' })).toHaveLength(CAFES.length);
  });

  it('no distingue mayúsculas ni tildes', () => {
    const a = filtrarCafes(CAFES, { q: 'ETIOPIA' }).map((c) => c.slug);
    const b = filtrarCafes(CAFES, { q: 'etiopía' }).map((c) => c.slug);
    expect(a.length).toBeGreaterThan(0);
    expect(a).toEqual(b);
  });

  it('busca también en las notas de cata', () => {
    const resultado = filtrarCafes(CAFES, { q: 'jazmín' });
    expect(resultado.map((c) => c.slug)).toEqual(['yirgacheffe-aricha']);
  });

  it('combina texto y origen con «y»', () => {
    // «cacao» está en cafés de varios países, pero solo uno es de Guatemala.
    const resultado = filtrarCafes(CAFES, { q: 'cacao', origen: 'Guatemala' });
    expect(resultado.map((c) => c.slug)).toEqual(['antigua-finca-la-azotea']);
  });

  it('el origen exige coincidencia exacta, no parcial', () => {
    expect(filtrarCafes(CAFES, { origen: 'Costa' })).toEqual([]);
    expect(filtrarCafes(CAFES, { origen: 'costa rica' })).toHaveLength(1);
  });

  it('devuelve una lista vacía (no falla) si nada coincide', () => {
    expect(filtrarCafes(CAFES, { q: 'zzzz-no-existe' })).toEqual([]);
  });

  it('no modifica la lista original', () => {
    const copia = [...CAFES];
    filtrarCafes(CAFES, { q: 'kenia' });
    expect([...CAFES]).toEqual(copia);
  });
});

describe('buscarCafe', () => {
  it('encuentra un café por su slug', () => {
    expect(buscarCafe('huila-el-paraiso')?.origen).toBe('Colombia');
  });

  it('devuelve undefined si no existe, y no confunde mayúsculas', () => {
    expect(buscarCafe('no-existe')).toBeUndefined();
    expect(buscarCafe('HUILA-EL-PARAISO')).toBeUndefined();
  });
});

describe('listarOrigenes', () => {
  it('no repite orígenes y los ordena', () => {
    const origenes = listarOrigenes();
    expect(new Set(origenes).size).toBe(origenes.length);
    expect(origenes).toEqual([...origenes].sort((a, b) => a.localeCompare(b, 'es')));
    expect(origenes.filter((o) => o === 'Etiopía')).toHaveLength(1);
  });

  it('con una lista vacía devuelve una lista vacía', () => {
    expect(listarOrigenes([])).toEqual([]);
  });
});

describe('integridad del catálogo', () => {
  it('los slugs son únicos y válidos para una URL', () => {
    const slugs = CAFES.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});

const valida = { autor: 'Ana', puntuacion: 4, comentario: 'Un café muy equilibrado.' };

describe('validarOpinion', () => {
  it('acepta una opinión correcta', () => {
    expect(validarOpinion(valida)).toEqual({ ok: true, datos: valida });
  });

  it('recorta los espacios del nombre y del comentario', () => {
    const r = validarOpinion({ ...valida, autor: '  Ana  ', comentario: '  Un café muy equilibrado.  ' });
    expect(r).toEqual({ ok: true, datos: valida });
  });

  it('acepta la puntuación como texto, que es lo que envía un formulario', () => {
    const r = validarOpinion({ ...valida, puntuacion: '5' });
    expect(r.ok && r.datos.puntuacion).toBe(5);
  });

  it.each([0, 6, 2.5, -1, NaN, Infinity, '', '  ', 'cinco', null, undefined, true])(
    'rechaza la puntuación %s',
    (puntuacion) => {
      const r = validarOpinion({ ...valida, puntuacion });
      expect(r.ok).toBe(false);
      expect(!r.ok && r.errores.puntuacion).toBeTruthy();
    }
  );

  it('acepta justo los límites de puntuación (1 y 5)', () => {
    expect(validarOpinion({ ...valida, puntuacion: 1 }).ok).toBe(true);
    expect(validarOpinion({ ...valida, puntuacion: 5 }).ok).toBe(true);
  });

  it('el nombre tiene límites inclusivos: 2 y 40 caracteres', () => {
    expect(validarOpinion({ ...valida, autor: 'A'.repeat(LIMITES.autor.min - 1) }).ok).toBe(false);
    expect(validarOpinion({ ...valida, autor: 'A'.repeat(LIMITES.autor.min) }).ok).toBe(true);
    expect(validarOpinion({ ...valida, autor: 'A'.repeat(LIMITES.autor.max) }).ok).toBe(true);
    expect(validarOpinion({ ...valida, autor: 'A'.repeat(LIMITES.autor.max + 1) }).ok).toBe(false);
  });

  it('un nombre de solo espacios no cuenta como nombre', () => {
    const r = validarOpinion({ ...valida, autor: '        ' });
    expect(!r.ok && r.errores.autor).toBeTruthy();
  });

  it('el comentario tiene límites inclusivos: 10 y 500 caracteres', () => {
    expect(validarOpinion({ ...valida, comentario: 'x'.repeat(9) }).ok).toBe(false);
    expect(validarOpinion({ ...valida, comentario: 'x'.repeat(10) }).ok).toBe(true);
    expect(validarOpinion({ ...valida, comentario: 'x'.repeat(500) }).ok).toBe(true);
    expect(validarOpinion({ ...valida, comentario: 'x'.repeat(501) }).ok).toBe(false);
  });

  it('informa de todos los campos erróneos a la vez, no solo del primero', () => {
    const r = validarOpinion({ autor: '', puntuacion: 9, comentario: '' });
    expect(r.ok).toBe(false);
    expect(!r.ok && Object.keys(r.errores).sort()).toEqual(['autor', 'comentario', 'puntuacion']);
  });

  it('ignora campos de más (no se cuelan en los datos validados)', () => {
    const r = validarOpinion({ ...valida, admin: true, id: 'hack' });
    expect(r.ok && Object.keys(r.datos).sort()).toEqual(['autor', 'comentario', 'puntuacion']);
  });

  it.each([null, undefined, 'texto', 42, [], [valida]])('rechaza un cuerpo que no es un objeto: %j', (cuerpo) => {
    expect(validarOpinion(cuerpo).ok).toBe(false);
  });

  it('no se deja engañar por tipos inesperados en autor y comentario', () => {
    expect(validarOpinion({ ...valida, autor: 123 }).ok).toBe(false);
    expect(validarOpinion({ ...valida, comentario: ['hola hola hola'] }).ok).toBe(false);
  });
});

beforeEach(() => reiniciarOpiniones());

describe('mediaPuntuacion', () => {
  it('devuelve null (no 0) cuando no hay opiniones', () => {
    expect(mediaPuntuacion([])).toBeNull();
  });

  it('redondea a un decimal', () => {
    expect(mediaPuntuacion([{ puntuacion: 5 }, { puntuacion: 4 }])).toBe(4.5);
    expect(mediaPuntuacion([{ puntuacion: 5 }, { puntuacion: 5 }, { puntuacion: 4 }])).toBe(4.7);
  });

  it('con una sola opinión es esa puntuación', () => {
    expect(mediaPuntuacion([{ puntuacion: 3 }])).toBe(3);
  });
});

describe('listarOpiniones / agregarOpinion', () => {
  it('solo devuelve las opiniones del café pedido', () => {
    const lista = listarOpiniones('yirgacheffe-aricha');
    expect(lista.length).toBeGreaterThan(0);
    expect(lista.every((o) => o.cafe === 'yirgacheffe-aricha')).toBe(true);
  });

  it('un café sin opiniones da una lista vacía', () => {
    expect(listarOpiniones('chiapas-triunfo')).toEqual([]);
  });

  it('ordena de la más reciente a la más antigua', () => {
    const fechas = listarOpiniones('yirgacheffe-aricha').map((o) => o.fecha);
    expect(fechas).toEqual([...fechas].sort().reverse());
  });

  it('una opinión nueva se guarda con id y fecha, y sale la primera', () => {
    const nueva = agregarOpinion('chiapas-triunfo', { autor: 'Eva', puntuacion: 5, comentario: 'Delicioso de verdad.' });
    expect(nueva.id).toBeTruthy();
    expect(Number.isNaN(Date.parse(nueva.fecha))).toBe(false);
    expect(listarOpiniones('chiapas-triunfo')[0]).toEqual(nueva);
  });

  it('dos opiniones nuevas no comparten id', () => {
    const datos = { autor: 'Eva', puntuacion: 5, comentario: 'Delicioso de verdad.' };
    expect(agregarOpinion('chiapas-triunfo', datos).id).not.toBe(agregarOpinion('chiapas-triunfo', datos).id);
  });
});
