import Boton from './Boton.jsx';

const planes = [
  { nombre: 'Curioso', precio: 12, bolsas: '1 bolsa de 250 g', detalle: 'Para probar y descubrir tu perfil de sabor.', destacado: false },
  { nombre: 'Habitual', precio: 22, bolsas: '2 bolsas de 250 g', detalle: 'El más elegido: dos orígenes distintos cada mes.', destacado: true },
  { nombre: 'Oficina', precio: 40, bolsas: '4 bolsas de 250 g', detalle: 'Café para todo el equipo, con factura mensual.', destacado: false }
];

export default function Planes() {
  return (
    <section id="planes" className="bg-crema-oscuro/60 py-16 lg:py-seccion dark:bg-tueste-claro">
      <div className="mx-auto max-w-6xl px-4 sm:px-gutter">
        <h2 className="text-center font-titulo text-3xl font-extrabold sm:text-4xl">Planes sin permanencia</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-cafe-claro dark:text-crema/75">
          Envío incluido en todos. Cambia de plan o cancela cuando quieras.
        </p>
        <ul className="mt-12 grid items-stretch gap-gutter md:grid-cols-3">
          {planes.map(({ nombre, precio, bolsas, detalle, destacado }) => (
            <li
              key={nombre}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                destacado
                  ? 'border-brasa bg-cafe text-crema shadow-2xl md:-translate-y-4 dark:border-ambar dark:bg-crema dark:text-tueste'
                  : 'border-cafe/15 bg-crema shadow-sm dark:border-crema/15 dark:bg-tueste'
              }`}
            >
              {destacado && (
                <span className="absolute -top-3 left-8 rounded-full bg-brasa px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase dark:bg-tueste dark:text-ambar">
                  Más elegido
                </span>
              )}
              <h3 className="font-titulo text-2xl font-extrabold">{nombre}</h3>
              <p className="mt-4 flex items-baseline gap-1">
                <span className="font-titulo text-5xl font-extrabold">{precio} €</span>
                <span className="text-sm opacity-80">/ mes</span>
              </p>
              <p className="mt-4 font-semibold">{bolsas}</p>
              <p className={`mt-2 grow leading-relaxed ${destacado ? 'text-crema/80 dark:text-cafe-claro' : 'text-cafe-claro dark:text-crema/75'}`}>
                {detalle}
              </p>
              <Boton href="#inicio" variante={destacado ? 'primario' : 'secundario'} className="mt-8">
                Empezar con {nombre}
              </Boton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
