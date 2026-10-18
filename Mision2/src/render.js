// ===== Render =====
// Solo convierte datos en nodos del DOM. No hace peticiones ni guarda estado.
// Los botones llevan data-accion y data-id; los eventos se gestionan por
// delegación en main.js. Se usa textContent (nunca innerHTML con datos de la
// API) para no inyectar HTML ajeno.

import { STATS, nombreTipo, formatearNombre } from './transformar.js';

const STAT_MAXIMA = 255; // valor base más alto posible, para escalar las barras

function crear(etiqueta, { clase, texto, ...atributos } = {}, hijos = []) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  Object.entries(atributos).forEach(([nombre, valor]) => nodo.setAttribute(nombre, valor));
  nodo.append(...hijos);
  return nodo;
}

const chipTipo = tipo => crear('span', { clase: 'chip-tipo', texto: nombreTipo(tipo), 'data-tipo': tipo });

const numeroPokedex = id => `#${String(id).padStart(4, '0')}`;

const sinImagen = () => crear('div', { clase: 'sin-imagen', texto: '?', 'aria-hidden': 'true' });

function imagenPokemon({ imagen, nombre }) {
  if (!imagen) return sinImagen();
  const img = crear('img', { src: imagen, alt: formatearNombre(nombre), loading: 'lazy', width: 160, height: 160 });
  // Si la imagen no llega (enlace roto, sin red), se cambia por el marcador
  img.addEventListener('error', () => img.replaceWith(sinImagen()), { once: true });
  return img;
}

// ----- Selectores -----

export function pintarOpciones(select, opciones, seleccionado) {
  select.replaceChildren(
    ...opciones.map(({ valor, texto }) => crear('option', { value: valor, texto }))
  );
  // Si el valor anterior ya no existe, el navegador marca la primera opción
  select.value = opciones.some(o => String(o.valor) === String(seleccionado)) ? seleccionado : opciones[0]?.valor;
}

// ----- Estados de la rejilla -----

export function pintarCarga(contenedor, cantidad = 12) {
  contenedor.setAttribute('aria-busy', 'true');
  contenedor.replaceChildren(
    ...Array.from({ length: cantidad }, () => crear('div', { clase: 'tarjeta esqueleto', 'aria-hidden': 'true' }))
  );
}

export function pintarError(contenedor, mensaje) {
  contenedor.setAttribute('aria-busy', 'false');
  contenedor.replaceChildren(
    crear('div', { clase: 'aviso aviso-error', role: 'alert' }, [
      crear('p', { clase: 'aviso-icono', texto: '⚠️' }),
      crear('p', { texto: mensaje }),
      crear('button', { clase: 'boton', texto: 'Reintentar', 'data-accion': 'reintentar', type: 'button' })
    ])
  );
}

export function pintarVacio(contenedor, mensaje, conBotonVolver = false) {
  contenedor.setAttribute('aria-busy', 'false');
  contenedor.replaceChildren(
    crear('div', { clase: 'aviso' }, [
      crear('p', { clase: 'aviso-icono', texto: '🔍' }),
      crear('p', { texto: mensaje }),
      ...(conBotonVolver
        ? [crear('button', { clase: 'boton', texto: 'Volver a la región', 'data-accion': 'volver', type: 'button' })]
        : [])
    ])
  );
}

// ----- Tarjetas -----

function tarjetaPokemon(pokemon, enEquipo, equipoLleno) {
  const { id, nombre, tipos, total, altura, peso } = pokemon;
  const textoBoton = enEquipo ? '✓ En el equipo' : equipoLleno ? 'Equipo lleno' : '+ Añadir al equipo';

  return crear('article', { clase: 'tarjeta', 'data-tipo': tipos[0] ?? 'normal' }, [
    crear('span', { clase: 'tarjeta-numero', texto: numeroPokedex(id) }),
    imagenPokemon(pokemon),
    crear('h3', { texto: formatearNombre(nombre) }),
    crear('div', { clase: 'tipos' }, tipos.map(chipTipo)),
    crear('dl', { clase: 'datos' }, [
      crear('div', {}, [crear('dt', { texto: 'Total' }), crear('dd', { texto: total })]),
      crear('div', {}, [crear('dt', { texto: 'Altura' }), crear('dd', { texto: `${altura} m` })]),
      crear('div', {}, [crear('dt', { texto: 'Peso' }), crear('dd', { texto: `${peso} kg` })])
    ]),
    crear('button', {
      clase: `boton boton-equipo${enEquipo ? ' activo' : ''}`,
      texto: textoBoton,
      type: 'button',
      'data-accion': 'alternar-equipo',
      'data-id': id,
      ...(equipoLleno && !enEquipo ? { disabled: '' } : {})
    })
  ]);
}

export function pintarTarjetas(contenedor, lista, idsEquipo, equipoLleno) {
  contenedor.setAttribute('aria-busy', 'false');
  contenedor.replaceChildren(...lista.map(p => tarjetaPokemon(p, idsEquipo.has(p.id), equipoLleno)));
}

// ----- Equipo -----

function barraStat(etiqueta, valor) {
  const porcentaje = Math.min(100, Math.round((valor / STAT_MAXIMA) * 100));
  return crear('div', { clase: 'stat' }, [
    crear('span', { clase: 'stat-nombre', texto: etiqueta }),
    crear('span', { clase: 'stat-barra' }, [crear('span', { style: `width: ${porcentaje}%` })]),
    crear('span', { clase: 'stat-valor', texto: valor })
  ]);
}

export function pintarEquipo(contenedor, equipo, resumen, tamanoMaximo) {
  const huecos = Array.from({ length: tamanoMaximo - equipo.length }, () =>
    crear('li', { clase: 'hueco', 'aria-label': 'Hueco libre' })
  );

  const miembros = equipo.map(pokemon =>
    crear('li', { clase: 'miembro', 'data-tipo': pokemon.tipos[0] ?? 'normal' }, [
      imagenPokemon(pokemon),
      crear('button', {
        clase: 'quitar',
        texto: '×',
        type: 'button',
        title: `Quitar a ${formatearNombre(pokemon.nombre)}`,
        'aria-label': `Quitar a ${formatearNombre(pokemon.nombre)}`,
        'data-accion': 'quitar',
        'data-id': pokemon.id
      })
    ])
  );

  const detalle = resumen
    ? [
        crear('p', { clase: 'resumen-linea' }, [
          'Poder medio: ', crear('strong', { texto: resumen.mediaTotal }),
          ' · Más fuerte: ', crear('strong', { texto: formatearNombre(resumen.masFuerte.nombre) })
        ]),
        crear('div', { clase: 'stats' },
          Object.entries(resumen.mediaStats).map(([clave, valor]) => barraStat(STATS[clave], valor))
        ),
        crear('p', { clase: 'resumen-titulo', texto: 'Cobertura de tipos' }),
        crear('div', { clase: 'tipos' },
          resumen.tipos.map(({ tipo, cantidad }) => {
            const chip = chipTipo(tipo);
            chip.textContent += cantidad > 1 ? ` ×${cantidad}` : '';
            return chip;
          })
        )
      ]
    : [crear('p', { clase: 'resumen-vacio', texto: 'Añade Pokémon desde la Pokédex para ver las estadísticas de tu equipo.' })];

  contenedor.replaceChildren(
    crear('h2', { texto: `Mi equipo (${equipo.length}/${tamanoMaximo})` }),
    crear('ul', { clase: 'ranuras' }, [...miembros, ...huecos]),
    ...detalle
  );
}

// ----- Indicadores -----

export function pintarCache(elemento, { aciertos, peticiones }) {
  elemento.textContent = `⚡ ${aciertos} desde caché · 🌐 ${peticiones} a la red`;
}
