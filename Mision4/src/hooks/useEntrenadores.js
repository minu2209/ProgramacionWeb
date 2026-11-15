import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { borrarEntrenador, crearEntrenador, obtenerEntrenadores } from '../servicios/entrenadores.js';

// Claves centralizadas para no equivocarse al invalidar.
export const claves = {
  todos: ['entrenadores']
};

export function useListaEntrenadores() {
  return useQuery({ queryKey: claves.todos, queryFn: obtenerEntrenadores });
}

export function useCrearEntrenador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: crearEntrenador,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claves.todos })
  });
}

export function useBorrarEntrenador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: borrarEntrenador,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claves.todos })
  });
}
