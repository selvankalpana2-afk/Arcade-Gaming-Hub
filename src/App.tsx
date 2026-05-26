/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameType, ScoreEntry } from './types';
import { CabinetHeader } from './components/CabinetHeader';
import { Leaderboard } from './components/Leaderboard';
import { Gamepad } from './components/Gamepad';
import { SnakeGame } from './components/SnakeGame';
import { MemoryGame } from './components/MemoryGame';
import { ShooterGame } from './components/ShooterGame';
import { synth } from './utils/synth';
import { Monitor, HelpCircle, Gamepad2, Info, ChevronRight, Award } from 'lucide-react';

const DEFAULT_SCORES: ScoreEntry[] = [
  { id: '1', game: 'SNAKE', player: 'SLV', score: 280, date: '2026-05-25' },
  { id: '2', game: 'SNAKE', player: 'GEM', score: 190, date: '2026-05-24' },
  { id: '3', game: 'SNAKE', player: 'CPU', score: 110, date: '2026-05-23' },
  { id: '4', game: 'MEMORY', player: 'TEC', score: 4400, date: '2026-05-25' },
  { id: '5', game: 'MEMORY', player: 'ARC', score: 3200, date: '2026-05-24' },
  { id: '6', game: 'SHOOTER', player: 'PLR', score: 850, date: '2026-05-26' },
  { id: '7', game: 'SHOOTER', player: 'ACE', score: 420, date: '2026-05-25' },
];

export default function App() {
  const [activeGame, setActiveGame] = useState<GameType>('SNAKE');
  const [credits, setCredits] = useState(3);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [currentMuteState, setCurrentMuteState] = useState(true);

  // Virtual Gamepad inputs states passed to active kids
  const [virtualDirection, setVirtualDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null>(null);
  const [virtualActionA, setVirtualActionA] = useState(false);
  const [actionTriggerCount, setActionTriggerCount] = useState(0);
  const [resetTriggerCount, setResetTriggerCount] = useState(0);

  // Load scores on start
  useEffect(() => {
    const raw = localStorage.getItem('arcade_cabinet_scores_v3');
    if (raw) {
      try {
        setScores(JSON.parse(raw));
      } catch (e) {
        setScores(DEFAULT_SCORES);
      }
    } else {
      localStorage.setItem('arcade_cabinet_scores_v3', JSON.stringify(DEFAULT_SCORES));
      setScores(DEFAULT_SCORES);
    }
  }, []);

  // Sync mute state on startup defaults
  useEffect(() => {
    synth.setMuted(currentMuteState);
  }, [currentMuteState]);

  const handleScoreSubmit = (scoreValue: number, playerInitials: string) => {
    const newEntry: ScoreEntry = {
      id: Date.now().toString(),
      game: activeGame,
      player: playerInitials || 'ARC',
      score: scoreValue,
      date: new Date().toISOString().split('T')[0] || '2026-05-26',
    };

    const nextScores = [newEntry, ...scores];
    setScores(nextScores);
    localStorage.setItem('arcade_cabinet_scores_v3', JSON.stringify(nextScores));
  };

  const handleClearScores = () => {
    const filtered = scores.filter((s) => s.game !== activeGame);
    setScores(filtered);
    localStorage.setItem('arcade_cabinet_scores_v3', JSON.stringify(filtered));
  };

  const handleAddCredit = () => {
    setCredits((prev) => prev + 1);
  };

  // Switch active games with dynamic arcade switch beep
  const handleGameSelect = (game: GameType) => {
    if (activeGame === game) return;
    synth.playTic();
    setActiveGame(game);
    // Flush any pending controller directional caches
    setVirtualDirection(null);
  };

  // Convert game directional buttons
  const handleDirectionPress = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    setVirtualDirection(dir);
    // Auto-wipe direction after pulse to prevent sticky inputs
    setTimeout(() => {
      setVirtualDirection((prev) => (prev === dir ? null : prev));
    }, 120);
  };

  const handleActionPress = (act: 'A' | 'B') => {
    if (act === 'A') {
      setVirtualActionA(true);
      setActionTriggerCount((prev) => prev + 1);
    } else {
      setResetTriggerCount((prev) => prev + 1);
    }
  };

  const currentHighScore = scores
    .filter((s) => s.game === activeGame)
    .reduce((max, s) => (s.score > max ? s.score : max), 0);

  const totalCabinetHighScore = scores.reduce((max, s) => (s.score > max ? s.score : max), 0);

  return (
    <div className="min-h-screen bg-black font-sans text-white flex flex-col antialiased relative selection:bg-white/20 selection:text-white">
      {/* Dynamic scanlines aesthetic behind app structure */}
      <div className="absolute inset-x-0 top-0 h-[600px] bg-gradient-to-b from-zinc-900/20 to-transparent pointer-events-none" />

      {/* Retro Header Panel */}
      <CabinetHeader
        currentMuteState={currentMuteState}
        onMuteToggle={setCurrentMuteState}
        credits={credits}
        onAddCredit={handleAddCredit}
        highScore={totalHighScoreForActive(scores, activeGame) || currentHighScore}
      />

      {/* Main Structural Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative select-none">
        {/* Left Side: Game Active Terminal Cabinet Frame (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Neon Selector Tabs - Redesigned to be stark and boxy */}
          <div className="flex flex-wrap items-center gap-2 bg-zinc-900/60 border border-white/10 rounded-none p-1.5 backdrop-blur-sm">
            <button
              id="game-tab-snake"
              onClick={() => handleGameSelect('SNAKE')}
              className={`flex-1 min-w-[120px] px-4 py-3 rounded-none font-mono text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 border cursor-pointer ${
                activeGame === 'SNAKE'
                  ? 'bg-white border-white text-black font-black italic tracking-tighter'
                  : 'bg-transparent border-transparent text-zinc-500 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <span className={`w-1.5 h-1.5 ${activeGame === 'SNAKE' ? 'bg-black' : 'bg-transparent'}`} />
              SNAKE CORE
            </button>

            <button
              id="game-tab-memory"
              onClick={() => handleGameSelect('MEMORY')}
              className={`flex-1 min-w-[120px] px-4 py-3 rounded-none font-mono text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 border cursor-pointer ${
                activeGame === 'MEMORY'
                  ? 'bg-white border-white text-black font-black italic tracking-tighter'
                  : 'bg-transparent border-transparent text-zinc-500 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <span className={`w-1.5 h-1.5 ${activeGame === 'MEMORY' ? 'bg-black' : 'bg-transparent'}`} />
              CYBER MATCH
            </button>

            <button
              id="game-tab-shooter"
              onClick={() => handleGameSelect('SHOOTER')}
              className={`flex-1 min-w-[120px] px-4 py-3 rounded-none font-mono text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 border cursor-pointer ${
                activeGame === 'SHOOTER'
                  ? 'bg-white border-white text-black font-black italic tracking-tighter'
                  : 'bg-transparent border-transparent text-zinc-500 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <span className={`w-1.5 h-1.5 ${activeGame === 'SHOOTER' ? 'bg-black' : 'bg-transparent'}`} />
              GRID INVADERS
            </button>
          </div>

          {/* Core Visual Arcade Screen (Brutalist stark container casing) */}
          <div className="relative border border-white/10 bg-black rounded-none p-4 sm:p-6 shadow-2xl flex flex-col items-center justify-center min-h-[400px] md:min-h-[460px] overflow-hidden group">
            {/* Monitor Glass Refraction Bezel lights */}
            <div className="absolute top-4 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-zinc-800/10 to-transparent pointer-events-none" />

            {/* Simulated Vintage CRT Scanlines layer */}
            <div className="crt-effect absolute inset-1.5 rounded-none pointer-events-none overflow-hidden" />

            {/* Inner display viewport housing standard router */}
            <div className="crt-bloom w-full h-full relative z-10 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGame}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="w-full flex justify-center items-center"
                >
                  {activeGame === 'SNAKE' && (
                    <SnakeGame
                      onScoreSubmit={handleScoreSubmit}
                      gameActive={activeGame === 'SNAKE'}
                      virtualDirection={virtualDirection}
                      resetTriggerCount={resetTriggerCount}
                    />
                  )}
                  {activeGame === 'MEMORY' && (
                    <MemoryGame
                      onScoreSubmit={handleScoreSubmit}
                      gameActive={activeGame === 'MEMORY'}
                      virtualDirection={virtualDirection}
                      onActionPress={handleActionPress}
                      actionTriggerCount={actionTriggerCount}
                      resetTriggerCount={resetTriggerCount}
                    />
                  )}
                  {activeGame === 'SHOOTER' && (
                    <ShooterGame
                      onScoreSubmit={handleScoreSubmit}
                      gameActive={activeGame === 'SHOOTER'}
                      virtualDirection={virtualDirection}
                      virtualActionA={virtualActionA}
                      onClearVirtualActionA={() => setVirtualActionA(false)}
                      resetTriggerCount={resetTriggerCount}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Interactive Gamepad Cabinet Controller Frame */}
          <Gamepad
            onDirectionPress={handleDirectionPress}
            onActionPress={handleActionPress}
            gameLabel={getGameLabel(activeGame)}
          />
        </div>

        {/* Right Side: Cabinet Specs, Info & High Score Tables (4 columns) */}
        <div className="lg:col-span-4 flex flex-col gap-6 text-zinc-400">
          {/* Game Selection / Desc Card */}
          <div className="bg-black border border-white/10 rounded-none p-5 relative overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
              <Info className="w-4 h-4 text-white" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white italic">
                Cabinet Manual
              </h2>
            </div>
            {activeGame === 'SNAKE' && (
              <div className="space-y-3.5">
                <h3 className="text-white text-base font-black uppercase italic tracking-tighter">
                  Synthwave Snake Rules
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  Steer using arrow keys or W,A,S,D. Secure high-density data dots to expand your buffer trail.
                </p>
                <div className="bg-zinc-900/40 p-3 border border-white/10 rounded-none space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Grid Dot:</span>
                    <span className="text-white font-bold">+10 points</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Glow Multiplier:</span>
                    <span className="text-white font-bold text-red-500">+50 points</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Obstacles:</span>
                    <span className="text-red-500 font-bold uppercase">Walls, Snake Tail</span>
                  </div>
                </div>
              </div>
            )}
            {activeGame === 'MEMORY' && (
              <div className="space-y-3.5">
                <h3 className="text-white text-base font-black uppercase italic tracking-tighter">
                  Memory Match Regulations
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  Select and match matching tech pairs to clean the mainframe sectors. Memory efficiency awards higher hacking parameters.
                </p>
                <div className="bg-zinc-900/40 p-3 border border-white/10 rounded-none space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Cards Matrix:</span>
                    <span className="text-white font-bold">16 Nodes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Baseline Score:</span>
                    <span className="text-white font-bold">5,000 pts limit</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Efficiency Bonus:</span>
                    <span className="text-red-500 font-bold uppercase">Fewest Moves & Seconds</span>
                  </div>
                </div>
              </div>
            )}
            {activeGame === 'SHOOTER' && (
              <div className="space-y-3.5">
                <h3 className="text-white text-base font-black uppercase italic tracking-tighter">
                  Grid Invaders Blueprint
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  Slide your photon core sideways. Eliminate descending grid waves before they violate the safety boundary line.
                </p>
                <div className="bg-zinc-900/40 p-3 border border-white/10 rounded-none space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Movement keys:</span>
                    <span className="text-white font-bold">Left/Right or A/D</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Firing Trigger:</span>
                    <span className="text-white font-bold">Spacebar</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Threat vectors:</span>
                    <span className="text-red-500 font-bold uppercase">Invaders hitting bottom</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Connected Live Scoreboard Card */}
          <Leaderboard
            scores={scores}
            activeGame={activeGame}
            onClearScores={handleClearScores}
          />
        </div>
      </main>

      {/* Humble visual footer accent */}
      <footer className="w-full text-center py-6 border-t border-white/10 mt-auto bg-black">
        <span className="text-[10px] font-mono text-zinc-600 tracking-[0.2em] font-black uppercase italic">
          ✦ ARCADE LEAGUE HUB :: SYSTEM CO-0x4525 :: READY ✦
        </span>
      </footer>
    </div>
  );
}

// Helpers for scoreboard statistics
function totalHighScoreForActive(scores: ScoreEntry[], activeGame: GameType): number {
  const filtered = scores.filter((s) => s.game === activeGame);
  if (filtered.length === 0) return 0;
  return Math.max(...filtered.map((s) => s.score));
}

function getGameLabel(type: GameType) {
  switch (type) {
    case 'SNAKE': return 'Synthwave Snake';
    case 'MEMORY': return 'Cyber Memory Match';
    case 'SHOOTER': return 'Cyber Grid Invaders';
  }
}
