'use client';

import { useEffect } from 'react';
import Aviso from '@/components/Aviso';

// Error boundary del segmento /cafes: el layout (migas, cabecera) sigue en pantalla.
export default function ErrorCafes({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Aviso
      titulo="No hemos podido cargar los cafés"
      texto="El servidor no ha respondido como esperábamos. Inténtalo de nuevo en unos segundos."
      enlace={{ href: '/', texto: 'Ir al inicio' }}
    >
      <button
        type="button"
        onClick={() => retry()}
        className="inline-flex rounded-full bg-brasa px-6 py-3 font-semibold text-white transition hover:bg-brasa-hover dark:bg-ambar dark:text-tueste"
      >
        Reintentar
      </button>
    </Aviso>
  );
}
