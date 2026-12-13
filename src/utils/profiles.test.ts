import { describe, expect, it } from 'vitest'
import { initialResume } from '../data/initialResume'
import {
  LEGACY_STORAGE_KEY,
  PROFILES_STORAGE_KEY,
  createProfile,
  deleteProfile,
  duplicateProfile,
  getActiveProfile,
  loadProfilesStore,
  renameProfile,
  saveProfilesStore,
  switchProfile,
  updateActiveProfileData,
  type StorageLike,
} from './profiles'

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v)
    },
  }
}

describe('profiles store', () => {
  it('creates default "Principal" profile when storage is empty', () => {
    const store = loadProfilesStore(createMemoryStorage())
    expect(store.profiles).toHaveLength(1)
    expect(store.profiles[0]?.name).toBe('Principal')
    expect(store.activeId).toBe(store.profiles[0]?.id)
  })

  it('migrates legacy v2 resume into "Principal" profile', () => {
    const legacyResume = {
      ...initialResume,
      personalInfo: { ...initialResume.personalInfo, fullName: 'Maria Silva' },
    }
    const storage = createMemoryStorage({
      [LEGACY_STORAGE_KEY]: JSON.stringify(legacyResume),
    })

    const store = loadProfilesStore(storage)
    expect(store.profiles).toHaveLength(1)
    expect(store.profiles[0]?.name).toBe('Principal')
    expect(store.profiles[0]?.data.personalInfo.fullName).toBe('Maria Silva')
  })

  it('supports create, duplicate, rename, switch and save roundtrip', () => {
    const storage = createMemoryStorage()
    let store = loadProfilesStore(storage)
    const firstId = store.activeId

    store = createProfile(store, 'Full Stack EN')
    expect(store.profiles).toHaveLength(2)
    expect(getActiveProfile(store).name).toBe('Full Stack EN')

    store = updateActiveProfileData(store, {
      ...initialResume,
      personalInfo: { ...initialResume.personalInfo, fullName: 'John Doe' },
    })

    store = duplicateProfile(store, store.activeId)
    expect(store.profiles).toHaveLength(3)
    expect(getActiveProfile(store).name).toBe('Full Stack EN (Cópia)')
    expect(getActiveProfile(store).data.personalInfo.fullName).toBe('John Doe')

    store = renameProfile(store, firstId, 'Backend PT')
    expect(store.profiles.find((p) => p.id === firstId)?.name).toBe('Backend PT')

    store = switchProfile(store, firstId)
    expect(store.activeId).toBe(firstId)

    saveProfilesStore(store, storage)
    const reloaded = loadProfilesStore(storage)
    expect(reloaded.activeId).toBe(firstId)
    expect(reloaded.profiles.map((p) => p.name)).toEqual([
      'Backend PT',
      'Full Stack EN',
      'Full Stack EN (Cópia)',
    ])
    expect(storage.getItem(PROFILES_STORAGE_KEY)).toBeTruthy()
  })

  it('never deletes the last remaining profile and switches activeId when deleting active', () => {
    let store = loadProfilesStore(createMemoryStorage())
    const firstId = store.activeId

    // Cannot delete when only 1 profile exists
    expect(deleteProfile(store, firstId).profiles).toHaveLength(1)

    store = createProfile(store, 'Segundo')
    const secondId = store.activeId
    store = deleteProfile(store, secondId)

    expect(store.profiles).toHaveLength(1)
    expect(store.activeId).toBe(firstId)
  })
})
