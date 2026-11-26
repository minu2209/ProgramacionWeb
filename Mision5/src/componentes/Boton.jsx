const base =
  'inline-flex items-center justify-center rounded-full px-6 py-3 text-base font-semibold transition active:scale-95';

const variantes = {
  primario:
    'bg-brasa text-white shadow-md hover:bg-brasa-hover hover:shadow-lg dark:bg-ambar dark:text-tueste dark:hover:bg-orange-300',
  secundario:
    'border-2 border-cafe text-cafe hover:bg-cafe hover:text-crema dark:border-crema dark:text-crema dark:hover:bg-crema dark:hover:text-tueste'
};

export default function Boton({ variante = 'primario', className = '', ...props }) {
  return <a className={`${base} ${variantes[variante]} ${className}`} {...props} />;
}
