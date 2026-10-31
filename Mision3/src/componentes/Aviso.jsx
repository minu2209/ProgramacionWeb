// Mensaje a pantalla completa de la rejilla: error (con reintento) o vacío.
export default function Aviso({ tipo = 'vacio', mensaje, accion }) {
  const esError = tipo === 'error';
  return (
    <div className={`aviso${esError ? ' aviso-error' : ''}`} role={esError ? 'alert' : undefined}>
      <p className="aviso-icono">{esError ? '⚠️' : '🔍'}</p>
      <p>{mensaje}</p>
      {accion && (
        <button className="boton" type="button" onClick={accion.onClick}>{accion.texto}</button>
      )}
    </div>
  );
}
