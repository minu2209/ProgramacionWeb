# M2 · Async Odyssey — Pokédex Regional

> «El event loop no espera a nadie.»

## ¿Qué es este proyecto?

Una **Pokédex regional** construida con **Vite + JavaScript (módulos ES)** que consume la [PokeAPI](https://pokeapi.co) con `fetch` y `async/await`, como parte de la misión M2 · Async Odyssey de la asignatura Programación Web 1: Cliente.

El usuario elige una región (de Kanto a Paldea), explora sus Pokémon por bloques, los filtra por tipo o nombre, los ordena por número, nombre, poder total o velocidad, y puede montar **su propio equipo de 6** con un resumen de estadísticas medias y cobertura de tipos.

## ¿Cómo arrancarlo?

Requiere Node.js 20.19 o superior.

```bash
cd Mision2
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # versión de producción en dist/
npm run preview   # sirve la versión de producción
```

### Abrirlo sin servidor

Tras `npm run build`, `dist/index.html` se puede abrir con doble clic. El `index.html` de la raíz **no**, porque carga `src/main.js` como módulo ES y el navegador bloquea los módulos abiertos desde `file://`; ese sí funciona con cualquier servidor estático, como Live Server de VS Code. Si se abre mal, la página muestra un aviso con estas instrucciones en lugar de quedarse vacía.

Para que la build sí funcione desde disco, [vite.config.js](vite.config.js) hace tres cambios:

- genera rutas relativas (`base: './'`);
- empaqueta todo el JS en un único script (`format: 'iife'`);
- cambia `<script type="module">` por un `<script defer>` clásico.

El código fuente sigue organizado en módulos ES; solo cambia lo que produce la build.

## Estructura del proyecto

```text
Mision2/
├── index.html          # estructura de la página
├── package.json
├── vite.config.js      # configuración de la build
└── src/
    ├── main.js         # punto de entrada: estado, eventos y orquestación
    ├── api.js          # peticiones a la PokeAPI y manejo de errores HTTP/red
    ├── cache.js        # caché en localStorage (bonus)
    ├── transformar.js  # funciones puras: normalizar, filtrar, ordenar, resumir
    ├── render.js       # creación de nodos del DOM
    ├── equipo.js       # persistencia del equipo en localStorage
    └── style.css
```

Cada módulo tiene una única responsabilidad y el flujo va siempre en la misma dirección:

```text
api.js ──(JSON crudo)──► transformar.js ──(datos limpios)──► main.js ──► render.js ──► DOM
   ▲
cache.js
```

- `api.js` es el **único** módulo que usa `fetch`.
- `transformar.js` no conoce ni el DOM ni la red, así que sus funciones se pueden probar por separado.
- `render.js` no guarda estado ni hace peticiones: recibe datos y devuelve nodos.

## Decisiones técnicas

### Asincronía

- `pedirJSON` comprueba `respuesta.ok`, porque `fetch` **no** rechaza ante un 404 o un 500. Además distingue tres fallos: red caída o *timeout* (`AbortSignal.timeout`), error HTTP y JSON ilegible. Cada uno se lanza como un `ErrorApi` propio que lleva el código de estado.
- Los Pokémon de cada bloque se piden **en paralelo**. Cargar la región sí tiene que ir antes, porque es la que da los ids.
- Para ese paralelo se usa `Promise.allSettled` y no `Promise.all`: si falla 1 de 24 peticiones, se pintan las 23 que han llegado y se avisa del fallo en lugar de perder el bloque entero.
- La interfaz tiene los cuatro estados que se ven en clase:
  - **cargando**: tarjetas esqueleto y el botón «Cargando…»;
  - **error**: mensaje y botón «Reintentar», que repite la última acción;
  - **vacío**: ningún resultado o un nombre que no existe;
  - **datos**.

### Transformación de datos

La respuesta de `/pokemon/{id}` pesa unos 300 KB, casi todo movimientos. `normalizarPokemon` la reduce a un objeto pequeño `{ id, nombre, imagen, tipos, altura, peso, stats, total }`:

- Las stats se construyen con `reduce` a partir de valores por defecto a 0, así que una stat que falta nunca acaba en `undefined`.
- El total es un `reduce` sobre `Object.values`.
- Los tipos se ordenan con `toSorted` según su `slot`.
- El filtrado encadena dos `filter`.
- El orden usa `toSorted` con un objeto de comparadores, de modo que el array original nunca se muta.
- La cobertura de tipos del equipo usa `flatMap` y `Object.groupBy`.
- La lista de tipos disponibles se obtiene con `new Set` (sin duplicados).

### Robustez

- Todos los accesos a la respuesta usan `?.` y `??`. Si llega un objeto vacío, `normalizarPokemon` devuelve un Pokémon válido con valores por defecto en lugar de romperse.
- Si un Pokémon no tiene imagen, se pinta un marcador «?».
- La búsqueda solo deja letras, números y guiones antes de construir la URL. Así un texto como `?` o `a/b` no cambia la petición: se muestra el estado vacío.
- **Condición de carrera:** si el usuario cambia de región mientras otra todavía está cargando, la respuesta antigua podría pisar a la nueva. Para evitarlo, cada carga lleva un número de `turno` y las respuestas de turnos anteriores se descartan.
- `JSON.parse` de `localStorage` siempre va dentro de `try/catch`, y el equipo guardado se valida antes de usarlo.
- Los datos de la API se pintan con `textContent`, nunca con `innerHTML`.

### Bonus: caché en localStorage

`conCache(clave, pedir)` envuelve cada petición:

- Si la clave existe y tiene menos de 24 h, devuelve el dato guardado sin tocar la red.
- Si no, hace la petición y guarda el resultado **ya normalizado**, para no llenar la cuota con los 300 KB originales.
- Si la cuota está llena o el almacenamiento está bloqueado, la app sigue funcionando sin caché.

La cabecera muestra cuántas lecturas salen de la caché y cuántas van a la red, y tiene un botón para vaciarla.

### Eventos

Como en la M1, se usa **delegación de eventos**: un único listener en la rejilla y otro en el panel del equipo, que identifican el botón pulsado mediante `data-accion` y `data-id`.

Escribir en el buscador filtra los Pokémon ya cargados. Si no hay coincidencias, pulsar Enter busca ese nombre o número en **toda** la Pokédex.

## Funcionalidades

- 9 regiones seleccionables.
- Carga por bloques de 24 con «Cargar más».
- Filtro por tipo y por nombre o número.
- Búsqueda global en la PokeAPI.
- Ordenación por número, nombre, poder total o velocidad.
- Equipo de hasta 6 Pokémon, guardado entre sesiones, con:
  - estadísticas medias;
  - el Pokémon más fuerte;
  - la cobertura de tipos.
- Caché con caducidad y contador de aciertos.
- Diseño adaptable a móvil y respeto de `prefers-reduced-motion`.

## Uso de IA

Durante el desarrollo de esta misión se utilizó **Claude (Anthropic)**, mediante Claude Code, como herramienta de apoyo.

### ¿Qué se delegó?

A partir del enunciado de la misión y de los apuntes de la Unidad 2, Claude generó:

- la estructura del proyecto Vite;
- la separación en módulos (API, caché, transformación, render);
- una primera versión del código y de los estilos;
- la explicación de conceptos de la unidad aplicados al proyecto (`Promise.allSettled`, condición de carrera entre peticiones, caché con caducidad);
- una revisión final de robustez, que detectó que buscar `?` devolvía el listado completo de la API en vez de un error.

La IA se utilizó como apoyo para plantear y revisar soluciones, pero el código final fue revisado y adaptado a los requisitos de la misión.

### ¿Cómo se verificó el resultado?

- Se probó la build de producción (`vite build`).
- Las funciones de `transformar.js` se ejecutaron contra respuestas reales de la PokeAPI y contra objetos vacíos (`{}`, `null`), para comprobar que no lanzan errores.
- La app se probó en el navegador con datos reales:
  - DevTools → Network → *Offline* para ver el estado de error y el botón «Reintentar»;
  - búsqueda de un nombre inexistente y de textos raros (`?`, `#25`, `Mr. Mime`);
  - cambio rápido de región mientras otra cargaba, para comprobar que no se mezclan resultados;
  - recarga de la página y comprobación en *Application → Local Storage* de que las peticiones salen de la caché.

### ¿Qué se hizo manualmente?

La elección de la API y de la idea (una Pokédex por regiones con equipo propio), la revisión del código propuesto, las pruebas en el navegador, la integración final y los ajustes necesarios para que todas las funcionalidades funcionaran correctamente se realizaron manualmente.

## Tecnologías utilizadas

- HTML5 y CSS3
- JavaScript (ES2024+, módulos ES)
- Vite 8
- PokeAPI
- Git y GitHub
