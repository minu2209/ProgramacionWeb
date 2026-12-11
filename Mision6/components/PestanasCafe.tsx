'use client'; // usePathname solo existe en el cliente: marca la pestaña activa.

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function PestanasCafe({ slug }: { slug: string }) {
  const ruta = usePathname();
  const pestanas = [
    { href: `/cafes/${slug}`, texto: 'Ficha' },
    { href: `/cafes/${slug}/opiniones`, texto: 'Opiniones' }
  ];

  return (
    <nav aria-label="Secciones del café" className="mt-6 border-b border-cafe/10 dark:border-crema/10">
      <ul className="flex gap-6">
        {pestanas.map(({ href, texto }) => {
          const activa = ruta === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activa ? 'page' : undefined}
                className={`inline-block border-b-4 pb-2 font-semibold transition ${
                  activa
                    ? 'border-brasa text-brasa dark:border-ambar dark:text-ambar'
                    : 'border-transparent hover:text-brasa dark:hover:text-ambar'
                }`}
              >
                {texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
