import { initialResume } from "../data/initialResume";
import type { ProfilesStore, ResumeData, ResumeProfile } from "../types/resume";
import { createId, normalizeResume } from "./resume";

export const PROFILES_STORAGE_KEY = "cv_builder_profiles_v1";
export const LEGACY_STORAGE_KEY = "cv_builder_user_data_v2";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

type RawProfile = {
  id?: unknown;
  name?: unknown;
  updatedAt?: unknown;
  data?: unknown;
};

function parseStoredProfile(item: RawProfile): ResumeProfile | null {
  const data = normalizeResume(item?.data);
  if (!data) return null;
  const id = typeof item.id === "string" && item.id ? item.id : createId();
  const name =
    typeof item.name === "string" && item.name.trim()
      ? item.name.trim()
      : "Currículo";
  const updatedAt =
    typeof item.updatedAt === "number" && Number.isFinite(item.updatedAt)
      ? item.updatedAt
      : Date.now();
  return { id, name, updatedAt, data };
}

function tryLoadExistingStore(
  storage: StorageLike | null,
): ProfilesStore | null {
  try {
    const rawStore = storage?.getItem(PROFILES_STORAGE_KEY);
    if (!rawStore) return null;
    const parsed = JSON.parse(rawStore) as {
      activeId?: unknown;
      profiles?: unknown;
    };
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return null;
    }

    const profiles = (parsed.profiles as RawProfile[])
      .map(parseStoredProfile)
      .filter((p): p is ResumeProfile => p !== null);
    if (profiles.length === 0) return null;

    const activeId =
      typeof parsed.activeId === "string" &&
      profiles.some((p) => p.id === parsed.activeId)
        ? parsed.activeId
        : profiles[0].id;
    return { activeId, profiles };
  } catch (e) {
    console.warn("Erro ao carregar perfis do localStorage", e);
    return null;
  }
}

function tryLoadLegacyResume(storage: StorageLike | null): ResumeData {
  try {
    const legacy = storage?.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const normalized = normalizeResume(JSON.parse(legacy));
      if (normalized) return normalized;
    }
  } catch (e) {
    console.warn("Erro ao migrar currículo legado do localStorage", e);
  }
  return initialResume;
}

/**
 * Carrega os perfis salvos do localStorage, migrando automaticamente a chave
 * legada (`cv_builder_user_data_v2`) para o primeiro perfil "Principal".
 */
export function loadProfilesStore(
  storage: StorageLike | null = getDefaultStorage(),
): ProfilesStore {
  const existing = tryLoadExistingStore(storage);
  if (existing) return existing;

  const principal: ResumeProfile = {
    id: createId(),
    name: "Principal",
    updatedAt: Date.now(),
    data: tryLoadLegacyResume(storage),
  };
  return { activeId: principal.id, profiles: [principal] };
}

export function saveProfilesStore(
  store: ProfilesStore,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  storage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
}

export function getActiveProfile(store: ProfilesStore): ResumeProfile {
  return (
    store.profiles.find((p) => p.id === store.activeId) ?? store.profiles[0]
  );
}

export function updateActiveProfileData(
  store: ProfilesStore,
  data: ResumeData,
): ProfilesStore {
  const now = Date.now();
  return {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === store.activeId ? { ...p, data, updatedAt: now } : p,
    ),
  };
}

export function createProfile(
  store: ProfilesStore,
  name: string,
  data: ResumeData = initialResume,
): ProfilesStore {
  const trimmed = name.trim() || `Currículo ${store.profiles.length + 1}`;
  const created: ResumeProfile = {
    id: createId(),
    name: trimmed,
    updatedAt: Date.now(),
    data,
  };
  return {
    activeId: created.id,
    profiles: [...store.profiles, created],
  };
}

export function duplicateProfile(
  store: ProfilesStore,
  id: string,
): ProfilesStore {
  const source = store.profiles.find((p) => p.id === id);
  if (!source) return store;
  const clonedData =
    normalizeResume(structuredClone(source.data)) ?? source.data;
  return createProfile(store, `${source.name} (Cópia)`, clonedData);
}

export function renameProfile(
  store: ProfilesStore,
  id: string,
  name: string,
): ProfilesStore {
  const trimmed = name.trim();
  if (!trimmed) return store;
  return {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === id ? { ...p, name: trimmed, updatedAt: Date.now() } : p,
    ),
  };
}

export function deleteProfile(store: ProfilesStore, id: string): ProfilesStore {
  if (store.profiles.length <= 1) return store;
  const remaining = store.profiles.filter((p) => p.id !== id);
  if (remaining.length === store.profiles.length) return store;
  const nextActive = store.activeId === id ? remaining[0].id : store.activeId;
  return { activeId: nextActive, profiles: remaining };
}

export function switchProfile(store: ProfilesStore, id: string): ProfilesStore {
  if (!store.profiles.some((p) => p.id === id)) return store;
  return { ...store, activeId: id };
}
