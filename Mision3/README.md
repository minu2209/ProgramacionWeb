# M3 · Reactor Core — Pokédex Regional en React

## ¿Qué es este proyecto?

La **Pokédex Regional** de la misión M2 reconstruida con **React 19** (Vite + JSX). Sigue consumiendo la [PokeAPI](https://pokeapi.co): el usuario elige una región, explora sus Pokémon por bloques, los filtra y ordena, y monta **su equipo de 6** con estadísticas medias y cobertura de tipos. La diferencia con la M2 es el enfoque: ahora **la interfaz reacciona al estado**, en lugar de que el código modifique el DOM a mano.

## ¿Cómo arrancarlo?

Requiere Node.js 20.19 o superior.

```bash
cd Mision3
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # versión de producción en dist/
npm run preview   # sirve la versión de producción
```

Tras `npm run build`, `dist/index.html` también se abre con doble clic (misma configuración que en la M2: rutas relativas, un único script clásico `defer`).

## Estructura del proyecto

```text
Mision3/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx               # monta <App /> en #root
    ├── App.jsx                # estado, valores derivados y composición
    ├── style.css
    ├── componentes/           # UI: reciben props y devuelven JSX
    │   ├── Cabecera.jsx       # título y contador de caché
    │   ├── Controles.jsx      # región, búsqueda, tipo, orden, «Sorpréndeme»
    │   ├── Rejilla.jsx        # lista de tarjetas (+ RejillaCargando)
    │   ├── TarjetaPokemon.jsx
    │   ├── DetallePokemon.jsx # ficha en modal
    │   ├── PanelEquipo.jsx
    │   ├── Aviso.jsx          # error (con reintento) y estado vacío
    │   ├── ChipTipo.jsx
    │   ├── BarraStat.jsx
    │   └── ImagenPokemon.jsx
    ├── hooks/                 # lógica con estado reutilizable
    │   ├── useAsync.js        # petición genérica: cargando / ok / error
    │   ├── usePokedex.js      # carga una región por bloques
    │   └── useLocalStorage.js # useState que persiste
    └── datos/                 # lógica sin React (vienen de la M2)
        ├── api.js             # único módulo que usa fetch
        ├── cache.js           # caché en localStorage con caducidad
        └── transformar.js     # funciones puras
```

`datos/` no importa nada de React, así que la lógica de la M2 se ha reutilizado casi intacta; solo cambia `cache.js`, que ahora expone sus estadísticas como almacén externo.

## Decisiones técnicas

### Componentización

- Cada componente hace una sola cosa y recibe todo por **props**. No hay componentes-dios: `App` decide _qué_ se muestra, y las tarjetas, el panel o los avisos solo saben _cómo_ pintarse.
- `Controles` es un componente **controlado**: no guarda nada, recibe `value` y callbacks (`onRegion`, `onTexto`…).
- `ChipTipo`, `BarraStat`, `ImagenPokemon` y `Aviso` se reutilizan en varios sitios (tarjeta, equipo y ficha).

### Estado

El estado de `App` es el mínimo: lo que el usuario decide (`region`, `texto`, `tipo`, `orden`, `busquedaGlobal`, `detalle`) y el `equipo`. Todo lo demás se **deriva** en cada render y no se guarda:

| Valor derivado | Se calcula a partir de |
| --- | --- |
| `visibles` (filtrados y ordenados) | `pokemon`, `texto`, `tipo`, `orden` |
| `tipos` del selector | `pokemon` |
| `resumen` del equipo | `equipo` |
| `idsEquipo`, `equipoLleno` | `equipo` |
| qué pantalla mostrar | estado de `usePokedex` / `useAsync` |

Así es imposible que, por ejemplo, la lista filtrada se desincronice de los filtros. El estado se **eleva** a `App` cuando lo comparten varios componentes: el equipo lo usan la rejilla, la ficha y el panel. `useMemo` solo envuelve los cálculos que recorren listas.

### Efectos (y por qué cada uno)

| Efecto | Dónde | Dependencias | Cleanup |
| --- | --- | --- | --- |
| Cargar la región | `usePokedex` | `[region, intento]` | invalida la carga en curso |
| Petición genérica | `useAsync` | las que pasa quien llama | marca la respuesta como cancelada |
| Guardar en `localStorage` | `useLocalStorage` | `[clave, valor]` | no necesita |
| Cerrar la ficha con Escape y bloquear el scroll | `DetallePokemon` | `[onCerrar]` | quita el listener y restaura el scroll |
| Título de la pestaña | `App` | `[buscando, nombreRegion, visibles.length]` | no necesita |

Los efectos se usan solo para sincronizar con algo **externo** a React (red, `localStorage`, `document`). Lo que se puede calcular durante el render (filtrar, ordenar, resumir) **no** está en un efecto.

El _cleanup_ resuelve la **condición de carrera**: si el usuario cambia de región mientras otra carga, la respuesta antigua se descarta. Es el equivalente al `estado.turno` de la M2, pero expresado con el ciclo de vida de React.

Además se usa `useSyncExternalStore` para que la cabecera muestre en vivo el contador de aciertos de la caché, que vive fuera de React.

### Listas y condicionales

- Todas las listas usan una `key` **estable y única**: el `id` del Pokémon, el nombre del tipo o la clave de la stat. Al filtrar u ordenar, React reutiliza las tarjetas en vez de recrearlas. Solo los esqueletos de carga y los huecos libres usan el índice, porque son listas fijas sin datos.
- El renderizado condicional está concentrado en un único `if / else if` en `App` que decide la zona principal (cargando → error → vacío → datos), en lugar de ternarios anidados en el JSX.
- Los eventos se pasan como props (`onClick={() => onAlternar(pokemon)}`) en vez de usar `data-accion` y delegación como en la M2.
- Los datos de la API se pintan como texto de JSX, que React escapa; no se usa `dangerouslySetInnerHTML`.

### Asincronía y robustez (heredado de la M2)

- `fetch` con `AbortSignal.timeout`, comprobación de `response.ok` y un `ErrorApi` con el código de estado.
- Los Pokémon de cada bloque se piden en paralelo con `Promise.allSettled`: si falla uno, se pintan los demás y se avisa.
- Estados de cargando (esqueletos), error (con «Reintentar»), vacío y datos.
- La búsqueda solo deja letras, números y guiones antes de construir la URL.
- `JSON.parse` de `localStorage` va siempre en `try/catch` y el equipo guardado se valida.

### Originalidad

- **🎲 Sorpréndeme**: abre un Pokémon aleatorio de los 1025 de la Pokédex.
- **Ficha en modal** con las seis estadísticas, que se cierra con Escape, con un clic fuera o con el botón, y desde la que también se añade o quita del equipo.
- **Contador de caché en vivo** en la cabecera.
- **Título de la pestaña** que refleja la región y los resultados.

### Bonus: custom hooks reutilizables

- `useLocalStorage(clave, inicial, validar)`: un `useState` que persiste y valida lo leído. Guarda el equipo, pero sirve para cualquier dato.
- `useAsync(pedir, dependencias)`: un `useFetch` genérico que devuelve `{ estado, datos, error, reintentar }`, con cancelación de respuestas obsoletas. Lo usa la búsqueda global.
- `usePokedex(region)`: encapsula la carga por bloques de una región.

También se mantiene el bonus de la M2: caché en `localStorage` con caducidad de 24 h.

## Funcionalidades

- 9 regiones, con carga por bloques de 24 y «Cargar más».
- Filtro por tipo y por nombre o número; Enter busca en toda la Pokédex.
- Ordenación por número, nombre, poder total o velocidad.
- Equipo de hasta 6 Pokémon, guardado entre sesiones, con estadísticas medias, el más fuerte y la cobertura de tipos.
- Ficha detallada y botón «Sorpréndeme».
- Diseño adaptable a móvil y respeto de `prefers-reduced-motion`.

## Uso de IA

Durante esta misión se utilizó **Claude (Anthropic)**, mediante Claude Code, como herramienta de apoyo.

### ¿Qué se delegó?

A partir del enunciado de la misión y de la M2, Claude generó:

- la configuración del proyecto Vite + React y la estructura de carpetas;
- la primera versión de los componentes y de los hooks (`useAsync`, `usePokedex`, `useLocalStorage`);
- la adaptación de `cache.js` a `useSyncExternalStore`;
- la ficha en modal y el botón «Sorpréndeme»;
- la redacción de este README.

La lógica de `datos/` (API, transformaciones) se reutilizó de la M2.

### ¿Cómo se verificó el resultado?

- Se probó la build de producción (`vite build`) y se abrió `dist/index.html` desde disco.
- Se comprobó en el navegador, con datos reales de la PokeAPI, que la región carga y se pintan las tarjetas con el estilo correcto.
- Se revisó que cada `useEffect` tiene las dependencias correctas y un _cleanup_ cuando hace falta.
- Pendiente de probar a mano: filtros, orden, equipo tras recargar, «Sorpréndeme», la ficha y el estado de error con DevTools → Network → _Offline_.

### ¿Qué se hizo manualmente?

La elección del proyecto (reutilizar la Pokédex de la M2), la revisión del código propuesto, las pruebas en el navegador y los ajustes finales.

## Tecnologías utilizadas

- React 19 (hooks: `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useSyncExternalStore`)
- JavaScript (ES2024+, módulos ES) y JSX
- Vite 8 con `@vitejs/plugin-react`
- HTML5 y CSS3
- PokeAPI
- Git y GitHub
