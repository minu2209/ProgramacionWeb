import { formatearNombre } from '../datos/transformar.js';
import ChipTipo from './ChipTipo.jsx';
import ImagenPokemon from './ImagenPokemon.jsx';

const numeroPokedex = id => `#${String(id).padStart(4, '0')}`;

export default function TarjetaPokemon({ pokemon, enEquipo, equipoLleno, onAlternar, onDetalle }) {
  const { id, nombre, tipos, total, altura, peso } = pokemon;
  const textoBoton = enEquipo ? '✓ En el equipo' : equipoLleno ? 'Equipo lleno' : '+ Añadir al equipo';

  return (
    <article className="tarjeta" data-tipo={tipos[0] ?? 'normal'}>
      <span className="tarjeta-numero">{numeroPokedex(id)}</span>
      <ImagenPokemon imagen={pokemon.imagen} nombre={nombre} />
      <h3>{formatearNombre(nombre)}</h3>
      <div className="tipos">
        {tipos.map(tipo => <ChipTipo key={tipo} tipo={tipo} />)}
      </div>
      <dl className="datos">
        <div><dt>Total</dt><dd>{total}</dd></div>
        <div><dt>Altura</dt><dd>{altura} m</dd></div>
        <div><dt>Peso</dt><dd>{peso} kg</dd></div>
      </dl>
      <button className="boton boton-detalle" type="button" onClick={() => onDetalle(pokemon)}>
        Ver ficha
      </button>
      <button
        className={`boton boton-equipo${enEquipo ? ' activo' : ''}`}
        type="button"
        disabled={equipoLleno && !enEquipo}
        onClick={() => onAlternar(pokemon)}
      >
        {textoBoton}
      </button>
    </article>
  );
}
