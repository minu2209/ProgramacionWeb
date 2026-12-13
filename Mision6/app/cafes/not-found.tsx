import { Aviso } from '@/components/Piezas';

// Vive en /cafes (no en [slug]) a propósito: un not-found.tsx solo captura lo que se lanza
// DENTRO de su segmento, y el layout de [slug] también llama a notFound().
export default function CafeNoEncontrado() {
  return (
    <Aviso
      titulo="Ese café no está en el catálogo"
      texto="No existe ningún café con ese identificador. Quizá lo hemos retirado o el enlace tiene una errata."
      enlace={{ href: '/cafes', texto: 'Ver el catálogo' }}
    />
  );
}
