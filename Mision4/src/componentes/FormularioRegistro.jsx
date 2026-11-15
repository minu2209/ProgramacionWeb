import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaFormulario, INICIALES, REGIONES } from '../esquemas/entrenador.js';
import { useCrearEntrenador } from '../hooks/useEntrenadores.js';
import Campo from './Campo.jsx';

const VALORES_INICIALES = {
  nombre: '',
  email: '',
  edad: '',
  region: '',
  inicial: '',
  password: '',
  repetir: '',
  acepta: false
};

export default function FormularioRegistro() {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(esquemaFormulario),
    defaultValues: VALORES_INICIALES
  });
  const mutacion = useCrearEntrenador();

  function onSubmit(datos) {
    mutacion.mutate(datos, { onSuccess: () => reset(VALORES_INICIALES) });
  }

  // El foco va al primer campo con error (lo pide la rúbrica de accesibilidad).
  function alFallar(errores) {
    const primero = Object.keys(errores)[0];
    if (primero) setFocus(primero);
  }

  const enviando = isSubmitting || mutacion.isPending;

  return (
    <form className="tarjeta formulario" onSubmit={handleSubmit(onSubmit, alFallar)} noValidate aria-labelledby="titulo-form">
      <h2 id="titulo-form">Nuevo entrenador</h2>

      <Campo id="nombre" etiqueta="Nombre" error={errors.nombre}>
        {props => <input {...props} type="text" autoComplete="name" placeholder="Ash Ketchum" {...register('nombre')} />}
      </Campo>

      <Campo id="email" etiqueta="Email" error={errors.email}>
        {props => <input {...props} type="email" autoComplete="email" placeholder="ash@pallet.town" {...register('email')} />}
      </Campo>

      <div className="fila">
        <Campo id="edad" etiqueta="Edad" error={errors.edad}>
          {props => <input {...props} type="number" inputMode="numeric" {...register('edad')} />}
        </Campo>
        <Campo id="region" etiqueta="Región de origen" error={errors.region}>
          {props => (
            <select {...props} {...register('region')}>
              <option value="">Elige una región…</option>
              {REGIONES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          )}
        </Campo>
      </div>

      <fieldset aria-invalid={errors.inicial ? 'true' : 'false'} aria-describedby={errors.inicial ? 'error-inicial' : undefined}>
        <legend>Tipo de Pokémon inicial</legend>
        <div className="radios">
          {INICIALES.map(tipo => (
            <label key={tipo} className="radio">
              <input type="radio" value={tipo} {...register('inicial')} /> {tipo}
            </label>
          ))}
        </div>
        {errors.inicial && <p id="error-inicial" role="alert" className="error">{errors.inicial.message}</p>}
      </fieldset>

      <div className="fila">
        <Campo id="password" etiqueta="Contraseña" error={errors.password} ayuda="Mínimo 8 caracteres y un número.">
          {props => <input {...props} type="password" autoComplete="new-password" {...register('password')} />}
        </Campo>
        <Campo id="repetir" etiqueta="Repite la contraseña" error={errors.repetir}>
          {props => <input {...props} type="password" autoComplete="new-password" {...register('repetir')} />}
        </Campo>
      </div>

      <div className={`campo${errors.acepta ? ' campo--error' : ''}`}>
        <label className="radio">
          <input
            type="checkbox"
            aria-invalid={errors.acepta ? 'true' : 'false'}
            aria-describedby={errors.acepta ? 'error-acepta' : undefined}
            {...register('acepta')}
          />{' '}
          Acepto las normas de la Liga
        </label>
        {errors.acepta && <p id="error-acepta" role="alert" className="error">{errors.acepta.message}</p>}
      </div>

      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? 'Registrando…' : 'Registrar entrenador'}
      </button>

      <div className="mensajes">
        {mutacion.isError && <p role="alert" className="aviso aviso--error">{mutacion.error.message}</p>}
        {mutacion.isSuccess && (
          <p role="status" className="aviso aviso--ok">¡Entrenador {mutacion.data.nombre} registrado!</p>
        )}
      </div>
    </form>
  );
}
