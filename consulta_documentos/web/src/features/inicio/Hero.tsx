/** Banner principal: texto institucional, buscador y cifras del repositorio. */
import { useEffect, useState, type FormEvent } from "react";

import { SearchIcon } from "@/components/Icons";
import { numero } from "@/lib/format";
import type { Estadisticas } from "@/lib/types";

interface Props {
  q: string;
  stats?: Estadisticas;
  onBuscar: (q: string) => void;
}

export function Hero({ q, stats, onBuscar }: Props) {
  const [texto, setTexto] = useState(q);
  useEffect(() => setTexto(q), [q]);

  function submit(e: FormEvent) {
    e.preventDefault();
    onBuscar(texto.trim());
  }

  const cifras = [
    { valor: numero(stats?.total), label: "Trabajos de grado depositados" },
    { valor: numero(stats?.programas), label: "Programas académicos" },
    {
      valor: stats?.anio_min && stats?.anio_max ? `${stats.anio_min}–${stats.anio_max}` : "—",
      label: "Años de producción académica",
    },
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-unipaz-dark px-4 py-14 text-white md:py-20"
    >
      {/* Foto del campus (Biblioteca UNIPAZ): web/public/hero.jpg */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover"
        style={{ backgroundImage: "url('/hero.jpg')", backgroundPosition: "center 40%" }}
      />
      {/* Velo azul institucional para que el texto sea legible sobre la foto. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-unipaz-primary/75 via-unipaz-dark/80 to-unipaz-dark/90"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-unipaz-accent via-unipaz-primary to-unipaz-orange" />

      <div className="relative mx-auto max-w-4xl text-center [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]">
        <h1 id="hero-title" className="text-3xl font-extrabold tracking-tight md:text-4xl">
          Repositorio Digital CDI UNIPAZ
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-white/90 md:text-lg">
          Servicio libre y gratuito para consultar, preservar y dar visibilidad a la producción
          académica, científica e institucional de nuestra comunidad universitaria.
        </p>

        <form
          role="search"
          onSubmit={submit}
          className="mx-auto mt-8 flex max-w-3xl overflow-hidden rounded-lg bg-white shadow-xl"
        >
          <label htmlFor="busqueda" className="sr-only">
            Buscar en el repositorio
          </label>
          <input
            id="busqueda"
            type="search"
            value={texto}
            maxLength={200}
            onChange={(e) => setTexto(e.target.value)}
            placeholder='Título, autor, programa o palabra clave. Use "comillas" para frases exactas'
            className="min-w-0 flex-1 px-5 py-4 text-sm text-unipaz-ink outline-none md:text-base"
          />
          <button
            type="submit"
            className="flex items-center gap-2 bg-unipaz-accent px-6 font-bold transition-colors hover:bg-unipaz-accentDark focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white md:px-8"
          >
            <SearchIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Buscar</span>
          </button>
        </form>

        <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {cifras.map((c) => (
            <div key={c.label}>
              <dt className="sr-only">{c.label}</dt>
              <dd className="text-3xl font-extrabold md:text-4xl">{c.valor}</dd>
              <dd className="mt-1 text-sm text-white/80">{c.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
