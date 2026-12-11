'use client';

// Último recurso: solo se usa si falla el propio layout raíz. Al sustituirlo, tiene que
// pintar su propio <html> y <body>, y por eso no puede usar los estilos ni las fuentes de la app.
export default function ErrorGlobal({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem' }}>
        <h1>Bruma no está disponible</h1>
        <p>Ha ocurrido un error grave. Inténtalo de nuevo en unos segundos.</p>
        <button type="button" onClick={() => retry()}>
          Reintentar
        </button>
      </body>
    </html>
  );
}
