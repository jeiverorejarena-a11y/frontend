/** Paginación con ventana de páginas alrededor de la actual. */
import { ChevronLeft, ChevronRight } from "@/components/Icons";

interface Props {
  page: number;
  totalPages: number;
  onPage: (p: number) => void;
}

function ventana(page: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Paginacion({ page, totalPages, onPage }: Props) {
  if (totalPages <= 1) return null;
  const btn =
    "flex h-10 min-w-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-unipaz-primary";

  return (
    <nav aria-label="Paginación" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className={`${btn} border border-unipaz-line bg-white text-unipaz-primary hover:bg-unipaz-light disabled:opacity-40`}
      >
        <ChevronLeft className="h-4 w-4" /> <span className="ml-1 hidden sm:inline">Anterior</span>
      </button>
      {ventana(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-unipaz-muted">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${
              p === page
                ? "bg-unipaz-primary text-white"
                : "border border-unipaz-line bg-white text-unipaz-ink hover:bg-unipaz-light"
            }`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
        className={`${btn} border border-unipaz-line bg-white text-unipaz-primary hover:bg-unipaz-light disabled:opacity-40`}
      >
        <span className="mr-1 hidden sm:inline">Siguiente</span> <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
