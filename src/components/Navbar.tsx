import React, { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Download,
  FileJson,
  Moon,
  MoreHorizontal,
  Redo2,
  RotateCcw,
  Sparkles,
  Sun,
  Undo2,
  Upload,
} from 'lucide-react'
import type { ResumeData, ResumeProfile } from '../types/resume'
import { initialResume } from '../data/initialResume'
import { exportResumeJson, readResumeJsonFile } from '../utils/resume'
import { ProfileMenu } from './ProfileMenu'

export type DesktopViewMode = 'editor' | 'both' | 'preview'

interface NavbarProps {
  data: ResumeData
  onDataChange: (data: ResumeData) => void
  viewMode: DesktopViewMode
  setViewMode: (mode: DesktopViewMode) => void
  darkMode: boolean
  onToggleDarkMode: () => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  lastSavedAt: number
  storageWarning: boolean
  onImportWarnings?: (warnings: string[]) => void
  onPrint?: () => void
  profiles: ResumeProfile[]
  activeProfileId: string
  onSelectProfile: (id: string) => void
  onCreateProfile: () => void
  onDuplicateProfile: (id: string) => void
  onRenameProfile: (id: string, name: string) => void
  onDeleteProfile: (id: string) => void
}

function formatElapsed(seconds: number): string {
  if (seconds < 3) return 'agora'
  if (seconds < 60) return `há ${seconds} s`
  const mins = Math.floor(seconds / 60)
  return `há ${mins} min`
}

export const Navbar: React.FC<NavbarProps> = ({
  data,
  onDataChange,
  viewMode,
  setViewMode,
  darkMode,
  onToggleDarkMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  lastSavedAt,
  storageWarning,
  onImportWarnings,
  onPrint,
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onDuplicateProfile,
  onRenameProfile,
  onDeleteProfile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const errorDialogRef = useRef<HTMLDialogElement>(null)
  const fileMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  const [importError, setImportError] = useState<string | null>(null)
  const [showResetToast, setShowResetToast] = useState(false)
  const [fileMenuOpen, setFileMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 5000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!fileMenuOpen && !mobileMenuOpen) return
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (fileMenuOpen && fileMenuRef.current && !fileMenuRef.current.contains(target)) {
        setFileMenuOpen(false)
      }
      if (mobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
        setMobileMenuOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFileMenuOpen(false)
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [fileMenuOpen, mobileMenuOpen])

  const triggerPrint = async () => {
    if (onPrint) {
      onPrint()
      return
    }
    try {
      await document.fonts?.ready
    } catch {
      /* imprime mesmo assim */
    }
    window.print()
  }

  const handleExportJSON = () => {
    setFileMenuOpen(false)
    setMobileMenuOpen(false)
    exportResumeJson(data)
  }

  const handleImportClick = () => {
    setFileMenuOpen(false)
    setMobileMenuOpen(false)
    fileInputRef.current?.click()
  }

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const result = await readResumeJsonFile(file)
      onDataChange(result.data)
      onImportWarnings?.(result.warnings)
    } catch (err) {
      console.error(err)
      setImportError(err instanceof Error ? err.message : 'Erro ao carregar o arquivo JSON.')
      errorDialogRef.current?.showModal()
    }
  }

  const handleReset = () => {
    setFileMenuOpen(false)
    setMobileMenuOpen(false)
    onDataChange(initialResume)
    setShowResetToast(true)
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setShowResetToast(false)
      toastTimerRef.current = null
    }, 6000)
  }

  const handleUndoReset = () => {
    onUndo()
    setShowResetToast(false)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
  }

  const elapsedSeconds = Math.max(0, Math.floor((now - lastSavedAt) / 1000))

  const menuItemClass =
    'w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-(--cv-text) hover:bg-(--cv-accent-soft) hover:text-(--cv-accent) transition-colors rounded-lg'

  return (
    <header className="no-print sticky top-0 z-30 bg-(--cv-surface)/95 backdrop-blur-md border-b border-(--cv-border) px-4 py-2.5 text-(--cv-text)">
      <div className="max-w-[1700px] mx-auto flex items-center justify-between gap-3">
        {/* Brand + Real Save Status + Profile Selector */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-(--cv-accent) flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm sm:text-base tracking-tight text-(--cv-text) leading-tight truncate">
              CV Builder
            </h1>
            <p
              className={`text-[11px] leading-tight truncate ${
                storageWarning ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-(--cv-text-muted)'
              }`}
            >
              {storageWarning
                ? 'Erro ao salvar neste navegador'
                : `Salvo neste navegador · ${formatElapsed(elapsedSeconds)}`}
            </p>
          </div>
          <ProfileMenu
            profiles={profiles}
            activeId={activeProfileId}
            onSelect={onSelectProfile}
            onCreate={onCreateProfile}
            onDuplicate={onDuplicateProfile}
            onRename={onRenameProfile}
            onDelete={onDeleteProfile}
          />
        </div>

        {/* Desktop Segmented View Mode */}
        <fieldset className="hidden md:flex items-center gap-1 bg-(--cv-bg) p-1 rounded-xl border border-(--cv-border)">
          <legend className="sr-only">Modo de visualização</legend>
          {(
            [
              { key: 'editor', label: 'Editar' },
              { key: 'both', label: 'Dividido' },
              { key: 'preview', label: 'Preview' },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.key
            return (
              <button
                key={mode.key}
                type="button"
                aria-pressed={active}
                onClick={() => setViewMode(mode.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-(--cv-surface) text-(--cv-text) shadow-xs border border-(--cv-border)'
                    : 'text-(--cv-text-muted) hover:text-(--cv-text)'
                }`}
              >
                {mode.label}
              </button>
            )
          })}
        </fieldset>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 text-(--cv-text-muted) hover:text-(--cv-text) bg-(--cv-surface) hover:bg-(--cv-bg) rounded-xl border border-(--cv-border) transition-colors"
            title={darkMode ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            aria-label={darkMode ? 'Ativar tema claro' : 'Ativar tema escuro'}
            aria-pressed={darkMode}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="p-2 text-(--cv-text-muted) hover:text-(--cv-text) bg-(--cv-surface) hover:bg-(--cv-bg) rounded-xl border border-(--cv-border) disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            title="Desfazer (Ctrl + Z)"
            aria-label="Desfazer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="p-2 text-(--cv-text-muted) hover:text-(--cv-text) bg-(--cv-surface) hover:bg-(--cv-bg) rounded-xl border border-(--cv-border) disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            title="Refazer (Ctrl + Y / Ctrl + Shift + Z)"
            aria-label="Refazer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          {/* Arquivo dropdown */}
          <div ref={fileMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={fileMenuOpen}
              onClick={() => setFileMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-(--cv-text) bg-(--cv-surface) hover:bg-(--cv-bg) rounded-xl border border-(--cv-border) transition-colors"
            >
              <span>Arquivo</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${fileMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {fileMenuOpen && (
              <div
                role="menu"
                aria-label="Ações de arquivo"
                className="absolute right-0 mt-1.5 w-52 rounded-xl border border-(--cv-border) bg-(--cv-surface) p-1.5 shadow-lg z-40"
              >
                <button type="button" role="menuitem" onClick={handleExportJSON} className={menuItemClass}>
                  <FileJson className="w-4 h-4 shrink-0" />
                  <span>Salvar backup (.json)</span>
                </button>
                <button type="button" role="menuitem" onClick={handleImportClick} className={menuItemClass}>
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>Carregar arquivo (.json)</span>
                </button>
                <div className="my-1 border-t border-(--cv-border)" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleReset}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors rounded-lg"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Restaurar modelo padrão</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={triggerPrint}
            className="flex items-center gap-2 px-4 py-2 bg-(--cv-accent) hover:bg-(--cv-accent-hover) text-white font-semibold text-xs rounded-xl shadow-sm transition-colors"
            title="Exportar como PDF (Ctrl + P)"
          >
            <Download className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>

        {/* Mobile Actions Overflow Menu */}
        <div ref={mobileMenuRef} className="relative md:hidden">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={mobileMenuOpen}
            aria-label="Mais ações"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="min-w-11 min-h-11 flex items-center justify-center rounded-xl border border-(--cv-border) bg-(--cv-surface) text-(--cv-text)"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {mobileMenuOpen && (
            <div
              role="menu"
              aria-label="Menu de ações"
              className="absolute right-0 mt-1.5 w-56 rounded-xl border border-(--cv-border) bg-(--cv-surface) p-1.5 shadow-xl z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggleDarkMode()
                  setMobileMenuOpen(false)
                }}
                className={menuItemClass}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                <span>{darkMode ? 'Tema claro' : 'Tema escuro'}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!canUndo}
                onClick={() => {
                  onUndo()
                  setMobileMenuOpen(false)
                }}
                className={`${menuItemClass} disabled:opacity-40`}
              >
                <Undo2 className="w-4 h-4" />
                <span>Desfazer</span>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!canRedo}
                onClick={() => {
                  onRedo()
                  setMobileMenuOpen(false)
                }}
                className={`${menuItemClass} disabled:opacity-40`}
              >
                <Redo2 className="w-4 h-4" />
                <span>Refazer</span>
              </button>
              <div className="my-1 border-t border-(--cv-border)" />
              <button type="button" role="menuitem" onClick={handleExportJSON} className={menuItemClass}>
                <FileJson className="w-4 h-4" />
                <span>Salvar backup (.json)</span>
              </button>
              <button type="button" role="menuitem" onClick={handleImportClick} className={menuItemClass}>
                <Upload className="w-4 h-4" />
                <span>Carregar arquivo (.json)</span>
              </button>
              <div className="my-1 border-t border-(--cv-border)" />
              <button
                type="button"
                role="menuitem"
                onClick={handleReset}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restaurar modelo padrão</span>
              </button>
            </div>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImportJSON}
          accept=".json"
          className="hidden"
          aria-label="Selecionar arquivo JSON"
        />
      </div>

      {showResetToast && (
        <output className="fixed bottom-20 md:bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-(--cv-border) bg-(--cv-surface) px-4 py-2.5 text-xs text-(--cv-text) shadow-lg">
          <span>Modelo restaurado</span>
          <button
            type="button"
            onClick={handleUndoReset}
            className="font-semibold text-(--cv-accent) hover:underline"
          >
            Desfazer
          </button>
          <button
            type="button"
            onClick={() => setShowResetToast(false)}
            className="text-(--cv-text-muted) hover:text-(--cv-text)"
            aria-label="Fechar aviso"
          >
            ✕
          </button>
        </output>
      )}

      <dialog
        ref={errorDialogRef}
        onClose={() => setImportError(null)}
        aria-labelledby="import-error-title"
        className="m-auto max-w-sm rounded-2xl border border-rose-200 dark:border-rose-500/40 bg-(--cv-surface) p-5 text-(--cv-text) shadow-xl backdrop:bg-black/40"
      >
        <h2 id="import-error-title" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          Erro ao importar JSON
        </h2>
        <p className="mt-2 text-xs text-(--cv-text-muted)">{importError}</p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => errorDialogRef.current?.close()}
            className="rounded-lg bg-(--cv-accent) hover:bg-(--cv-accent-hover) px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          >
            Fechar
          </button>
        </div>
      </dialog>
    </header>
  )
}
