// ===== Caché en localStorage (BONUS) =====
// Guarda cada respuesta ya normalizada para no repetir peticiones. Cada
// entrada lleva la fecha en que se guardó y caduca pasado un día.

const PREFIJO = 'm2-cache:';
const DURACION = 24 * 60 * 60 * 1000; // 24 h

const estadisticas = { aciertos: 0, peticiones: 0 };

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
    estadisticas.aciertos++;
    return enCache;
  }

  estadisticas.peticiones++;
  const datos = await pedir();
  guardar(clave, datos);
  return datos;
}

export function obtenerEstadisticas() {
  return { ...estadisticas };
}

export function vaciarCache() {
  try {
    Object.keys(localStorage)
      .filter(clave => clave.startsWith(PREFIJO))
      .forEach(clave => localStorage.removeItem(clave));
  } catch {
    // Nada que vaciar si localStorage no está disponible
  }
  estadisticas.aciertos = 0;
  estadisticas.peticiones = 0;
}
