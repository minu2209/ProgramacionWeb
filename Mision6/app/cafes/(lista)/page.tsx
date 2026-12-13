import type { Metadata } from 'next';
import Link from 'next/link';
import { Buscador } from '@/components/Interactivos';
import { TarjetaCafe } from '@/components/Piezas';
import { obtenerCafes } from '@/lib/api';

export const metadata: Metadata = { title: 'Catálogo' };

type SearchParams = Promise<{ q?: string | string[]; origen?: string | string[] }>;

// Un parámetro repetido (?q=a&q=b) llega como array: nos quedamos con el primero.
const primero = (valor?: string | string[]) => (Array.isArray(valor) ? valor[0] : valor) ?? '';

export default async function Catalogo({ searchParams }: { searchParams: SearchParams }) {
  const parametros = await searchParams;
  const q = primero(parametros.q).trim();
  const origen = primero(parametros.origen).trim();

  // Lista filtrada (la que se pinta) y lista completa (para los chips de origen).
  const [{ cafes, total }, { origenes }] = await Promise.all([obtenerCafes({ q, origen }), obtenerCafes()]);

  const enlaceOrigen = (valor: string) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (valor) p.set('origen', valor);
    const consulta = p.toString();
    return consulta ? `/cafes?${consulta}` : '/cafes';
  };

  return (
    <>
      <h1 className="font-titulo text-3xl font-extrabold sm:text-4xl">Catálogo</h1>

      <div className="mt-6 max-w-2xl">
        <Buscador q={q} origen={origen} />
      </div>

      <nav aria-label="Filtrar por origen" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {['', ...origenes].map((valor) => {
            const activo = valor === origen;
            return (
              <li key={valor || 'todos'}>
                <Link
                  href={enlaceOrigen(valor)}
                  aria-current={activo ? 'true' : undefined}
                  className={`inline-flex rounded-full border-2 px-4 py-1.5 text-sm font-medium transition ${
                    activo
                      ? 'border-brasa bg-brasa text-white dark:border-ambar dark:bg-ambar dark:text-tueste'
                      : 'border-cafe/20 hover:border-brasa dark:border-crema/20 dark:hover:border-ambar'
                  }`}
                >
                  {valor || 'Todos'}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <p role="status" className="mt-8 text-sm text-cafe-claro dark:text-crema/70">
        {total === 1 ? '1 café' : `${total} cafés`}
        {q && <> para «{q}»</>}
        {origen && <> de {origen}</>}
      </p>

      {cafes.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-cafe/20 p-10 text-center dark:border-crema/20">
          <p className="font-titulo text-xl font-extrabold">Ningún café coincide con tu búsqueda</p>
          <p className="mt-2 text-cafe-claro dark:text-crema/70">Prueba con otra palabra o quita el filtro de origen.</p>
          <Link href="/cafes" className="mt-4 inline-block font-semibold text-brasa underline dark:text-ambar">
            Ver todo el catálogo
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cafes.map((cafe) => (
            <TarjetaCafe key={cafe.slug} cafe={cafe} />
          ))}
        </ul>
      )}
    </>
  );
}
