// ===== Capa de API =====
// Único módulo que habla con la red. Devuelve datos ya normalizados (ver
// transformar.js), de modo que el resto de la app nunca toca el JSON crudo.

import { conCache } from './cache.js';
import { normalizarRegion, normalizarPokemon } from './transformar.js';

const URL_BASE = 'https://pokeapi.co/api/v2';
const TIEMPO_MAXIMO = 10_000; // ms antes de abortar una petición

// Error de dominio: lleva el código HTTP para que la interfaz pueda
// distinguir un 404 (no existe) de un fallo de red (estado 0).
export class ErrorApi extends Error {
  constructor(mensaje, estado = 0) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

async function pedirJSON(ruta) {
  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}`, {
      signal: AbortSignal.timeout(TIEMPO_MAXIMO)
    });
  } catch (error) {
    // fetch solo rechaza ante fallos de red (o al abortar)
    const mensaje = error.name === 'TimeoutError'
      ? 'La PokeAPI está tardando demasiado en responder'
      : 'No hay conexión con la PokeAPI. Revisa tu red';
    throw new ErrorApi(mensaje);
  }

  // Un 404 o un 500 NO rechazan la promesa: hay que comprobar ok
  if (respuesta.status === 404) {
    throw new ErrorApi('No se ha encontrado lo que buscabas', 404);
  }
  if (!respuesta.ok) {
    throw new ErrorApi(`La PokeAPI respondió con un error (HTTP ${respuesta.status})`, respuesta.status);
  }

  try {
    return await respuesta.json();
  } catch {
    throw new ErrorApi('La PokeAPI devolvió datos que no se pueden leer', respuesta.status);
  }
}

// Ids (ordenados) de todas las especies de una generación
export function obtenerRegion(numero) {
  return conCache(`region-${numero}`, async () =>
    normalizarRegion(await pedirJSON(`/generation/${numero}`))
  );
}

// Un Pokémon por id o por nombre ("pikachu", "25")
export function obtenerPokemon(idONombre) {
  return conCache(`pokemon-${idONombre}`, async () =>
    normalizarPokemon(await pedirJSON(`/pokemon/${idONombre}`))
  );
}
