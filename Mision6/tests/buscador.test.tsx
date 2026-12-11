import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Buscador from '@/components/Buscador';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

beforeEach(() => {
  vi.useFakeTimers();
  replace.mockClear();
});
afterEach(() => vi.useRealTimers());

const escribir = (texto: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value: texto } });
const esperar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('Buscador', () => {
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
