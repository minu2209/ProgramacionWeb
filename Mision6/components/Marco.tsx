import Link from 'next/link';

export function Cabecera() {
  return (
    <header className="sticky top-0 z-10 border-b border-cafe/10 bg-crema/90 backdrop-blur dark:border-crema/10 dark:bg-tueste/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-gutter">
        <Link href="/" className="font-titulo text-2xl font-extrabold tracking-tight">
          Bruma<span className="text-brasa dark:text-ambar">.</span>
        </Link>
        <nav aria-label="Principal">
          <ul className="flex gap-6 text-sm font-medium">
            <li>
              <Link href="/" className="underline-offset-8 hover:text-brasa hover:underline dark:hover:text-ambar">
                Inicio
              </Link>
            </li>
            <li>
              <Link
                href="/cafes"
                className="underline-offset-8 hover:text-brasa hover:underline dark:hover:text-ambar"
              >
                Catálogo
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function Pie() {
  return (
    <footer className="border-t border-cafe/10 py-8 text-center text-sm text-cafe-claro dark:border-crema/10 dark:text-crema/70">
      <p>
        Bruma es un producto inventado para la misión M6 · Next.js 16, App Router y Route Handlers.
      </p>
    </footer>
  );
}
