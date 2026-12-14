import { CastMember, SceneItem } from '../types/callSheet';

// === SECTION: Parser Types & Sample Text ===

export type ParsedScene = Omit<SceneItem, 'id'>;
export type ParsedCastMember = Omit<CastMember, 'id'>;

export interface ParseResult {
  scenes: ParsedScene[];
  cast: ParsedCastMember[];
  unrecognizedLines: string[];
}

export const DEFAULT_PARSED_TIME = '09:00';

export const SAMPLE_IMPORT_TEXT = [
  'Sc 4A - 08:30 - INT. WAREHOUSE - Hero enters with flashlight',
  'Scene 12 | 2:00 PM | EXT. ROOFTOP - Final standoff',
  'Arjun (Inspector Dev) - 07:00',
  'Cast: Meera as Maya @ 7:30am',
  'Sc 15 - EXT. HARBOR - Rain sequence',
].join('\n');

// === SECTION: Time Normalization ===

/**
 * Normalizes a matched 12-hour or 24-hour timestamp string into strict 24-hour HH:MM.
 * Returns null if the string is not a valid timestamp.
 */
export function normalizeTimeTo24h(rawTime: string): string | null {
  const trimmed = rawTime.trim();

  // Match 12-hour format with AM/PM (e.g. "8:30 AM", "2:15pm", "7am", "12:00 PM")
  const twelveHourMatch = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(trimmed);
  if (twelveHourMatch) {
    const rawHour = Number(twelveHourMatch[1]);
    const rawMinute = twelveHourMatch[2] ? Number(twelveHourMatch[2]) : 0;
    const meridiem = twelveHourMatch[3].toLowerCase();

    if (rawHour < 1 || rawHour > 12 || rawMinute < 0 || rawMinute > 59) {
      return null;
    }

    let hour24 = rawHour % 12;
    if (meridiem === 'pm') {
      hour24 += 12;
    }

    return `${String(hour24).padStart(2, '0')}:${String(rawMinute).padStart(2, '0')}`;
  }

  // Match 24-hour format (e.g. "08:30", "8:30", "14:15")
  const twentyFourHourMatch = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (twentyFourHourMatch) {
    const hour = Number(twentyFourHourMatch[1]);
    const minute = Number(twentyFourHourMatch[2]);

    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      return null;
    }

    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  return null;
}

const TIME_VALUE_PATTERN =
  '\\b\\d{1,2}:\\d{2}\\s*(?:am|pm)?\\b|\\b\\d{1,2}\\s*(?:am|pm)\\b';
const TIME_TOKEN_REGEX = new RegExp(
  `(?:\\(\\s*(?:@\\s*)?(${TIME_VALUE_PATTERN})\\s*\\)|(?:@\\s*)?(${TIME_VALUE_PATTERN}))`,
  'i'
);

/**
 * Finds the first timestamp in a line, normalizes it to HH:MM (defaulting to 09:00),
 * and returns the remaining text with the timestamp and dangling separators removed.
 */
export function extractAndStripTime(input: string): { time: string; rest: string } {
  const match = TIME_TOKEN_REGEX.exec(input);
  const rawToken = match?.[1] ?? match?.[2];
  if (!match || match.index === undefined || !rawToken) {
    return {
      time: DEFAULT_PARSED_TIME,
      rest: input.trim(),
    };
  }

  const normalized = normalizeTimeTo24h(rawToken);
  if (!normalized) {
    return {
      time: DEFAULT_PARSED_TIME,
      rest: input.trim(),
    };
  }

  const before = input.slice(0, match.index).replace(/[\s\-–—|,:@]+$/g, '').trim();
  const after = input
    .slice(match.index + match[0].length)
    .replace(/^[\s\-–—|,:]+/g, '')
    .trim();

  let rest = '';
  if (before && after) {
    rest = `${before} - ${after}`;
  } else {
    rest = before || after;
  }

  return {
    time: normalized,
    rest: rest.trim(),
  };
}

// === SECTION: Scene Extraction ===

const SCENE_PREFIX_REGEX = /^(?:scene|sc\.?)\s*#?\s*([a-z0-9-]+)\b[\s\-–—|,:]*(.*)$/i;
const SLUGLINE_PREFIX_REGEX = /^(?:INT\.|EXT\.|INT\/EXT\.|I\/E\.)\s+/i;

/**
 * Attempts to parse a plain-text line into a structured Scene (sceneNumber, description, time).
 * Returns null if the line does not match a scene pattern.
 */
export function parseSceneLine(line: string): ParsedScene | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const prefixMatch = SCENE_PREFIX_REGEX.exec(trimmed);
  if (prefixMatch) {
    const sceneNumber = prefixMatch[1].toUpperCase();
    const body = prefixMatch[2] ?? '';
    const { time, rest } = extractAndStripTime(body);

    return {
      sceneNumber,
      description: rest || `Scene ${sceneNumber}`,
      time,
    };
  }

  if (SLUGLINE_PREFIX_REGEX.test(trimmed)) {
    const { time, rest } = extractAndStripTime(trimmed);
    return {
      sceneNumber: 'TBD',
      description: rest || trimmed,
      time,
    };
  }

  return null;
}

// === SECTION: Cast Extraction ===

const CAST_PREFIX_REGEX = /^(?:cast|actor)\s*[:\-–—|]\s*(.+)$/i;
const PAREN_CHARACTER_REGEX = /^(.+?)\s*\(([^()]+)\)\s*$/;
const AS_CHARACTER_REGEX = /^(.+?)\s+\bas\b\s+(.+)$/i;

/**
 * Attempts to parse a plain-text line into a structured CastMember
 * (actorName, characterName, callTime). Returns null if no cast pattern matches.
 */
export function parseCastLine(line: string): ParsedCastMember | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const prefixMatch = CAST_PREFIX_REGEX.exec(trimmed);
  const hasCastPrefix = Boolean(prefixMatch);
  const withoutPrefix = prefixMatch ? prefixMatch[1].trim() : trimmed;

  const { time, rest } = extractAndStripTime(withoutPrefix);
  if (!rest) return null;

  const parenMatch = PAREN_CHARACTER_REGEX.exec(rest);
  if (parenMatch) {
    const actorName = parenMatch[1].trim();
    const characterName = parenMatch[2].trim().toUpperCase();
    if (actorName && characterName) {
      return {
        actorName,
        characterName,
        callTime: time,
      };
    }
  }

  const asMatch = AS_CHARACTER_REGEX.exec(rest);
  if (asMatch) {
    const actorName = asMatch[1].trim();
    const characterName = asMatch[2].trim().toUpperCase();
    if (actorName && characterName) {
      return {
        actorName,
        characterName,
        callTime: time,
      };
    }
  }

  if (hasCastPrefix) {
    return {
      actorName: rest,
      characterName: rest.toUpperCase(),
      callTime: time,
    };
  }

  return null;
}

// === SECTION: Multi-Line Call Sheet Text Parser ===

/**
 * Parses multi-line plain text into structured scenes and cast members.
 */
export function parseCallSheetText(rawText: string): ParseResult {
  const scenes: ParsedScene[] = [];
  const cast: ParsedCastMember[] = [];
  const unrecognizedLines: string[] = [];

  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Scene extraction takes priority when a scene prefix or slugline is present
    const scene = parseSceneLine(line);
    if (scene) {
      scenes.push(scene);
      continue;
    }

    const castMember = parseCastLine(line);
    if (castMember) {
      cast.push(castMember);
      continue;
    }

    unrecognizedLines.push(line);
  }

  return { scenes, cast, unrecognizedLines };
}
