import { Aviso } from '@/components/Piezas';

// Se muestra para cualquier URL que no exista y para notFound() fuera de /cafes.
export default function NoEncontrada() {
  return (
    <Aviso
      titulo="Esta página se ha enfriado"
      texto="No encontramos nada en esta dirección. Puede que el enlace esté mal escrito o que la página ya no exista."
      enlace={{ href: '/', texto: 'Volver al inicio' }}
    />
  );
}
