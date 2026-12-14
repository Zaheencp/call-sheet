import React, { useState } from 'react';
import { Clapperboard, Plus, UserPlus } from 'lucide-react';
import { TimePicker24 } from './TimePicker24';

// === SECTION: Scene & Cast Creation Forms ===

interface ItemFormsProps {
  onAddScene: (scene: { sceneNumber: string; description: string; time: string }) => void;
  onAddCast: (member: { actorName: string; characterName: string; callTime: string }) => void;
}

export const ItemForms: React.FC<ItemFormsProps> = ({ onAddScene, onAddCast }) => {
  // === SECTION: Scene Form State ===
  const [sceneNumber, setSceneNumber] = useState('');
  const [sceneDescription, setSceneDescription] = useState('');
  const [sceneTime, setSceneTime] = useState('09:00');
  const [sceneError, setSceneError] = useState('');

  // === SECTION: Cast Form State ===
  const [actorName, setActorName] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [castCallTime, setCastCallTime] = useState('07:30');
  const [castError, setCastError] = useState('');

  const handleSceneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNumber = sceneNumber.trim();
    const trimmedDescription = sceneDescription.trim();

    if (!trimmedNumber || !trimmedDescription) {
      setSceneError('Enter both scene number and description.');
      return;
    }

    onAddScene({
      sceneNumber: trimmedNumber,
      description: trimmedDescription,
      time: sceneTime,
    });
    setSceneNumber('');
    setSceneDescription('');
    setSceneError('');
  };

  const handleCastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedActor = actorName.trim();
    const trimmedCharacter = characterName.trim();

    if (!trimmedActor || !trimmedCharacter) {
      setCastError('Enter both actor name and character name.');
      return;
    }

    onAddCast({
      actorName: trimmedActor,
      characterName: trimmedCharacter.toUpperCase(),
      callTime: castCallTime,
    });
    setActorName('');
    setCharacterName('');
    setCastError('');
  };

  return (
    <div className="grid grid-cols-1 gap-4 print:hidden sm:grid-cols-2">
      {/* === SECTION: Add Scene Form === */}
      <form
        onSubmit={handleSceneSubmit}
        noValidate
        className="flex flex-col justify-between border border-slate-300 bg-white p-4"
      >
        <div>
          <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-2">
            <Clapperboard className="h-4 w-4 text-slate-900" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Add Scene
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="scene-number"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
              >
                Scene #
              </label>
              <input
                id="scene-number"
                type="text"
                placeholder="e.g. 21A"
                value={sceneNumber}
                onChange={(e) => {
                  setSceneNumber(e.target.value);
                  if (sceneError) setSceneError('');
                }}
                className="min-h-11 w-full border border-slate-300 bg-white px-3 font-mono text-sm font-semibold text-slate-950 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
              />
            </div>

            <TimePicker24
              id="scene-time"
              label="Time (24h)"
              value={sceneTime}
              onChange={setSceneTime}
            />
          </div>

          <div className="mt-2.5 flex flex-col gap-1">
            <label
              htmlFor="scene-description"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
            >
              Short Description
            </label>
            <input
              id="scene-description"
              type="text"
              placeholder="INT. DINER - DAY — Booth briefing"
              value={sceneDescription}
              onChange={(e) => {
                setSceneDescription(e.target.value);
                if (sceneError) setSceneError('');
              }}
              className="min-h-11 w-full border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
            />
          </div>

          {sceneError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-700">
              {sceneError}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 border border-slate-950 bg-slate-950 px-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-slate-800 active:bg-slate-900"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Scene
        </button>
      </form>

      {/* === SECTION: Add Cast Form === */}
      <form
        onSubmit={handleCastSubmit}
        noValidate
        className="flex flex-col justify-between border border-slate-300 bg-white p-4"
      >
        <div>
          <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-2">
            <UserPlus className="h-4 w-4 text-slate-900" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900">
              Add Cast Member
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="character-name"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
              >
                Character
              </label>
              <input
                id="character-name"
                type="text"
                placeholder="e.g. ELENA"
                value={characterName}
                onChange={(e) => {
                  setCharacterName(e.target.value);
                  if (castError) setCastError('');
                }}
                className="min-h-11 w-full border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-950 placeholder:font-normal placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
              />
            </div>

            <TimePicker24
              id="cast-call-time"
              label="Call Time (24h)"
              value={castCallTime}
              onChange={setCastCallTime}
            />
          </div>

          <div className="mt-2.5 flex flex-col gap-1">
            <label
              htmlFor="actor-name"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
            >
              Actor Name
            </label>
            <input
              id="actor-name"
              type="text"
              placeholder="e.g. Jordan Reyes"
              value={actorName}
              onChange={(e) => {
                setActorName(e.target.value);
                if (castError) setCastError('');
              }}
              className="min-h-11 w-full border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
            />
          </div>

          {castError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-700">
              {castError}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 border border-slate-950 bg-white px-3 text-xs font-bold uppercase tracking-wider text-slate-950 transition-colors hover:bg-slate-100 active:bg-slate-200"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Cast
        </button>
      </form>
    </div>
  );
};
