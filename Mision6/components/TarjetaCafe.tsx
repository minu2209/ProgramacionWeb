import Link from 'next/link';
import type { Cafe } from '@/lib/tipos';

export default function TarjetaCafe({ cafe }: { cafe: Cafe }) {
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
