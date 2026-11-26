const pasos = [
  { titulo: 'Elige tu plan', texto: 'Una, dos o cuatro bolsas al mes, y el tipo de molido que prefieras.' },
  { titulo: 'Tostamos para ti', texto: 'El lunes tostamos tu pedido y lo dejamos reposar 48 horas.' },
  { titulo: 'Lo recibes el jueves', texto: 'Entrega en 24 h con seguimiento. Abre, huele y prepara.' }
];

export default function Proceso() {
  return (
    <section id="proceso" className="mx-auto max-w-6xl px-4 py-16 sm:px-gutter lg:py-seccion">
      <h2 className="font-titulo text-3xl font-extrabold sm:text-4xl">Cómo funciona</h2>
      <ol className="mt-12 flex flex-col gap-8 md:flex-row md:gap-0">
        {pasos.map(({ titulo, texto }, indice) => (
          <li key={titulo} className="flex flex-1 gap-5 md:flex-col md:pr-8">
            <div className="flex items-center md:w-full">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cafe font-titulo text-xl font-extrabold text-crema dark:bg-ambar dark:text-tueste">
                {indice + 1}
              </span>
              {indice < pasos.length - 1 && (
                <span aria-hidden="true" className="ml-4 hidden h-px flex-1 bg-cafe/30 md:block dark:bg-crema/30" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold">{titulo}</h3>
              <p className="mt-2 leading-relaxed text-cafe-claro dark:text-crema/75">{texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
