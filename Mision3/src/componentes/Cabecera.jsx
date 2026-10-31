import { useSyncExternalStore } from 'react';
import { suscribirseACache, instantaneaCache, vaciarCache } from '../datos/cache.js';

export default function Cabecera() {
  // La caché vive fuera de React: nos suscribimos a sus cambios
  const { aciertos, peticiones } = useSyncExternalStore(suscribirseACache, instantaneaCache);

  return (
    <header className="cabecera">
      <div className="luces" aria-hidden="true">
        <span className="luz-grande" />
        <span className="luz roja" />
        <span className="luz amarilla" />
        <span className="luz verde" />
      </div>
      <div className="titulo">
        <h1>Pokédex Regional</h1>
        <p>M3 · Reactor Core</p>
      </div>
      <div className="cache">
        <span id="info-cache">⚡ {aciertos} desde caché · 🌐 {peticiones} a la red</span>
        <button className="boton boton-claro" type="button" onClick={vaciarCache}>
          Vaciar caché
        </button>
      </div>
    </header>
  );
}
