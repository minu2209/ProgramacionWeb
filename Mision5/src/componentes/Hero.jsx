import Boton from './Boton.jsx';

function Taza() {
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label="Taza de café humeante" className="w-full max-w-sm">
      <circle cx="160" cy="160" r="150" className="fill-crema-oscuro dark:fill-tueste-claro" />
      <path d="M95 140h130v50a65 65 0 0 1-130 0z" className="fill-cafe dark:fill-crema" />
      <path d="M225 155h14a22 22 0 0 1 0 44h-18" fill="none" strokeWidth="12" className="stroke-cafe dark:stroke-crema" />
      <ellipse cx="160" cy="140" rx="65" ry="12" className="fill-brasa dark:fill-ambar" />
      <path d="M130 110c-14-18 14-28 0-48M165 110c-14-18 14-28 0-48M200 110c-14-18 14-28 0-48" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-cafe-claro dark:stroke-ambar" />
      <rect x="75" y="262" width="170" height="10" rx="5" className="fill-cafe/30 dark:fill-crema/30" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="inicio" className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-gutter lg:grid-cols-2 lg:py-seccion">
      <div className="animate-entrada motion-reduce:animate-none">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brasa dark:text-ambar">
          Café de especialidad por suscripción
        </p>
        <h1 className="font-titulo text-4xl leading-tight font-extrabold text-balance sm:text-5xl lg:text-6xl">
          Tostado esta semana. En tu puerta el jueves.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-cafe-claro dark:text-crema/80">
          Trabajamos con seis tostadores pequeños y te enviamos cada mes un café distinto, con la fecha de tueste en el
          envase. Sin permanencia, sin sorpresas en la factura.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Boton href="#planes">Elegir mi plan</Boton>
          <Boton href="#proceso" variante="secundario">Ver cómo funciona</Boton>
        </div>
        <dl className="mt-10 flex gap-8 border-t border-cafe/15 pt-6 dark:border-crema/15">
          <div>
            <dt className="text-sm text-cafe-claro dark:text-crema/70">Tostadores</dt>
            <dd className="font-titulo text-3xl font-extrabold">6</dd>
          </div>
          <div>
            <dt className="text-sm text-cafe-claro dark:text-crema/70">Días desde el tueste</dt>
            <dd className="font-titulo text-3xl font-extrabold">&lt; 7</dd>
          </div>
          <div>
            <dt className="text-sm text-cafe-claro dark:text-crema/70">Valoración</dt>
            <dd className="font-titulo text-3xl font-extrabold">4,8</dd>
          </div>
        </dl>
      </div>
      <div className="flex animate-entrada justify-center [animation-delay:150ms] motion-reduce:animate-none">
        <Taza />
      </div>
    </section>
  );
}
