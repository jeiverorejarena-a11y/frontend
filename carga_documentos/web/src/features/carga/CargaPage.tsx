/**
 * Formulario de carga de un trabajo de grado (solo campos en español).
 *
 * Flujo al publicar:
 *   1. Validación en el navegador (incluye la firma %PDF- del archivo).
 *   2. POST /trabajos/upload-url  -> permiso temporal de S3.
 *   3. Subida directa del PDF a S3 (con barra de progreso).
 *   4. POST /trabajos             -> registro en la base de datos.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { CloseIcon } from "@/components/Icons";
import { env } from "@/config/env";
import { ApiError, apiGet, apiPost } from "@/lib/apiClient";
import { capitalizar } from "@/lib/format";
import type { Campo, Catalogo, TrabajoCreado, TrabajoNuevo, UploadUrl } from "@/lib/types";
import { uploadPdf } from "@/lib/uploadPdf";

import { PdfDropzone } from "./PdfDropzone";
import { esPdf, FORM_VACIO, LIMITES, separarPalabras, validar, type Formulario } from "./validacion";

type Fase =
  | { kind: "editando" }
  | { kind: "subiendo"; progreso: number }
  | { kind: "registrando" }
  | { kind: "listo"; creado: TrabajoCreado };

export function CargaPage({ onPublicado }: { onPublicado: () => void }) {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [catalogoError, setCatalogoError] = useState<string | null>(null);
  const [iniciando, setIniciando] = useState(false);
  const [form, setForm] = useState<Formulario>(FORM_VACIO);
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [fase, setFase] = useState<Fase>({ kind: "editando" });

  function cargarCatalogo() {
    setCatalogoError(null);
    apiGet<Catalogo>("catalogo", () => setIniciando(true))
      .then(setCatalogo)
      .catch((e: unknown) => setCatalogoError(e instanceof Error ? e.message : "Error al cargar"))
      .finally(() => setIniciando(false));
  }
  useEffect(cargarCatalogo, []);

  const ocupado = fase.kind === "subiendo" || fase.kind === "registrando";
  const programas = catalogo?.escuelas.find((e) => e.nombre === form.escuela)?.programas ?? [];

  function set<K extends keyof Formulario>(campo: K, valor: Formulario[K]) {
    setForm((f) => ({ ...f, [campo]: valor }));
    const clave = (campo === "palabrasClave" ? "palabras_clave" : campo) as Campo;
    if (errores[clave]) setErrores((e) => ({ ...e, [clave]: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!catalogo || ocupado) return;
    setErrorGeneral(null);

    const errs = validar(form, {
      anioMin: catalogo.anio_min,
      anioMax: catalogo.anio_max,
      maxPdfMb: catalogo.max_pdf_mb,
    });
    if (form.archivo && !errs.archivo && !(await esPdf(form.archivo))) {
      errs.archivo = "El archivo seleccionado no es un PDF válido";
    }
    setErrores(errs);
    if (Object.keys(errs).length > 0) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    const archivo = form.archivo!;
    try {
      setFase({ kind: "subiendo", progreso: 0 });
      const destino = await apiPost<UploadUrl>("trabajos/upload-url", {
        nombre_archivo: archivo.name,
        tamano_bytes: archivo.size,
      });
      await uploadPdf(destino, archivo, (progreso) => setFase({ kind: "subiendo", progreso }));

      setFase({ kind: "registrando" });
      const body: TrabajoNuevo = {
        escuela: form.escuela,
        programa: form.programa,
        titulo: form.titulo.trim(),
        autores: form.autores.map((a) => a.trim()).filter(Boolean),
        anio: Number(form.anio),
        resumen: form.resumen.trim(),
        palabras_clave: separarPalabras(form.palabrasClave).join(", "),
        s3_key: destino.s3_key,
      };
      const creado = await apiPost<TrabajoCreado>("trabajos", body);
      setFase({ kind: "listo", creado });
      onPublicado();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setFase({ kind: "editando" });
      if (err instanceof ApiError && err.fields) {
        setErrores(err.fields as Partial<Record<Campo, string>>);
        setErrorGeneral("Revisa los campos marcados.");
      } else {
        setErrorGeneral(err instanceof Error ? err.message : "No se pudo publicar el trabajo.");
      }
    }
  }

  function nuevo() {
    setForm(FORM_VACIO);
    setErrores({});
    setErrorGeneral(null);
    setFase({ kind: "editando" });
  }

  if (fase.kind === "listo") return <Exito creado={fase.creado} onNuevo={nuevo} />;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="section-title">Registrar nuevo trabajo de grado</h1>
      <p className="-mt-3 mb-6 text-sm text-unipaz-muted">
        Todos los campos son obligatorios. El trabajo quedará visible en el repositorio público
        (sin el PDF) apenas lo publiques.
      </p>

      {!catalogo && (
        <div role={catalogoError ? "alert" : "status"} className="rounded-lg border border-unipaz-line bg-white p-6 text-center text-sm text-unipaz-muted">
          {catalogoError ? (
            <>
              <p className="text-status-error">{catalogoError}</p>
              <button type="button" onClick={cargarCatalogo} className="btn-outline mt-3 py-1.5 text-sm">
                Reintentar
              </button>
            </>
          ) : iniciando ? (
            "Iniciando el repositorio, esto toma unos segundos la primera vez..."
          ) : (
            "Cargando escuelas y programas..."
          )}
        </div>
      )}

      {catalogo && (
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-5">
          <fieldset disabled={ocupado} className="space-y-5">
            <Bloque titulo="Identificación">
              <div className="grid gap-4 md:grid-cols-2">
                <CampoForm id="escuela" label="Escuela" error={errores.escuela}>
                  <select
                    id="escuela"
                    value={form.escuela}
                    onChange={(e) => {
                      set("escuela", e.target.value);
                      set("programa", "");
                    }}
                    aria-invalid={Boolean(errores.escuela)}
                    className="input cursor-pointer"
                  >
                    <option value="">— Selecciona la escuela —</option>
                    {catalogo.escuelas.map((e) => (
                      <option key={e.nombre} value={e.nombre}>
                        {capitalizar(e.nombre)}
                      </option>
                    ))}
                  </select>
                </CampoForm>
                <CampoForm id="programa" label="Programa académico" error={errores.programa}>
                  <select
                    id="programa"
                    value={form.programa}
                    onChange={(e) => set("programa", e.target.value)}
                    disabled={!form.escuela}
                    aria-invalid={Boolean(errores.programa)}
                    className="input cursor-pointer disabled:cursor-not-allowed disabled:bg-unipaz-light"
                  >
                    <option value="">{form.escuela ? "— Selecciona el programa —" : "Primero elige la escuela"}</option>
                    {programas.map((p) => (
                      <option key={p} value={p}>
                        {capitalizar(p)}
                      </option>
                    ))}
                  </select>
                </CampoForm>
              </div>

              <CampoForm id="titulo" label="Título del trabajo" error={errores.titulo} ayuda={`${form.titulo.trim().length}/${LIMITES.titulo[1]}`}>
                <textarea
                  id="titulo"
                  rows={2}
                  maxLength={LIMITES.titulo[1]}
                  value={form.titulo}
                  onChange={(e) => set("titulo", e.target.value)}
                  placeholder="Ej. Evaluación de la calidad del agua en fuentes hídricas del Magdalena Medio"
                  aria-invalid={Boolean(errores.titulo)}
                  className="input resize-y"
                />
              </CampoForm>

              <CampoForm id="anio" label="Año" error={errores.anio}>
                <input
                  id="anio"
                  type="number"
                  inputMode="numeric"
                  min={catalogo.anio_min}
                  max={catalogo.anio_max}
                  value={form.anio}
                  onChange={(e) => set("anio", e.target.value)}
                  placeholder={String(catalogo.anio_max)}
                  aria-invalid={Boolean(errores.anio)}
                  className="input max-w-[10rem]"
                />
              </CampoForm>
            </Bloque>

            <Bloque titulo="Autores">
              <CampoForm id="autor-0" label="Nombre completo de cada autor" error={errores.autores}>
                <div className="space-y-2">
                  {form.autores.map((a, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        id={`autor-${i}`}
                        type="text"
                        value={a}
                        maxLength={LIMITES.autor[1]}
                        onChange={(e) => set("autores", form.autores.map((x, j) => (j === i ? e.target.value : x)))}
                        placeholder={`Autor ${i + 1}`}
                        aria-invalid={i === 0 && Boolean(errores.autores)}
                        className="input"
                      />
                      {form.autores.length > 1 && (
                        <button
                          type="button"
                          onClick={() => set("autores", form.autores.filter((_, j) => j !== i))}
                          aria-label={`Quitar autor ${i + 1}`}
                          className="rounded p-2 text-unipaz-muted hover:bg-unipaz-primary/10 hover:text-unipaz-primary"
                        >
                          <CloseIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </CampoForm>
              {form.autores.length < LIMITES.maxAutores && (
                <button
                  type="button"
                  onClick={() => set("autores", [...form.autores, ""])}
                  className="rounded-md border border-dashed border-unipaz-primary px-3 py-1.5 text-sm font-semibold text-unipaz-primary hover:bg-unipaz-primary/5"
                >
                  + Añadir autor
                </button>
              )}
            </Bloque>

            <Bloque titulo="Resumen y palabras clave">
              <CampoForm
                id="resumen"
                label="Resumen"
                error={errores.resumen}
                ayuda={`${form.resumen.trim().length.toLocaleString("es-CO")}/${LIMITES.resumen[1].toLocaleString("es-CO")}`}
              >
                <textarea
                  id="resumen"
                  rows={7}
                  maxLength={LIMITES.resumen[1]}
                  value={form.resumen}
                  onChange={(e) => set("resumen", e.target.value)}
                  placeholder="Objetivo, metodología, resultados y conclusiones principales del trabajo..."
                  aria-invalid={Boolean(errores.resumen)}
                  className="input resize-y leading-relaxed"
                />
              </CampoForm>
              <CampoForm id="palabras" label="Palabras clave (separadas por coma)" error={errores.palabras_clave}>
                <input
                  id="palabras"
                  type="text"
                  value={form.palabrasClave}
                  onChange={(e) => set("palabrasClave", e.target.value)}
                  placeholder="Ej. calidad del agua, Magdalena Medio, indicadores biológicos"
                  aria-invalid={Boolean(errores.palabras_clave)}
                  className="input"
                />
              </CampoForm>
              {separarPalabras(form.palabrasClave).length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Vista previa de palabras clave">
                  {separarPalabras(form.palabrasClave).map((p) => (
                    <li key={p} className="max-w-full rounded-full border border-unipaz-primary/20 bg-unipaz-primary/5 px-2.5 py-0.5 text-xs font-semibold text-unipaz-primary [overflow-wrap:anywhere]">
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </Bloque>

            <Bloque titulo="Documento PDF">
              <PdfDropzone
                archivo={form.archivo}
                maxMb={catalogo.max_pdf_mb}
                error={errores.archivo}
                disabled={ocupado}
                onArchivo={(f) => set("archivo", f)}
              />
              {errores.archivo && (
                <p id="archivo-error" className="text-sm text-status-error">
                  {errores.archivo}
                </p>
              )}
              <p className="text-xs text-unipaz-muted">
                El PDF se guarda de forma privada. En el repositorio público solo se muestran los datos del trabajo.
              </p>
            </Bloque>
          </fieldset>

          {errorGeneral && (
            <p role="alert" className="rounded-lg border border-status-error/30 bg-status-error/5 px-4 py-3 text-sm text-status-error">
              {errorGeneral}
            </p>
          )}

          {fase.kind === "subiendo" && (
            <div role="status" aria-live="polite" className="rounded-lg border border-unipaz-line bg-white p-4">
              <p className="mb-2 text-sm font-semibold text-unipaz-ink">Subiendo PDF... {fase.progreso}%</p>
              <div className="h-2.5 overflow-hidden rounded-full bg-unipaz-light">
                <div className="h-full rounded-full bg-unipaz-primary transition-all" style={{ width: `${fase.progreso}%` }} />
              </div>
            </div>
          )}

          <button type="submit" disabled={ocupado} className="btn-primary w-full py-3.5 text-base">
            {fase.kind === "subiendo"
              ? "Subiendo PDF..."
              : fase.kind === "registrando"
                ? "Registrando trabajo..."
                : "Publicar trabajo de grado"}
          </button>
        </form>
      )}
    </section>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-xl border border-unipaz-line bg-white p-6 shadow-card">
      <h2 className="border-l-4 border-unipaz-primary pl-3 text-sm font-bold uppercase tracking-wider text-unipaz-primary">
        {titulo}
      </h2>
      {children}
    </div>
  );
}

function CampoForm({
  id,
  label,
  error,
  ayuda,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-unipaz-ink">
          {label}
        </label>
        {ayuda && <span className="text-xs text-unipaz-muted">{ayuda}</span>}
      </div>
      {children}
      {error && <p className="mt-1 text-sm text-status-error">{error}</p>}
    </div>
  );
}

function Exito({ creado, onNuevo }: { creado: TrabajoCreado; onNuevo: () => void }) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="rounded-xl border border-unipaz-line bg-white p-10 shadow-card">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-unipaz-primary text-3xl text-white">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-bold text-unipaz-primary">Trabajo publicado</h1>
        <p className="mt-3 font-semibold text-unipaz-ink">{creado.titulo}</p>
        <p className="mt-2 text-sm text-unipaz-muted">
          Registro #{creado.id} · {capitalizar(creado.nivel)}
          {creado.codigo && ` · Código ${creado.codigo}`}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={onNuevo} className="btn-primary">
            Cargar otro trabajo
          </button>
          {env.consultaUrl && (
            <a
              href={`${env.consultaUrl.replace(/\/$/, "")}/?trabajo=${creado.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              Ver en el repositorio
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
