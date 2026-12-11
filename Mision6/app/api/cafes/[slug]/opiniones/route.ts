import { buscarCafe } from '@/lib/datos';
import { agregarOpinion, listarOpiniones, mediaPuntuacion } from '@/lib/opiniones';
import { responderError } from '@/lib/respuestas';
import { validarOpinion } from '@/lib/validar';

type Contexto = { params: Promise<{ slug: string }> };

// GET /api/cafes/:slug/opiniones → 200 con la lista y la media, o 404.
export async function GET(_request: Request, { params }: Contexto) {
  const { slug } = await params;
  if (!buscarCafe(slug)) return responderError(404, `No existe ningún café con el identificador «${slug}».`);

  const opiniones = listarOpiniones(slug);
  return Response.json({ total: opiniones.length, media: mediaPuntuacion(opiniones), opiniones });
}

// POST /api/cafes/:slug/opiniones → 201 con la opinión creada.
//   404 café inexistente · 415 no es JSON · 400 JSON roto o datos inválidos
export async function POST(request: Request, { params }: Contexto) {
  const { slug } = await params;
  if (!buscarCafe(slug)) return responderError(404, `No existe ningún café con el identificador «${slug}».`);

  if (!request.headers.get('content-type')?.includes('application/json')) {
    return responderError(415, 'El cuerpo debe enviarse como application/json.');
  }

  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return responderError(400, 'El cuerpo no es un JSON válido.');
  }

  const resultado = validarOpinion(cuerpo);
  if (!resultado.ok) {
    return responderError(400, 'Hay campos que no son válidos.', resultado.errores as Record<string, string>);
  }

  const opinion = agregarOpinion(slug, resultado.datos);
  return Response.json(opinion, {
    status: 201,
    headers: { Location: `/api/cafes/${slug}/opiniones#${opinion.id}` }
  });
}
