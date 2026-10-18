// ===== Persistencia del equipo =====
// El equipo (máx. 6) se guarda en localStorage para que sobreviva a recargas.

const CLAVE = 'm2-equipo';
export const TAMANO_MAXIMO = 6;

export function cargarEquipo() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    // Si alguien ha tocado el localStorage a mano, descartamos lo que no encaje
    return Array.isArray(guardado)
      ? guardado.filter(p => Number.isInteger(p?.id) && typeof p?.nombre === 'string' && Array.isArray(p?.tipos) && p?.stats).slice(0, TAMANO_MAXIMO)
      : [];
  } catch {
    return [];
  }
}

export function guardarEquipo(equipo) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(equipo));
  } catch {
    // Sin almacenamiento disponible el equipo dura solo esta sesión
  }
}
