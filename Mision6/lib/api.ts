import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { crearCliente } from './cliente';

/**
 * URL base de esta misma app, deducida de la petición en curso (así funciona igual
 * en local, en Vercel y en un puerto distinto) o de SITE_URL si está definida.
 */
async function urlBase(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  const cabeceras = await headers();
  const host = cabeceras.get('x-forwarded-host') ?? cabeceras.get('host') ?? 'localhost:3000';
  const protocolo = cabeceras.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${protocolo}://${host}`;
}

async function cliente() {
  return crearCliente(await urlBase());
}

// Los Server Components llaman a la API propia por HTTP. `cache` de React evita pedir
// lo mismo dos veces dentro de un mismo render (el layout y la página piden el mismo café).
export const obtenerCafes = async (filtros: { q?: string; origen?: string } = {}) => (await cliente()).cafes(filtros);
export const obtenerCafe = cache(async (slug: string) => (await cliente()).cafe(slug));
export const obtenerOpiniones = cache(async (slug: string) => (await cliente()).opiniones(slug));
