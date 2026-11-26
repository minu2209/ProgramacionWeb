export default function Pie() {
  return (
    <footer className="border-t border-cafe/10 dark:border-crema/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-cafe-claro sm:flex-row sm:px-gutter dark:text-crema/70">
        <p className="font-titulo text-xl font-extrabold text-cafe dark:text-crema">
          Bruma<span className="text-brasa dark:text-ambar">.</span>
        </p>
        <p>Proyecto ficticio para la M5 · Pixel Perfect. Hecho con React y Tailwind CSS v4.</p>
      </div>
    </footer>
  );
}
