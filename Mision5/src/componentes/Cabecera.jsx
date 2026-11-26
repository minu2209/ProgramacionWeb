import BotonTema from './BotonTema.jsx';

const enlaces = [
  { href: '#ventajas', texto: 'Ventajas' },
  { href: '#proceso', texto: 'Cómo funciona' },
  { href: '#planes', texto: 'Planes' }
];

export default function Cabecera({ oscuro, alternar }) {
  return (
    <header className="sticky top-0 z-10 border-b border-cafe/10 bg-crema/90 backdrop-blur dark:border-crema/10 dark:bg-tueste/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-gutter">
        <a href="#inicio" className="font-titulo text-2xl font-extrabold tracking-tight">
          Bruma<span className="text-brasa dark:text-ambar">.</span>
        </a>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-8 text-sm font-medium">
            {enlaces.map(({ href, texto }) => (
              <li key={href}>
                <a href={href} className="underline-offset-8 hover:text-brasa hover:underline dark:hover:text-ambar">
                  {texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#planes"
            className="hidden rounded-full bg-cafe px-4 py-2 text-sm font-semibold text-crema transition hover:bg-cafe-claro sm:inline-block dark:bg-crema dark:text-tueste dark:hover:bg-crema-oscuro"
          >
            Suscribirme
          </a>
          <BotonTema oscuro={oscuro} alternar={alternar} />
        </div>
      </div>
    </header>
  );
}
