import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Estrellas from '@/components/Estrellas';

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
