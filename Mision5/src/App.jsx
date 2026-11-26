import useTema from './hooks/useTema.js';
import Cabecera from './componentes/Cabecera.jsx';
import Hero from './componentes/Hero.jsx';
import Ventajas from './componentes/Ventajas.jsx';
import Proceso from './componentes/Proceso.jsx';
import Planes from './componentes/Planes.jsx';
import Pie from './componentes/Pie.jsx';

export default function App() {
  const { oscuro, alternar } = useTema();

  return (
    <>
      <Cabecera oscuro={oscuro} alternar={alternar} />
      <main>
        <Hero />
        <Ventajas />
        <Proceso />
        <Planes />
      </main>
      <Pie />
    </>
  );
}
