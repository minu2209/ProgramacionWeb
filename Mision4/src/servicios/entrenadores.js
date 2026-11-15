import { esquemaEntrenador, esquemaLista } from '../esquemas/entrenador.js';

const API_URL = import.meta.env.VITE_API_URL;

export class ErrorApi extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

async function pedir(ruta, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      signal: AbortSignal.timeout(10_000)
    });
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. ¿Está arrancado (npm run api)?', 0);
  }
  if (!respuesta.ok) {
    let mensaje = `El servidor respondió con el error ${respuesta.status}`;
    try {
      mensaje = (await respuesta.json()).mensaje ?? mensaje;
    } catch { /* cuerpo vacío o no JSON */ }
    throw new ErrorApi(mensaje, respuesta.status);
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

export async function obtenerEntrenadores() {
  const json = await pedir('/entrenadores');
  const resultado = esquemaLista.safeParse(json);
  if (!resultado.success) {
    throw new ErrorApi('El servidor devolvió datos con un formato inesperado', 502);
  }
  return resultado.data;
}

export async function crearEntrenador(datos) {
  // No se envían ni la contraseña ni su repetición: no hacen falta para el registro público.
  const { password, repetir, ...publico } = datos;
  const json = await pedir('/entrenadores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(publico)
  });
  const resultado = esquemaEntrenador.safeParse(json);
  if (!resultado.success) throw new ErrorApi('Respuesta inesperada al crear el entrenador', 502);
  return resultado.data;
}

export async function borrarEntrenador(id) {
  await pedir(`/entrenadores/${id}`, { method: 'DELETE' });
}
