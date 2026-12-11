// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GET as listar } from '@/app/api/cafes/route';
import { GET as leerCafe } from '@/app/api/cafes/[slug]/route';
import { GET as listarOpiniones, POST as crearOpinion } from '@/app/api/cafes/[slug]/opiniones/route';
import { reiniciarOpiniones } from '@/lib/opiniones';

const contexto = (slug: string) => ({ params: Promise.resolve({ slug }) });
const get = (ruta: string) => new Request(`http://localhost${ruta}`);
const post = (cuerpo: BodyInit, tipo: string | null = 'application/json') =>
  new Request('http://localhost/api/cafes/x/opiniones', {
    method: 'POST',
    headers: tipo ? { 'Content-Type': tipo } : {},
    body: cuerpo
  });
const buena = { autor: 'Ana', puntuacion: 5, comentario: 'Me ha encantado, repetiré.' };

beforeEach(() => reiniciarOpiniones());
afterEach(() => {
  delete process.env.API_FALLA;
});

describe('GET /api/cafes', () => {
  it('responde 200 con el total, los orígenes y los cafés', async () => {
    const r = await listar(get('/api/cafes'));
    const cuerpo = await r.json();
    expect(r.status).toBe(200);
    expect(cuerpo.total).toBe(cuerpo.cafes.length);
    expect(cuerpo.origenes).toContain('Etiopía');
  });

  it('aplica q y origen de la query string (con tildes codificadas)', async () => {
    const r = await listar(get('/api/cafes?origen=Etiop%C3%ADa&q=jazm%C3%ADn'));
    const cuerpo = await r.json();
    expect(cuerpo.cafes.map((c: { slug: string }) => c.slug)).toEqual(['yirgacheffe-aricha']);
  });

  it('una búsqueda sin resultados es 200 con lista vacía, no un 404', async () => {
    const r = await listar(get('/api/cafes?q=zzzz'));
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ total: 0, cafes: [] });
  });

  it('con API_FALLA=1 responde 500 con el cuerpo de error estándar', async () => {
    process.env.API_FALLA = '1';
    const r = await listar(get('/api/cafes'));
    expect(r.status).toBe(500);
    expect(await r.json()).toHaveProperty('error');
  });
});

describe('GET /api/cafes/[slug]', () => {
  it('200 con el café', async () => {
    const r = await leerCafe(get('/api/cafes/huila-el-paraiso'), contexto('huila-el-paraiso'));
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ slug: 'huila-el-paraiso', origen: 'Colombia' });
  });

  it('404 con mensaje si no existe', async () => {
    const r = await leerCafe(get('/api/cafes/nada'), contexto('nada'));
    expect(r.status).toBe(404);
    expect((await r.json()).error).toContain('nada');
  });
});

describe('/api/cafes/[slug]/opiniones', () => {
  it('GET devuelve la lista, el total y la media', async () => {
    const r = await listarOpiniones(get('/'), contexto('yirgacheffe-aricha'));
    const cuerpo = await r.json();
    expect(r.status).toBe(200);
    expect(cuerpo.total).toBe(cuerpo.opiniones.length);
    expect(cuerpo.media).toBe(4.5);
  });

  it('GET de un café sin opiniones da media null', async () => {
    const r = await listarOpiniones(get('/'), contexto('chiapas-triunfo'));
    expect(await r.json()).toEqual({ total: 0, media: null, opiniones: [] });
  });

  it('GET de un café inexistente es 404', async () => {
    expect((await listarOpiniones(get('/'), contexto('nada'))).status).toBe(404);
  });

  it('POST correcto → 201, devuelve la opinión y la deja consultable', async () => {
    const r = await crearOpinion(post(JSON.stringify(buena)), contexto('chiapas-triunfo'));
    const creada = await r.json();
    expect(r.status).toBe(201);
    expect(creada).toMatchObject({ ...buena, cafe: 'chiapas-triunfo' });
    expect(r.headers.get('Location')).toContain(creada.id);

    const lista = await (await listarOpiniones(get('/'), contexto('chiapas-triunfo'))).json();
    expect(lista).toMatchObject({ total: 1, media: 5 });
  });

  it('POST con datos inválidos → 400 con el error de cada campo, y no guarda nada', async () => {
    const r = await crearOpinion(post(JSON.stringify({ autor: 'A', puntuacion: 7, comentario: 'corto' })), contexto('chiapas-triunfo'));
    const cuerpo = await r.json();
    expect(r.status).toBe(400);
    expect(Object.keys(cuerpo.errores).sort()).toEqual(['autor', 'comentario', 'puntuacion']);

    const lista = await (await listarOpiniones(get('/'), contexto('chiapas-triunfo'))).json();
    expect(lista.total).toBe(0);
  });

  it('POST con JSON roto → 400', async () => {
    const r = await crearOpinion(post('{roto'), contexto('chiapas-triunfo'));
    expect(r.status).toBe(400);
    expect((await r.json()).error).toMatch(/JSON/);
  });

  it('POST que no es JSON → 415', async () => {
    expect((await crearOpinion(post('hola', 'text/plain'), contexto('chiapas-triunfo'))).status).toBe(415);
    expect((await crearOpinion(post('hola', null), contexto('chiapas-triunfo'))).status).toBe(415);
  });

  it('POST a un café inexistente → 404 (antes que cualquier otra validación)', async () => {
    const r = await crearOpinion(post('{roto', 'text/plain'), contexto('nada'));
    expect(r.status).toBe(404);
  });

  it('POST no deja que el cliente fije el id, la fecha ni el café', async () => {
    const r = await crearOpinion(
      post(JSON.stringify({ ...buena, id: 'mio', fecha: '1999-01-01', cafe: 'otro' })),
      contexto('chiapas-triunfo')
    );
    const creada = await r.json();
    expect(creada.id).not.toBe('mio');
    expect(creada.fecha).not.toBe('1999-01-01');
    expect(creada.cafe).toBe('chiapas-triunfo');
  });
});
