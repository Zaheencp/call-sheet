// === SECTION: Call Sheet Domain Types ===

export interface SceneItem {
  id: string;
  sceneNumber: string;
  description: string;
  /** 24-hour format HH:MM */
  time: string;
}

export interface CastMember {
  id: string;
  actorName: string;
  characterName: string;
  /** 24-hour format HH:MM */
  callTime: string;
}

export interface CallSheetData {
  /** ISO date string YYYY-MM-DD */
  shootDate: string;
  location: string;
  /** 24-hour format HH:MM */
  generalCallTime: string;
  scenes: SceneItem[];
  cast: CastMember[];
}

// === SECTION: Timeline & UI View Types ===

export type TimelineEntryType = 'general' | 'cast' | 'scene';

export type TimelineFilter = 'all' | 'cast' | 'scene';

export type ViewMode = 'edit' | 'crew';

export interface TimelineEntry {
  id: string;
  time: string;
  type: TimelineEntryType;
  title: string;
  subtitle?: string;
  /** Underlying item ID for scenes and cast members */
  sourceId?: string;
}
