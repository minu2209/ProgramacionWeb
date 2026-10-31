// ===== Caché en localStorage (BONUS) =====
// Guarda cada respuesta ya normalizada para no repetir peticiones. Cada
// entrada lleva la fecha en que se guardó y caduca pasado un día.
// Las estadísticas se exponen como un almacén externo (suscribirse +
// instantánea) para que React las lea con useSyncExternalStore.

const PREFIJO = 'm3-cache:';
const DURACION = 24 * 60 * 60 * 1000; // 24 h

// Inmutable: cada cambio crea un objeto nuevo, así React detecta la diferencia
let estadisticas = { aciertos: 0, peticiones: 0 };
const oyentes = new Set();

function actualizar(cambios) {
  estadisticas = { ...estadisticas, ...cambios };
  oyentes.forEach(avisar => avisar());
}

function leer(clave) {
  try {
    const texto = localStorage.getItem(PREFIJO + clave);
    if (texto === null) return null;

    const { guardado, datos } = JSON.parse(texto);
    if (typeof guardado !== 'number' || Date.now() - guardado > DURACION) {
      localStorage.removeItem(PREFIJO + clave);
      return null;
    }
    return datos ?? null;
  } catch {
    // JSON corrupto o localStorage bloqueado: se trata como si no hubiera caché
    return null;
  }
}

function guardar(clave, datos) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify({ guardado: Date.now(), datos }));
  } catch {
    // Cuota llena o modo privado: la app sigue funcionando sin caché
  }
}

// Devuelve el dato cacheado o, si no existe, ejecuta `pedir` y lo guarda
export async function conCache(clave, pedir) {
  const enCache = leer(clave);
  if (enCache !== null) {
    actualizar({ aciertos: estadisticas.aciertos + 1 });
    return enCache;
  }

  actualizar({ peticiones: estadisticas.peticiones + 1 });
  const datos = await pedir();
  guardar(clave, datos);
  return datos;
}

export function vaciarCache() {
  try {
    Object.keys(localStorage)
      .filter(clave => clave.startsWith(PREFIJO))
      .forEach(clave => localStorage.removeItem(clave));
  } catch {
    // Nada que vaciar si localStorage no está disponible
  }
  actualizar({ aciertos: 0, peticiones: 0 });
}

// ----- API para useSyncExternalStore -----

export function suscribirseACache(avisar) {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
}

export const instantaneaCache = () => estadisticas;
