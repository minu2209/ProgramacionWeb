import { nombreTipo } from '../datos/transformar.js';

export default function ChipTipo({ tipo, cantidad = 1 }) {
  return (
    <span className="chip-tipo" data-tipo={tipo}>
      {nombreTipo(tipo)}{cantidad > 1 && ` ×${cantidad}`}
    </span>
  );
}
