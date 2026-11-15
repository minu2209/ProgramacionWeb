import FormularioRegistro from './componentes/FormularioRegistro.jsx';
import ListaEntrenadores from './componentes/ListaEntrenadores.jsx';

export default function App() {
  return (
    <>
      <header className="cabecera">
        <p className="sobre">M4 · Full Contact Forms</p>
        <h1>Liga Pokémon · Registro de entrenadores</h1>
        <p>«Valida o muere.» Formulario con React Hook Form + Zod y datos remotos con TanStack Query.</p>
      </header>
      <main className="principal">
        <FormularioRegistro />
        <ListaEntrenadores />
      </main>
    </>
  );
}
