import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // El proyecto vive en una carpeta de red cuya ruta lleva ":" y ",", y la
    // comprobación de seguridad de Vite la rechaza (403). Solo afecta al dev server.
    fs: { strict: false }
  }
});
