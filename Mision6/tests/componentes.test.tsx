// Componentes con React Testing Library (jsdom): lo que ve y hace la persona usuaria.
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Estrellas } from '@/components/Piezas';
import { Buscador, FormularioOpinion } from '@/components/Interactivos';

// Los dos componentes de cliente usan useRouter: un único doble sirve para ambos.
const refresh = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, replace }), usePathname: () => '/' }));

describe('Estrellas', () => {
  it('anuncia la puntuación con coma decimal a los lectores de pantalla', () => {
    render(<Estrellas valor={4.5} />);
    expect(screen.getByRole('img', { name: '4,5 de 5' })).toBeInTheDocument();
  });

  it('sin valoración muestra un texto, no «0 de 5»', () => {
    render(<Estrellas valor={null} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText(/sin valoraciones/i)).toBeInTheDocument();
  });

  it('permite cambiar el texto vacío', () => {
    render(<Estrellas valor={null} vacio="Aún sin nota" />);
    expect(screen.getByText('Aún sin nota')).toBeInTheDocument();
  });
});


const fetchFalso = vi.fn();

async function rellenar(usuario: ReturnType<typeof userEvent.setup>, { autor = 'Ana', nota = '5', texto = 'Un café buenísimo, repetiré.' } = {}) {
  if (autor) await usuario.type(screen.getByLabelText('Tu nombre'), autor);
  if (nota) await usuario.selectOptions(screen.getByLabelText('Puntuación'), nota);
  if (texto) await usuario.type(screen.getByLabelText('Comentario'), texto);
}
const enviar = (usuario: ReturnType<typeof userEvent.setup>) => usuario.click(screen.getByRole('button', { name: 'Publicar opinión' }));

describe('FormularioOpinion', () => {
  beforeEach(() => {
    refresh.mockClear();
    fetchFalso.mockReset();
    vi.stubGlobal('fetch', fetchFalso);
  });
  afterEach(() => vi.unstubAllGlobals());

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



const escribir = (texto: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value: texto } });
const esperar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('Buscador', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replace.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('no navega en cada tecla: espera 300 ms y solo usa el último texto', () => {
    render(<Buscador q="" origen="" />);
    escribir('c');
    esperar(100);
    escribir('ch');
    esperar(100);
    escribir('choco');
    expect(replace).not.toHaveBeenCalled();

    esperar(300);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/cafes?q=choco', { scroll: false });
  });

  it('conserva el filtro de origen al buscar', () => {
    render(<Buscador q="" origen="Etiopía" />);
    escribir('té');
    esperar(300);
    expect(replace).toHaveBeenCalledWith(`/cafes?${new URLSearchParams({ q: 'té', origen: 'Etiopía' })}`, { scroll: false });
  });

  it('al borrar el texto vuelve a /cafes limpio', () => {
    render(<Buscador q="kenia" origen="" />);
    escribir('');
    esperar(300);
    expect(replace).toHaveBeenCalledWith('/cafes', { scroll: false });
  });

  it('no navega al montarse ni si el texto no cambia', () => {
    render(<Buscador q="kenia" origen="" />);
    esperar(1000);
    expect(replace).not.toHaveBeenCalled();
  });

  it('funciona sin JavaScript: es un formulario GET hacia /cafes', () => {
    render(<Buscador q="" origen="Brasil" />);
    const formulario = screen.getByRole('search');
    expect(formulario).toHaveAttribute('action', '/cafes');
    expect(formulario.querySelector('input[name="origen"]')).toHaveValue('Brasil');
  });
});
