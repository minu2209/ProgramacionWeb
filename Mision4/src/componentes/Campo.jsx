// Envuelve un control con su etiqueta y su error accesible.
// Los atributos de accesibilidad (id, aria-invalid, aria-describedby) se pasan
// al control mediante una función hija, y el formulario los esparce sobre él.
export default function Campo({ id, etiqueta, error, ayuda, children }) {
  const idError = `error-${id}`;
  const idAyuda = `ayuda-${id}`;
  const describedBy = [error ? idError : null, ayuda ? idAyuda : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`campo${error ? ' campo--error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children({ id, 'aria-invalid': error ? 'true' : 'false', 'aria-describedby': describedBy })}
      {ayuda && <small id={idAyuda} className="ayuda">{ayuda}</small>}
      {error && <p id={idError} role="alert" className="error">{error.message}</p>}
    </div>
  );
}
