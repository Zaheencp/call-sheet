import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Edit3,
  Eye,
  Printer,
  RotateCcw,
  Share2,
  Trash2,
} from 'lucide-react';
import { ShootHeaderForm } from './components/ShootHeaderForm';
import { ItemForms } from './components/ItemForms';
import { TextImportModal } from './components/TextImportModal';
import { TimelineView } from './components/TimelineView';
import { CallSheetData, TimelineFilter, ViewMode } from './types/callSheet';
import {
  buildShareUrl,
  buildTimeline,
  EMPTY_CALL_SHEET,
  filterTimelineEntries,
  generateId,
  loadInitialCallSheet,
  SAMPLE_CALL_SHEET,
  saveCallSheet,
  SHARE_PARAM,
} from './utils/storage';
import { ParsedCastMember, ParsedScene } from './utils/textParser';

// === SECTION: App Component ===

export function App() {
  // === SECTION: State Initialization & Persistence Hooks ===
  const [initialResult] = useState(() => loadInitialCallSheet());
  const [sheet, setSheet] = useState<CallSheetData>(initialResult.sheet);
  const [viewMode, setViewMode] = useState<ViewMode>('edit');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [hydratedFromUrl, setHydratedFromUrl] = useState(initialResult.source === 'url');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  useEffect(() => {
    saveCallSheet(sheet);
  }, [sheet]);

  // Clear ?sheet= query parameter after the user modifies data so refreshes keep local edits.
  const clearShareParamIfEdited = () => {
    if (!hydratedFromUrl || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (url.searchParams.has(SHARE_PARAM)) {
      url.searchParams.delete(SHARE_PARAM);
      window.history.replaceState({}, '', url.toString());
    }
    setHydratedFromUrl(false);
  };

  // === SECTION: Timeline Merging, Sorting, and Filtering Logic ===
  const fullTimeline = useMemo(() => buildTimeline(sheet), [sheet]);
  const visibleTimeline = useMemo(
    () => filterTimelineEntries(fullTimeline, timelineFilter),
    [fullTimeline, timelineFilter]
  );

  // === SECTION: Action Handlers (Edit, Share, Print, Sample/Clear) ===
  const handleUpdateHeader = (
    patch: Partial<Pick<CallSheetData, 'shootDate' | 'location' | 'generalCallTime'>>
  ) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({ ...prev, ...patch }));
  };

  const handleAddScene = (scene: {
    sceneNumber: string;
    description: string;
    time: string;
  }) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({
      ...prev,
      scenes: [...prev.scenes, { id: generateId('scene'), ...scene }],
    }));
  };

  const handleDeleteScene = (id: string) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }));
  };

  const handleAddCast = (member: {
    actorName: string;
    characterName: string;
    callTime: string;
  }) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({
      ...prev,
      cast: [...prev.cast, { id: generateId('cast'), ...member }],
    }));
  };

  const handleDeleteCast = (id: string) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }));
  };

  const handleBulkImport = (items: {
    scenes: ParsedScene[];
    cast: ParsedCastMember[];
  }) => {
    clearShareParamIfEdited();
    setSheet((prev) => ({
      ...prev,
      scenes: [
        ...prev.scenes,
        ...items.scenes.map((scene) => ({ id: generateId('scene'), ...scene })),
      ],
      cast: [
        ...prev.cast,
        ...items.cast.map((member) => ({ id: generateId('cast'), ...member })),
      ],
    }));
  };

  const handleLoadSample = () => {
    clearShareParamIfEdited();
    setSheet(SAMPLE_CALL_SHEET);
    setTimelineFilter('all');
  };

  const handleClearAll = () => {
    clearShareParamIfEdited();
    setSheet(EMPTY_CALL_SHEET);
    setTimelineFilter('all');
  };

  const handleShareLink = async () => {
    try {
      const shareUrl = buildShareUrl(sheet, window.location.href);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setShareFeedback('copied');
      window.setTimeout(() => setShareFeedback('idle'), 2500);
    } catch {
      setShareFeedback('error');
      window.setTimeout(() => setShareFeedback('idle'), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isCrewView = viewMode === 'crew';

  return (
    <div
      className={`min-h-screen ${
        isCrewView ? 'bg-white' : 'bg-slate-100'
      } text-slate-950 print:bg-white`}
    >
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-3 py-4 sm:px-4 sm:py-6 print:max-w-none print:p-0">
        {/* === SECTION: Toolbar Actions === */}
        <header className="flex flex-col gap-3 border border-slate-900 bg-white p-3 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                1st AD / Production
              </span>
              <h1 className="text-base font-bold tracking-tight text-slate-950">
                Call Sheet Builder
              </h1>
            </div>

            {/* Mode Toggle: Edit Mode vs Crew View */}
            <div
              role="group"
              aria-label="View mode"
              className="grid grid-cols-2 border border-slate-950 bg-slate-100"
            >
              <button
                type="button"
                onClick={() => setViewMode('edit')}
                aria-pressed={!isCrewView}
                className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  !isCrewView
                    ? 'bg-slate-950 text-white'
                    : 'bg-white text-slate-700 hover:text-slate-950'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Mode
              </button>
              <button
                type="button"
                onClick={() => setViewMode('crew')}
                aria-pressed={isCrewView}
                className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  isCrewView
                    ? 'bg-slate-950 text-white'
                    : 'bg-white text-slate-700 hover:text-slate-950'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Crew View
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={handleShareLink}
              className="flex min-h-10 flex-auto cursor-pointer items-center justify-center gap-1.5 border border-slate-950 bg-slate-950 px-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-slate-800"
            >
              {shareFeedback === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {shareFeedback === 'error' ? 'Copy Failed' : 'Share Link'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="flex min-h-10 flex-auto cursor-pointer items-center justify-center gap-1.5 border border-slate-900 bg-white px-3 text-xs font-bold uppercase tracking-wider text-slate-950 transition-colors hover:bg-slate-100"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Paste Scene List
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex min-h-10 flex-auto cursor-pointer items-center justify-center gap-1.5 border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-wider text-slate-900 transition-colors hover:border-slate-950"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / PDF
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="flex min-h-10 flex-auto cursor-pointer items-center justify-center gap-1.5 border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-wider text-slate-900 transition-colors hover:border-slate-950"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Load Sample
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className="flex min-h-10 flex-auto cursor-pointer items-center justify-center gap-1.5 border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-wider text-red-700 transition-colors hover:border-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear All
            </button>
          </div>
        </header>

        {/* Shoot Info Header */}
        <ShootHeaderForm
          shootDate={sheet.shootDate}
          location={sheet.location}
          generalCallTime={sheet.generalCallTime}
          sceneCount={sheet.scenes.length}
          castCount={sheet.cast.length}
          isCrewView={isCrewView}
          onUpdateHeader={handleUpdateHeader}
        />

        {/* Scene & Cast Creation Forms (Edit Mode Only) */}
        {!isCrewView && (
          <ItemForms onAddScene={handleAddScene} onAddCast={handleAddCast} />
        )}

        {/* Unified Chronological Call Sheet */}
        <TimelineView
          entries={visibleTimeline}
          totalCount={fullTimeline.length}
          castCount={sheet.cast.length}
          sceneCount={sheet.scenes.length}
          activeFilter={timelineFilter}
          isCrewView={isCrewView}
          onFilterChange={setTimelineFilter}
          onDeleteScene={handleDeleteScene}
          onDeleteCast={handleDeleteCast}
        />
      </main>

      <TextImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleBulkImport}
      />
    </div>
  );
}

export default App;
