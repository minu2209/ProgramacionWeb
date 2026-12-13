'use client'; // Los tres necesitan estado, eventos o hooks del router: interactividad real.

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LIMITES, validarOpinion } from '@/lib/validar';
import type { CuerpoError } from '@/lib/datos';
import Link from 'next/link';

interface PropsBuscador {
  q: string;
  origen: string;
}

/**
 * Busca mientras se escribe (con 300 ms de espera para no navegar en cada tecla).
 * Es un formulario GET normal: sin JavaScript también funciona pulsando «Buscar».
 */
export function Buscador({ q, origen }: PropsBuscador) {
  const router = useRouter();
  const [texto, setTexto] = useState(q);
  const ultimo = useRef(q);

  useEffect(() => {
    if (texto === ultimo.current) return;
    const temporizador = setTimeout(() => {
      ultimo.current = texto;
      const parametros = new URLSearchParams();
      if (texto.trim()) parametros.set('q', texto.trim());
      if (origen) parametros.set('origen', origen);
      const consulta = parametros.toString();
      router.replace(consulta ? `/cafes?${consulta}` : '/cafes', { scroll: false });
    }, 300);
    return () => clearTimeout(temporizador);
  }, [texto, origen, router]);

  return (
    <form role="search" action="/cafes" className="flex gap-2">
      <label htmlFor="q" className="sr-only">
        Buscar por nombre, origen o notas de cata
      </label>
      <input
        id="q"
        name="q"
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Busca «chocolate», «floral», «Kenia»…"
        className="w-full rounded-full border-2 border-cafe/20 bg-white/70 px-5 py-3 dark:border-crema/20 dark:bg-tueste-claro"
      />
      {origen && <input type="hidden" name="origen" value={origen} />}
      <button
        type="submit"
        className="rounded-full bg-cafe px-6 py-3 font-semibold text-crema transition hover:bg-cafe-claro dark:bg-crema dark:text-tueste dark:hover:bg-crema-oscuro"
      >
        Buscar
      </button>
    </form>
  );
}

type Errores = Record<string, string>;

export function FormularioOpinion({ slug }: { slug: string }) {
  const router = useRouter();
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    setEnviado(false);
    setErrorGeneral('');

    const datos = Object.fromEntries(new FormData(formulario));
    // Validamos antes de molestar al servidor; el servidor vuelve a validar igualmente.
    const resultado = validarOpinion(datos);
    if (!resultado.ok) {
      setErrores(resultado.errores as Errores);
      return;
    }
    setErrores({});

    setEnviando(true);
    try {
      const respuesta = await fetch(`/api/cafes/${encodeURIComponent(slug)}/opiniones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resultado.datos)
      });

      if (respuesta.status === 201) {
        formulario.reset();
        setEnviado(true);
        router.refresh(); // vuelve a pedir los datos al servidor y repinta la lista
        return;
      }

      const cuerpo = (await respuesta.json().catch(() => null)) as CuerpoError | null;
      if (respuesta.status === 400 && cuerpo?.errores) setErrores(cuerpo.errores);
      else setErrorGeneral(cuerpo?.error ?? 'No se pudo enviar la opinión. Inténtalo de nuevo.');
    } catch {
      setErrorGeneral('No hay conexión con el servidor. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  const campo =
    'mt-1 w-full rounded-lg border-2 border-cafe/20 bg-white/70 px-4 py-2.5 aria-[invalid=true]:border-red-600 dark:border-crema/20 dark:bg-tueste-claro';
  const textoError = 'mt-1 text-sm font-medium text-red-700 dark:text-red-400';

  return (
    <form onSubmit={alEnviar} noValidate aria-labelledby="titulo-formulario" className="space-y-5">
      <h2 id="titulo-formulario" className="font-titulo text-xl font-extrabold">
        Cuéntanos qué te ha parecido
      </h2>

      <div>
        <label htmlFor="autor" className="font-semibold">
          Tu nombre
        </label>
        <input
          id="autor"
          name="autor"
          type="text"
          autoComplete="given-name"
          maxLength={LIMITES.autor.max}
          aria-invalid={errores.autor ? true : undefined}
          aria-describedby={errores.autor ? 'error-autor' : undefined}
          className={campo}
        />
        {errores.autor && (
          <p id="error-autor" role="alert" className={textoError}>
            {errores.autor}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="puntuacion" className="font-semibold">
          Puntuación
        </label>
        <select
          id="puntuacion"
          name="puntuacion"
          defaultValue=""
          aria-invalid={errores.puntuacion ? true : undefined}
          aria-describedby={errores.puntuacion ? 'error-puntuacion' : undefined}
          className={campo}
        >
          <option value="" disabled>
            Elige de 1 a 5
          </option>
          <option value="5">5 · Excelente</option>
          <option value="4">4 · Muy bueno</option>
          <option value="3">3 · Correcto</option>
          <option value="2">2 · Mejorable</option>
          <option value="1">1 · No me ha gustado</option>
        </select>
        {errores.puntuacion && (
          <p id="error-puntuacion" role="alert" className={textoError}>
            {errores.puntuacion}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="comentario" className="font-semibold">
          Comentario
        </label>
        <textarea
          id="comentario"
          name="comentario"
          rows={4}
          maxLength={LIMITES.comentario.max}
          aria-invalid={errores.comentario ? true : undefined}
          aria-describedby={errores.comentario ? 'error-comentario' : undefined}
          className={campo}
        />
        {errores.comentario && (
          <p id="error-comentario" role="alert" className={textoError}>
            {errores.comentario}
          </p>
        )}
      </div>

      {errorGeneral && (
        <p role="alert" className={textoError}>
          {errorGeneral}
        </p>
      )}
      {enviado && (
        <p role="status" className="font-semibold text-oliva dark:text-green-400">
          ¡Gracias! Tu opinión ya está publicada.
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="rounded-full bg-brasa px-6 py-3 font-semibold text-white transition hover:bg-brasa-hover disabled:opacity-60 dark:bg-ambar dark:text-tueste"
      >
        {enviando ? 'Enviando…' : 'Publicar opinión'}
      </button>
    </form>
  );
}

export function PestanasCafe({ slug }: { slug: string }) {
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
