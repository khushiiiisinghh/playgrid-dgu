import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Users,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';
import { SportGame, UserAccount } from '../types';

interface GameCardProps {
  game: SportGame;
  currentUser: UserAccount;
  copiedGameId: string | null;
  onJoinOrLeave: (gameId: string) => void;
  onDeleteGame: (gameId: string) => void;
  onCopyInvite: (game: SportGame) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  currentUser,
  copiedGameId,
  onJoinOrLeave,
  onDeleteGame,
  onCopyInvite,
}) => {
  const [showRoster, setShowRoster] = useState(false);

  const isJoined = game.roster.some((p) => p.id === currentUser.id);
  const isHost = game.hostId === currentUser.id;
  const spotsLeft = Math.max(0, game.totalPlayers - game.roster.length);
  const fillPercent = Math.min(100, Math.round((game.roster.length / game.totalPlayers) * 100));
  const isAlmostFull = spotsLeft > 0 && spotsLeft <= 2;

  return (
    <article className="flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 transition-colors duration-150 hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="text-slate-900 font-semibold">{game.sport}</span>
              <span aria-hidden="true">·</span>
              <span>{game.skillLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{game.timeWindow}</span>
              {isHost && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-semibold">Hosted by you</span>
                </>
              )}
            </div>

            <h3 className="mt-2 font-display text-lg font-bold text-slate-900 tracking-tight truncate">
              {game.location}
            </h3>
          </div>

          <div className="text-right shrink-0">
            <div className="font-mono tabular-nums text-base font-semibold text-slate-900">
              {game.roster.length}/{game.totalPlayers}
            </div>
            <div
              className={`text-xs font-medium mt-0.5 tabular-nums ${
                spotsLeft === 0
                  ? 'text-slate-500'
                  : isAlmostFull
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {spotsLeft === 0
                ? 'Roster full'
                : spotsLeft === 1
                  ? '1 spot left'
                  : `${spotsLeft} spots left`}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{game.dateTimeLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Host: {game.hostName}</span>
          </div>
        </div>

        {game.note && (
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">{game.note}</p>
        )}

        <div className="mt-5">
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                spotsLeft === 0
                  ? 'bg-slate-400'
                  : isAlmostFull
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowRoster((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded"
          >
            <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span className="tabular-nums">
              {showRoster ? 'Hide' : 'View'} roster ({game.roster.length})
            </span>
            {showRoster ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {showRoster && (
            <ul className="mt-3 space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {game.roster.map((player, index) => (
                <li
                  key={player.id}
                  className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-b-0"
                >
                  <span className="text-slate-800 font-medium truncate">
                    <span className="font-mono tabular-nums text-slate-400 mr-2">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {player.name}
                    {player.id === currentUser.id ? ' (You)' : ''}
                  </span>
                  <span className="text-slate-500 shrink-0 ml-2">{player.skill}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onJoinOrLeave(game.id)}
            disabled={!isJoined && spotsLeft === 0}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              isJoined
                ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                : spotsLeft === 0
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isJoined ? 'Leave Match' : spotsLeft === 0 ? 'Match Full' : 'Join Match'}
          </button>

          {isHost && (
            <button
              type="button"
              onClick={() => onDeleteGame(game.id)}
              title="Cancel this match"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onCopyInvite(game)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          {copiedGameId === game.id ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Copy Invite</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
