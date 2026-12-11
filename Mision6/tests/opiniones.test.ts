// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { agregarOpinion, listarOpiniones, mediaPuntuacion, reiniciarOpiniones } from '@/lib/opiniones';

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
