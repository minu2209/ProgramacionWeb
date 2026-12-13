import type { Cafe, CuerpoError, Opinion } from './datos';

/** Error de la API con su código HTTP (0 si ni siquiera hubo respuesta). */
export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    public readonly estado: number
  ) {
    super(mensaje);
    this.name = 'ErrorApi';
  }
}

export interface ListaCafes {
  total: number;
  origenes: string[];
  cafes: Cafe[];
}

export interface ListaOpiniones {
  total: number;
  media: number | null;
  opiniones: Opinion[];
}

type Fetch = typeof fetch;

/**
 * Cliente de la API propia. Recibe la URL base y la función fetch para poder
 * probarlo sin red. Convierte los fallos en dos únicos resultados:
 *  - un 404 en un recurso concreto devuelve `null` (la página llamará a notFound());
 *  - cualquier otro fallo (red, 5xx, JSON roto) lanza ErrorApi (lo recoge error.tsx).
 */
export function crearCliente(base: string, fetchFn: Fetch = fetch) {
  async function pedir<T>(ruta: string, permitir404: boolean): Promise<T | null> {
    let respuesta: Response;
    try {
      respuesta = await fetchFn(new URL(ruta, base), { cache: 'no-store' });
    } catch {
      throw new ErrorApi('No se pudo conectar con la API.', 0);
    }

    if (respuesta.status === 404 && permitir404) return null;

    if (!respuesta.ok) {
      const cuerpo = (await respuesta.json().catch(() => null)) as CuerpoError | null;
      throw new ErrorApi(cuerpo?.error ?? `La API respondió con el estado ${respuesta.status}.`, respuesta.status);
    }

    try {
      return (await respuesta.json()) as T;
    } catch {
      throw new ErrorApi('La API devolvió una respuesta que no es JSON.', 502);
    }
  }

  return {
    async cafes(filtros: { q?: string; origen?: string } = {}): Promise<ListaCafes> {
      const parametros = new URLSearchParams();
      if (filtros.q) parametros.set('q', filtros.q);
      if (filtros.origen) parametros.set('origen', filtros.origen);
      const consulta = parametros.size > 0 ? `?${parametros}` : '';
      return (await pedir<ListaCafes>(`/api/cafes${consulta}`, false)) as ListaCafes;
    },
    cafe(slug: string): Promise<Cafe | null> {
      return pedir<Cafe>(`/api/cafes/${encodeURIComponent(slug)}`, true);
    },
    opiniones(slug: string): Promise<ListaOpiniones | null> {
      return pedir<ListaOpiniones>(`/api/cafes/${encodeURIComponent(slug)}/opiniones`, true);
    }
  };
}

// ---------------------------------------------------------------------------
// Lado servidor de la API: ayudas para los Route Handlers (app/api/**/route.ts).
// Viven aquí para tener todo lo común de la API en un solo módulo sin dependencias de Next.
// ---------------------------------------------------------------------------

/** Respuesta de error con la misma forma en todos los Route Handlers. */
export function responderError(estado: number, error: string, errores?: Record<string, string>): Response {
  const cuerpo: CuerpoError = errores ? { error, errores } : { error };
  return Response.json(cuerpo, { status: estado });
}

/** Con API_FALLA=1 la API responde 500: sirve para ver la pantalla de error.tsx. */
export function fallaSimulada(): boolean {
  return process.env.API_FALLA === '1';
}
