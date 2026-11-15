# M4 · Full Contact Forms — Registro de entrenadores de la Liga Pokémon

## ¿Qué es este proyecto?

Una app React con un **formulario serio** (React Hook Form + Zod) y **datos remotos** (TanStack Query v5): se registran entrenadores de la Liga Pokémon y aparecen en un listado que se sincroniza con el servidor. La validación vive en un único esquema Zod, que también valida lo que responde la API.

## ¿Cómo arrancarlo?

Requiere Node.js 20.19 o superior. Hacen falta **dos terminales**:

```bash
cd Mision4
npm install
cp .env.example .env     # URL base de la API (VITE_API_URL)
npm run api              # terminal 1: API local en http://localhost:3001
npm run dev              # terminal 2: app en http://localhost:5173
```

`npm run build` genera la versión de producción en `dist/`.

Para probar el bonus (dato corrupto), arranca la API con `CORRUPTO=1 npm run api`: la lista devuelve un elemento roto y la app muestra un error en lugar de romperse.

## Estructura del proyecto

```text
Mision4/
├── index.html
├── package.json
├── vite.config.js
├── .env.example               # VITE_API_URL
├── servidor/
│   └── servidor.js            # API mínima en Node (sin dependencias), guarda en datos.json
└── src/
    ├── main.jsx               # QueryClientProvider + <App />
    ├── App.jsx
    ├── style.css
    ├── esquemas/
    │   └── entrenador.js      # esquemas Zod: formulario, entrenador y lista
    ├── servicios/
    │   └── entrenadores.js    # único módulo que usa fetch
    ├── hooks/
    │   └── useEntrenadores.js # useQuery / useMutation y claves de query
    └── componentes/
        ├── FormularioRegistro.jsx
        ├── Campo.jsx          # etiqueta + control + error accesible
        └── ListaEntrenadores.jsx
```

## Decisiones técnicas

### React Hook Form

- Formulario **no controlado**: `register` + `handleSubmit`, sin un `useState` por campo.
- `noValidate` en el `<form>`: manda Zod, no el navegador.
- Campos de varios tipos: texto, email, número, `<select>`, grupo de radios (`<fieldset>` + `<legend>`), contraseñas y checkbox.
- `reset()` tras un registro correcto; el botón solo se deshabilita mientras se envía (nunca «hasta que sea válido»).

### Zod como única fuente de verdad

- `esquemaFormulario` define tipos, rangos, mensajes en español, `z.coerce.number()` para la edad, `z.literal(true)` para las normas y un `.refine` que cruza `password` y `repetir`. Se conecta con `zodResolver`.
- `esquemaEntrenador` reutiliza los mismos campos base (`nombre`, `email`, `edad`, `region`, `inicial`) para validar la respuesta del API.
- El servidor **revalida** la petición con su propio esquema: la validación del cliente es UX, no seguridad.

### TanStack Query v5

- `useQuery({ queryKey: ['entrenadores'], queryFn })` para el listado; `useMutation` para crear y para borrar.
- Ambas mutaciones **invalidan** `['entrenadores']` en `onSuccess`, así el listado se refresca solo desde el servidor.
- Las claves están centralizadas en `hooks/useEntrenadores.js` y la capa de red está separada en `servicios/`.
- `staleTime` de 30 s y un reintento automático; el listado indica «Actualizando…» durante los refetch en segundo plano.

### Experiencia de usuario y accesibilidad

- Estados visibles: **cargando** (`role="status"`), **error** del listado con «Reintentar» (`role="alert"`), **vacío** y **éxito** (`role="status"`).
- Cada campo tiene `<label htmlFor>`, `aria-invalid`, `aria-describedby` apuntando a su error y el error con `role="alert"`; `autocomplete` donde aplica.
- Tras un envío con errores, `setFocus` lleva el foco al primer campo problemático.
- Errores de red, de HTTP (el 409 por email duplicado muestra el mensaje del servidor) y de timeout se convierten en `ErrorApi` con mensaje útil.

### Bonus: validar la respuesta del API con Zod

`obtenerEntrenadores` y `crearEntrenador` pasan la respuesta por `safeParse`. Si el formato no es el esperado lanzan un `ErrorApi` (502) y `useQuery` pasa a `isError`. Se demuestra arrancando la API con `CORRUPTO=1 npm run api`.

### Seguridad

- Los datos de la API se pintan como texto de JSX (se escapan); no hay `dangerouslySetInnerHTML`.
- La contraseña se valida en el formulario pero **no se envía** al servidor: el registro público no la necesita.
- La URL base viene de `VITE_API_URL`; no hay secretos en el cliente.

## Uso de IA

Durante esta misión se utilizó **Claude (Anthropic)**, mediante Claude Code, como herramienta de apoyo.

### ¿Qué se delegó?

A partir del enunciado de la misión y del temario de la unidad 4, Claude generó:

- la configuración del proyecto Vite + React y la estructura de carpetas;
- los esquemas Zod, la capa de servicios, los hooks de TanStack Query y los componentes;
- la API local en Node (`servidor/servidor.js`);
- los estilos y la redacción de este README.

### ¿Cómo se verificó el resultado?

- Se comprobó que `vite build` compila.
- Se probó la API con `curl`: alta correcta (201), email duplicado (409), datos inválidos (400) y listado.
- Se comprobó en Node que el esquema del formulario devuelve los mensajes esperados y que el de la lista rechaza un dato corrupto.
- Pendiente de probar a mano en el navegador: el formulario solo con teclado, el foco al primer error, el borrado y los estados de carga/error (parando la API).

### ¿Qué se hizo manualmente?

La elección del dominio, la revisión del código propuesto y las pruebas en el navegador.

## Tecnologías utilizadas

- React 19
- React Hook Form 7 y `@hookform/resolvers`
- Zod 4
- TanStack Query v5
- JavaScript (ES2024+, módulos ES) y JSX
- Vite 8 con `@vitejs/plugin-react`
- Node.js (API local con `node:http`)
- HTML5 y CSS3
- Git y GitHub
