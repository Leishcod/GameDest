import { CARD_CATALOG, DEFAULT_DECK_LIST } from "./cards";
import { GAME_CONSTANTS } from "./constants";

const STORAGE_KEY = "destlanes_decks_v1";

export interface SavedDecks {
  human: string[];
  ai: string[];
}

export function isDeckEligibleCard(cardId: string): boolean {
  const def = CARD_CATALOG[cardId];
  if (!def) return false;
  return def.tier === "STANDARD" && def.id !== "drone_token" && !def.nonDeckable;
}

export function sanitizeDeckList(list: unknown): string[] {
  if (!Array.isArray(list)) return [...DEFAULT_DECK_LIST];

  const counts: Record<string, number> = {};
  const clean: string[] = [];

  for (const item of list) {
    if (typeof item !== "string" || !isDeckEligibleCard(item)) continue;
    const prev = counts[item] ?? 0;
    if (prev >= GAME_CONSTANTS.MAX_COPIES_PER_CARD) continue;
    if (clean.length >= GAME_CONSTANTS.MAX_DECK_SIZE) break;
    counts[item] = prev + 1;
    clean.push(item);
  }

  if (clean.length < GAME_CONSTANTS.MIN_DECK_SIZE) {
    return [...DEFAULT_DECK_LIST];
  }
  return clean;
}

export function loadSavedDecks(): SavedDecks {
  if (typeof window === "undefined") {
    return { human: [...DEFAULT_DECK_LIST], ai: [...DEFAULT_DECK_LIST] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { human: [...DEFAULT_DECK_LIST], ai: [...DEFAULT_DECK_LIST] };
    }
    const parsed = JSON.parse(raw) as Partial<SavedDecks>;
    return {
      human: sanitizeDeckList(parsed.human),
      ai: sanitizeDeckList(parsed.ai),
    };
  } catch {
    return { human: [...DEFAULT_DECK_LIST], ai: [...DEFAULT_DECK_LIST] };
  }
}

export function saveDecksToStorage(decks: SavedDecks): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        human: sanitizeDeckList(decks.human),
        ai: sanitizeDeckList(decks.ai),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}
