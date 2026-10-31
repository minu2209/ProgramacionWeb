import { useCallback, useEffect, useRef, useState } from 'react';
import { obtenerRegion, obtenerPokemon } from '../datos/api.js';

export const POR_PAGINA = 24;

// Pide en paralelo un bloque de Pokémon. Con allSettled un fallo aislado no
// tira el bloque entero: se devuelve lo que llegó y cuántos fallaron.
async function pedirBloque(ids, desde) {
  const lote = ids.slice(desde, desde + POR_PAGINA);
  const resultados = await Promise.allSettled(lote.map(id => obtenerPokemon(id)));

  const nuevos = resultados.filter(r => r.status === 'fulfilled').map(r => r.value);
  const fallidos = resultados.filter(r => r.status === 'rejected');
  if (nuevos.length === 0 && fallidos.length > 0) throw fallidos[0].reason;

  return { nuevos, fallidos: fallidos.length, hasta: desde + lote.length };
}

const avisoFallos = n => (n ? `No se pudieron cargar ${n} Pokémon de este bloque.` : '');

// Carga una región por bloques. Devuelve datos y acciones; no sabe nada del DOM.
export function usePokedex(region) {
  const [ids, setIds] = useState([]);
  const [pokemon, setPokemon] = useState([]);
  const [siguiente, setSiguiente] = useState(0);
  const [estado, setEstado] = useState('cargando'); // cargando | ok | vacio | error
  const [error, setError] = useState('');
  const [cargandoMas, setCargandoMas] = useState(false);
  const [aviso, setAviso] = useState('');
  const [intento, setIntento] = useState(0);

  // Identifica la carga vigente: "cargar más" de una región anterior se descarta
  const vigente = useRef(0);

  useEffect(() => {
    const miCarga = ++vigente.current;
    setEstado('cargando');
    setIds([]);
    setPokemon([]);
    setSiguiente(0);
    setAviso('');

    (async () => {
      try {
        const idsRegion = await obtenerRegion(region);
        if (miCarga !== vigente.current) return;
        if (idsRegion.length === 0) {
          setEstado('vacio');
          return;
        }

        const bloque = await pedirBloque(idsRegion, 0);
        if (miCarga !== vigente.current) return;
        setIds(idsRegion);
        setPokemon(bloque.nuevos);
        setSiguiente(bloque.hasta);
        setAviso(avisoFallos(bloque.fallidos));
        setEstado('ok');
      } catch (fallo) {
        if (miCarga !== vigente.current) return;
        setError(fallo.message);
        setEstado('error');
      }
    })();

    // Cleanup: al cambiar de región (o desmontar) invalida la carga en curso
    return () => { vigente.current++; };
  }, [region, intento]);

  const cargarMas = useCallback(async () => {
    const miCarga = vigente.current;
    setCargandoMas(true);
    try {
      const bloque = await pedirBloque(ids, siguiente);
      if (miCarga !== vigente.current) return;
      setPokemon(previos => [...previos, ...bloque.nuevos]);
      setSiguiente(bloque.hasta);
      setAviso(avisoFallos(bloque.fallidos));
    } catch (fallo) {
      if (miCarga === vigente.current) setAviso(`${fallo.message}. Pulsa el botón para reintentar.`);
    } finally {
      if (miCarga === vigente.current) setCargandoMas(false);
    }
  }, [ids, siguiente]);

  const reintentar = useCallback(() => setIntento(n => n + 1), []);

  return {
    pokemon, estado, error, aviso, cargandoMas,
    total: ids.length,
    hayMas: siguiente < ids.length,
    cargarMas, reintentar
  };
}
