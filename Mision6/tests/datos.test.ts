// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CAFES, buscarCafe, filtrarCafes, listarOrigenes, normalizar } from '@/lib/datos';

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
