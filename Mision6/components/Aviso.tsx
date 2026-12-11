import Link from 'next/link';

interface Props {
  titulo: string;
  texto: string;
  /** Enlace opcional para salir de la pantalla (volver al catálogo, etc.). */
  enlace?: { href: string; texto: string };
  children?: React.ReactNode;
}

/** Pantalla de estado (404, error): se reutiliza en not-found.tsx y error.tsx. */
export default function Aviso({ titulo, texto, enlace, children }: Props) {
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
