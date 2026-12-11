import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Estrellas from '@/components/Estrellas';
import FormularioOpinion from '@/components/FormularioOpinion';
import { obtenerCafe, obtenerOpiniones } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cafe = await obtenerCafe(slug);
  return { title: cafe ? `Opiniones de ${cafe.nombre}` : 'Café no encontrado' };
}

const formatoFecha = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });

export default async function Opiniones({ params }: Props) {
  const { slug } = await params;
  const datos = await obtenerOpiniones(slug);
  if (!datos) notFound();

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <section aria-labelledby="titulo-lista">
        <h2 id="titulo-lista" className="font-titulo text-xl font-extrabold">
          Opiniones de la comunidad
        </h2>
        <div className="mt-2">
          <Estrellas valor={datos.media} />
        </div>

        {datos.opiniones.length === 0 ? (
          <p className="mt-6 text-cafe-claro dark:text-crema/70">
            Todavía nadie ha opinado sobre este café. ¡Sé el primero!
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {datos.opiniones.map((o) => (
              <li
                key={o.id}
                className="rounded-2xl border border-cafe/10 bg-white/60 p-5 dark:border-crema/10 dark:bg-tueste-claro"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{o.autor}</p>
                  <Estrellas valor={o.puntuacion} />
                </div>
                {/* Texto de usuario: React lo escapa, nunca se usa dangerouslySetInnerHTML. */}
                <p className="mt-2 leading-relaxed">{o.comentario}</p>
                <p className="mt-2 text-xs text-cafe-claro dark:text-crema/70">
                  <time dateTime={o.fecha}>{formatoFecha.format(new Date(o.fecha))}</time>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <FormularioOpinion slug={slug} />
    </div>
  );
}
