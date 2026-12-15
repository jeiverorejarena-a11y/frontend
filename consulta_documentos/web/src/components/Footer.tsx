/**
 * Pie institucional de la web pública, con la información oficial de
 * unipaz.edu.co: institución, ubicación, horario, correos y redes sociales.
 */
import type { ReactNode } from "react";

import {
  ChatIcon,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  PinIcon,
  XIcon,
  YouTubeIcon,
} from "./Icons";

const REDES = [
  { nombre: "X", href: "https://twitter.com/UNIPAZnoticias", icono: <XIcon className="h-5 w-5" /> },
  { nombre: "Instagram", href: "https://www.instagram.com/unipaznoticias/", icono: <InstagramIcon className="h-5 w-5" /> },
  {
    nombre: "Facebook",
    href: "https://www.facebook.com/people/Instituto-Universitario-de-la-Paz/100064522486908/",
    icono: <FacebookIcon className="h-5 w-5" />,
  },
  { nombre: "YouTube", href: "https://www.youtube.com/@UNIPAZNoticias", icono: <YouTubeIcon className="h-5 w-5" /> },
];

const CORREOS = [
  { correo: "atencionalciudadano@unipaz.edu.co", icono: <MailIcon className="h-5 w-5" /> },
  { correo: "notificacionesjudiciales@unipaz.edu.co", icono: <ChatIcon className="h-5 w-5" /> },
];

export function Footer() {
  return (
    <footer className="mt-16 bg-unipaz-dark text-sm text-white/85">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[auto_1fr_1fr] md:gap-12">
        {/* Marca */}
        <div className="flex flex-col items-start gap-4">
          <img
            src="/logo-unipaz-footer.png"
            alt="UNIPAZ - Instituto Universitario de la Paz"
            width={720}
            height={691}
            className="h-32 w-auto"
          />
          <div>
            <p className="text-base font-bold text-white">CDI UNIPAZ</p>
            <p className="mt-1">Centro de Información · Repositorio Digital</p>
          </div>
        </div>

        {/* Institución, ubicación y horario */}
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-white">Instituto Universitario de la Paz UNIPAZ</p>
            <p>Institución de Educación Superior</p>
          </div>
          <Dato icono={<PinIcon className="h-5 w-5" />} titulo="Ubicación">
            Centro de Investigaciones Santa Lucía Km 14 vía Barrancabermeja – Bucaramanga – Santander
          </Dato>
          <Dato icono={<ClockIcon className="h-5 w-5" />} titulo="Horario">
            <span className="block">L – J: 7:00 am – 12:00 m / 1:00 pm – 5:00 pm</span>
            <span className="block">Viernes: 7:00 am – 12:00 m / 1:00 pm – 4:00 pm</span>
          </Dato>
        </div>

        {/* Contacto */}
        <div className="space-y-4">
          <p className="font-semibold text-white">Contacto</p>
          <ul className="space-y-3">
            {CORREOS.map((c) => (
              <li key={c.correo}>
                <a
                  href={`mailto:${c.correo}`}
                  className="flex items-center gap-3 break-all text-white/85 hover:text-white hover:underline"
                >
                  <span className="shrink-0 text-white">{c.icono}</span>
                  {c.correo}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="https://unipaz.edu.co/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-semibold text-white hover:underline"
          >
            unipaz.edu.co
          </a>
        </div>
      </div>

      {/* Franja inferior: derechos y redes */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-5 sm:flex-row">
          <p className="text-xs text-white/70">
            Copyright © {new Date().getFullYear()} UNIPAZ. Todos los Derechos Reservados
          </p>
          <ul className="flex items-center gap-5" aria-label="Redes sociales de UNIPAZ">
            {REDES.map((r) => (
              <li key={r.nombre}>
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`UNIPAZ en ${r.nombre}`}
                  title={r.nombre}
                  className="text-white/85 transition-colors hover:text-white"
                >
                  {r.icono}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="h-1.5 bg-gradient-to-r from-unipaz-intense via-unipaz-primary to-unipaz-intense" />
    </footer>
  );
}

function Dato({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 shrink-0 text-white">{icono}</span>
      <div>
        <p className="font-semibold text-white/60">{titulo}</p>
        <p className="mt-0.5">{children}</p>
      </div>
    </div>
  );
}
