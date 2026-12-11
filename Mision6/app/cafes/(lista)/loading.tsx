// Está en un grupo de rutas (lista) para que solo afecte al listado. Si estuviera en /cafes,
// envolvería también a [slug] y un notFound() ahí respondería 200 en lugar de 404.
// Se muestra mientras el Server Component de /cafes espera los datos (streaming con Suspense).
export default function Cargando() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando el catálogo…</span>
      <div aria-hidden="true" className="h-10 w-48 animate-pulse rounded bg-cafe/10 dark:bg-crema/10" />
      <div aria-hidden="true" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-44 animate-pulse rounded-2xl bg-cafe/10 dark:bg-crema/10" />
        ))}
      </div>
    </div>
  );
}
