import { CAFES, filtrarCafes, listarOrigenes } from '@/lib/datos';
import { fallaSimulada, responderError } from '@/lib/respuestas';

// GET /api/cafes?q=floral&origen=Etiopía
export async function GET(request: Request) {
  if (fallaSimulada()) return responderError(500, 'Fallo simulado de la API (API_FALLA=1).');

  const { searchParams } = new URL(request.url);
  const cafes = filtrarCafes(CAFES, {
    q: searchParams.get('q') ?? undefined,
    origen: searchParams.get('origen') ?? undefined
  });

  return Response.json({ total: cafes.length, origenes: listarOrigenes(), cafes });
}
