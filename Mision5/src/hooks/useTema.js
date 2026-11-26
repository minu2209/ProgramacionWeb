import { useEffect, useState } from 'react';

// El script de index.html ya puso la clase "dark" antes del primer pintado:
// aquí solo la leemos y la mantenemos sincronizada.
export default function useTema() {
  const [oscuro, setOscuro] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', oscuro);
    try {
      localStorage.setItem('tema', oscuro ? 'oscuro' : 'claro');
    } catch {
      // Sin localStorage (modo privado): el tema solo dura la sesión.
    }
  }, [oscuro]);

  return { oscuro, alternar: () => setOscuro((valor) => !valor) };
}
