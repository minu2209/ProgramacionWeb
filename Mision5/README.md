# M5 · Pixel Perfect — Landing page de Bruma

## ¿Qué es este proyecto?

Una landing page responsive para **Bruma**, un producto inventado: café de especialidad tostado cada semana y enviado por suscripción. Incluye cabecera fija, hero, ventajas, cómo funciona, planes y pie, con **modo oscuro** y un sistema de diseño propio definido con `@theme` de Tailwind CSS v4.

## ¿Cómo arrancarlo?

Requiere Node.js 20.19 o superior.

```bash
cd Mision5
npm install
npm run dev       # http://localhost:5173
npm run build     # versión de producción en dist/
```

## Estructura del proyecto

```text
Mision5/
├── index.html             # fuentes y script que fija el tema antes de pintar
├── package.json
├── vite.config.js         # plugins de React y de Tailwind (@tailwindcss/vite)
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── style.css          # @import "tailwindcss", @custom-variant y @theme
    ├── hooks/
    │   └── useTema.js     # clase "dark" en <html> + localStorage
    └── componentes/
        ├── Cabecera.jsx, BotonTema.jsx, Boton.jsx
        ├── Hero.jsx, Ventajas.jsx, Proceso.jsx, Planes.jsx
        └── Pie.jsx
```

No existe `tailwind.config.js`: toda la configuración está en `src/style.css`.

## Decisiones técnicas

### Tailwind v4, CSS-first

- Una sola línea, `@import "tailwindcss";`, y el plugin `@tailwindcss/vite`. Sin `@tailwind base/components/utilities` ni fichero de configuración.
- `@theme` define los tokens: colores (`crema`, `cafe`, `tueste`, `brasa`, `ambar`…), tipografías (`font-titulo`, `font-texto`), espaciado con nombre (`py-seccion`, `gap-gutter`) y un breakpoint extra (`3xl`). Cada token genera su utilidad y su variable CSS.
- `@apply` solo se usa en la capa base (fondo y color del `body`, anillo de foco); el resto son utilidades en el marcado y componentes de React para no repetirlas.

### Responsive (mobile-first)

Se diseña sin prefijo para 360 px y se añade `sm:`, `md:`, `lg:` al crecer:

- 360 px: todo en una columna, navegación oculta (solo logo y botón de tema).
- 768 px (`md:`): aparece la navegación, «Cómo funciona» pasa a fila y los planes a tres columnas.
- 1280 px (`lg:`): el hero se divide en dos columnas y las ventajas en tres, con `max-w-6xl` centrado.

### Flexbox y Grid

- **Grid** para rejillas bidimensionales: hero (`lg:grid-cols-2`), ventajas (`sm:grid-cols-2 lg:grid-cols-3`) y planes (`md:grid-cols-3`).
- **Flexbox** para alineación en una dimensión: cabecera, botones, pasos del proceso (con la línea que los une usando `flex-1`), cifras del hero y pie.
- Sin posicionamiento absoluto salvo la etiqueta «Más elegido» sobre su tarjeta.

### Modo oscuro

- `@custom-variant dark (&:where(.dark, .dark *));` hace que `dark:` dependa de la clase `dark` en `<html>`, no solo del sistema.
- Un script en `index.html` lee `localStorage` (o `prefers-color-scheme`) antes del primer pintado para evitar el parpadeo; `useTema` mantiene la clase y el valor guardado.
- Cada color de fondo y de texto tiene su pareja `dark:` con tokens propios (`tueste`, `ambar`), no un simple invertido.

### Accesibilidad visual

- Contraste: texto `cafe` sobre `crema` y `crema` sobre `tueste` por encima de 7:1; los botones primarios (`brasa` con blanco y `ambar` con `tueste`) superan 4,5:1.
- `focus-visible` con contorno de 2 px en ambos temas.
- El botón de tema usa `aria-pressed` y texto para lectores (`sr-only`); los iconos decorativos van con `aria-hidden`.
- `motion-reduce:` desactiva la animación de entrada y las transiciones.

### Bonus: animación registrada en `@theme`

`--animate-entrada` y su `@keyframes entrada` viven dentro de `@theme`, así que Tailwind genera la utilidad `animate-entrada`. Se usa en el hero y en las tarjetas de ventajas (con `animationDelay` escalonado).

## Uso de IA

Durante esta misión se utilizó **Claude (Anthropic)**, mediante Claude Code, como herramienta de apoyo.

### ¿Qué se delegó?

A partir del enunciado de la misión y del temario de la unidad 5, Claude generó:

- la configuración del proyecto Vite + React + Tailwind v4 y la estructura de carpetas;
- la idea del producto, los tokens de `@theme`, los componentes y sus clases de utilidad;
- el hook del modo oscuro y la animación del bonus;
- la redacción de este README.

### ¿Cómo se verificó el resultado?

- **Pendiente**: en el equipo donde se generó el código no había Node.js, así que no se ha podido ejecutar `npm install` ni `npm run build`. Hay que comprobar que compila.
- Pendiente de revisar a mano en el navegador: 360, 768 y 1280 px, ambos temas, la navegación con teclado y el contraste con DevTools.

### ¿Qué se hizo manualmente?

La elección final del producto, la revisión del código propuesto y las pruebas en el navegador.

## Tecnologías utilizadas

- React 19
- Tailwind CSS 4 (`@tailwindcss/vite`, configuración CSS-first con `@theme`)
- JavaScript (ES2024+, módulos ES) y JSX
- Vite 8 con `@vitejs/plugin-react`
- HTML5 y CSS3
- Git y GitHub
