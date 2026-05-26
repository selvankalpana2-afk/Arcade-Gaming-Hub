/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Medal, Calendar, Trash2 } from 'lucide-react';
import { ScoreEntry, GameType } from '../types';
import { synth } from '../utils/synth';

interface LeaderboardProps {
  scores: ScoreEntry[];
  activeGame: GameType;
  onClearScores: () => void;
}

export function Leaderboard({ scores, activeGame, onClearScores }: LeaderboardProps) {
  // Filter and sort scores for the active game
  const activeScores = scores
    .filter((s) => s.game === activeGame)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const getGameLabel = (type: GameType) => {
    switch (type) {
      case 'SNAKE': return 'Synthwave Snake';
      case 'MEMORY': return 'Cyber Memory Match';
      case 'SHOOTER': return 'Cyber Grid Invaders';
    }
  };

  const getRankStyle = (index: number) => {
    switch (index) {
      case 0:
        return {
          bg: 'bg-white border-white text-black font-black italic',
          text: 'text-black',
          badge: '01',
        };
      case 1:
        return {
          bg: 'bg-zinc-900 border-white/20 text-white font-black italic',
          text: 'text-zinc-300',
          badge: '02',
        };
      case 2:
        return {
          bg: 'bg-zinc-900 border-white/10 text-zinc-400 font-medium italic',
          text: 'text-zinc-400',
          badge: '03',
        };
      default:
        return {
          bg: 'bg-zinc-950 border-white/5 text-zinc-500 font-mono',
          text: 'text-zinc-500',
          badge: `0${index + 1}`,
        };
    }
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear CABINET records for this game?')) {
      synth.playGameOver();
      onClearScores();
    } else {
      synth.playTic();
    }
  };

  return (
    <div className="bg-black border border-white/10 rounded-none p-5 select-none relative overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-white animate-pulse" />
          <h2 className="text-sm font-black uppercase tracking-widest text-white italic">
            Leaderboard
          </h2>
        </div>
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold">
          {getGameLabel(activeGame)}
        </span>
      </div>

      {activeScores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-none bg-zinc-900/10 border border-white/5">
          <Medal className="w-8 h-8 text-zinc-600 mb-2 stroke-[1.25]" />
          <p className="text-xs font-mono text-zinc-500 font-bold uppercase">NO RECORDS DETECTED</p>
          <span className="text-[10px] font-mono text-zinc-600 mt-1 uppercase">
            Score points to submit log
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          {activeScores.map((entry, index) => {
            const rank = getRankStyle(index);
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between p-3 rounded-none border transition-all hover:bg-zinc-900/50 ${rank.bg}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-none flex items-center justify-center font-black border text-xs ${rank.bg}`}>
                    {rank.badge}
                  </div>
                  <div>
                    <span className="text-sm font-black tracking-wide uppercase italic text-white">
                      {entry.player}
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1.5 ml-3 text-[10px] text-zinc-500 font-mono">
                      <Calendar className="w-2.5 h-2.5 pointer-events-none" />
                      {entry.date}
                    </span>
                  </div>
                </div>
                <div className="text-right leading-none">
                  <span className="text-sm font-black text-white italic tracking-wider">
                    {entry.score.toLocaleString()}
                  </span>
                  <span className="text-[8px] font-mono block text-zinc-500 mt-0.5 uppercase tracking-widest">
                    PTS
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats Action bar */}
      {scores.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-between items-center">
          <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider text-center sm:text-left">
            Records saved securely to browser localStorage
          </span>
          <button
            onClick={handleClear}
            className="p-1.5 text-white hover:bg-red-700 transition-colors rounded-none bg-red-600 border border-red-700 font-black text-[10px] uppercase flex items-center gap-1.5 select-none"
            title="Wipe data"
          >
            <Trash2 className="w-3 h-3" />
            Clear Data
          </button>
        </div>
      )}
    </div>
  );
}
