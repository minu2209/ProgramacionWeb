import { useCallback, useEffect, useState } from 'react';

const INACTIVO = { estado: 'inactivo', datos: null, error: null };

// Ejecuta `pedir()` (una función async) cada vez que cambian `dependencias` y
// expone { estado, datos, error, reintentar }. Si `pedir` devuelve null no hay
// petición (estado "inactivo"). Es un useFetch genérico: no sabe de pokémon.
export function useAsync(pedir, dependencias) {
  const [resultado, setResultado] = useState(INACTIVO);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const promesa = pedir();
    if (!promesa) {
      setResultado(INACTIVO);
      return;
    }

    // Cleanup: si las dependencias cambian antes de que llegue la respuesta,
    // la respuesta vieja se descarta (evita la condición de carrera)
    let cancelado = false;
    setResultado({ estado: 'cargando', datos: null, error: null });
    promesa
      .then(datos => !cancelado && setResultado({ estado: 'ok', datos, error: null }))
      .catch(error => !cancelado && setResultado({ estado: 'error', datos: null, error }));
    return () => { cancelado = true; };
    // `pedir` es una función nueva en cada render; la identidad real de la
    // petición son las dependencias que pasa quien llama
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, intento]);

  const reintentar = useCallback(() => setIntento(n => n + 1), []);
  return { ...resultado, reintentar };
}
