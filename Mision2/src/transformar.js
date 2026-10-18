// ===== Lógica y transformación de datos =====
// Funciones puras: reciben datos y devuelven datos nuevos, sin tocar el DOM
// ni la red. Ningún método muta el array original (toSorted en vez de sort).

export const REGIONES = [
  { numero: 1, nombre: 'Kanto' },
  { numero: 2, nombre: 'Johto' },
  { numero: 3, nombre: 'Hoenn' },
  { numero: 4, nombre: 'Sinnoh' },
  { numero: 5, nombre: 'Teselia' },
  { numero: 6, nombre: 'Kalos' },
  { numero: 7, nombre: 'Alola' },
  { numero: 8, nombre: 'Galar' },
  { numero: 9, nombre: 'Paldea' }
];

export const TIPOS = {
  normal: 'Normal', fire: 'Fuego', water: 'Agua', grass: 'Planta',
  electric: 'Eléctrico', ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno',
  ground: 'Tierra', flying: 'Volador', psychic: 'Psíquico', bug: 'Bicho',
  rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón', dark: 'Siniestro',
  steel: 'Acero', fairy: 'Hada'
};

export const STATS = {
  ps: 'PS',
  ataque: 'Ataque',
  defensa: 'Defensa',
  ataqueEsp: 'At. Esp.',
  defensaEsp: 'Def. Esp.',
  velocidad: 'Velocidad'
};

// Nombres de la PokeAPI → claves propias
const CLAVES_STATS = {
  hp: 'ps',
  attack: 'ataque',
  defense: 'defensa',
  'special-attack': 'ataqueEsp',
  'special-defense': 'defensaEsp',
  speed: 'velocidad'
};

const COMPARADORES = {
  id: (a, b) => a.id - b.id,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre),
  total: (a, b) => b.total - a.total,
  velocidad: (a, b) => b.stats.velocidad - a.stats.velocidad
};

// ".../pokemon-species/25/" → 25
const idDesdeUrl = url => Number(String(url ?? '').split('/').filter(Boolean).at(-1));

export const nombreTipo = tipo => TIPOS[tipo] ?? tipo;

export const formatearNombre = nombre =>
  nombre.split('-').map(parte => parte.charAt(0).toUpperCase() + parte.slice(1)).join(' ');

// ----- Normalización de respuestas -----

export function normalizarRegion(datos) {
  const especies = Array.isArray(datos?.pokemon_species) ? datos.pokemon_species : [];
  return especies
    .map(especie => idDesdeUrl(especie?.url))
    .filter(id => Number.isInteger(id) && id > 0)
    .toSorted((a, b) => a - b);
}

export function normalizarPokemon(datos) {
  const statsApi = Array.isArray(datos?.stats) ? datos.stats : [];
  const tiposApi = Array.isArray(datos?.types) ? datos.types : [];

  // Partimos de todo a 0 para que una stat ausente no deje un undefined
  const stats = statsApi.reduce((acc, { stat, base_stat }) => {
    const clave = CLAVES_STATS[stat?.name];
    return clave ? { ...acc, [clave]: Number(base_stat) || 0 } : acc;
  }, Object.fromEntries(Object.keys(STATS).map(clave => [clave, 0])));

  return {
    id: Number(datos?.id) || 0,
    nombre: datos?.name ?? 'desconocido',
    imagen: datos?.sprites?.other?.['official-artwork']?.front_default
      ?? datos?.sprites?.front_default
      ?? null,
    tipos: tiposApi
      .toSorted((a, b) => (a?.slot ?? 0) - (b?.slot ?? 0))
      .map(t => t?.type?.name)
      .filter(Boolean),
    altura: (Number(datos?.height) || 0) / 10, // decímetros → metros
    peso: (Number(datos?.weight) || 0) / 10,   // hectogramos → kg
    stats,
    total: Object.values(stats).reduce((suma, valor) => suma + valor, 0)
  };
}

// ----- Consultas sobre la lista -----

export function filtrarPokemon(lista, { texto = '', tipo = 'todos' }) {
  const busqueda = texto.trim().toLowerCase();
  return lista
    .filter(p => tipo === 'todos' || p.tipos.includes(tipo))
    .filter(p => !busqueda || p.nombre.includes(busqueda) || String(p.id) === busqueda);
}

export const ordenarPokemon = (lista, criterio) =>
  lista.toSorted(COMPARADORES[criterio] ?? COMPARADORES.id);

export const tiposPresentes = lista =>
  [...new Set(lista.flatMap(p => p.tipos))].toSorted((a, b) => nombreTipo(a).localeCompare(nombreTipo(b)));

// [{ tipo: 'water', cantidad: 3 }, ...] de más a menos frecuente
export function contarTipos(lista) {
  const grupos = Object.groupBy(lista.flatMap(p => p.tipos), tipo => tipo);
  return Object.entries(grupos)
    .map(([tipo, apariciones]) => ({ tipo, cantidad: apariciones.length }))
    .toSorted((a, b) => b.cantidad - a.cantidad);
}

export function resumirEquipo(equipo) {
  if (equipo.length === 0) return null;

  const media = valores => Math.round(valores.reduce((suma, v) => suma + v, 0) / valores.length);

  return {
    mediaTotal: media(equipo.map(p => p.total)),
    mediaStats: Object.fromEntries(
      Object.keys(STATS).map(clave => [clave, media(equipo.map(p => p.stats[clave]))])
    ),
    masFuerte: equipo.reduce((mejor, p) => (p.total > mejor.total ? p : mejor)),
    tipos: contarTipos(equipo)
  };
}

// "Mr. Mime" → "mr-mime", para buscar en la API. Solo deja letras, números y
// guiones: un "?" o una "/" cambiarían la URL pedida
export const normalizarBusqueda = texto =>
  texto.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
