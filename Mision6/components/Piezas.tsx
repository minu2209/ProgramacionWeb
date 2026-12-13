import Link from 'next/link';
import type { Cafe } from '@/lib/datos';

interface PropsEstrellas {
  valor: number | null;
  /** Texto para lectores de pantalla cuando no hay valoración. */
  vacio?: string;
}

/** Puntuación de 1 a 5. Las estrellas son decorativas: el significado va en aria-label. */
export function Estrellas({ valor, vacio = 'Sin valoraciones todavía' }: PropsEstrellas) {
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

export function TarjetaCafe({ cafe }: { cafe: Cafe }) {
  return (
    <li className="flex">
      <article className="relative flex w-full flex-col rounded-2xl border border-cafe/10 bg-white/60 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-crema/10 dark:bg-tueste-claro">
        <p className="text-xs font-semibold uppercase tracking-widest text-brasa dark:text-ambar">
          {cafe.origen} · {cafe.region}
        </p>
        <h3 className="mt-2 font-titulo text-xl font-extrabold">
          <Link
            href={`/cafes/${cafe.slug}`}
            className="after:absolute after:inset-0 hover:text-brasa dark:hover:text-ambar"
          >
            {cafe.nombre}
          </Link>
        </h3>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Notas de cata">
          {cafe.notas.map((nota) => (
            <li
              key={nota}
              className="rounded-full bg-crema-oscuro px-3 py-1 text-xs font-medium text-cafe dark:bg-tueste dark:text-crema"
            >
              {nota}
            </li>
          ))}
        </ul>
        <p className="mt-auto pt-5 text-sm text-cafe-claro dark:text-crema/70">
          {cafe.proceso} · tueste {cafe.tueste.toLowerCase()} ·{' '}
          <span className="font-semibold text-cafe dark:text-crema">{cafe.precio.toFixed(2).replace('.', ',')} €</span>
        </p>
      </article>
    </li>
  );
}

interface PropsAviso {
  titulo: string;
  texto: string;
  /** Enlace opcional para salir de la pantalla (volver al catálogo, etc.). */
  enlace?: { href: string; texto: string };
  children?: React.ReactNode;
}

/** Pantalla de estado (404, error): se reutiliza en not-found.tsx y error.tsx. */
export function Aviso({ titulo, texto, enlace, children }: PropsAviso) {
  return (
    <section className="mx-auto max-w-xl px-4 py-seccion text-center sm:px-gutter">
      <h1 className="font-titulo text-3xl font-extrabold sm:text-4xl">{titulo}</h1>
      <p className="mt-4 text-lg text-cafe-claro dark:text-crema/80">{texto}</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {children}
        {enlace && (
          <Link
            href={enlace.href}
            className="inline-flex rounded-full border-2 border-cafe px-6 py-3 font-semibold transition hover:bg-cafe hover:text-crema dark:border-crema dark:hover:bg-crema dark:hover:text-tueste"
          >
            {enlace.texto}
          </Link>
        )}
      </div>
    </section>
  );
}
