/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta institucional UNIPAZ (colores globales del tema de unipaz.edu.co).
        unipaz: {
          primary: "#273475", // azul institucional (--e-global-color-primary)
          primaryDark: "#1e285b",
          dark: "#19214A", // barra de navegación / footer
          intense: "#192D8F", // azul intenso
          accent: "#009738", // verde institucional (--e-global-color-secondary)
          accentDark: "#007a2d",
          orange: "#BB5A04", // acento (hover del menú)
          ink: "#101828", // texto
          muted: "#8C969E", // texto secundario
          light: "#FAFAFC", // fondo suave
          line: "#E4E4E4", // bordes
        },
        status: {
          success: "#009738",
          error: "#c9372c",
          warning: "#BB5A04",
        },
      },
      fontFamily: {
        sans: ["Raleway", "Segoe UI", "Arial", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 8px rgba(39, 52, 117, 0.08)",
        cardHover: "0 10px 24px rgba(39, 52, 117, 0.16)",
      },
    },
  },
  plugins: [],
};
