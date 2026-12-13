import { notFound } from 'next/navigation';
import { PestanasCafe } from '@/components/Interactivos';
import { obtenerCafe } from '@/lib/api';

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> };

// Layout de la ruta dinámica: cabecera y pestañas comunes a la ficha y a las opiniones.
// Pide el café aquí: si no existe, notFound() corta el render y muestra [slug]/not-found.tsx.
export default async function LayoutCafe({ children, params }: Props) {
  const { slug } = await params;
  const cafe = await obtenerCafe(slug);
  if (!cafe) notFound();

  return (
    <>
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-brasa dark:text-ambar">
          {cafe.origen} · {cafe.region}
        </p>
        <h1 className="mt-2 font-titulo text-3xl font-extrabold sm:text-5xl">{cafe.nombre}</h1>
      </header>
      <PestanasCafe slug={slug} />
      <div className="py-8">{children}</div>
    </>
  );
}
