/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Award } from 'lucide-react';
import { synth } from '../utils/synth';

interface SnakeGameProps {
  onScoreSubmit: (score: number, playerInitials: string) => void;
  gameActive: boolean;
  virtualDirection: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null;
  resetTriggerCount: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SPEED = 140;
const SPEED_DECREMENT = 3; // speed up as they eat

export function SnakeGame({
  onScoreSubmit,
  gameActive,
  virtualDirection,
  resetTriggerCount,
}: SnakeGameProps) {
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [multiplier, setMultiplier] = useState<Position | null>(null);
  const [direction, setDirection] = useState<Direction>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [initials, setInitials] = useState('ARC');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const directionRef = useRef<Direction>('UP');
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to generate food away from snake bodies
  const getRandomPosition = useCallback((currentSnake: Position[]): Position => {
    while (true) {
      const pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const hit = currentSnake.some((segment) => segment.x === pos.x && segment.y === pos.y);
      if (!hit) return pos;
    }
  }, []);

  const resetGame = useCallback(() => {
    const initialSnake = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 },
    ];
    setSnake(initialSnake);
    setDirection('UP');
    directionRef.current = 'UP';
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setIsGameOver(false);
    setHasSubmitted(false);
    setIsPlaying(true);

    const firstFood = getRandomPosition(initialSnake);
    setFood(firstFood);
    setMultiplier(null);
    synth.playPowerup();
  }, [getRandomPosition]);

  // Handle external reset
  useEffect(() => {
    if (resetTriggerCount > 0) {
      resetGame();
    }
  }, [resetTriggerCount, resetGame]);

  // Handle virtual controller
  useEffect(() => {
    if (virtualDirection && isPlaying && !isGameOver) {
      handleDirectionChange(virtualDirection);
    }
  }, [virtualDirection, isPlaying, isGameOver]);

  const handleDirectionChange = (newDir: Direction) => {
    const opposites = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
    };
    if (opposites[newDir] !== directionRef.current) {
      setDirection(newDir);
      directionRef.current = newDir;
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameActive) return;

      if (e.key === ' ' && !isPlaying && !isGameOver) {
        resetGame();
        return;
      }

      let newDir: Direction | null = null;
      if (['ArrowUp', 'KeyW'].includes(e.key)) newDir = 'UP';
      else if (['ArrowDown', 'KeyS'].includes(e.key)) newDir = 'DOWN';
      else if (['ArrowLeft', 'KeyA'].includes(e.key)) newDir = 'LEFT';
      else if (['ArrowRight', 'KeyD'].includes(e.key)) newDir = 'RIGHT';

      if (newDir) {
        e.preventDefault();
        handleDirectionChange(newDir);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameActive, isPlaying, isGameOver, resetGame]);

  // Primary game loop
  useEffect(() => {
    if (!isPlaying || isGameOver) {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      return;
    }

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = { ...prevSnake[0] };
        const currentDir = directionRef.current;

        switch (currentDir) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Wall collision checking
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          handleGameOver();
          return prevSnake;
        }

        // Self collision checking
        const selfHit = prevSnake.some((seg) => seg.x === head.x && seg.y === head.y);
        if (selfHit) {
          handleGameOver();
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Eating food check
        const ateFood = head.x === food.x && head.y === food.y;
        const ateMultiplier = multiplier && head.x === multiplier.x && head.y === multiplier.y;

        if (ateFood) {
          synth.playCoin();
          setScore((prev) => prev + 10);
          setFood(getRandomPosition(newSnake));
          setSpeed((prev) => Math.max(70, prev - SPEED_DECREMENT));

          // Option to spawn multiplier glow on 25% chance
          if (Math.random() < 0.25 && !multiplier) {
            setMultiplier(getRandomPosition(newSnake));
          }
        } else if (ateMultiplier) {
          synth.playPowerup();
          setScore((prev) => prev + 50);
          setMultiplier(null);
        } else {
          newSnake.pop(); // normal movement
        }

        return newSnake;
      });
    };

    gameLoopRef.current = setInterval(moveSnake, speed);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, isGameOver, food, multiplier, speed, getRandomPosition]);

  const handleGameOver = () => {
    setIsGameOver(true);
    setIsPlaying(false);
    synth.playGameOver();
  };

  const submitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initials.trim()) return;
    onScoreSubmit(score, initials.substring(0, 3).toUpperCase());
    setHasSubmitted(true);
    synth.playPowerup();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full select-none text-white relative">
      {/* Brutalist Stark Screen Casing */}
      <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-square rounded-none border border-white/15 bg-black shadow-2xl p-1.5 flex flex-col overflow-hidden">
        {/* Statistics Floating Panel */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-red-600 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
              SYS::SNAKE_PORT
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">Points:</span>
              <span className="text-white font-black text-sm italic">{score}</span>
            </div>
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">Delay:</span>
              <span className="text-red-500 font-black">{speed}MS</span>
            </div>
          </div>
        </div>

        {/* Board Container */}
        <div className="flex-1 relative bg-zinc-950 border border-white/5 rounded-none overflow-hidden flex items-center justify-center">
          {/* Grid Render */}
          <div
            className="grid w-full h-full relative"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            }}
          >
            {/* Draw Food */}
            <div
              className="absolute w-[95%] h-[95%] rounded-none bg-white border border-black shadow-md"
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
              }}
            />

            {/* Draw Multiplier Coin */}
            {multiplier && (
              <div
                className="absolute w-[95%] h-[95%] rounded-none bg-red-600 border border-red-700 flex items-center justify-center text-[9px] font-black text-white"
                style={{
                  gridColumnStart: multiplier.x + 1,
                  gridRowStart: multiplier.y + 1,
                }}
              >
                M
              </div>
            )}

            {/* Draw Snake Segment */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${index}-${segment.x}-${segment.y}`}
                  style={{
                    gridColumnStart: segment.x + 1,
                    gridRowStart: segment.y + 1,
                  }}
                  className={`w-full h-full rounded-none transition-all duration-75 relative flex items-center justify-center ${
                    isHead
                      ? 'bg-white border border-black z-10'
                      : 'bg-zinc-800 border border-zinc-900'
                  }`}
                >
                  {isHead && (
                    <div className="flex items-center gap-1">
                      <div className="w-1 h-1 bg-black" />
                      <div className="w-1 h-1 bg-black" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* overlay for starts */}
          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="p-3 bg-white text-black border border-white mb-4 rounded-none font-black italic uppercase tracking-tighter">
                ACTIVE
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-white italic">
                SNAKE ENGINE
              </h3>
              <p className="text-xs text-zinc-500 font-mono mt-1 mb-5 max-w-[230px]">
                Collect binary modules. Avoid canvas boundaries and your own trail memory.
              </p>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-none font-black text-xs tracking-widest active:scale-95 transition-all shadow-md uppercase"
              >
                START ENGINE
              </button>
            </div>
          )}

          {/* Game Over Modal / Initials submit */}
          {isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-5 text-center z-20">
              <span className="text-red-500 font-mono text-[9px] tracking-[0.25em] uppercase block mb-1 font-black">
                CORE CRITICAL INTERCEPT
              </span>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                DRIVE OVERLOADED
              </h3>

              <div className="my-4 bg-zinc-900 border border-white/10 rounded-none py-3.5 px-6 leading-none">
                <span className="text-[9px] font-mono text-zinc-500 block uppercase mb-1 font-bold">
                  SNAKE LENGTH EXPANSION
                </span>
                <span className="text-3xl font-black text-white italic">{score}</span>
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
                      placeholder="AAA"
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
                  ✓ LOG SAVED TO LEDGER
                </p>
              )}

              <button
                onClick={resetGame}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2 bg-zinc-900 hover:bg-white hover:text-black border border-white/10 rounded-none text-[10px] font-black uppercase transition-all active:scale-95"
              >
                <RotateCcw className="w-4 h-4" /> REBOOT DRIVE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
