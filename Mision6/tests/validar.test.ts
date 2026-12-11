// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { LIMITES, validarOpinion } from '@/lib/validar';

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
