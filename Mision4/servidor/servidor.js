// API mínima sin dependencias para la M4. Persiste en servidor/datos.json.
// Rutas: GET /entrenadores, POST /entrenadores, DELETE /entrenadores/:id
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const FICHERO = fileURLToPath(new URL('./datos.json', import.meta.url));
const PUERTO = Number(process.env.PORT) || 3001;
const RETRASO_MS = Number(process.env.RETRASO_MS ?? 600); // simula latencia real

// El servidor revalida siempre: la validación del cliente es solo UX.
const esquemaEntrada = z.object({
  nombre: z.string().trim().min(2).max(40),
  email: z.email(),
  edad: z.number().int().min(10).max(120),
  region: z.string().min(1),
  inicial: z.string().min(1),
  acepta: z.literal(true)
});

async function leer() {
  try {
    return JSON.parse(await readFile(FICHERO, 'utf8'));
  } catch {
    return [];
  }
}

const esperar = ms => new Promise(r => setTimeout(r, ms));

function responder(res, estado, cuerpo) {
  res.writeHead(estado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(cuerpo === undefined ? '' : JSON.stringify(cuerpo));
}

async function leerCuerpo(req) {
  let texto = '';
  for await (const trozo of req) texto += trozo;
  return JSON.parse(texto || '{}');
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') return responder(res, 204);
  await esperar(RETRASO_MS);
  try {
    if (pathname === '/entrenadores' && req.method === 'GET') {
      const lista = await leer();
      // CORRUPTO=1 npm run api: devuelve un dato roto a propósito para probar el bonus de Zod.
      if (process.env.CORRUPTO) lista.unshift({ id: 'no-soy-un-numero', nombre: 7, email: 'roto' });
      return responder(res, 200, lista);
    }
    if (pathname === '/entrenadores' && req.method === 'POST') {
      const entrada = esquemaEntrada.safeParse(await leerCuerpo(req));
      if (!entrada.success) return responder(res, 400, { mensaje: 'Datos no válidos' });
      const lista = await leer();
      if (lista.some(e => e.email.toLowerCase() === entrada.data.email.toLowerCase())) {
        return responder(res, 409, { mensaje: 'Ya hay un entrenador con ese email' });
      }
      const { acepta, ...datos } = entrada.data;
      const nuevo = { id: Date.now(), ...datos, creado: new Date().toISOString() };
      await writeFile(FICHERO, JSON.stringify([nuevo, ...lista], null, 2));
      return responder(res, 201, nuevo);
    }
    const borrar = pathname.match(/^\/entrenadores\/(\d+)$/);
    if (borrar && req.method === 'DELETE') {
      const lista = await leer();
      await writeFile(FICHERO, JSON.stringify(lista.filter(e => e.id !== Number(borrar[1])), null, 2));
      return responder(res, 204);
    }
    responder(res, 404, { mensaje: 'No encontrado' });
  } catch {
    responder(res, 500, { mensaje: 'Error interno' });
  }
}).listen(PUERTO, () => console.log(`API de entrenadores en http://localhost:${PUERTO}`));
