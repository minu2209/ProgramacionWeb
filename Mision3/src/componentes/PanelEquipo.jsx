import { STATS, formatearNombre } from '../datos/transformar.js';
import BarraStat from './BarraStat.jsx';
import ChipTipo from './ChipTipo.jsx';
import ImagenPokemon from './ImagenPokemon.jsx';

export default function PanelEquipo({ equipo, resumen, tamanoMaximo, onQuitar }) {
  const huecosLibres = tamanoMaximo - equipo.length;

  return (
    <aside className="equipo" aria-label="Mi equipo">
      <h2>Mi equipo ({equipo.length}/{tamanoMaximo})</h2>

      <ul className="ranuras">
        {equipo.map(pokemon => (
          <li key={pokemon.id} className="miembro" data-tipo={pokemon.tipos[0] ?? 'normal'}>
            <ImagenPokemon imagen={pokemon.imagen} nombre={pokemon.nombre} />
            <button
              className="quitar"
              type="button"
              title={`Quitar a ${formatearNombre(pokemon.nombre)}`}
              aria-label={`Quitar a ${formatearNombre(pokemon.nombre)}`}
              onClick={() => onQuitar(pokemon)}
            >
              ×
            </button>
          </li>
        ))}
        {Array.from({ length: huecosLibres }, (_, i) => (
          <li key={`hueco-${i}`} className="hueco" aria-label="Hueco libre" />
        ))}
      </ul>

      {resumen ? (
        <>
          <p className="resumen-linea">
            Poder medio: <strong>{resumen.mediaTotal}</strong>
            {' · '}Más fuerte: <strong>{formatearNombre(resumen.masFuerte.nombre)}</strong>
          </p>
          <div className="stats">
            {Object.entries(resumen.mediaStats).map(([clave, valor]) => (
              <BarraStat key={clave} etiqueta={STATS[clave]} valor={valor} />
            ))}
          </div>
          <p className="resumen-titulo">Cobertura de tipos</p>
          <div className="tipos">
            {resumen.tipos.map(({ tipo, cantidad }) => (
              <ChipTipo key={tipo} tipo={tipo} cantidad={cantidad} />
            ))}
          </div>
        </>
      ) : (
        <p className="resumen-vacio">
          Añade Pokémon desde la Pokédex para ver las estadísticas de tu equipo.
        </p>
      )}
    </aside>
  );
}
