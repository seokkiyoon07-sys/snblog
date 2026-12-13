'use client';

const STORAGE_KEY = 'snblog_math_concept_progress_v1';

export interface ConceptProgressStore {
  checked: Record<string, string[]>;
  lastVisited?: {
    slug: string;
    visitedAt: number;
  };
}

const EMPTY_STORE: ConceptProgressStore = { checked: {} };

export function readConceptProgress(): ConceptProgressStore {
  if (typeof window === 'undefined') return EMPTY_STORE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as Partial<ConceptProgressStore>;
    return {
      checked:
        parsed.checked && typeof parsed.checked === 'object'
          ? parsed.checked
          : {},
      lastVisited: parsed.lastVisited,
    };
  } catch {
    return EMPTY_STORE;
  }
}

function writeConceptProgress(store: ConceptProgressStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function getCheckedSections(slug: string): Record<string, boolean> {
  const store = readConceptProgress();
  const ids = store.checked[slug] ?? [];
  const map: Record<string, boolean> = {};
  for (const id of ids) map[id] = true;
  return map;
}

export function saveCheckedSections(
  slug: string,
  checkedMap: Record<string, boolean>
): void {
  const store = readConceptProgress();
  const ids = Object.entries(checkedMap)
    .filter(([, value]) => Boolean(value))
    .map(([id]) => id);
  if (ids.length > 0) {
    store.checked[slug] = ids;
  } else {
    delete store.checked[slug];
  }
  writeConceptProgress(store);
}

export function markConceptVisited(slug: string): void {
  const store = readConceptProgress();
  store.lastVisited = { slug, visitedAt: Date.now() };
  writeConceptProgress(store);
}
