import {
  Check,
  ChevronDown,
  Copy,
  FilePlus2,
  FolderKanban,
  Pencil,
  Trash2,
} from "lucide-react";
import React, { useEffect, useId, useRef, useState } from "react";
import type { ResumeProfile } from "../types/resume";

interface ProfileMenuProps {
  profiles: ResumeProfile[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDuplicate: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  profiles,
  activeId,
  onSelect,
  onCreate,
  onDuplicate,
  onRename,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ResumeProfile | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ResumeProfile | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const renameDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const renameInputId = useId();

  const activeProfile = profiles.find((p) => p.id === activeId) ?? profiles[0];
  const canDelete = profiles.length > 1;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openRenameDialog = (profile: ResumeProfile) => {
    setOpen(false);
    setRenameTarget(profile);
    setRenameValue(profile.name);
    renameDialogRef.current?.showModal();
  };

  const submitRename = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (renameTarget && renameValue.trim()) {
      onRename(renameTarget.id, renameValue.trim());
    }
    renameDialogRef.current?.close();
    setRenameTarget(null);
  };

  const openDeleteDialog = (profile: ResumeProfile) => {
    if (!canDelete) return;
    setOpen(false);
    setDeleteTarget(profile);
    deleteDialogRef.current?.showModal();
  };

  const confirmDelete = () => {
    if (deleteTarget && canDelete) {
      onDelete(deleteTarget.id);
    }
    deleteDialogRef.current?.close();
    setDeleteTarget(null);
  };

  const actionItemClass =
    "w-full flex items-center gap-2 px-2.5 py-2 text-left text-xs font-medium text-(--cv-text) hover:bg-(--cv-accent-soft) hover:text-(--cv-accent) rounded-lg transition-colors";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Perfis de currículo (atual: ${activeProfile?.name ?? "Principal"})`}
        onClick={() => setOpen((v) => !v)}
        className="min-h-9 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-(--cv-border) bg-(--cv-bg) hover:bg-(--cv-accent-soft) text-xs font-semibold text-(--cv-text) transition-colors max-w-41.25"
      >
        <FolderKanban className="w-3.5 h-3.5 text-(--cv-accent) shrink-0" />
        <span className="truncate">{activeProfile?.name ?? "Principal"}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-(--cv-text-muted) shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Perfis de currículo salvos"
          className="absolute left-0 mt-1.5 w-64 rounded-xl border border-(--cv-border) bg-(--cv-surface) p-1.5 shadow-xl z-40"
        >
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-(--cv-text-muted)">
            Currículos salvos ({profiles.length})
          </div>

          <div className="max-h-48 overflow-y-auto space-y-0.5 my-1">
            {profiles.map((profile) => {
              const isActive = profile.id === activeId;
              return (
                <div
                  key={profile.id}
                  className={`flex items-center gap-1 rounded-lg pr-1 ${
                    isActive ? "bg-(--cv-accent-soft)" : "hover:bg-(--cv-bg)"
                  }`}
                >
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      onSelect(profile.id);
                      setOpen(false);
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2 px-2.5 py-2 text-left text-xs font-semibold text-(--cv-text)"
                  >
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? "text-(--cv-accent)" : "opacity-0"
                      }`}
                    />
                    <span className="truncate">{profile.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openRenameDialog(profile)}
                    className="p-1.5 rounded-md text-(--cv-text-muted) hover:text-(--cv-accent)"
                    aria-label={`Renomear ${profile.name}`}
                    title="Renomear"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    aria-disabled={!canDelete}
                    onClick={() => openDeleteDialog(profile)}
                    className="p-1.5 rounded-md text-(--cv-text-muted) hover:text-rose-600 aria-disabled:opacity-30 aria-disabled:cursor-not-allowed"
                    aria-label={`Excluir ${profile.name}`}
                    title={
                      canDelete ? "Excluir" : "Mantenha ao menos 1 currículo"
                    }
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="my-1 border-t border-(--cv-border)" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onCreate();
              setOpen(false);
            }}
            className={actionItemClass}
          >
            <FilePlus2 className="w-4 h-4 shrink-0" />
            <span>Novo currículo</span>
          </button>

          {activeProfile && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDuplicate(activeProfile.id);
                setOpen(false);
              }}
              className={actionItemClass}
            >
              <Copy className="w-4 h-4 shrink-0" />
              <span>Duplicar "{activeProfile.name}"</span>
            </button>
          )}
        </div>
      )}

      {/* Rename Dialog */}
      <dialog
        ref={renameDialogRef}
        onClose={() => setRenameTarget(null)}
        aria-labelledby="rename-profile-title"
        className="m-auto w-[90vw] max-w-sm rounded-2xl border border-(--cv-border) bg-(--cv-surface) p-5 text-(--cv-text) shadow-xl backdrop:bg-black/40"
      >
        <form onSubmit={submitRename}>
          <h2 id="rename-profile-title" className="text-sm font-bold">
            Renomear currículo
          </h2>
          <div className="mt-3">
            <label
              htmlFor={renameInputId}
              className="block text-xs text-(--cv-text-muted) mb-1"
            >
              Nome do perfil
            </label>
            <input
              id={renameInputId}
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full rounded-lg border border-(--cv-border) bg-(--cv-bg) px-3 py-2 text-sm text-(--cv-text) focus:outline-none focus:ring-2 focus:ring-(--cv-accent)"
              placeholder="Ex: Full Stack EN"
              autoFocus
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => renameDialogRef.current?.close()}
              className="rounded-lg border border-(--cv-border) px-3 py-1.5 text-xs font-semibold text-(--cv-text-muted) hover:text-(--cv-text)"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-(--cv-accent) hover:bg-(--cv-accent-hover) px-3 py-1.5 text-xs font-semibold text-white"
            >
              Salvar
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog
        ref={deleteDialogRef}
        onClose={() => setDeleteTarget(null)}
        aria-labelledby="delete-profile-title"
        className="m-auto w-[90vw] max-w-sm rounded-2xl border border-rose-200 dark:border-rose-500/40 bg-(--cv-surface) p-5 text-(--cv-text) shadow-xl backdrop:bg-black/40"
      >
        <h2
          id="delete-profile-title"
          className="text-sm font-bold text-rose-700 dark:text-rose-300"
        >
          Excluir currículo?
        </h2>
        <p className="mt-2 text-xs text-(--cv-text-muted)">
          O perfil <strong>{deleteTarget?.name}</strong> será removido deste
          navegador.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => deleteDialogRef.current?.close()}
            className="rounded-lg border border-(--cv-border) px-3 py-1.5 text-xs font-semibold text-(--cv-text-muted) hover:text-(--cv-text)"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Excluir
          </button>
        </div>
      </dialog>
    </div>
  );
};
