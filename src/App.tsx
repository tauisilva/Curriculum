import { AlertTriangle, Download, Edit3, Eye, Minus, Palette, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navbar, type DesktopViewMode } from './components/Navbar'
import { ResumeEditor } from './components/ResumeEditor'
import { ResumePreview } from './components/ResumePreview'
import { ThemeTab } from './components/editor/ThemeTab'
import { TEMPLATE_OPTIONS } from './components/editor/shared'
import { useHistory, useUndoRedoShortcuts } from './hooks/useHistory'
import type { LayoutTemplate, ProfilesStore, ResumeData } from './types/resume'
import {
  createProfile,
  deleteProfile,
  duplicateProfile,
  getActiveProfile,
  loadProfilesStore,
  renameProfile,
  saveProfilesStore,
  switchProfile,
  updateActiveProfileData,
} from './utils/profiles'

const THEME_STORAGE_KEY = 'cv_builder_ui_theme'

type MobileTab = 'editor' | 'preview' | 'appearance'

export default function App() {
  const [profilesStore, setProfilesStore] = useState<ProfilesStore>(() => loadProfilesStore())
  const activeProfile = getActiveProfile(profilesStore)

  const {
    state: resumeData,
    set: setResumeData,
    undo,
    redo,
    reset: resetHistory,
    canUndo,
    canRedo,
  } = useHistory<ResumeData>(activeProfile.data)

  useUndoRedoShortcuts(undo, redo)

  const [viewMode, setViewMode] = useState<DesktopViewMode>('both')
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor')
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  )
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
    } catch {
      return false
    }
  })
  const [zoom, setZoom] = useState<number>(1)
  const [estimatedPages, setEstimatedPages] = useState<number>(1)
  const [storageWarning, setStorageWarning] = useState<boolean>(false)
  const [importWarnings, setImportWarnings] = useState<string[]>([])
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now())
  const [previewMetrics, setPreviewMetrics] = useState({
    hostWidth: 0,
    paperWidth: 794,
    paperHeight: 0,
  })
  const previewHostRef = useRef<HTMLDivElement>(null)
  const paperBoxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const showEditorPane = isDesktop ? viewMode !== 'preview' : mobileTab === 'editor'
  const showPreviewPane = isDesktop ? viewMode !== 'editor' : mobileTab === 'preview'
  const showMobileAppearance = !isDesktop && mobileTab === 'appearance'

  useEffect(() => {
    if (!showPreviewPane) return
    const host = previewHostRef.current
    const paperBox = paperBoxRef.current
    if (!host || !paperBox) return

    const update = () => {
      setPreviewMetrics({
        hostWidth: host.clientWidth,
        paperWidth: paperBox.offsetWidth || 794,
        paperHeight: paperBox.offsetHeight,
      })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(host)
    observer.observe(paperBox)
    return () => observer.disconnect()
  }, [showPreviewPane])

  const fitScale =
    previewMetrics.hostWidth > 0
      ? Math.min(1, (previewMetrics.hostWidth - 16) / previewMetrics.paperWidth)
      : 1
  const effectiveScale = fitScale * zoom

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }, [darkMode])

  const latestStoreRef = useRef(profilesStore)
  const displayProfiles = profilesStore.profiles.map((p) =>
    p.id === profilesStore.activeId ? { ...p, data: resumeData } : p
  )

  useEffect(() => {
    const storeToSave = updateActiveProfileData(profilesStore, resumeData)
    latestStoreRef.current = storeToSave
    const save = (store: ProfilesStore) => {
      try {
        saveProfilesStore(store)
        setStorageWarning(false)
        setLastSavedAt(Date.now())
      } catch (e) {
        console.warn('Erro ao salvar no localStorage', e)
        setStorageWarning(true)
      }
    }

    const timer = window.setTimeout(() => save(storeToSave), 250)
    return () => window.clearTimeout(timer)
  }, [profilesStore, resumeData])

  useEffect(() => {
    const flush = () => {
      try {
        saveProfilesStore(latestStoreRef.current)
      } catch {
        // ignore storage errors on unload
      }
    }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  const applyStoreAndResetHistory = (nextStore: ProfilesStore) => {
    setProfilesStore(nextStore)
    resetHistory(getActiveProfile(nextStore).data)
  }

  const handleSelectProfile = (id: string) => {
    if (id === profilesStore.activeId) return
    const flushed = updateActiveProfileData(profilesStore, resumeData)
    applyStoreAndResetHistory(switchProfile(flushed, id))
  }

  const handleCreateProfile = () => {
    const flushed = updateActiveProfileData(profilesStore, resumeData)
    const nextName = `Currículo ${flushed.profiles.length + 1}`
    applyStoreAndResetHistory(createProfile(flushed, nextName))
  }

  const handleDuplicateProfile = (id: string) => {
    const flushed = updateActiveProfileData(profilesStore, resumeData)
    applyStoreAndResetHistory(duplicateProfile(flushed, id))
  }

  const handleRenameProfile = (id: string, name: string) => {
    setProfilesStore((prev) => renameProfile(prev, id, name))
  }

  const handleDeleteProfile = (id: string) => {
    const flushed = updateActiveProfileData(profilesStore, resumeData)
    const nextStore = deleteProfile(flushed, id)
    setProfilesStore(nextStore)
    if (id === flushed.activeId) {
      resetHistory(getActiveProfile(nextStore).data)
    }
  }

  const handlePrint = async () => {
    try {
      await document.fonts?.ready
    } catch {
      /* imprime mesmo assim */
    }
    window.print()
  }

  const selectTemplate = (layoutTemplate: LayoutTemplate) =>
    setResumeData({
      ...resumeData,
      theme: { ...resumeData.theme, layoutTemplate },
    })

  let editorColClass = 'md:col-span-5'
  if (viewMode === 'editor') editorColClass = 'md:col-span-12 max-w-4xl mx-auto w-full'

  let previewColClass = 'md:col-span-7'
  if (viewMode === 'preview') previewColClass = 'md:col-span-12 w-full'

  return (
    <div className="app-shell min-h-screen md:h-screen md:overflow-hidden bg-(--cv-bg) text-(--cv-text) flex flex-col font-sans overflow-x-hidden">
      <Navbar
        data={resumeData}
        onDataChange={setResumeData}
        viewMode={viewMode}
        setViewMode={setViewMode}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        lastSavedAt={lastSavedAt}
        storageWarning={storageWarning}
        onImportWarnings={setImportWarnings}
        onPrint={handlePrint}
        profiles={displayProfiles}
        activeProfileId={profilesStore.activeId}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onDuplicateProfile={handleDuplicateProfile}
        onRenameProfile={handleRenameProfile}
        onDeleteProfile={handleDeleteProfile}
      />

      <main className="app-main flex-1 min-h-0 md:overflow-hidden max-w-[1700px] w-full mx-auto p-3 pb-32 sm:p-4 sm:pb-32 md:p-5 md:pb-5 print:p-0 print:m-0 print:max-w-none print:w-full">
        <div className="app-workspace grid grid-cols-1 md:grid-cols-12 gap-5 md:h-full min-h-0 items-stretch print:block print:w-full print:m-0 print:p-0">
          {showEditorPane && (
            <div className={`no-print ${editorColClass} md:h-full md:min-h-0 md:overflow-y-auto md:pr-1.5`}>
              <ResumeEditor data={resumeData} onChange={setResumeData} />
            </div>
          )}

          {showMobileAppearance && (
            <div className="no-print col-span-1 bg-(--cv-surface) border border-(--cv-border) rounded-2xl p-4 shadow-xs">
              <ThemeTab data={resumeData} onChange={setResumeData} />
            </div>
          )}

          {showPreviewPane && (
            <div
              className={`app-preview-column flex flex-col items-center md:h-full md:min-h-0 md:overflow-y-auto md:pr-1.5 ${previewColClass}`}
            >
              {importWarnings.length > 0 && (
                <output className="no-print mb-3 w-full max-w-[210mm] bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-500/40 rounded-xl px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 shadow-xs space-y-1">
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      JSON importado com {importWarnings.length} ajuste(s):
                    </span>
                    <button
                      type="button"
                      onClick={() => setImportWarnings([])}
                      className="text-[11px] underline hover:opacity-80"
                    >
                      Dispensar
                    </button>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {importWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </output>
              )}

              {storageWarning && (
                <output className="no-print mb-3 w-full max-w-[210mm] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-rose-900 dark:text-rose-200 shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    Espaço do navegador esgotado: não foi possível salvar automaticamente. Exporte um
                    backup <strong>.json</strong> ou remova/reduza a foto.
                  </span>
                </output>
              )}

              {estimatedPages > 1 && (
                <output className="no-print mb-3 w-full max-w-[210mm] bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-500/40 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200 shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    O conteúdo ultrapassou <strong>1 página A4</strong> (estimado: {estimatedPages}{' '}
                    páginas). Para caber em 1 folha, reduza o texto ou ajuste o espaçamento para{' '}
                    <em>Compacto</em> na seção <strong>Aparência &amp; Modelos</strong>.
                  </span>
                </output>
              )}

              {/* A4 Sheet with Responsive Auto-Fit */}
              <div
                ref={previewHostRef}
                className={`a4-preview-container w-full py-2 ${
                  zoom > 1 ? 'overflow-x-auto' : 'overflow-hidden'
                }`}
              >
                <div
                  style={{
                    width: `${Math.floor(previewMetrics.paperWidth * effectiveScale)}px`,
                    height: previewMetrics.paperHeight
                      ? `${Math.ceil(previewMetrics.paperHeight * effectiveScale)}px`
                      : undefined,
                    margin: '0 auto',
                  }}
                >
                  <div
                    ref={paperBoxRef}
                    style={{
                      width: 'fit-content',
                      transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
                      transformOrigin: 'top left',
                      transition: 'transform 0.15s ease-out',
                    }}
                  >
                    <ResumePreview data={resumeData} onPagesChange={setEstimatedPages} />
                  </div>
                </div>
              </div>

              {/* Mobile Preview Status + Quick Template Chips */}
              <div className="no-print md:hidden w-full mt-2 space-y-2.5">
                <p className="text-center text-xs font-medium text-(--cv-text-muted)">
                  Página 1 de {estimatedPages} · escala {Math.round(effectiveScale * 100)}% — igual ao
                  PDF
                </p>
                <fieldset className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <legend className="sr-only">Trocar modelo rapidamente</legend>
                  {TEMPLATE_OPTIONS.map((opt) => {
                    const active = resumeData.theme.layoutTemplate === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectTemplate(opt.value)}
                        className={`min-h-11 px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                          active
                            ? 'border-2 border-(--cv-accent) bg-(--cv-accent-soft) text-(--cv-accent)'
                            : 'border border-(--cv-border) bg-(--cv-surface) text-(--cv-text)'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </fieldset>
              </div>

              {/* Desktop Floating Preview Bar */}
              <div className="no-print hidden md:flex items-center gap-2 mt-3 sticky bottom-2 z-20 rounded-2xl border border-(--cv-border) bg-(--cv-surface)/95 backdrop-blur-md px-3 py-1.5 shadow-md text-xs text-(--cv-text)">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
                  className="p-1.5 rounded-lg border border-(--cv-border) hover:bg-(--cv-bg) text-(--cv-text-muted) hover:text-(--cv-text)"
                  aria-label="Diminuir zoom"
                  title="Diminuir zoom"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-11 text-center font-semibold tabular-nums">
                  {Math.round(effectiveScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
                  className="p-1.5 rounded-lg border border-(--cv-border) hover:bg-(--cv-bg) text-(--cv-text-muted) hover:text-(--cv-text)"
                  aria-label="Aumentar zoom"
                  title="Aumentar zoom"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="px-2 py-1 rounded-lg text-(--cv-text-muted) hover:text-(--cv-accent) hover:bg-(--cv-accent-soft) font-medium transition-colors"
                >
                  Ajustar à largura
                </button>
                <span className="text-(--cv-border)" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-(--cv-text) pr-1">
                  Página 1 de {estimatedPages}
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Fixed Export CTA + Bottom Navigation Bar */}
      <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-(--cv-surface)/95 backdrop-blur-md border-t border-(--cv-border) px-3 pt-2 pb-2 space-y-2">
        <button
          type="button"
          onClick={handlePrint}
          className="w-full min-h-11 flex items-center justify-center gap-2 rounded-xl bg-(--cv-accent) hover:bg-(--cv-accent-hover) text-white font-semibold text-sm shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Exportar PDF</span>
        </button>

        <nav aria-label="Navegação mobile" className="grid grid-cols-3 gap-1">
          {(
            [
              { key: 'editor', label: 'Editar', icon: Edit3 },
              { key: 'preview', label: 'Preview', icon: Eye },
              { key: 'appearance', label: 'Aparência', icon: Palette },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = mobileTab === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileTab(item.key)}
                className={`min-h-11 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-(--cv-accent-soft) text-(--cv-accent)'
                    : 'text-(--cv-text-muted) hover:text-(--cv-text)'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
