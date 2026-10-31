import { useState } from 'react';
import { formatearNombre } from '../datos/transformar.js';

// Si no hay imagen o el enlace está roto, se pinta el marcador «?»
export default function ImagenPokemon({ imagen, nombre }) {
  const [fallo, setFallo] = useState(false);

  if (!imagen || fallo) {
    return <div className="sin-imagen" aria-hidden="true">?</div>;
  }
  return (
    <img
      src={imagen}
      alt={formatearNombre(nombre)}
      loading="lazy"
      width="160"
      height="160"
      onError={() => setFallo(true)}
    />
  );
}
