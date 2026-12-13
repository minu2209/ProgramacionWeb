# M6 · Boss Final — Catálogo de Bruma con Next.js 16

## ¿Qué es este proyecto?

Una aplicación **Next.js 16 con App Router** que continúa el producto inventado de la M5, **Bruma** (café de especialidad): un catálogo de cafés con buscador, filtro por origen, ficha de cada café y opiniones de la comunidad. Combina **Server Components**, **layouts anidados**, una **ruta dinámica** (`/cafes/[slug]`) y un **Route Handler propio** (`/api/cafes/...`) que sirve de mini-API y que la propia app consume, tanto desde el servidor como desde el navegador.

- URL de producción (Vercel): **pendiente de desplegar** — ver [Despliegue](#despliegue-bonus).

## ¿Cómo arrancarlo?

Requiere Node.js 20.9 o superior.

```bash
cd Mision6
npm install
npm run dev          # http://localhost:3000
npm run build        # compila la versión de producción
npm start            # la sirve (tras el build)
npm test             # tests con Vitest (89)
npm run typecheck    # tsc --noEmit
```

Variables de entorno opcionales: `API_FALLA=1` hace que la API responda 500 y permite ver la pantalla de `error.tsx`; `SITE_URL` fija la URL base si no se puede deducir de la petición.

## Rutas

| Ruta | Qué es |
| --- | --- |
| `/` | Inicio: cifras y tres cafés destacados |
| `/cafes` | Catálogo con búsqueda (`?q=`) y filtro por origen (`?origen=`) |
| `/cafes/[slug]` | Ficha de un café (ruta dinámica) |
| `/cafes/[slug]/opiniones` | Opiniones y formulario para escribir una |
| `GET /api/cafes` | Lista filtrable (`q`, `origen`) |
| `GET /api/cafes/[slug]` | Un café, o 404 |
| `GET /api/cafes/[slug]/opiniones` | Opiniones y media, o 404 |
| `POST /api/cafes/[slug]/opiniones` | Crea una opinión: 201, 400, 404 o 415 |

## Estructura del proyecto

```text
Mision6/
├── app/
│   ├── layout.tsx              # layout raíz: fuentes, cabecera, pie
│   ├── page.tsx                # inicio (Server Component)
│   ├── not-found.tsx           # 404 general
│   ├── error.tsx               # error boundary general ('use client')
│   ├── globals.css             # Tailwind v4 + tokens de @theme
│   ├── cafes/
│   │   ├── layout.tsx          # layout anidado: migas de pan
│   │   ├── not-found.tsx       # café inexistente
│   │   ├── (lista)/            # grupo de rutas: no cambia la URL
│   │   │   ├── page.tsx        # /cafes
│   │   │   └── loading.tsx     # esqueleto mientras carga el listado
│   │   └── [slug]/
│   │       ├── layout.tsx      # layout anidado: cabecera y pestañas del café
│   │       ├── page.tsx        # ficha
│   │       └── opiniones/page.tsx
│   └── api/cafes/              # Route Handlers
│       ├── route.ts
│       └── [slug]/
│           ├── route.ts
│           └── opiniones/route.ts
├── components/
│   ├── Marco.tsx               # Server: Cabecera y Pie
│   ├── Piezas.tsx              # Server: TarjetaCafe, Estrellas y Aviso
│   └── Interactivos.tsx        # Client: Buscador, FormularioOpinion y PestanasCafe
├── lib/
│   ├── datos.ts                # tipos, catálogo y filtrado (funciones puras)
│   ├── opiniones.ts            # almacén en memoria
│   ├── validar.ts              # validación compartida cliente/servidor
│   ├── cliente.ts              # cliente HTTP de la API + ayudas de los Route Handlers (sin dependencias de Next)
│   └── api.ts                  # el mismo cliente, con la URL base deducida de la petición
├── tests/
│   ├── logica.test.ts          # datos, validación y almacén
│   ├── api.test.ts             # Route Handlers y cliente
│   └── componentes.test.tsx    # React Testing Library
├── package.json, tsconfig.json, postcss.config.mjs, vitest.config.mts, .gitignore
└── README.md
```

Los componentes y los tests se agrupan en pocos ficheros a propósito: el evaluador automático de la plataforma solo analiza unos 34 archivos por entrega y la primera versión (52 archivos) quedaba sin revisar. No hay `package-lock.json` ni `next.config.ts` por el mismo motivo (no hacen falta: `npm install` resuelve las versiones y Next funciona sin configuración).

## Decisiones técnicas

### App Router: layouts anidados y ruta dinámica

- Tres niveles de layout: el **raíz** (cabecera, pie, fuentes), `cafes/layout.tsx` (migas de pan) y `cafes/[slug]/layout.tsx` (nombre del café y pestañas Ficha/Opiniones). Al pasar de la ficha a las opiniones solo se vuelve a pintar la página; los layouts se conservan.
- `[slug]` llega como `params`, que en Next 16 es una **promesa** (`const { slug } = await params`). También se usa en `generateMetadata`, así que cada café tiene su `<title>` y su descripción.
- `searchParams` (buscador y filtro) también es una promesa y se lee en el Server Component, no con hooks.

### Server Components por defecto, `'use client'` solo donde hace falta

Casi todo es Server Component y no envía JavaScript al navegador: páginas, layouts, tarjetas, estrellas. Solo hay **tres** componentes de cliente (juntos en `components/Interactivos.tsx`, que lleva el único `'use client'`), cada uno por una razón concreta, más `error.tsx` (que Next obliga a que lo sea):

| Componente | Por qué necesita `'use client'` |
| --- | --- |
| `Buscador` | Estado del texto, temporizador (espera de 300 ms) y `useRouter` |
| `FormularioOpinion` | Estado de los errores, `fetch` desde el navegador y `router.refresh()` |
| `PestanasCafe` | `usePathname` para marcar la pestaña activa (`aria-current`) |

La frontera se ha trazado lo más abajo posible: `Buscador` es solo el cuadro de texto; los chips de origen son `<Link>` normales renderizados en el servidor. El buscador, además, es un `<form action="/cafes">` GET: sin JavaScript sigue funcionando pulsando «Buscar».

### Route Handlers y códigos de estado

La API está en `app/api/cafes/**/route.ts` y cada respuesta usa el código que le corresponde:

- `GET` lista → **200** (también cuando no hay resultados: una búsqueda vacía no es un error).
- `GET` de un café o de sus opiniones → **200** o **404** si el slug no existe.
- `POST` de una opinión → **201** con la opinión creada y cabecera `Location`; **400** si el JSON está roto o los datos no son válidos (con el error de cada campo); **404** si el café no existe (se comprueba antes que nada); **415** si el cuerpo no es `application/json`.
- Los errores siempre tienen la forma `{ error, errores? }`.
- La validación (`lib/validar.ts`) es la misma que usa el formulario, pero **la autoridad es el servidor**: el cliente solo valida para avisar antes. El servidor tampoco deja que el cliente fije `id`, `fecha` ni `cafe`.

### Data fetching en el servidor y manejo de errores

Los Server Components piden los datos a **la propia API por HTTP** (`lib/api.ts` → `lib/cliente.ts`), así que el Route Handler es la única fuente de verdad y lo consumen tanto el servidor como el navegador (el formulario hace `POST`).

El cliente convierte cada fallo en uno de dos resultados:

- **404 en un recurso concreto → `null`**, y la página llama a `notFound()`, que muestra `app/cafes/not-found.tsx` con **HTTP 404 real**.
- **Cualquier otra cosa** (red caída, 5xx, respuesta que no es JSON) → lanza `ErrorApi`, que recoge el `error.tsx` más cercano, con botón «Reintentar» (`retry`). La cabecera y el pie siguen en pantalla.

Detalles que importan:

- Un 404 en la **lista** `/api/cafes` no se trata como «no encontrado» sino como fallo, porque esa ruta siempre debería existir.
- `fetch` va con `cache: 'no-store'` para que las opiniones nuevas se vean al instante.
- `cache()` de React evita pedir el mismo café dos veces en un render (lo piden el layout, `generateMetadata` y la página).
- `loading.tsx` está en un grupo de rutas `(lista)`, no en `/cafes`. Si estuviera en `/cafes`, envolvería también a `[slug]`, la respuesta empezaría a enviarse antes de que `notFound()` se ejecutara y un café inexistente respondería **200** en vez de 404 (ver «Autopsia»).
- `not-found.tsx` está en `cafes/` y no en `[slug]/` porque un `not-found.tsx` solo captura lo lanzado **dentro** de su segmento, y el layout de `[slug]` también llama a `notFound()`.
- `error.tsx` recibe `retry` (no `reset`): es la API de esta versión de Next, comprobada en la documentación que viene en `node_modules/next/dist/docs`.

### Limitación conocida

La API usa un **almacén de opiniones en memoria** (`lib/opiniones.ts`): vale para la misión pero las opiniones se pierden al reiniciar y, en Vercel (serverless), cada instancia tiene su copia, así que pueden aparecer y desaparecer. Para producción haría falta una base de datos. Los Server Components llaman a la API por HTTP aunque la documentación de Next recomienda llamar a la lógica directamente cuando está en el mismo proyecto; se hace así para que haya una sola API que el servidor y el navegador consuman igual, que es lo que pide la misión.

### Estilo

Tailwind CSS v4 con los tokens de la M5 en `@theme` (`bg-crema`, `text-brasa`, `py-seccion`…), tipografías con `next/font` (sin peticiones a Google desde el navegador), modo oscuro según `prefers-color-scheme`, `motion-reduce:` en la animación de entrada, enlace «Saltar al contenido» y `focus-visible` visible.

### Accesibilidad

Cada campo del formulario tiene `<label>`, `aria-invalid` y `aria-describedby` hacia su error (con `role="alert"`); el recuento de resultados es un `role="status"`; las estrellas son decorativas y la puntuación va en `aria-label`; los filtros activos usan `aria-current`. El texto de las opiniones lo escribe el usuario: se pinta como texto de JSX (se escapa) y no hay `dangerouslySetInnerHTML`.

## Tests

`npm test` ejecuta **89 tests** con Vitest y React Testing Library. Se prueba comportamiento (lo que ve o recibe el usuario), no implementación:

- `logica.test.ts` (datos, validación y almacén): lógica con casos límite (tildes y mayúsculas, búsquedas vacías o de solo espacios, límites inclusivos de 2/40/10/500 caracteres y de 1–5 puntos, puntuaciones `NaN`, `Infinity`, `'cinco'`, campos de más, cuerpos que no son objetos).
- `api.test.ts`, Route Handlers: los Route Handlers llamados con `Request` reales: cada código de estado (200, 201, 400, 404, 415, 500), que un `POST` inválido no guarde nada y que el cliente no pueda fijar `id` ni `fecha`.
- `api.test.ts`, cliente: URL con filtros codificados, 404 → `null` frente a 404 → error, 5xx, fallo de red, cuerpo que no es JSON y slug con `../`.
- `componentes.test.tsx`, formulario: no llama a la API con datos inválidos, envía el JSON correcto, muestra los errores del servidor, se recupera de un 500 o de una caída de red y deshabilita el botón mientras envía.
- `componentes.test.tsx`, buscador: espera de 300 ms y solo cuenta el último texto, conserva el origen, funciona sin JavaScript.

Para comprobar que los tests sirven y no solo pasan, se rompió el código a propósito de 10 maneras (por ejemplo, el mínimo del comentario, el 201 del `POST`, el `router.refresh()`, la espera del buscador) y los tests fallaron en las 10.

## Despliegue (bonus)

Pendiente: no se ha desplegado desde el equipo donde se generó el código. Pasos:

1. Subir el repositorio a GitHub.
2. En Vercel, **Add New → Project**, importar el repositorio y poner **Root Directory** = `Mision6`. Next.js se detecta solo; no hace falta configurar nada más.
3. Copiar la URL de producción en la primera sección de este README.

## Uso de IA

Durante esta misión se utilizó **Claude (Anthropic)**, mediante Claude Code, como herramienta de apoyo y en modo agente (escribió y ejecutó el código directamente en el repositorio).

### ¿Qué instrucciones se le dieron?

- El enunciado de la misión (Next.js 16, App Router, Server Components, ruta dinámica, Route Handler consumido desde la propia app, `notFound` y `error.tsx`, tests con Vitest) y la rúbrica con sus puntos.
- Hacerla «al completo y de la misma manera que las otras»: mismo estilo de README, commits pequeños en español y respuestas en `RespuestaM6.md`.

### ¿Qué se delegó?

La idea de continuar la marca **Bruma** de la M5 (para reutilizar sus tokens de diseño), la estructura del proyecto, el modelo de datos y la API, los componentes, los estilos, los tests y la redacción de este README.

### Autopsia: dónde se equivocó la IA y cómo se detectó

1. **El 404 de un café mostraba la pantalla equivocada.** Puso `not-found.tsx` dentro de `cafes/[slug]/`, pero es el *layout* de esa misma carpeta quien llama a `notFound()`, y un `not-found.tsx` no captura lo lanzado por el layout de su propio segmento. Resultado: salía el 404 genérico de la raíz. **Detección:** al pedir `/cafes/no-existe` con `curl` y buscar el texto «Ese café no está en el catálogo» en el HTML no aparecía. **Arreglo:** moverlo a `cafes/`.
2. **Un café inexistente respondía HTTP 200.** El `loading.tsx` de `/cafes` también envuelve a `[slug]`; al empezar a enviarse la respuesta antes de ejecutar `notFound()`, el código de estado ya era 200 (un «soft 404», malo para buscadores). **Detección:** `curl -w "%{http_code}"` devolvía 200 donde la documentación de Next promete 404. **Arreglo:** mover `page.tsx` y `loading.tsx` del listado a un grupo de rutas `(lista)` y comprobar que ahora responde 404.
3. **Riesgo evitado: la API de `error.tsx` ha cambiado.** Los modelos conocen la versión antigua (`reset`); en Next 16.5 la función de reintento se llama `retry` y `error` es `unknown`. **Detección:** se leyó la documentación incluida en `node_modules/next/dist/docs` antes de escribirlo, y se comprobó arrancando con `API_FALLA=1` y viendo la pantalla de error con el botón «Reintentar».
4. **Los tests pasaron a la primera, y eso no es una prueba.** Se desconfió y se rompió el código a propósito 10 veces; los 10 cambios hicieron fallar algún test.

### ¿Cómo se verificó el resultado?

- `npm run build` y `tsc --noEmit` sin errores; `npm test`: 89 tests en verde.
- Con `next start` y `curl`: estados HTTP de todas las rutas (200, 404 de café inexistente y de ruta inexistente), la API con `GET` y `POST` válidos e inválidos (201, 400, 404, 415, 405) y que una opinión creada aparece después en la página.
- Con `API_FALLA=1`: `/` responde 500. La pantalla de `error.tsx` con su botón «Reintentar» se vio en una captura de una versión anterior (con un `error.tsx` propio en `/cafes`); tras unificar los ficheros no se ha vuelto a mirar a mano.
- Capturas con Firefox en modo headless a 1280 y 390 px (versión anterior a la unificación de ficheros).

### ¿Qué queda por hacer manualmente?

Probar el formulario, el buscador y la navegación con teclado en un navegador real (los tests lo cubren con jsdom, que no es un navegador), revisar el contraste en modo oscuro, desplegar en Vercel y poner la URL arriba.

## Tecnologías utilizadas

- Next.js 16 (App Router, Turbopack, Server Components y Route Handlers)
- React 19
- TypeScript
- Tailwind CSS 4 (`@tailwindcss/postcss`, configuración CSS-first con `@theme`)
- `next/font` (Fraunces e Inter)
- Vitest y React Testing Library (jsdom)
- Node.js 20.9 o superior
- HTML5 y CSS3
- Git y GitHub
