import Link from 'next/link';
import TarjetaCafe from '@/components/TarjetaCafe';
import { obtenerCafes } from '@/lib/api';

// Server Component asíncrono: pide los datos a la API propia en el servidor.
// Si la API falla, ErrorApi sube hasta app/error.tsx.
export default async function Inicio() {
  const { cafes, total, origenes } = await obtenerCafes();
  const destacados = cafes.slice(0, 3);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-gutter lg:py-24">
        <div className="max-w-3xl animate-entrada motion-reduce:animate-none">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brasa dark:text-ambar">
            {total} cafés · {origenes.length} orígenes
          </p>
          <h1 className="font-titulo text-4xl leading-tight font-extrabold text-balance sm:text-5xl lg:text-6xl">
            Cada café tiene un lugar, un proceso y una historia.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cafe-claro dark:text-crema/80">
            Explora el catálogo de Bruma: filtra por origen, busca por notas de cata y lee lo que opina la comunidad
            antes de elegir tu próxima bolsa.
          </p>
          <Link
            href="/cafes"
            className="mt-8 inline-flex rounded-full bg-brasa px-6 py-3 font-semibold text-white shadow-md transition hover:bg-brasa-hover dark:bg-ambar dark:text-tueste dark:hover:bg-orange-300"
          >
            Ver el catálogo
          </Link>
        </div>
      </section>

      <section aria-labelledby="destacados" className="mx-auto max-w-6xl px-4 pb-seccion sm:px-gutter">
        <h2 id="destacados" className="font-titulo text-2xl font-extrabold sm:text-3xl">
          Para empezar
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {destacados.map((cafe) => (
            <TarjetaCafe key={cafe.slug} cafe={cafe} />
          ))}
        </ul>
      </section>
    </>
  );
}
