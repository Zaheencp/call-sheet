import React from 'react';
import { Trash2 } from 'lucide-react';
import { TimelineEntry, TimelineEntryType, TimelineFilter } from '../types/callSheet';

// === SECTION: Timeline View Props & Badge Configuration ===

interface TimelineViewProps {
  entries: TimelineEntry[];
  totalCount: number;
  castCount: number;
  sceneCount: number;
  activeFilter: TimelineFilter;
  isCrewView: boolean;
  onFilterChange: (filter: TimelineFilter) => void;
  onDeleteScene: (id: string) => void;
  onDeleteCast: (id: string) => void;
}

const BADGE_STYLE: Record<TimelineEntryType, { label: string; className: string }> = {
  general: {
    label: 'CALL',
    className: 'border-slate-950 bg-slate-950 text-white print:bg-slate-950 print:text-white',
  },
  cast: {
    label: 'CAST',
    className: 'border-slate-400 bg-slate-100 text-slate-900',
  },
  scene: {
    label: 'SCENE',
    className: 'border-slate-900 bg-white text-slate-950',
  },
};

export const TimelineView: React.FC<TimelineViewProps> = ({
  entries,
  totalCount,
  castCount,
  sceneCount,
  activeFilter,
  isCrewView,
  onFilterChange,
  onDeleteScene,
  onDeleteCast,
}) => {
  const filterOptions: Array<{ key: TimelineFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: totalCount },
    { key: 'cast', label: 'Cast', count: castCount },
    { key: 'scene', label: 'Scenes', count: sceneCount },
  ];

  return (
    <section
      aria-label="Chronological Call Sheet"
      className={`border ${
        isCrewView ? 'border-2 border-slate-950' : 'border-slate-900'
      } bg-white`}
    >
      {/* === SECTION: Timeline Filter Bar === */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 bg-slate-50 px-4 py-2.5 print:bg-white">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-950">
            Schedule Timeline
          </h2>
          <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
            ({entries.length})
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter timeline entries"
          className="flex items-center gap-1 print:hidden"
        >
          {filterOptions.map((option) => {
            const isActive = activeFilter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => onFilterChange(option.key)}
                className={`min-h-8 cursor-pointer border px-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'border-slate-950 bg-slate-950 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-950 hover:text-slate-950'
                }`}
              >
                {option.label}{' '}
                <span className="font-mono tabular-nums opacity-80">{option.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* === SECTION: Chronological Timeline Row Rendering === */}
      {entries.length === 0 ? (
        <div className="px-4 py-10 text-center text-sm text-slate-500">
          No entries match the current schedule. Add scenes or cast members above, or load the
          sample call sheet.
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {entries.map((entry) => {
            const badge = BADGE_STYLE[entry.type];
            const canDelete =
              !isCrewView && entry.sourceId && (entry.type === 'cast' || entry.type === 'scene');
            const isGeneral = entry.type === 'general';

            return (
              <li
                key={entry.id}
                className={`flex items-stretch justify-between gap-3 px-4 py-3 ${
                  isGeneral ? 'bg-slate-50/80 print:bg-slate-100' : 'bg-white'
                }`}
              >
                {/* Time Column */}
                <div className="flex shrink-0 items-center border-r border-slate-200 pr-3 sm:pr-4">
                  <time
                    dateTime={entry.time}
                    className={`font-mono font-bold tabular-nums text-slate-950 ${
                      isCrewView ? 'text-lg sm:text-xl' : 'text-base'
                    }`}
                  >
                    {entry.time}
                  </time>
                </div>

                {/* Badge & Details Column */}
                <div className="min-w-0 flex-1 py-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span
                      className={`break-words font-bold tracking-tight text-slate-950 ${
                        isCrewView ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                      }`}
                    >
                      {entry.title}
                    </span>
                  </div>
                  {entry.subtitle && (
                    <p
                      className={`mt-1 break-words ${
                        isCrewView
                          ? 'text-sm font-medium text-slate-800'
                          : 'text-xs sm:text-sm text-slate-600'
                      }`}
                    >
                      {entry.subtitle}
                    </p>
                  )}
                </div>

                {/* Delete Action (Edit Mode Only) */}
                {canDelete && (
                  <div className="flex shrink-0 items-center print:hidden">
                    <button
                      type="button"
                      aria-label={`Delete ${entry.title}`}
                      onClick={() => {
                        if (!entry.sourceId) return;
                        if (entry.type === 'scene') {
                          onDeleteScene(entry.sourceId);
                        } else if (entry.type === 'cast') {
                          onDeleteCast(entry.sourceId);
                        }
                      }}
                      className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center border border-transparent text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
