import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FormularioOpinion from '@/components/FormularioOpinion';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

const fetchFalso = vi.fn();
beforeEach(() => {
  refresh.mockClear();
  fetchFalso.mockReset();
  vi.stubGlobal('fetch', fetchFalso);
});

async function rellenar(usuario: ReturnType<typeof userEvent.setup>, { autor = 'Ana', nota = '5', texto = 'Un café buenísimo, repetiré.' } = {}) {
  if (autor) await usuario.type(screen.getByLabelText('Tu nombre'), autor);
  if (nota) await usuario.selectOptions(screen.getByLabelText('Puntuación'), nota);
  if (texto) await usuario.type(screen.getByLabelText('Comentario'), texto);
}
const enviar = (usuario: ReturnType<typeof userEvent.setup>) => usuario.click(screen.getByRole('button', { name: 'Publicar opinión' }));

describe('FormularioOpinion', () => {
  it('con el formulario vacío muestra los tres errores y NO llama a la API', async () => {
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="huila-el-paraiso" />);
    await enviar(usuario);

    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.getByLabelText('Tu nombre')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('el error de un campo queda asociado a él para los lectores de pantalla', async () => {
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="huila-el-paraiso" />);
    await enviar(usuario);

    const campo = screen.getByLabelText('Comentario');
    const idError = campo.getAttribute('aria-describedby');
    expect(idError).toBeTruthy();
    expect(document.getElementById(idError!)).toHaveTextContent(/entre 10 y 500/);
  });

  it('envía el JSON correcto por POST al Route Handler del café, y refresca al terminar', async () => {
    fetchFalso.mockResolvedValue(new Response('{}', { status: 201 }));
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="huila-el-paraiso" />);
    await rellenar(usuario);
    await enviar(usuario);

    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toBe('/api/cafes/huila-el-paraiso/opiniones');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({ autor: 'Ana', puntuacion: 5, comentario: 'Un café buenísimo, repetiré.' });

    expect(screen.getByRole('status')).toHaveTextContent(/gracias/i);
    expect(screen.getByLabelText('Tu nombre')).toHaveValue(''); // el formulario se vacía
  });

  it('si el servidor responde 400 enseña sus errores campo a campo', async () => {
    fetchFalso.mockResolvedValue(
      new Response(JSON.stringify({ error: 'Hay campos que no son válidos.', errores: { autor: 'Nombre rechazado por el servidor.' } }), { status: 400 })
    );
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="x" />);
    await rellenar(usuario);
    await enviar(usuario);

    expect(await screen.findByText('Nombre rechazado por el servidor.')).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('si el servidor falla (500) enseña un mensaje y conserva lo escrito', async () => {
    fetchFalso.mockResolvedValue(new Response(JSON.stringify({ error: 'Fallo interno.' }), { status: 500 }));
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="x" />);
    await rellenar(usuario);
    await enviar(usuario);

    expect(await screen.findByText('Fallo interno.')).toBeInTheDocument();
    expect(screen.getByLabelText('Tu nombre')).toHaveValue('Ana');
    expect(screen.getByRole('button', { name: 'Publicar opinión' })).toBeEnabled();
  });

  it('si no hay red enseña un aviso y vuelve a habilitar el botón', async () => {
    fetchFalso.mockRejectedValue(new TypeError('Failed to fetch'));
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="x" />);
    await rellenar(usuario);
    await enviar(usuario);

    expect(await screen.findByText(/no hay conexión/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publicar opinión' })).toBeEnabled();
  });

  it('mientras se envía el botón queda deshabilitado (no se duplican opiniones)', async () => {
    let terminar!: (r: Response) => void;
    fetchFalso.mockReturnValue(new Promise<Response>((resolver) => (terminar = resolver)));
    const usuario = userEvent.setup();
    render(<FormularioOpinion slug="x" />);
    await rellenar(usuario);
    await enviar(usuario);

    expect(await screen.findByRole('button', { name: 'Enviando…' })).toBeDisabled();
    terminar(new Response('{}', { status: 201 }));
    expect(await screen.findByRole('button', { name: 'Publicar opinión' })).toBeEnabled();
  });
});
