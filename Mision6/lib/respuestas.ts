import type { CuerpoError } from './tipos';

/** Respuesta de error con la misma forma en todos los Route Handlers. */
export function responderError(estado: number, error: string, errores?: Record<string, string>): Response {
  const cuerpo: CuerpoError = errores ? { error, errores } : { error };
  return Response.json(cuerpo, { status: estado });
}

/** Con API_FALLA=1 la API responde 500: sirve para ver la pantalla de error.tsx. */
export function fallaSimulada(): boolean {
  return process.env.API_FALLA === '1';
}

export const SLUG_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
