export default function BotonTema({ oscuro, alternar }) {
  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={oscuro}
      className="inline-flex size-10 items-center justify-center rounded-full border border-cafe/30 text-lg transition hover:bg-cafe/10 active:scale-95 dark:border-crema/30 dark:hover:bg-crema/10"
    >
      <span aria-hidden="true">{oscuro ? '☀' : '☾'}</span>
      <span className="sr-only">{oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}</span>
    </button>
  );
}
