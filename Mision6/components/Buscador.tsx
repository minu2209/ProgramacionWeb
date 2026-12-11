'use client'; // Necesita estado, un temporizador y el router: interactividad real.

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  q: string;
  origen: string;
}

/**
 * Busca mientras se escribe (con 300 ms de espera para no navegar en cada tecla).
 * Es un formulario GET normal: sin JavaScript también funciona pulsando «Buscar».
 */
export default function Buscador({ q, origen }: Props) {
  const router = useRouter();
  const [texto, setTexto] = useState(q);
  const ultimo = useRef(q);

  useEffect(() => {
    if (texto === ultimo.current) return;
    const temporizador = setTimeout(() => {
      ultimo.current = texto;
      const parametros = new URLSearchParams();
      if (texto.trim()) parametros.set('q', texto.trim());
      if (origen) parametros.set('origen', origen);
      const consulta = parametros.toString();
      router.replace(consulta ? `/cafes?${consulta}` : '/cafes', { scroll: false });
    }, 300);
    return () => clearTimeout(temporizador);
  }, [texto, origen, router]);

  return (
    <form role="search" action="/cafes" className="flex gap-2">
      <label htmlFor="q" className="sr-only">
        Buscar por nombre, origen o notas de cata
      </label>
      <input
        id="q"
        name="q"
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Busca «chocolate», «floral», «Kenia»…"
        className="w-full rounded-full border-2 border-cafe/20 bg-white/70 px-5 py-3 dark:border-crema/20 dark:bg-tueste-claro"
      />
      {origen && <input type="hidden" name="origen" value={origen} />}
      <button
        type="submit"
        className="rounded-full bg-cafe px-6 py-3 font-semibold text-crema transition hover:bg-cafe-claro dark:bg-crema dark:text-tueste dark:hover:bg-crema-oscuro"
      >
        Buscar
      </button>
    </form>
  );
}
