import { buscarCafe } from '@/lib/datos';
import { responderError } from '@/lib/respuestas';

// GET /api/cafes/:slug → 200 con el café, o 404 si no existe.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cafe = buscarCafe(slug);
  if (!cafe) return responderError(404, `No existe ningún café con el identificador «${slug}».`);
  return Response.json(cafe);
}
