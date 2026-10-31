import { useCallback, useEffect, useMemo, useState } from 'react';
import { obtenerPokemon, ErrorApi } from './datos/api.js';
import {
  REGIONES, filtrarPokemon, ordenarPokemon, tiposPresentes, resumirEquipo,
  normalizarBusqueda, formatearNombre
} from './datos/transformar.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useAsync } from './hooks/useAsync.js';
import { usePokedex } from './hooks/usePokedex.js';
import Cabecera from './componentes/Cabecera.jsx';
import Controles from './componentes/Controles.jsx';
import Rejilla, { RejillaCargando } from './componentes/Rejilla.jsx';
import Aviso from './componentes/Aviso.jsx';
import PanelEquipo from './componentes/PanelEquipo.jsx';
import DetallePokemon from './componentes/DetallePokemon.jsx';

const TAMANO_MAXIMO = 6;
const TOTAL_POKEDEX = 1025; // para el botón «Sorpréndeme»

// Si alguien ha tocado el localStorage a mano, se descarta lo que no encaje
const validarEquipo = guardado =>
  Array.isArray(guardado)
    ? guardado
        .filter(p => Number.isInteger(p?.id) && typeof p?.nombre === 'string' && Array.isArray(p?.tipos) && p?.stats)
        .slice(0, TAMANO_MAXIMO)
    : [];

export default function App() {
  // ----- Estado mínimo: solo lo que el usuario decide -----
  const [region, setRegion] = useState(1);
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState('todos');
  const [orden, setOrden] = useState('id');
  const [busquedaGlobal, setBusquedaGlobal] = useState(null); // texto buscado en toda la API, o null
  const [detalle, setDetalle] = useState(null);
  const [equipo, setEquipo] = useLocalStorage('m3-equipo', [], validarEquipo);

  // ----- Datos remotos (cada hook gestiona su carga, error y cleanup) -----
  const pokedex = usePokedex(region);
  const consulta = busquedaGlobal === null ? '' : normalizarBusqueda(busquedaGlobal);
  const busqueda = useAsync(() => (consulta ? obtenerPokemon(consulta) : null), [consulta]);

  // ----- Valores derivados: se calculan en cada render, no se guardan -----
  const visibles = useMemo(
    () => ordenarPokemon(filtrarPokemon(pokedex.pokemon, { texto, tipo }), orden),
    [pokedex.pokemon, texto, tipo, orden]
  );
  const tipos = useMemo(() => tiposPresentes(pokedex.pokemon), [pokedex.pokemon]);
  const resumen = useMemo(() => resumirEquipo(equipo), [equipo]);
  const idsEquipo = useMemo(() => new Set(equipo.map(p => p.id)), [equipo]);
  const equipoLleno = equipo.length >= TAMANO_MAXIMO;
  const nombreRegion = REGIONES.find(r => r.numero === region)?.nombre ?? '';
  const buscando = busquedaGlobal !== null;

  // Efecto: sincroniza el título de la pestaña con lo que se ve
  useEffect(() => {
    document.title = buscando
      ? 'Búsqueda · Pokédex Regional'
      : `${nombreRegion} (${visibles.length}) · Pokédex Regional`;
  }, [buscando, nombreRegion, visibles.length]);

  // ----- Manejadores -----
  const cambiarRegion = nueva => {
    setRegion(nueva);
    setTexto('');
    setTipo('todos');
    setBusquedaGlobal(null);
  };

  const cambiarTexto = nuevo => {
    setTexto(nuevo);
    setBusquedaGlobal(null); // escribir vuelve a filtrar lo ya cargado
  };

  // Enter: si nada de lo cargado coincide, se busca en toda la Pokédex
  const buscarEnApi = () => {
    if (texto.trim() && visibles.length === 0) setBusquedaGlobal(texto);
  };

  const sorprender = () => {
    setTexto('');
    setBusquedaGlobal(String(1 + Math.floor(Math.random() * TOTAL_POKEDEX)));
  };

  const volver = () => {
    setTexto('');
    setBusquedaGlobal(null);
  };

  // useCallback: DetallePokemon lo usa como dependencia de un efecto
  const alternarEquipo = useCallback(pokemon => {
    setEquipo(previo => {
      if (previo.some(p => p.id === pokemon.id)) return previo.filter(p => p.id !== pokemon.id);
      return previo.length >= TAMANO_MAXIMO ? previo : [...previo, pokemon];
    });
  }, [setEquipo]);

  const cerrarDetalle = useCallback(() => setDetalle(null), []);

  // ----- Qué se pinta en la zona principal -----
  const propsRejilla = { idsEquipo, equipoLleno, onAlternar: alternarEquipo, onDetalle: setDetalle };
  let info = '';
  let zona;

  if (buscando) {
    if (!consulta || (busqueda.estado === 'error' && busqueda.error instanceof ErrorApi && busqueda.error.estado === 404)) {
      zona = (
        <Aviso
          mensaje={`Ningún Pokémon se llama «${busquedaGlobal.trim()}». Prueba con su nombre en inglés o su número.`}
          accion={{ texto: 'Volver a la región', onClick: volver }}
        />
      );
    } else if (busqueda.estado === 'error') {
      zona = <Aviso tipo="error" mensaje={busqueda.error.message} accion={{ texto: 'Reintentar', onClick: busqueda.reintentar }} />;
    } else if (busqueda.estado === 'ok') {
      info = `Resultado de la búsqueda: ${formatearNombre(busqueda.datos.nombre)}`;
      zona = <Rejilla lista={[busqueda.datos]} {...propsRejilla} />;
    } else {
      info = `Buscando «${busquedaGlobal.trim()}» en toda la Pokédex…`;
      zona = <RejillaCargando cantidad={1} />;
    }
  } else if (pokedex.estado === 'cargando') {
    info = 'Cargando región…';
    zona = <RejillaCargando />;
  } else if (pokedex.estado === 'error') {
    zona = <Aviso tipo="error" mensaje={pokedex.error} accion={{ texto: 'Reintentar', onClick: pokedex.reintentar }} />;
  } else if (pokedex.estado === 'vacio') {
    zona = <Aviso mensaje="Esta región no tiene Pokémon registrados." />;
  } else {
    info = `${nombreRegion}: mostrando ${visibles.length} de ${pokedex.pokemon.length} cargados (${pokedex.total} en total)`;
    zona = visibles.length === 0
      ? <Aviso mensaje="Ningún Pokémon cargado coincide con el filtro. Pulsa Enter para buscar en toda la Pokédex." />
      : <Rejilla lista={visibles} {...propsRejilla} />;
  }

  const mostrarMas = !buscando && pokedex.estado === 'ok' && pokedex.hayMas;

  return (
    <>
      <Cabecera />

      <Controles
        region={region} onRegion={cambiarRegion}
        texto={texto} onTexto={cambiarTexto} onBuscar={buscarEnApi}
        tipo={tipo} tipos={tipos} onTipo={setTipo}
        orden={orden} onOrden={setOrden}
        onAleatorio={sorprender}
      />

      <div className="contenido">
        <main>
          <p className="info-lista" aria-live="polite">{info}</p>
          {zona}
          <div className="pie-lista">
            {mostrarMas && (
              <button className="boton" type="button" disabled={pokedex.cargandoMas} onClick={pokedex.cargarMas}>
                {pokedex.cargandoMas ? 'Cargando…' : 'Cargar más'}
              </button>
            )}
            {!buscando && <p className="aviso-mas" role="status">{pokedex.aviso}</p>}
          </div>
        </main>

        <PanelEquipo equipo={equipo} resumen={resumen} tamanoMaximo={TAMANO_MAXIMO} onQuitar={alternarEquipo} />
      </div>

      <footer className="pie">
        Datos de <a href="https://pokeapi.co" target="_blank" rel="noopener">PokeAPI</a> ·
        Programación Web 1 · U-tad
      </footer>

      {detalle && (
        <DetallePokemon
          pokemon={detalle}
          enEquipo={idsEquipo.has(detalle.id)}
          equipoLleno={equipoLleno}
          onAlternar={alternarEquipo}
          onCerrar={cerrarDetalle}
        />
      )}
    </>
  );
}
