import React from 'react';
import { CAMPUS_VENUES, SKILLS, SPORTS, WINDOWS } from '../data/initialGames';
import { PlayWindow, SkillLevel, Sport } from '../types';

interface CreateGameViewProps {
  newSport: Sport;
  setNewSport: (val: Sport) => void;
  newSkill: SkillLevel;
  setNewSkill: (val: SkillLevel) => void;
  newWindow: PlayWindow;
  setNewWindow: (val: PlayWindow) => void;
  newDateTime: string;
  setNewDateTime: (val: string) => void;
  newLocation: string;
  setNewLocation: (val: string) => void;
  newTotalPlayers: number;
  setNewTotalPlayers: (val: number) => void;
  newNote: string;
  setNewNote: (val: string) => void;
  onCreateGame: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const TIME_SUGGESTIONS = [
  'Today, 5:30 PM (Evening)',
  'Tomorrow, 1:30 PM (Free Period)',
  'Saturday, 7:30 AM (Weekend)',
];

export const CreateGameView: React.FC<CreateGameViewProps> = ({
  newSport,
  setNewSport,
  newSkill,
  setNewSkill,
  newWindow,
  setNewWindow,
  newDateTime,
  setNewDateTime,
  newLocation,
  setNewLocation,
  newTotalPlayers,
  setNewTotalPlayers,
  newNote,
  setNewNote,
  onCreateGame,
  onCancel,
}) => {
  return (
    <section className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Host a Campus Match
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Set the sport, venue, and open roster slots. You will be added automatically as the first player.
        </p>
      </div>

      <form
        onSubmit={onCreateGame}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-2">Sport</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SPORTS.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => setNewSport(sport)}
                className={`py-2.5 px-3 text-sm font-medium rounded-lg border text-left transition-colors whitespace-nowrap ${
                  newSport === sport
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {sport}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">Skill Level</label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setNewSkill(skill)}
                  className={`flex-1 py-2 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    newSkill === skill
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">Play Window</label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {WINDOWS.map((win) => (
                <button
                  key={win}
                  type="button"
                  onClick={() => setNewWindow(win)}
                  className={`flex-1 py-2 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    newWindow === win
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {win}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="create-datetime" className="block text-sm font-medium text-slate-800 mb-1.5">
              Date &amp; Time
            </label>
            <input
              id="create-datetime"
              type="text"
              required
              value={newDateTime}
              onChange={(e) => setNewDateTime(e.target.value)}
              placeholder="e.g. Today, 5:30 PM"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TIME_SUGGESTIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNewDateTime(preset)}
                  className="text-xs text-slate-600 hover:text-emerald-700 underline decoration-slate-300 hover:decoration-emerald-500 underline-offset-2"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="create-players" className="block text-sm font-medium text-slate-800 mb-1.5">
              Total Players Needed
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setNewTotalPlayers(Math.max(2, newTotalPlayers - 1))}
                className="w-10 h-10 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                aria-label="Decrease player count"
              >
                -
              </button>
              <input
                id="create-players"
                type="number"
                min={2}
                max={22}
                value={newTotalPlayers}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    setNewTotalPlayers(Math.min(22, Math.max(2, val)));
                  }
                }}
                className="w-20 text-center py-2 border border-slate-300 rounded-lg font-mono tabular-nums text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => setNewTotalPlayers(Math.min(22, newTotalPlayers + 1))}
                className="w-10 h-10 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                aria-label="Increase player count"
              >
                +
              </button>
              <span className="text-xs text-slate-500 tabular-nums">
                {newTotalPlayers - 1} open spot{newTotalPlayers - 1 === 1 ? '' : 's'} for others
              </span>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="create-location" className="block text-sm font-medium text-slate-800 mb-1.5">
            Campus Location
          </label>
          <input
            id="create-location"
            type="text"
            required
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            placeholder="e.g. DGU Main Ground"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          />
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {CAMPUS_VENUES.map((venue) => (
              <button
                key={venue}
                type="button"
                onClick={() => setNewLocation(venue)}
                className={`text-xs transition-colors ${
                  newLocation === venue
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {venue}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="create-note" className="block text-sm font-medium text-slate-800 mb-1.5">
            Match Note (Equipment, Format, Rules)
          </label>
          <textarea
            id="create-note"
            rows={3}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="e.g. Bringing a match football and bibs. Looking for a quick 5v5 run."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Publish Match
          </button>
        </div>
      </form>
    </section>
  );
};
