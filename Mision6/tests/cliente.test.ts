// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { ErrorApi, crearCliente } from '@/lib/cliente';

const json = (cuerpo: unknown, estado = 200) => new Response(JSON.stringify(cuerpo), { status: estado });

function clienteCon(respuesta: () => Response | Promise<Response>) {
  const fetchFalso = vi.fn(async () => respuesta());
  return { cliente: crearCliente('http://sitio.test', fetchFalso as unknown as typeof fetch), fetchFalso };
}

describe('crearCliente', () => {
  it('construye la URL con los filtros codificados y omite los vacíos', async () => {
    const { cliente, fetchFalso } = clienteCon(() => json({ total: 0, origenes: [], cafes: [] }));
    await cliente.cafes({ q: 'flor de azahar', origen: 'Etiopía' });
    await cliente.cafes({ q: '', origen: undefined });

    const urls = fetchFalso.mock.calls.map((llamada) => String((llamada as unknown[])[0]));
    expect(urls[0]).toBe('http://sitio.test/api/cafes?q=flor+de+azahar&origen=Etiop%C3%ADa');
    expect(urls[1]).toBe('http://sitio.test/api/cafes');
  });

  it('pide siempre sin caché, para ver las opiniones nuevas', async () => {
    const { cliente, fetchFalso } = clienteCon(() => json({ total: 0, media: null, opiniones: [] }));
    await cliente.opiniones('x');
    expect((fetchFalso.mock.calls[0] as unknown[])[1]).toMatchObject({ cache: 'no-store' });
  });

  it('un 404 en un recurso concreto devuelve null (la página llamará a notFound)', async () => {
    const { cliente } = clienteCon(() => json({ error: 'no existe' }, 404));
    expect(await cliente.cafe('nada')).toBeNull();
    expect(await cliente.opiniones('nada')).toBeNull();
  });

  it('un 404 en la lista NO es «no encontrado»: es un fallo', async () => {
    const { cliente } = clienteCon(() => json({ error: 'ruta rota' }, 404));
    await expect(cliente.cafes()).rejects.toMatchObject({ estado: 404, message: 'ruta rota' });
  });

  it('un 500 lanza ErrorApi con el mensaje de la API', async () => {
    const { cliente } = clienteCon(() => json({ error: 'se ha roto' }, 500));
    const fallo = await cliente.cafe('x').catch((e) => e);
    expect(fallo).toBeInstanceOf(ErrorApi);
    expect(fallo).toMatchObject({ estado: 500, message: 'se ha roto' });
  });

  it('un error sin cuerpo JSON usa un mensaje genérico con el estado', async () => {
    const { cliente } = clienteCon(() => new Response('<html>Bad gateway</html>', { status: 502 }));
    await expect(cliente.cafe('x')).rejects.toMatchObject({ estado: 502, message: expect.stringContaining('502') });
  });

  it('un fallo de red lanza ErrorApi con estado 0', async () => {
    const cliente = crearCliente('http://sitio.test', (() => Promise.reject(new TypeError('fetch failed'))) as unknown as typeof fetch);
    await expect(cliente.cafe('x')).rejects.toMatchObject({ name: 'ErrorApi', estado: 0 });
  });

  it('un 200 con un cuerpo que no es JSON lanza ErrorApi 502', async () => {
    const { cliente } = clienteCon(() => new Response('esto no es json', { status: 200 }));
    await expect(cliente.cafe('x')).rejects.toMatchObject({ estado: 502 });
  });

  it('codifica el slug para que no pueda colarse otra ruta', async () => {
    const { cliente, fetchFalso } = clienteCon(() => json({}, 404));
    await cliente.cafe('../admin');
    expect(String((fetchFalso.mock.calls[0] as unknown[])[0])).toBe('http://sitio.test/api/cafes/..%2Fadmin');
  });
});
