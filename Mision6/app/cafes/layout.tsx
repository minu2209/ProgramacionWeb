import Link from 'next/link';

// Layout anidado: lo comparten /cafes, /cafes/[slug] y /cafes/[slug]/opiniones.
// Se mantiene montado al navegar entre ellas (no se vuelve a renderizar).
export default function LayoutCafes({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-gutter">
      <nav aria-label="Migas de pan" className="mb-6 text-sm text-cafe-claro dark:text-crema/70">
        <Link href="/" className="hover:underline">
          Inicio
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href="/cafes" className="hover:underline">
          Catálogo
        </Link>
      </nav>
      {children}
    </div>
  );
}
