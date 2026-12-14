import { describe, expect, it } from 'vitest';
import { CallSheetData } from '../types/callSheet';
import {
  buildShareUrl,
  buildTimeline,
  decodeSheetFromBase64,
  encodeSheetToBase64,
  filterTimelineEntries,
  getSheetFromSearch,
  timeToMinutes,
} from './storage';

// === SECTION: Chronological Sorting & Timeline Tests ===

describe('buildTimeline & chronological sorting', () => {
  it('sorts morning, midday, and afternoon/evening times in strict chronological order', () => {
    const sheet: CallSheetData = {
      shootDate: '2026-12-20',
      location: 'Stage 2',
      generalCallTime: '06:15',
      cast: [
        {
          id: 'c-late',
          actorName: 'Samira',
          characterName: 'NURSE',
          callTime: '18:05',
        },
        {
          id: 'c-morning',
          actorName: 'Liam',
          characterName: 'DETECTIVE',
          callTime: '08:30',
        },
      ],
      scenes: [
        {
          id: 's-afternoon',
          sceneNumber: '22',
          description: 'EXT. ROOFTOP - DUSK',
          time: '16:45',
        },
        {
          id: 's-midday',
          sceneNumber: '10',
          description: 'INT. LOBBY - DAY',
          time: '12:00',
        },
        {
          id: 's-morning',
          sceneNumber: '4A',
          description: 'INT. HALLWAY - DAY',
          time: '09:15',
        },
      ],
    };

    const timeline = buildTimeline(sheet);

    expect(timeline.map((entry) => entry.time)).toEqual([
      '06:15',
      '08:30',
      '09:15',
      '12:00',
      '16:45',
      '18:05',
    ]);
    expect(timeline.map((entry) => entry.type)).toEqual([
      'general',
      'cast',
      'scene',
      'scene',
      'scene',
      'cast',
    ]);
  });

  it('breaks ties deterministically for simultaneous call times (General -> Cast -> Scene)', () => {
    const sheet: CallSheetData = {
      shootDate: '2026-12-20',
      location: 'North Pier',
      generalCallTime: '07:00',
      cast: [
        {
          id: 'c2',
          actorName: 'Actor Two',
          characterName: 'ZARA',
          callTime: '07:00',
        },
        {
          id: 'c1',
          actorName: 'Actor One',
          characterName: 'ALEX',
          callTime: '07:00',
        },
      ],
      scenes: [
        {
          id: 's2',
          sceneNumber: '10',
          description: 'Opening wide shot',
          time: '07:00',
        },
        {
          id: 's1',
          sceneNumber: '2',
          description: 'Camera test',
          time: '07:00',
        },
      ],
    };

    const timeline = buildTimeline(sheet);

    expect(timeline.map((entry) => `${entry.type}:${entry.title}`)).toEqual([
      'general:GENERAL CREW CALL',
      'cast:ALEX',
      'cast:ZARA',
      'scene:SC 2',
      'scene:SC 10',
    ]);
  });

  it('filters timeline entries by category and handles invalid times gracefully', () => {
    expect(timeToMinutes('00:00')).toBe(0);
    expect(timeToMinutes('23:59')).toBe(1439);
    expect(timeToMinutes('25:00')).toBe(Number.POSITIVE_INFINITY);
    expect(timeToMinutes('invalid')).toBe(Number.POSITIVE_INFINITY);

    const sheet: CallSheetData = {
      shootDate: '2026-12-20',
      location: 'Studio B',
      generalCallTime: '07:00',
      cast: [
        { id: 'c1', actorName: 'Lee', characterName: 'LEAD', callTime: '07:30' },
      ],
      scenes: [
        { id: 's1', sceneNumber: '1', description: 'Intro', time: '08:00' },
      ],
    };

    const all = buildTimeline(sheet);
    expect(filterTimelineEntries(all, 'all')).toHaveLength(3);
    expect(filterTimelineEntries(all, 'cast').map((e) => e.id)).toEqual(['cast-c1']);
    expect(filterTimelineEntries(all, 'scene').map((e) => e.id)).toEqual(['scene-s1']);
  });
});

// === SECTION: URL Serialization & Deserialization Tests ===

describe('URL Base64 serialization & deserialization', () => {
  it('round-trips UTF-8 call sheet state through Base64 and ?sheet= URL query params', () => {
    const original: CallSheetData = {
      shootDate: '2026-12-22',
      location: 'Café Lumière — Rue Saint-Honoré',
      generalCallTime: '06:45',
      cast: [
        {
          id: 'c1',
          actorName: 'Élodie Laurent',
          characterName: 'CLAIRE',
          callTime: '07:15',
        },
      ],
      scenes: [
        {
          id: 's1',
          sceneNumber: '8B',
          description: 'INT. CAFÉ - MORNING — Espresso & dossier exchange',
          time: '08:30',
        },
      ],
    };

    const encoded = encodeSheetToBase64(original);
    expect(decodeSheetFromBase64(encoded)).toEqual(original);

    const shareUrl = buildShareUrl(original, 'https://example.com/call-sheet?foo=bar');
    const parsedUrl = new URL(shareUrl);
    expect(parsedUrl.searchParams.get('foo')).toBe('bar');
    expect(getSheetFromSearch(parsedUrl.search)).toEqual(original);
  });

  it('returns null for malformed Base64 or invalid call sheet payloads', () => {
    expect(decodeSheetFromBase64('')).toBeNull();
    expect(decodeSheetFromBase64('%%%not-valid-base64%%%')).toBeNull();

    const wrongShape = btoa(JSON.stringify({ hello: 'world' }));
    expect(decodeSheetFromBase64(wrongShape)).toBeNull();
    expect(getSheetFromSearch('?sheet=invalid_payload')).toBeNull();
  });
});
