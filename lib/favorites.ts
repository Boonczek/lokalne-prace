export const FAVORITES_STORAGE_KEY = "lokalne-prace-favorites";
export const FAVORITES_EVENT = "lokalne-prace-favorites";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readFavoriteIds(): string[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((value): value is string => typeof value === "string" && UUID_PATTERN.test(value));
  } catch {
    return [];
  }
}

export function writeFavoriteIds(ids: string[]): void {
  if (!canUseStorage()) {
    return;
  }

  const unique = [...new Set(ids.filter((id) => UUID_PATTERN.test(id)))];
  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(unique));
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function isFavoriteId(id: string): boolean {
  return readFavoriteIds().includes(id);
}

export function toggleFavoriteId(id: string): boolean {
  const current = readFavoriteIds();
  const exists = current.includes(id);
  writeFavoriteIds(exists ? current.filter((value) => value !== id) : [id, ...current]);
  return !exists;
}
