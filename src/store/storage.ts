import type { AppState } from "../types";

const KEY = "jt-app-v1";

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // quota exceeded or unavailable – silently ignore
  }
}

export function loadState(): Partial<AppState> | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
