import type { NextConfig } from 'next';

const config: NextConfig = {
  // El proyecto puede vivir en una carpeta de red; fijamos la raíz de Turbopack
  // a esta carpeta para que no busque lockfiles fuera.
  turbopack: { root: import.meta.dirname }
};

export default config;
