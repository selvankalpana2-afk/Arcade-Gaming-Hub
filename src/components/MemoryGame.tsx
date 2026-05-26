/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Shield, Zap, Flame, Database, Key, Terminal, Anchor, HelpCircle, RotateCcw, Play, Award } from 'lucide-react';
import { synth } from '../utils/synth';

interface MemoryGameProps {
  onScoreSubmit: (score: number, playerInitials: string) => void;
  gameActive: boolean;
  virtualDirection: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null;
  onActionPress: (action: 'A' | 'B') => void;
  actionTriggerCount: number;
  resetTriggerCount: number;
}

interface Card {
  id: number;
  iconName: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const ICONS_MAP: { [key: string]: React.ComponentType<any> } = {
  Cpu,
  Shield,
  Zap,
  Flame,
  Database,
  Key,
  Terminal,
  Anchor,
};

const ICON_NAMES = ['Cpu', 'Shield', 'Zap', 'Flame', 'Database', 'Key', 'Terminal', 'Anchor'];

export function MemoryGame({
  onScoreSubmit,
  gameActive,
  virtualDirection,
  onActionPress,
  actionTriggerCount,
  resetTriggerCount,
}: MemoryGameProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [initials, setInitials] = useState('AAA');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Generate randomized memory board
  const setupBoard = useCallback(() => {
    const list: Card[] = [];
    ICON_NAMES.forEach((name, index) => {
      // Add pairs
      list.push({ id: index * 2, iconName: name, isFlipped: false, isMatched: false });
      list.push({ id: index * 2 + 1, iconName: name, isFlipped: false, isMatched: false });
    });

    // Shuffle
    const shuffled = list
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);

    setCards(shuffled);
    setSelectedCards([]);
    setMoves(0);
    setSeconds(0);
    setIsGameOver(false);
    setHasSubmitted(false);
    setIsPlaying(true);
    synth.playPowerup();
  }, []);

  // Handle external reset
  useEffect(() => {
    if (resetTriggerCount > 0) {
      setupBoard();
    }
  }, [resetTriggerCount, setupBoard]);

  // Game timer
  useEffect(() => {
    if (!isPlaying || isGameOver) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isGameOver]);

  // Main Card Flip Handler
  const handleCardClick = (cardIndex: number) => {
    if (!isPlaying || isGameOver || selectedCards.length >= 2) return;
    const card = cards[cardIndex];
    if (card.isFlipped || card.isMatched) return;

    synth.playCardFlip();

    // Flip card
    const nextCards = [...cards];
    nextCards[cardIndex] = { ...card, isFlipped: true };
    setCards(nextCards);

    const nextSelected = [...selectedCards, cardIndex];
    setSelectedCards(nextSelected);

    // If two cards selected, check for match
    if (nextSelected.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = nextSelected;
      const cardA = cards[firstIdx];
      const cardB = cards[secondIdx];

      if (cardA.iconName === cardB.iconName) {
        // MATCH!
        setTimeout(() => {
          synth.playMatchSuccess();
          const matchedCards = nextCards.map((c, idx) => {
            if (idx === firstIdx || idx === secondIdx) {
              return { ...c, isMatched: true };
            }
            return c;
          });
          setCards(matchedCards);
          setSelectedCards([]);

          // Check if game complete
          const allMatched = matchedCards.every((c) => c.isMatched);
          if (allMatched) {
            handleVictory(matchedCards);
          }
        }, 500);
      } else {
        // MISMATCH
        setTimeout(() => {
          synth.playMatchError();
          const unflippedCards = nextCards.map((c, idx) => {
            if (idx === firstIdx || idx === secondIdx) {
              return { ...c, isFlipped: false };
            }
            return c;
          });
          setCards(unflippedCards);
          setSelectedCards([]);
        }, 1100);
      }
    }
  };

  const handleVictory = (finalCardsState: Card[]) => {
    setIsGameOver(true);
    setIsPlaying(false);

    // Calculate dynamic cyber hacking score
    // Baseline: 5000 points. Deduct 100 points per move above 8, deduct 10 points per second. Minimum: 200 points.
    const scoreVal = Math.max(200, 5000 - (moves * 125) - (seconds * 15));
    setFinalScore(scoreVal);
    synth.playGameOver();
  };

  const submitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initials.trim()) return;
    onScoreSubmit(finalScore, initials.substring(0, 3).toUpperCase());
    setHasSubmitted(true);
    synth.playPowerup();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full select-none text-white relative">
      <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-square rounded-none border border-white/15 bg-black p-1.5 flex flex-col overflow-hidden">
        {/* Status bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-red-600 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
              SYS::MEMORY_STATION
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">Tries:</span>
              <span className="text-white font-black italic">{moves}</span>
            </div>
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">Time:</span>
              <span className="text-white font-black">{seconds}S</span>
            </div>
          </div>
        </div>

        {/* Board container */}
        <div className="flex-1 relative bg-zinc-950 border border-white/5 rounded-none overflow-hidden flex items-center justify-center">
          {isPlaying && !isGameOver ? (
            <div className="grid grid-cols-4 gap-2.5 p-3 w-full h-full max-w-[380px] max-h-[380px]">
              {cards.map((card, index) => {
                const IconComp = ICONS_MAP[card.iconName] || HelpCircle;
                const showIcon = card.isFlipped || card.isMatched;

                return (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(index)}
                    className="relative w-full h-full aspect-square rounded-none cursor-pointer perspective-1000 outline-none group"
                    style={{ perspective: '1000px' }}
                  >
                    <motion.div
                      className="w-full h-full transition-all duration-500 transform-style-3d relative"
                      style={{ transformStyle: 'preserve-3d' }}
                      animate={{ rotateY: showIcon ? 180 : 0 }}
                    >
                      {/* CARD FRONT (FLIPPED - SHOWS ICON) */}
                      <div
                        className={`absolute inset-0 rounded-none border flex items-center justify-center backface-hidden shadow-lg ${
                          card.isMatched
                            ? 'bg-zinc-900 border-white text-white'
                            : 'bg-white border-white text-black'
                        }`}
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      >
                        <IconComp className={`w-6 h-6 sm:w-8 sm:h-8 ${card.isMatched ? 'animate-pulse' : ''}`} />
                      </div>

                      {/* CARD BACK (DEFAULT HIDDEN STATE) */}
                      <div
                        className="absolute inset-0 rounded-none bg-black border border-white/10 text-zinc-600 flex items-center justify-center backface-hidden hover:border-white hover:text-white transition-colors shadow-none"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <HelpCircle className="w-5 h-5 transition-transform group-hover:scale-110" />
                      </div>
                    </motion.div>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Welcome Screen */}
          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="p-3 bg-white text-black border border-white mb-4 rounded-none font-black italic uppercase tracking-tighter">
                SECURE
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-white italic">
                MEMORY MATRIX
              </h3>
              <p className="text-xs text-zinc-500 font-mono mt-1 mb-5 max-w-[230px]">
                Decrypt database sectors by aligning symmetric memory matrices in optimal moves.
              </p>
              <button
                onClick={setupBoard}
                className="px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-none font-black text-xs tracking-widest active:scale-95 transition-all shadow-md uppercase"
              >
                INITIALIZE HACK
              </button>
            </div>
          )}

          {/* Victory Ledger Entry */}
          {isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-5 text-center z-20">
              <span className="text-red-500 font-mono text-[9px] tracking-[0.25em] uppercase block mb-1 font-black">
                SECTOR DECRYPTION SECURED
              </span>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                HACK INTEGRATION READY
              </h3>

              <div className="grid grid-cols-2 gap-2 my-4 w-full max-w-[240px]">
                <div className="bg-zinc-900 border border-white/10 rounded-none py-2 px-1 text-center">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block mb-0.5 font-bold">SPEED</span>
                  <span className="text-sm font-black text-white italic">{seconds}S</span>
                </div>
                <div className="bg-zinc-900 border border-white/10 rounded-none py-2 px-1 text-center">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block mb-0.5 font-bold">MEM TRIES</span>
                  <span className="text-sm font-black text-white italic">{moves}</span>
                </div>
                <div className="bg-zinc-900 border border-white/10 rounded-none py-3 px-2 text-center col-span-2">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block mb-0.5 font-bold">COMPUTED LOG VAL</span>
                  <span className="text-xl font-black text-white italic">{Math.round(finalScore).toLocaleString()}</span>
                </div>
              </div>

              {!hasSubmitted ? (
                <form onSubmit={submitScore} className="w-full max-w-[200px] flex flex-col gap-2.5">
                  <label className="text-[9px] uppercase font-mono tracking-wider text-zinc-500 font-bold">
                    INPUT HOST LOG CREDENTIALS
                  </label>
                  <div className="flex gap-2 justify-center">
                    <input
                      type="text"
                      maxLength={3}
                      value={initials}
                      onChange={(e) => setInitials(e.target.value.toUpperCase())}
                      className="w-20 px-3 py-1.5 bg-zinc-950 border border-white/20 rounded-none font-mono font-black text-center text-sm outline-none focus:border-white select-text text-white uppercase"
                      placeholder="SLV"
                      required
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-white text-black font-black rounded-none font-mono text-xs flex items-center gap-1 hover:bg-zinc-200 transition-all uppercase"
                    >
                      <Award className="w-4 h-4" /> Save
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs font-mono text-emerald-400 mb-4 uppercase font-bold">
                  ✓ HACKER RANK REGISTERED
                </p>
              )}

              <button
                onClick={setupBoard}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2 bg-zinc-900 hover:bg-white hover:text-black border border-white/10 rounded-none text-[10px] font-black uppercase transition-all active:scale-95"
              >
                <RotateCcw className="w-4 h-4" /> REBOOT DECRYPT
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
