import type { Metadata } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import Cabecera from '@/components/Cabecera';
import Pie from '@/components/Pie';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', weight: ['600', '800'] });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'Bruma · Catálogo de café de especialidad', template: '%s · Bruma' },
  description: 'Descubre los cafés de especialidad de Bruma: origen, proceso, notas de cata y opiniones de la comunidad.'
};

// Layout raíz: envuelve TODAS las rutas. Es un Server Component, no envía JavaScript al navegador.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-20 focus:rounded focus:bg-brasa focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Pie />
      </body>
    </html>
  );
}
