import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PARSED_TIME,
  normalizeTimeTo24h,
  parseCallSheetText,
  parseCastLine,
  parseSceneLine,
  SAMPLE_IMPORT_TEXT,
} from './textParser';

// === SECTION: Time Normalization Tests ===

describe('normalizeTimeTo24h', () => {
  it('converts 12-hour AM/PM timestamps to strict 24-hour HH:MM', () => {
    expect(normalizeTimeTo24h('8:30 AM')).toBe('08:30');
    expect(normalizeTimeTo24h('2:15pm')).toBe('14:15');
    expect(normalizeTimeTo24h('7am')).toBe('07:00');
    expect(normalizeTimeTo24h('12:00 PM')).toBe('12:00');
    expect(normalizeTimeTo24h('12:30 AM')).toBe('00:30');
  });

  it('normalizes 24-hour timestamps and rejects invalid times', () => {
    expect(normalizeTimeTo24h('08:30')).toBe('08:30');
    expect(normalizeTimeTo24h('8:05')).toBe('08:05');
    expect(normalizeTimeTo24h('14:15')).toBe('14:15');
    expect(normalizeTimeTo24h('25:00')).toBeNull();
    expect(normalizeTimeTo24h('13:00 PM')).toBeNull();
  });
});

// === SECTION: Scene Extraction Tests ===

describe('parseSceneLine', () => {
  it('extracts scene number, 24h time, and description across dash and pipe formats', () => {
    expect(parseSceneLine('Sc 4A - 08:30 - INT. WAREHOUSE - Hero enters')).toEqual({
      sceneNumber: '4A',
      time: '08:30',
      description: 'INT. WAREHOUSE - Hero enters',
    });

    expect(parseSceneLine('Scene 12 | 2:00 PM | EXT. ROOFTOP')).toEqual({
      sceneNumber: '12',
      time: '14:00',
      description: 'EXT. ROOFTOP',
    });
  });

  it('defaults to 09:00 when a scene line omits a timestamp', () => {
    expect(parseSceneLine('Sc 15 - EXT. HARBOR - Rain sequence')).toEqual({
      sceneNumber: '15',
      time: DEFAULT_PARSED_TIME,
      description: 'EXT. HARBOR - Rain sequence',
    });
  });
});

// === SECTION: Cast Extraction & Multi-Line Parser Tests ===

describe('parseCastLine & parseCallSheetText', () => {
  it('parses Actor (Character) and Actor as Character formats with normalized call times', () => {
    expect(parseCastLine('Arjun (Inspector Dev) - 07:00')).toEqual({
      actorName: 'Arjun',
      characterName: 'INSPECTOR DEV',
      callTime: '07:00',
    });

    expect(parseCastLine('Cast: Meera as Maya @ 7:30am')).toEqual({
      actorName: 'Meera',
      characterName: 'MAYA',
      callTime: '07:30',
    });

    expect(parseCastLine('Jonas Vance (Marcus)')).toEqual({
      actorName: 'Jonas Vance',
      characterName: 'MARCUS',
      callTime: DEFAULT_PARSED_TIME,
    });
  });

  it('parses mixed sample lines and tracks unrecognized lines cleanly', () => {
    const result = parseCallSheetText(`${SAMPLE_IMPORT_TEXT}\nBring spare batteries`);

    expect(result.scenes).toHaveLength(3);
    expect(result.cast).toHaveLength(2);
    expect(result.unrecognizedLines).toEqual(['Bring spare batteries']);
  });
});
