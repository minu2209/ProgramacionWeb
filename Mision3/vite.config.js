import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Tras la build, cambia <script type="module"> por un script clásico con
// defer: el navegador bloquea los módulos abiertos desde file://, pero no los
// scripts normales. Así dist/index.html funciona con doble clic.
const abrirSinServidor = {
  name: 'abrir-sin-servidor',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: html => html
      .replace(/<script type="module" crossorigin/g, '<script defer')
      .replace(/ crossorigin/g, '')
  }
};

export default defineConfig({
  base: './', // rutas relativas (./assets/...) en vez de absolutas (/assets/...)
  plugins: [react(), abrirSinServidor],
  build: {
    modulePreload: false,
    rolldownOptions: {
      output: { format: 'iife' } // todo el JS en un único script sin import/export
    }
  },
  server: {
    // El proyecto vive en una carpeta de red cuya ruta lleva ":" y ",", y la
    // comprobación de seguridad de Vite la rechaza (403 en todos los ficheros).
    // Solo afecta al servidor de desarrollo, no a la build.
    fs: { strict: false }
  }
});
