import React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { CallSheetData } from '../types/callSheet';
import { TimePicker24 } from './TimePicker24';

// === SECTION: Shoot Header Component ===

interface ShootHeaderFormProps {
  shootDate: string;
  location: string;
  generalCallTime: string;
  sceneCount: number;
  castCount: number;
  isCrewView: boolean;
  onUpdateHeader: (
    patch: Partial<Pick<CallSheetData, 'shootDate' | 'location' | 'generalCallTime'>>
  ) => void;
}

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'TBD';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const ShootHeaderForm: React.FC<ShootHeaderFormProps> = ({
  shootDate,
  location,
  generalCallTime,
  sceneCount,
  castCount,
  isCrewView,
  onUpdateHeader,
}) => {
  return (
    <section aria-label="Shoot Information">
      {/* === SECTION: Read-Only Crew & Print Header === */}
      <div
        className={`${
          isCrewView ? 'block' : 'hidden print:block'
        } border-2 border-slate-950 bg-white p-4`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-950 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
              Production Call Sheet
            </p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              {formatDisplayDate(shootDate)}
            </h1>
          </div>
          <div className="border border-slate-950 bg-slate-950 px-3 py-1.5 text-right text-white print:bg-white print:text-slate-950">
            <span className="block text-[10px] font-semibold uppercase tracking-widest opacity-80">
              General Call
            </span>
            <span className="font-mono text-xl font-bold tabular-nums">
              {generalCallTime || '--:--'}
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2 sm:col-span-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-700" aria-hidden="true" />
            <span className="font-medium text-slate-950">
              {location.trim() || 'Location TBD'}
            </span>
          </div>
          <div className="flex items-center justify-start gap-3 font-mono text-xs font-semibold uppercase text-slate-700 sm:justify-end">
            <span>{castCount} Cast</span>
            <span aria-hidden="true">/</span>
            <span>{sceneCount} Scenes</span>
          </div>
        </div>
      </div>

      {/* === SECTION: Shoot Header Inputs === */}
      {!isCrewView && (
        <div className="border border-slate-900 bg-white p-4 print:hidden">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Shoot Info
            </h2>
            <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
              {castCount} Cast · {sceneCount} Scenes
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="flex flex-col gap-1 sm:col-span-5">
              <label
                htmlFor="shoot-date"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Shoot Date
              </label>
              <input
                id="shoot-date"
                type="date"
                value={shootDate}
                onChange={(e) => onUpdateHeader({ shootDate: e.target.value })}
                className="min-h-11 w-full border border-slate-300 bg-white px-3 font-mono text-sm font-medium text-slate-950 focus:border-slate-950 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <TimePicker24
                id="general-call"
                label="General Call (24h)"
                value={generalCallTime}
                onChange={(nextTime) => onUpdateHeader({ generalCallTime: nextTime })}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-4">
              <label
                htmlFor="shoot-location"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Location
              </label>
              <input
                id="shoot-location"
                type="text"
                placeholder="e.g. Studio Stage 3"
                value={location}
                onChange={(e) => onUpdateHeader({ location: e.target.value })}
                className="min-h-11 w-full border border-slate-300 bg-white px-3 text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
              />
            </div>
          </div>

          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              All times use 24-hour <span className="font-mono font-semibold">HH:MM</span> format
              and auto-sort chronologically below.
            </span>
          </p>
        </div>
      )}
    </section>
  );
};
