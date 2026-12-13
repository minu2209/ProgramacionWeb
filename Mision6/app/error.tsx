'use client'; // Los error boundaries tienen que ser Client Components.

import { useEffect } from 'react';
import { Aviso } from '@/components/Piezas';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Aviso titulo="Algo ha salido mal" texto="Ha ocurrido un error inesperado. Puedes intentarlo de nuevo.">
      <BotonReintentar onClick={retry} />
    </Aviso>
  );
}

function BotonReintentar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex rounded-full bg-brasa px-6 py-3 font-semibold text-white transition hover:bg-brasa-hover dark:bg-ambar dark:text-tueste"
    >
      Reintentar
    </button>
  );
}
