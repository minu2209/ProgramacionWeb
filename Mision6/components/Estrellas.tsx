interface Props {
  valor: number | null;
  /** Texto para lectores de pantalla cuando no hay valoración. */
  vacio?: string;
}

/** Puntuación de 1 a 5. Las estrellas son decorativas: el significado va en aria-label. */
export default function Estrellas({ valor, vacio = 'Sin valoraciones todavía' }: Props) {
  if (valor === null) {
    return <span className="text-sm text-cafe-claro dark:text-crema/70">{vacio}</span>;
  }
  const llenas = Math.round(valor);
  return (
    <span role="img" aria-label={`${valor.toLocaleString('es-ES')} de 5`} className="inline-flex items-center gap-1">
      <span aria-hidden="true" className="text-brasa dark:text-ambar">
        {'★'.repeat(llenas)}
        <span className="text-cafe/25 dark:text-crema/25">{'★'.repeat(5 - llenas)}</span>
      </span>
      <span aria-hidden="true" className="text-sm font-semibold">
        {valor.toLocaleString('es-ES')}
      </span>
    </span>
  );
}
