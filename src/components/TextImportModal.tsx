import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Sparkles, X } from 'lucide-react';
import {
  ParsedCastMember,
  ParsedScene,
  parseCallSheetText,
  SAMPLE_IMPORT_TEXT,
} from '../utils/textParser';

// === SECTION: Text Import Modal Component ===

interface TextImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: { scenes: ParsedScene[]; cast: ParsedCastMember[] }) => void;
}

export const TextImportModal: React.FC<TextImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [rawText, setRawText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const parsed = useMemo(() => parseCallSheetText(rawText), [rawText]);
  const totalDetected = parsed.scenes.length + parsed.cast.length;

  if (!isOpen) {
    return null;
  }

  const handleImport = () => {
    if (totalDetected === 0) return;
    onImport({ scenes: parsed.scenes, cast: parsed.cast });
    setRawText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4 print:hidden"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-modal-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col border-2 border-slate-950 bg-white text-slate-950"
      >
        {/* === SECTION: Modal Header === */}
        <div className="flex items-center justify-between border-b border-slate-900 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-950" aria-hidden="true" />
            <div>
              <h2
                id="import-modal-title"
                className="text-xs font-bold uppercase tracking-widest text-slate-950"
              >
                Paste Scene &amp; Cast List
              </h2>
              <p className="text-[11px] text-slate-500">
                100% client-side parser — no API keys required
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="flex min-h-10 min-w-10 cursor-pointer items-center justify-center border border-transparent text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* === SECTION: Plain-Text Input & Sample Trigger === */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="plain-text-import"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
            >
              One item per line
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_IMPORT_TEXT)}
              className="flex min-h-9 cursor-pointer items-center gap-1.5 border border-slate-900 bg-white px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-950 transition-colors hover:bg-slate-100"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Fill Sample Text
            </button>
          </div>

          <textarea
            id="plain-text-import"
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              'Sc 4A - 08:30 - INT. WAREHOUSE - Hero enters\nScene 12 | 2:00 PM | EXT. ROOFTOP\nArjun (Inspector Dev) - 07:00\nCast: Meera as Maya @ 7:30am'
            }
            className="w-full border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />

          {/* === SECTION: Live Parse Preview === */}
          <div className="border border-slate-300 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Detected Preview
              </span>
              <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums">
                <span className="border border-slate-900 bg-white px-2 py-0.5 text-slate-950">
                  {parsed.scenes.length} {parsed.scenes.length === 1 ? 'Scene' : 'Scenes'}
                </span>
                <span className="border border-slate-400 bg-slate-100 px-2 py-0.5 text-slate-900">
                  {parsed.cast.length} Cast
                </span>
                {parsed.unrecognizedLines.length > 0 && (
                  <span className="border border-amber-400 bg-amber-50 px-2 py-0.5 text-amber-900">
                    {parsed.unrecognizedLines.length} Skipped
                  </span>
                )}
              </div>
            </div>

            {totalDetected > 0 ? (
              <ul className="mt-2.5 max-h-40 divide-y divide-slate-200 overflow-y-auto border border-slate-200 bg-white">
                {parsed.cast.map((member, index) => (
                  <li
                    key={`preview-cast-${index}`}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono font-bold tabular-nums text-slate-950">
                      {member.callTime}
                    </span>
                    <span className="border border-slate-400 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                      CAST
                    </span>
                    <span className="truncate font-semibold text-slate-950">
                      {member.characterName}
                    </span>
                    <span className="truncate text-slate-500">({member.actorName})</span>
                  </li>
                ))}
                {parsed.scenes.map((scene, index) => (
                  <li
                    key={`preview-scene-${index}`}
                    className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono font-bold tabular-nums text-slate-950">
                      {scene.time}
                    </span>
                    <span className="border border-slate-900 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                      SCENE
                    </span>
                    <span className="font-mono font-bold text-slate-950">
                      SC {scene.sceneNumber}
                    </span>
                    <span className="truncate text-slate-600">{scene.description}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Paste scene or cast lines above (or click &ldquo;Fill Sample Text&rdquo;) to
                preview extracted entries.
              </p>
            )}
          </div>
        </div>

        {/* === SECTION: Modal Footer Actions === */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-900 bg-slate-50 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 cursor-pointer border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition-colors hover:border-slate-950 hover:text-slate-950"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={totalDetected === 0}
            onClick={handleImport}
            className="min-h-10 cursor-pointer border border-slate-950 bg-slate-950 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-400"
          >
            Import to Sheet ({totalDetected})
          </button>
        </div>
      </div>
    </div>
  );
};
