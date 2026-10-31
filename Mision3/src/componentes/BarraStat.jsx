const STAT_MAXIMA = 255; // valor base más alto posible, para escalar las barras

export default function BarraStat({ etiqueta, valor }) {
  const porcentaje = Math.min(100, Math.round((valor / STAT_MAXIMA) * 100));
  return (
    <div className="stat">
      <span className="stat-nombre">{etiqueta}</span>
      <span className="stat-barra"><span style={{ width: `${porcentaje}%` }} /></span>
      <span className="stat-valor">{valor}</span>
    </div>
  );
}
