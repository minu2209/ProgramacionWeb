import TarjetaPokemon from './TarjetaPokemon.jsx';

// Lista de tarjetas. La key es el id del Pokémon: estable y único, así React
// conserva cada tarjeta al filtrar u ordenar en vez de recrearlas.
export default function Rejilla({ lista, idsEquipo, equipoLleno, onAlternar, onDetalle }) {
  return (
    <section className="rejilla" aria-live="polite">
      {lista.map(pokemon => (
        <TarjetaPokemon
          key={pokemon.id}
          pokemon={pokemon}
          enEquipo={idsEquipo.has(pokemon.id)}
          equipoLleno={equipoLleno}
          onAlternar={onAlternar}
          onDetalle={onDetalle}
        />
      ))}
    </section>
  );
}

// Tarjetas esqueleto mientras se espera. Lista fija, sin datos ni reordenación:
// aquí el índice sí es una key válida.
export function RejillaCargando({ cantidad = 12 }) {
  return (
    <section className="rejilla" aria-busy="true">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="tarjeta esqueleto" aria-hidden="true" />
      ))}
    </section>
  );
}
