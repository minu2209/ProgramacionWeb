import { z } from 'zod';

export const REGIONES = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Teselia', 'Kalos', 'Alola', 'Galar', 'Paldea'];
export const INICIALES = ['Planta', 'Fuego', 'Agua'];

// Única fuente de verdad: valida el formulario Y la respuesta del API.
const base = {
  nombre: z.string().trim().min(2, 'El nombre es demasiado corto').max(40, 'Máximo 40 caracteres'),
  email: z.email('Email no válido'),
  edad: z.coerce
    .number({ error: 'La edad debe ser un número' })
    .int('La edad debe ser un número entero')
    .min(10, 'Debes tener al menos 10 años para ser entrenador')
    .max(120, 'Esa edad no parece real'),
  region: z.enum(REGIONES, { error: 'Elige una región' }),
  inicial: z.enum(INICIALES, { error: 'Elige un tipo inicial' })
};

export const esquemaFormulario = z
  .object({
    ...base,
    password: z.string().min(8, 'Mínimo 8 caracteres').regex(/\d/, 'Incluye al menos un número'),
    repetir: z.string().min(1, 'Repite la contraseña'),
    acepta: z.literal(true, { error: 'Debes aceptar las normas de la Liga' })
  })
  .refine(d => d.password === d.repetir, {
    error: 'Las contraseñas no coinciden',
    path: ['repetir']
  });

export const esquemaEntrenador = z.object({
  id: z.number(),
  ...base,
  creado: z.string()
});

export const esquemaLista = z.array(esquemaEntrenador);
