import { useEffect } from 'react';
import { STATS, formatearNombre } from '../datos/transformar.js';
import BarraStat from './BarraStat.jsx';
import ChipTipo from './ChipTipo.jsx';
import ImagenPokemon from './ImagenPokemon.jsx';

// Ficha a pantalla completa. Se cierra con Escape, clic fuera o el botón.
export default function DetallePokemon({ pokemon, enEquipo, equipoLleno, onAlternar, onCerrar }) {
  // Efecto con cleanup: añade el listener global y el bloqueo de scroll al
  // abrir la ficha, y los retira al cerrarla para no dejar listeners huérfanos
  useEffect(() => {
    const alPulsar = e => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', alPulsar);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alPulsar);
      document.body.style.overflow = '';
    };
  }, [onCerrar]);

  return (
    <div className="fondo-modal" onClick={onCerrar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Ficha de ${formatearNombre(pokemon.nombre)}`}
        data-tipo={pokemon.tipos[0] ?? 'normal'}
        onClick={e => e.stopPropagation()}
      >
        <button className="modal-cerrar" type="button" aria-label="Cerrar" onClick={onCerrar}>×</button>
        <ImagenPokemon imagen={pokemon.imagen} nombre={pokemon.nombre} />
        <h2>{formatearNombre(pokemon.nombre)}</h2>
        <div className="tipos">
          {pokemon.tipos.map(tipo => <ChipTipo key={tipo} tipo={tipo} />)}
        </div>
        <div className="stats">
          {Object.entries(STATS).map(([clave, etiqueta]) => (
            <BarraStat key={clave} etiqueta={etiqueta} valor={pokemon.stats[clave]} />
          ))}
        </div>
        <p className="modal-total">Poder total: <strong>{pokemon.total}</strong></p>
        <button
          className={`boton boton-equipo${enEquipo ? ' activo' : ''}`}
          type="button"
          disabled={equipoLleno && !enEquipo}
          onClick={() => onAlternar(pokemon)}
        >
          {enEquipo ? '✓ En el equipo (quitar)' : equipoLleno ? 'Equipo lleno' : '+ Añadir al equipo'}
        </button>
      </div>
    </div>
  );
}
