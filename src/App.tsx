import { AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "./components/Navbar";
import { ResumeEditor } from "./components/ResumeEditor";
import { ResumePreview } from "./components/ResumePreview";
import { initialResume } from "./data/initialResume";
import { useHistory, useUndoRedoShortcuts } from "./hooks/useHistory";
import type { ResumeData } from "./types/resume";
import { normalizeResume } from "./utils/resume";

const LOCAL_STORAGE_KEY = "cv_builder_user_data_v2";
const THEME_STORAGE_KEY = "cv_builder_ui_theme";

export default function App() {
  const {
    state: resumeData,
    set: setResumeData,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const normalized = normalizeResume(JSON.parse(saved));
        if (normalized) return normalized;
      }
    } catch (e) {
      console.warn("Erro ao carregar do localStorage", e);
    }
    return initialResume;
  });

  useUndoRedoShortcuts(undo, redo);

  const [viewMode, setViewMode] = useState<"both" | "preview">("both");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
    } catch {
      return false;
    }
  });
  const [zoom, setZoom] = useState<number>(1);
  const [estimatedPages, setEstimatedPages] = useState<number>(1);
  const [storageWarning, setStorageWarning] = useState<boolean>(false);
  const [previewMetrics, setPreviewMetrics] = useState({
    hostWidth: 0,
    paperWidth: 794,
    paperHeight: 0,
  });
  const previewHostRef = useRef<HTMLDivElement>(null);
  const paperBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = previewHostRef.current;
    const paperBox = paperBoxRef.current;
    if (!host || !paperBox) return;

    const update = () => {
      setPreviewMetrics({
        hostWidth: host.clientWidth,
        paperWidth: paperBox.offsetWidth || 794,
        paperHeight: paperBox.offsetHeight,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    observer.observe(paperBox);
    return () => observer.disconnect();
  }, [viewMode]);

  const isA4Desktop = previewMetrics.paperWidth >= 700;
  const fitScale =
    isA4Desktop && previewMetrics.hostWidth > 0
      ? Math.min(1, (previewMetrics.hostWidth - 24) / previewMetrics.paperWidth)
      : 1;
  const effectiveScale = fitScale * zoom;

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Persist to local storage (debounced + flush on pagehide)
  const latestDataRef = useRef(resumeData);

  useEffect(() => {
    latestDataRef.current = resumeData;
    const save = (payload: ResumeData) => {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
        setStorageWarning(false);
      } catch (e) {
        console.warn("Erro ao salvar no localStorage", e);
        setStorageWarning(true);
      }
    };

    const timer = window.setTimeout(() => save(resumeData), 250);
    return () => window.clearTimeout(timer);
  }, [resumeData]);

  useEffect(() => {
    const flush = () => {
      try {
        localStorage.setItem(
          LOCAL_STORAGE_KEY,
          JSON.stringify(latestDataRef.current),
        );
      } catch {
        // ignore storage errors on unload
      }
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  return (
    <div className="app-shell min-h-screen lg:h-full lg:overflow-hidden bg-linear-to-br from-violet-50 via-rose-50/40 to-sky-50 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/60 text-slate-800 dark:text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        data={resumeData}
        onDataChange={setResumeData}
        viewMode={viewMode}
        setViewMode={setViewMode}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        zoom={zoom}
        setZoom={setZoom}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
      />

      {/* Main Workspace */}
      <main className="app-main flex-1 min-h-0 lg:overflow-hidden max-w-[1700px] w-full mx-auto p-3 sm:p-4 md:p-5 print:p-0 print:m-0 print:max-w-none print:w-full">
        <div className="app-workspace grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-full min-h-0 items-stretch print:block print:w-full print:m-0 print:p-0">
          {/* Editor Column */}
          {viewMode === "both" && (
            <div className="no-print lg:col-span-5 xl:col-span-5 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1.5">
              <ResumeEditor data={resumeData} onChange={setResumeData} />
            </div>
          )}

          {/* Preview Column */}
          <div
            className={`app-preview-column flex flex-col items-center lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1.5 ${
              viewMode === "both"
                ? "lg:col-span-7 xl:col-span-7"
                : "lg:col-span-12 w-full"
            }`}
          >
              {storageWarning && (
                <output className="no-print mb-3 w-full max-w-[210mm] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-rose-900 dark:text-rose-200 shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    Espaço do navegador esgotado: não foi possível salvar automaticamente. Exporte um backup <strong>.json</strong> ou remova/reduza a foto.
                  </span>
                </output>
              )}

              {/* Page overflow warning */}
              {estimatedPages > 1 && (
                <output
                  className="no-print mb-3 w-full max-w-[210mm] bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-500/40 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200 shadow-xs"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    O conteúdo ultrapassou <strong>1 página A4</strong>{" "}
                    (estimado: {estimatedPages} páginas). Para caber em 1 folha,
                    reduza o texto ou ajuste o espaçamento para{" "}
                    <em>Compacto</em> na seção <strong>Aparência &amp; Modelos</strong>.
                  </span>
                </output>
              )}

              {/* Zoom container */}
              <div
                ref={previewHostRef}
                className={`a4-preview-container w-full py-2 ${
                  zoom > 1 ? "overflow-x-auto" : "overflow-hidden"
                }`}
              >
                <div
                  style={
                    isA4Desktop
                      ? {
                          width: `${Math.floor(previewMetrics.paperWidth * effectiveScale)}px`,
                          height: previewMetrics.paperHeight
                            ? `${Math.ceil(previewMetrics.paperHeight * effectiveScale)}px`
                            : undefined,
                          margin: "0 auto",
                        }
                      : undefined
                  }
                >
                  <div
                    ref={paperBoxRef}
                    style={{
                      width: isA4Desktop ? "fit-content" : "100%",
                      transform:
                        effectiveScale !== 1
                          ? `scale(${effectiveScale})`
                          : undefined,
                      transformOrigin: "top left",
                      transition: "transform 0.15s ease-out",
                    }}
                  >
                    <ResumePreview
                      data={resumeData}
                      onPagesChange={setEstimatedPages}
                    />
                  </div>
                </div>
              </div>
            </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="no-print shrink-0 border-t border-violet-200/70 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 py-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>
          Gerador de Currículo Profissional • Seus dados ficam salvos apenas
          neste navegador
        </p>
      </footer>
    </div>
  );
}
