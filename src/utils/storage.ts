import {
  CallSheetData,
  CastMember,
  SceneItem,
  TimelineEntry,
  TimelineEntryType,
  TimelineFilter,
} from '../types/callSheet';

// === SECTION: Constants & Sample Data ===

export const STORAGE_KEY = 'film-call-sheet:v1';
export const SHARE_PARAM = 'sheet';

export const EMPTY_CALL_SHEET: CallSheetData = {
  shootDate: '',
  location: '',
  generalCallTime: '07:00',
  scenes: [],
  cast: [],
};

export const SAMPLE_CALL_SHEET: CallSheetData = {
  shootDate: '2026-12-18',
  location: 'Docklands Warehouse 4B, East Pier',
  generalCallTime: '06:30',
  cast: [
    {
      id: 'cast-1',
      actorName: 'Maya Lin',
      characterName: 'DET. VERA CHEN',
      callTime: '06:45',
    },
    {
      id: 'cast-2',
      actorName: 'Jonas Vance',
      characterName: 'MARCUS',
      callTime: '07:30',
    },
    {
      id: 'cast-3',
      actorName: 'Priya Nair',
      characterName: 'DR. KAPOOR',
      callTime: '11:15',
    },
  ],
  scenes: [
    {
      id: 'scene-1',
      sceneNumber: '12A',
      description: 'INT. WAREHOUSE CORRIDOR - DAY — Vera inspects lockbox',
      time: '08:00',
    },
    {
      id: 'scene-2',
      sceneNumber: '14',
      description: 'INT. LOADING BAY - DAY — Confrontation at container 9',
      time: '10:30',
    },
    {
      id: 'scene-3',
      sceneNumber: '19B',
      description: 'EXT. PIER WALKWAY - DUSK — Forensic handoff in rain',
      time: '16:15',
    },
  ],
};

// === SECTION: Timeline Merging, Sorting, and Filtering Logic ===

const ENTRY_TYPE_PRIORITY: Record<TimelineEntryType, number> = {
  general: 0,
  cast: 1,
  scene: 2,
};

/**
 * Converts a 24-hour HH:MM string to total minutes from midnight.
 * Invalid or missing times sort to the end via Infinity.
 */
export function timeToMinutes(time: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return Number.POSITIVE_INFINITY;
  }
  return hours * 60 + minutes;
}

/**
 * Sorts timeline entries in strict chronological order (HH:MM),
 * with deterministic tie-breaking for simultaneous times:
 * General Call -> Cast Call -> Scene, then natural title order.
 */
export function sortTimelineEntries(entries: TimelineEntry[]): TimelineEntry[] {
  return [...entries].sort((a, b) => {
    const timeDiff = timeToMinutes(a.time) - timeToMinutes(b.time);
    if (timeDiff !== 0) {
      return timeDiff;
    }

    const typeDiff = ENTRY_TYPE_PRIORITY[a.type] - ENTRY_TYPE_PRIORITY[b.type];
    if (typeDiff !== 0) {
      return typeDiff;
    }

    return a.title.localeCompare(b.title, undefined, { numeric: true });
  });
}

/**
 * Merges General Call, Cast Call Times, and Scenes into a unified chronological timeline.
 */
export function buildTimeline(sheet: CallSheetData): TimelineEntry[] {
  const entries: TimelineEntry[] = [];

  if (sheet.generalCallTime) {
    entries.push({
      id: 'general-call',
      time: sheet.generalCallTime,
      type: 'general',
      title: 'GENERAL CREW CALL',
      subtitle: sheet.location ? `Location: ${sheet.location}` : 'Basecamp / Set Ready',
    });
  }

  for (const member of sheet.cast) {
    entries.push({
      id: `cast-${member.id}`,
      sourceId: member.id,
      time: member.callTime,
      type: 'cast',
      title: member.characterName || member.actorName,
      subtitle: member.characterName ? `Actor: ${member.actorName}` : undefined,
    });
  }

  for (const scene of sheet.scenes) {
    entries.push({
      id: `scene-${scene.id}`,
      sourceId: scene.id,
      time: scene.time,
      type: 'scene',
      title: `SC ${scene.sceneNumber}`,
      subtitle: scene.description,
    });
  }

  return sortTimelineEntries(entries);
}

/**
 * Filters timeline entries by category while preserving chronological order.
 */
export function filterTimelineEntries(
  entries: TimelineEntry[],
  filter: TimelineFilter
): TimelineEntry[] {
  if (filter === 'all') {
    return entries;
  }
  return entries.filter((entry) => entry.type === filter);
}

// === SECTION: Validation & Normalization Helpers ===

function isValidScene(value: unknown): value is SceneItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.sceneNumber === 'string' &&
    typeof item.description === 'string' &&
    typeof item.time === 'string'
  );
}

function isValidCastMember(value: unknown): value is CastMember {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.actorName === 'string' &&
    typeof item.characterName === 'string' &&
    typeof item.callTime === 'string'
  );
}

export function isValidCallSheet(value: unknown): value is CallSheetData {
  if (!value || typeof value !== 'object') return false;
  const sheet = value as Record<string, unknown>;
  return (
    typeof sheet.shootDate === 'string' &&
    typeof sheet.location === 'string' &&
    typeof sheet.generalCallTime === 'string' &&
    Array.isArray(sheet.scenes) &&
    sheet.scenes.every(isValidScene) &&
    Array.isArray(sheet.cast) &&
    sheet.cast.every(isValidCastMember)
  );
}

// === SECTION: URL Base64 Serialization & Deserialization ===

/**
 * Encodes CallSheetData into a UTF-8 safe URL-friendly Base64 string.
 */
export function encodeSheetToBase64(sheet: CallSheetData): string {
  const json = JSON.stringify(sheet);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes a Base64 (URL-safe or standard) string back into validated CallSheetData.
 * Returns null if decoding or schema validation fails.
 */
export function decodeSheetFromBase64(encoded: string): CallSheetData | null {
  try {
    if (!encoded || typeof encoded !== 'string') {
      return null;
    }
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    return isValidCallSheet(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function buildShareUrl(sheet: CallSheetData, currentHref: string): string {
  const url = new URL(currentHref);
  url.searchParams.set(SHARE_PARAM, encodeSheetToBase64(sheet));
  return url.toString();
}

export function getSheetFromSearch(search: string): CallSheetData | null {
  const params = new URLSearchParams(search);
  const raw = params.get(SHARE_PARAM);
  if (!raw) {
    return null;
  }
  return decodeSheetFromBase64(raw);
}

// === SECTION: LocalStorage Persistence ===

export function saveCallSheet(sheet: CallSheetData): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

export function loadCallSheetFromStorage(): CallSheetData | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isValidCallSheet(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Hydrates initial state with priority:
 * 1. URL ?sheet= parameter
 * 2. localStorage saved sheet
 * 3. Pre-populated sample call sheet on first visit
 */
export function loadInitialCallSheet(): {
  sheet: CallSheetData;
  source: 'url' | 'storage' | 'sample';
} {
  if (typeof window !== 'undefined') {
    const fromUrl = getSheetFromSearch(window.location.search);
    if (fromUrl) {
      return { sheet: fromUrl, source: 'url' };
    }
  }

  const fromStorage = loadCallSheetFromStorage();
  if (fromStorage) {
    return { sheet: fromStorage, source: 'storage' };
  }

  return { sheet: SAMPLE_CALL_SHEET, source: 'sample' };
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
