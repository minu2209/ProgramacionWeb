// ===== Punto de entrada =====
// Orquesta la app: guarda el estado, escucha eventos y decide qué pintar.
// Une los tres módulos: api.js (red), transformar.js (lógica) y render.js (DOM).

import { obtenerRegion, obtenerPokemon, ErrorApi } from './api.js';
import { obtenerEstadisticas, vaciarCache } from './cache.js';
import { cargarEquipo, guardarEquipo, TAMANO_MAXIMO } from './equipo.js';
import {
  REGIONES, filtrarPokemon, ordenarPokemon, tiposPresentes, resumirEquipo,
  nombreTipo, normalizarBusqueda, formatearNombre
} from './transformar.js';
import {
  pintarOpciones, pintarCarga, pintarError, pintarVacio,
  pintarTarjetas, pintarEquipo, pintarCache
} from './render.js';

const POR_PAGINA = 24;

// ===== Estado =====
const estado = {
  region: 1,
  ids: [],             // ids de toda la región
  siguiente: 0,        // índice del próximo id a pedir
  pokemon: [],         // los ya descargados
  resultadoBusqueda: null,
  filtro: { texto: '', tipo: 'todos' },
  orden: 'id',
  equipo: cargarEquipo(),
  ultimaAccion: null,  // función a repetir al pulsar "Reintentar"
  turno: 0             // descarta respuestas de peticiones que ya no interesan
};

// ===== Referencias al DOM =====
const elRegion = document.getElementById('region');
const elTipo = document.getElementById('tipo');
const elOrden = document.getElementById('orden');
const elBuscador = document.getElementById('buscador');
const elTexto = document.getElementById('texto-busqueda');
const elRejilla = document.getElementById('rejilla');
const elInfo = document.getElementById('info-lista');
const elBtnMas = document.getElementById('btn-mas');
const elAvisoMas = document.getElementById('aviso-mas');
const elEquipo = document.getElementById('equipo');
const elCache = document.getElementById('info-cache');
const elBtnVaciar = document.getElementById('btn-vaciar-cache');

// ===== Carga de datos =====

async function cargarRegion(numero) {
  const turno = ++estado.turno;
  Object.assign(estado, { region: numero, ids: [], siguiente: 0, pokemon: [], resultadoBusqueda: null });
  estado.ultimaAccion = () => cargarRegion(numero);

  pintarCarga(elRejilla);
  elInfo.textContent = 'Cargando región…';
  elBtnMas.hidden = true;
  elAvisoMas.textContent = '';

  try {
    const ids = await obtenerRegion(numero);
    if (turno !== estado.turno) return; // el usuario ya cambió de región

    estado.ids = ids;
    if (ids.length === 0) {
      pintarVacio(elRejilla, 'Esta región no tiene Pokémon registrados.');
      elInfo.textContent = '';
      return;
    }
    await cargarPagina(turno);
  } catch (error) {
    if (turno !== estado.turno) return;
    pintarError(elRejilla, error.message);
    elInfo.textContent = '';
  } finally {
    actualizarCache();
  }
}

// Pide en paralelo los siguientes POR_PAGINA Pokémon. Con allSettled un
// fallo aislado no tira la página entera: se pinta lo que haya llegado.
async function cargarPagina(turno = estado.turno) {
  const lote = estado.ids.slice(estado.siguiente, estado.siguiente + POR_PAGINA);
  const resultados = await Promise.allSettled(lote.map(id => obtenerPokemon(id)));
  if (turno !== estado.turno) return;

  const nuevos = resultados.filter(r => r.status === 'fulfilled').map(r => r.value);
  const fallidos = resultados.filter(r => r.status === 'rejected');

  if (nuevos.length === 0 && fallidos.length > 0) {
    throw fallidos[0].reason; // no ha llegado nada: mejor un error claro
  }

  estado.pokemon = [...estado.pokemon, ...nuevos];
  estado.siguiente += lote.length;
  elAvisoMas.textContent = fallidos.length
    ? `No se pudieron cargar ${fallidos.length} Pokémon de este bloque.`
    : '';
  pintarLista();
}

async function cargarMas() {
  const turno = estado.turno;
  elBtnMas.disabled = true;
  elBtnMas.textContent = 'Cargando…';
  try {
    await cargarPagina(turno);
  } catch (error) {
    if (turno === estado.turno) elAvisoMas.textContent = `${error.message}. Pulsa el botón para reintentar.`;
  } finally {
    elBtnMas.disabled = false;
    elBtnMas.textContent = 'Cargar más';
    actualizarCache();
  }
}

// Búsqueda global: cualquier Pokémon, aunque no sea de la región actual
async function buscarEnApi(texto) {
  const consulta = normalizarBusqueda(texto);
  const turno = ++estado.turno;
  estado.ultimaAccion = () => buscarEnApi(texto);
  elBtnMas.hidden = true;
  elAvisoMas.textContent = '';

  const noEncontrado = () => {
    pintarVacio(elRejilla, `Ningún Pokémon se llama «${texto.trim()}». Prueba con su nombre en inglés o su número.`, true);
    elInfo.textContent = '';
  };
  if (!consulta) return noEncontrado(); // solo había símbolos

  pintarCarga(elRejilla, 1);
  elInfo.textContent = `Buscando «${texto.trim()}» en toda la Pokédex…`;

  try {
    const pokemon = await obtenerPokemon(consulta);
    if (turno !== estado.turno) return;
    estado.resultadoBusqueda = pokemon;
    pintarLista();
  } catch (error) {
    if (turno !== estado.turno) return;
    if (error instanceof ErrorApi && error.estado === 404) {
      noEncontrado();
    } else {
      pintarError(elRejilla, error.message);
    }
  } finally {
    actualizarCache();
  }
}

// ===== Pintado =====

function pintarLista() {
  const idsEquipo = new Set(estado.equipo.map(p => p.id));
  const equipoLleno = estado.equipo.length >= TAMANO_MAXIMO;

  if (estado.resultadoBusqueda) {
    const { nombre } = estado.resultadoBusqueda;
    pintarTarjetas(elRejilla, [estado.resultadoBusqueda], idsEquipo, equipoLleno);
    elInfo.textContent = `Resultado de la búsqueda: ${formatearNombre(nombre)}`;
    elBtnMas.hidden = true;
    return;
  }

  // Las opciones de tipo salen de lo ya descargado
  pintarOpciones(elTipo, [
    { valor: 'todos', texto: 'Todos los tipos' },
    ...tiposPresentes(estado.pokemon).map(tipo => ({ valor: tipo, texto: nombreTipo(tipo) }))
  ], estado.filtro.tipo);
  estado.filtro.tipo = elTipo.value;

  const visibles = ordenarPokemon(filtrarPokemon(estado.pokemon, estado.filtro), estado.orden);

  if (visibles.length === 0) {
    pintarVacio(elRejilla, 'Ningún Pokémon cargado coincide con el filtro. Pulsa Enter para buscar en toda la Pokédex.');
  } else {
    pintarTarjetas(elRejilla, visibles, idsEquipo, equipoLleno);
  }

  const region = REGIONES.find(r => r.numero === estado.region)?.nombre ?? '';
  elInfo.textContent = `${region}: mostrando ${visibles.length} de ${estado.pokemon.length} cargados (${estado.ids.length} en total)`;
  elBtnMas.hidden = estado.siguiente >= estado.ids.length;
}

function pintarPanelEquipo() {
  pintarEquipo(elEquipo, estado.equipo, resumirEquipo(estado.equipo), TAMANO_MAXIMO);
}

function actualizarCache() {
  pintarCache(elCache, obtenerEstadisticas());
}

// ===== Equipo =====

function alternarEquipo(id) {
  const yaEsta = estado.equipo.some(p => p.id === id);
  if (yaEsta) {
    estado.equipo = estado.equipo.filter(p => p.id !== id);
  } else {
    const pokemon = [estado.resultadoBusqueda, ...estado.pokemon].find(p => p?.id === id);
    if (!pokemon || estado.equipo.length >= TAMANO_MAXIMO) return;
    estado.equipo = [...estado.equipo, pokemon];
  }
  guardarEquipo(estado.equipo);
  pintarPanelEquipo();
  pintarLista();
}

// ===== Eventos =====

elRegion.addEventListener('change', () => {
  estado.filtro = { texto: '', tipo: 'todos' };
  elTexto.value = '';
  cargarRegion(Number(elRegion.value));
});

elTipo.addEventListener('change', () => {
  estado.filtro.tipo = elTipo.value;
  pintarLista();
});

elOrden.addEventListener('change', () => {
  estado.orden = elOrden.value;
  pintarLista();
});

// Escribir filtra lo ya cargado; Enter busca en la API
elTexto.addEventListener('input', () => {
  estado.filtro.texto = elTexto.value;
  if (estado.resultadoBusqueda) estado.resultadoBusqueda = null;
  if (estado.pokemon.length > 0) pintarLista();
});

elBuscador.addEventListener('submit', evento => {
  evento.preventDefault();
  const coincidenLocales = filtrarPokemon(estado.pokemon, estado.filtro).length > 0;
  if (!elTexto.value.trim() || coincidenLocales) return;
  buscarEnApi(elTexto.value);
});

elBtnMas.addEventListener('click', cargarMas);

elBtnVaciar.addEventListener('click', () => {
  vaciarCache();
  actualizarCache();
});

// Delegación de eventos: un listener por contenedor, no uno por botón
elRejilla.addEventListener('click', evento => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton) return;

  const acciones = {
    'alternar-equipo': () => alternarEquipo(Number(boton.dataset.id)),
    reintentar: () => estado.ultimaAccion?.(),
    volver: () => {
      elTexto.value = '';
      estado.filtro.texto = '';
      if (estado.pokemon.length === 0) return cargarRegion(estado.region);
      estado.resultadoBusqueda = null;
      pintarLista();
    }
  };
  acciones[boton.dataset.accion]?.();
});

elEquipo.addEventListener('click', evento => {
  const boton = evento.target.closest('[data-accion="quitar"]');
  if (boton) alternarEquipo(Number(boton.dataset.id));
});

// ===== Inicio =====
pintarOpciones(elRegion, REGIONES.map(r => ({ valor: r.numero, texto: `${r.numero}ª gen · ${r.nombre}` })), estado.region);
pintarOpciones(elTipo, [{ valor: 'todos', texto: 'Todos los tipos' }], 'todos');
pintarPanelEquipo();
actualizarCache();
cargarRegion(estado.region);
