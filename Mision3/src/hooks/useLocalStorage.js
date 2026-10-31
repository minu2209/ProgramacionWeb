import { useEffect, useState } from 'react';

// Como useState, pero el valor sobrevive a las recargas. `validar` recibe lo
// leído del disco y devuelve el valor aprovechable (o lanza/devuelve el
// inicial si alguien ha tocado el localStorage a mano).
export function useLocalStorage(clave, inicial, validar = valor => valor) {
  // Inicializador perezoso: solo lee el disco en el primer render
  const [valor, setValor] = useState(() => {
    try {
      const texto = localStorage.getItem(clave);
      return texto === null ? inicial : validar(JSON.parse(texto));
    } catch {
      return inicial;
    }
  });

  // Efecto: sincroniza con un sistema externo (localStorage) cuando cambia el valor
  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento disponible el valor dura solo esta sesión
    }
  }, [clave, valor]);

  return [valor, setValor];
}
