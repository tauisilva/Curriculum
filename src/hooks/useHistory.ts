import { useCallback, useEffect, useRef, useState } from "react";

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

interface UseHistoryOptions {
  /** Máximo de estados guardados para desfazer. */
  limit?: number;
  /** Alterações feitas dentro desta janela (ms) viram um único passo (ex.: digitação). */
  mergeWindowMs?: number;
}

/**
 * Estado com histórico de desfazer/refazer.
 * Edições rápidas e consecutivas são agrupadas para que Ctrl+Z
 * não desfaça letra por letra.
 */
export function useHistory<T>(
  initial: T | (() => T),
  { limit = 100, mergeWindowMs = 700 }: UseHistoryOptions = {},
) {
  const [state, setState] = useState<HistoryState<T>>(() => ({
    past: [],
    present: typeof initial === "function" ? (initial as () => T)() : initial,
    future: [],
  }));
  const lastChangeAt = useRef(0);

  const set = useCallback(
    (next: T) => {
      const now = Date.now();
      const merge = now - lastChangeAt.current < mergeWindowMs;
      lastChangeAt.current = now;

      setState((s) => {
        if (Object.is(next, s.present)) return s;
        if (merge && s.past.length > 0) {
          return { ...s, present: next, future: [] };
        }
        return {
          past: [...s.past, s.present].slice(-limit),
          present: next,
          future: [],
        };
      });
    },
    [limit, mergeWindowMs],
  );

  const undo = useCallback(() => {
    lastChangeAt.current = 0;
    setState((s) => {
      if (s.past.length === 0) return s;
      const previous = s.past.at(-1) as T;
      return {
        past: s.past.slice(0, -1),
        present: previous,
        future: [s.present, ...s.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastChangeAt.current = 0;
    setState((s) => {
      if (s.future.length === 0) return s;
      const [next, ...rest] = s.future;
      return { past: [...s.past, s.present], present: next, future: rest };
    });
  }, []);

  const reset = useCallback((next: T) => {
    lastChangeAt.current = 0;
    setState({ past: [], present: next, future: [] });
  }, []);

  return {
    state: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}

/** Atalhos globais: Ctrl/Cmd+Z desfaz, Ctrl/Cmd+Shift+Z ou Ctrl+Y refaz. */
export function useUndoRedoShortcuts(undo: () => void, redo: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('[data-native-undo="true"]')
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);
}
