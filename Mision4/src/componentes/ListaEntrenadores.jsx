import { useBorrarEntrenador, useListaEntrenadores } from '../hooks/useEntrenadores.js';

export default function ListaEntrenadores() {
  const { data, isPending, isError, error, isFetching, refetch } = useListaEntrenadores();
  const borrar = useBorrarEntrenador();

  return (
    <section className="tarjeta" aria-labelledby="titulo-lista" aria-busy={isPending || isFetching}>
      <header className="cabecera-lista">
        <h2 id="titulo-lista">Entrenadores registrados {data ? `(${data.length})` : ''}</h2>
        {isFetching && !isPending && <span className="sync" role="status">Actualizando…</span>}
      </header>

      {isPending && <p role="status" className="aviso">Cargando entrenadores…</p>}

      {isError && (
        <div role="alert" className="aviso aviso--error">
          <p>{error.message}</p>
          <button type="button" className="boton boton--chico" onClick={() => refetch()}>Reintentar</button>
        </div>
      )}

      {data && data.length === 0 && <p className="aviso">Aún no hay entrenadores. ¡Registra el primero!</p>}

      {data && data.length > 0 && (
        <ul className="lista">
          {data.map(e => (
            <li key={e.id} className="entrenador">
              <div>
                <strong>{e.nombre}</strong>
                <span className="meta">{e.email}</span>
                <span className="meta">{e.edad} años · {e.region} · inicial {e.inicial}</span>
              </div>
              <button
                type="button"
                className="boton boton--chico boton--peligro"
                onClick={() => borrar.mutate(e.id)}
                disabled={borrar.isPending && borrar.variables === e.id}
                aria-label={`Eliminar a ${e.nombre}`}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      {borrar.isError && <p role="alert" className="aviso aviso--error">{borrar.error.message}</p>}
    </section>
  );
}
