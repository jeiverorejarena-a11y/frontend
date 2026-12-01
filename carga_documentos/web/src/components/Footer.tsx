/** Pie institucional. */
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-unipaz-dark text-sm text-white/80">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-6 py-10 md:grid-cols-[auto_1fr_1fr_1fr]">
        <Logo variante="blanco" className="h-20 w-auto" />
        <div>
          <p className="text-base font-bold text-white">CDI UNIPAZ</p>
          <p className="mt-1">Centro de Información · Repositorio Digital</p>
        </div>
        <div>
          <p className="font-semibold text-white">Instituto Universitario de la Paz</p>
          <p className="mt-1">Barrancabermeja, Santander · Colombia</p>
        </div>
        <div className="md:text-right">
          <a
            href="https://unipaz.edu.co/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white hover:text-unipaz-accent"
          >
            unipaz.edu.co
          </a>
          <p className="mt-1">Consulta libre y gratuita de la producción académica.</p>
        </div>
      </div>
      <div className="h-1.5 bg-gradient-to-r from-unipaz-accent via-unipaz-primary to-unipaz-orange" />
    </footer>
  );
}
