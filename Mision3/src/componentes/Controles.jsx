import { REGIONES, nombreTipo } from '../datos/transformar.js';

// Componente controlado: no guarda nada, todo el estado vive en App
export default function Controles({
  region, onRegion, texto, onTexto, onBuscar,
  tipo, tipos, onTipo, orden, onOrden, onAleatorio
}) {
  return (
    <section className="controles" aria-label="Filtros">
      <label>
        Región
        <select value={region} onChange={e => onRegion(Number(e.target.value))}>
          {REGIONES.map(r => (
            <option key={r.numero} value={r.numero}>{r.numero}ª gen · {r.nombre}</option>
          ))}
        </select>
      </label>

      <form
        role="search"
        onSubmit={e => {
          e.preventDefault();
          onBuscar();
        }}
      >
        <label>
          Buscar
          <input
            type="search"
            value={texto}
            onChange={e => onTexto(e.target.value)}
            placeholder="Nombre o número (Enter busca en toda la Pokédex)"
            autoComplete="off"
          />
        </label>
      </form>

      <label>
        Tipo
        <select value={tipo} onChange={e => onTipo(e.target.value)}>
          <option value="todos">Todos los tipos</option>
          {tipos.map(t => <option key={t} value={t}>{nombreTipo(t)}</option>)}
        </select>
      </label>

      <label>
        Ordenar por
        <select value={orden} onChange={e => onOrden(e.target.value)}>
          <option value="id">Número</option>
          <option value="nombre">Nombre</option>
          <option value="total">Poder total</option>
          <option value="velocidad">Velocidad</option>
        </select>
      </label>

      <button className="boton boton-aleatorio" type="button" onClick={onAleatorio}>
        🎲 Sorpréndeme
      </button>
    </section>
  );
}
