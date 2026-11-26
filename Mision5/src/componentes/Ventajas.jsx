const ventajas = [
  { marca: '01', titulo: 'Fecha de tueste real', texto: 'Cada bolsa lleva el día exacto de tueste. Nunca recibes café de hace meses.' },
  { marca: '02', titulo: 'Origen trazable', texto: 'Finca, altitud y productor en la etiqueta. Sabes qué estás bebiendo y a quién pagas.' },
  { marca: '03', titulo: 'Molido a tu medida', texto: 'Grano entero, molido para filtro, moka o espresso. Lo eliges y lo cambias cuando quieras.' },
  { marca: '04', titulo: 'Pausa o cancela', texto: 'Salta un mes o date de baja desde el móvil, sin llamadas ni letra pequeña.' },
  { marca: '05', titulo: 'Envase compostable', texto: 'Bolsas con válvula y cajas de cartón reciclado. Cero plástico de un solo uso.' },
  { marca: '06', titulo: 'Guía de preparación', texto: 'Ratio, temperatura y tiempo para cada café, en una tarjeta dentro del paquete.' }
];

export default function Ventajas() {
  return (
    <section id="ventajas" className="bg-crema-oscuro/60 py-16 lg:py-seccion dark:bg-tueste-claro">
      <div className="mx-auto max-w-6xl px-4 sm:px-gutter">
        <h2 className="max-w-2xl font-titulo text-3xl font-extrabold text-balance sm:text-4xl">
          Café fresco, sin complicarte la vida
        </h2>
        <ul className="mt-12 grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
          {ventajas.map(({ marca, titulo, texto }, indice) => (
            <li
              key={marca}
              style={{ animationDelay: `${indice * 80}ms` }}
              className="animate-entrada rounded-2xl border border-cafe/10 bg-crema p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl motion-reduce:animate-none motion-reduce:transition-none dark:border-crema/10 dark:bg-tueste"
            >
              <span className="font-titulo text-3xl font-extrabold text-brasa dark:text-ambar">{marca}</span>
              <h3 className="mt-3 text-lg font-semibold">{titulo}</h3>
              <p className="mt-2 leading-relaxed text-cafe-claro dark:text-crema/75">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
