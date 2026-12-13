import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Estrellas } from '@/components/Piezas';
import { obtenerCafe, obtenerOpiniones } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cafe = await obtenerCafe(slug); // misma petición que el layout: React la deduplica
  if (!cafe) return { title: 'Café no encontrado' };
  return { title: cafe.nombre, description: cafe.descripcion };
}

export default async function FichaCafe({ params }: Props) {
  const { slug } = await params;
  const [cafe, opiniones] = await Promise.all([obtenerCafe(slug), obtenerOpiniones(slug)]);
  if (!cafe || !opiniones) notFound();

  const datos: [string, string][] = [
    ['Proceso', cafe.proceso],
    ['Tueste', cafe.tueste],
    ['Altitud', `${cafe.altitud.toLocaleString('es-ES')} m`],
    ['Tostador', cafe.tostador]
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <div>
        <p className="text-lg leading-relaxed">{cafe.descripcion}</p>

        <h2 className="mt-8 font-titulo text-xl font-extrabold">Notas de cata</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {cafe.notas.map((nota) => (
            <li key={nota} className="rounded-full bg-crema-oscuro px-4 py-1.5 text-sm font-medium dark:bg-tueste-claro">
              {nota}
            </li>
          ))}
        </ul>

        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {datos.map(([etiqueta, valor]) => (
            <div key={etiqueta}>
              <dt className="text-sm text-cafe-claro dark:text-crema/70">{etiqueta}</dt>
              <dd className="font-semibold">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>

      <aside className="h-fit rounded-2xl border border-cafe/10 bg-white/60 p-6 dark:border-crema/10 dark:bg-tueste-claro">
        <p className="font-titulo text-3xl font-extrabold">{cafe.precio.toFixed(2).replace('.', ',')} €</p>
        <p className="text-sm text-cafe-claro dark:text-crema/70">por bolsa de 250 g</p>
        <div className="mt-4">
          <Estrellas valor={opiniones.media} />
          <p className="mt-1 text-sm text-cafe-claro dark:text-crema/70">
            {opiniones.total === 1 ? '1 opinión' : `${opiniones.total} opiniones`}
          </p>
        </div>
        <Link
          href={`/cafes/${slug}/opiniones`}
          className="mt-5 inline-flex rounded-full bg-brasa px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brasa-hover dark:bg-ambar dark:text-tueste"
        >
          Leer y escribir opiniones
        </Link>
      </aside>
    </div>
  );
}
