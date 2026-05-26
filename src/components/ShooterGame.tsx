/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Award } from 'lucide-react';
import { synth } from '../utils/synth';

interface ShooterGameProps {
  onScoreSubmit: (score: number, playerInitials: string) => void;
  gameActive: boolean;
  virtualDirection: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null;
  virtualActionA: boolean;
  onClearVirtualActionA: () => void;
  resetTriggerCount: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface Laser {
  x: number;
  y: number;
  vy: number;
}

interface Invader {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  scoreVal: number;
}

export function ShooterGame({
  onScoreSubmit,
  gameActive,
  virtualDirection,
  virtualActionA,
  onClearVirtualActionA,
  resetTriggerCount,
}: ShooterGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // States for game loop
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [level, setLevel] = useState(1);
  const [initials, setInitials] = useState('AAA');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Game coordinates & variables (kept inside refs to run inside standard 60fps loop)
  const playerXRef = useRef(180);
  const playerSpeed = 8;
  const lasersRef = useRef<Laser[]>([]);
  const invadersRef = useRef<Invader[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const invaderDirectionRef = useRef(1); // 1 = right, -1 = left
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});

  const isPlayingRef = useRef(false);
  const scoreRef = useRef(0);

  // Reset core coordinates
  const setupGame = useCallback(() => {
    playerXRef.current = 180;
    lasersRef.current = [];
    particlesRef.current = [];
    invaderDirectionRef.current = 1;
    keysPressedRef.current = {};

    // Spawn classic arcade space invader block
    const invaders: Invader[] = [];
    const colors = ['#f43f5e', '#a855f7', '#06b6d4'];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        invaders.push({
          x: 40 + col * 45,
          y: 45 + row * 30,
          width: 25,
          height: 18,
          color: colors[row] || '#fff',
          scoreVal: (3 - row) * 10,
        });
      }
    }
    invadersRef.current = invaders;

    setScore(0);
    scoreRef.current = 0;
    setLevel(1);
    setIsGameOver(false);
    setHasSubmitted(false);
    setIsPlaying(true);
    isPlayingRef.current = true;

    synth.playPowerup();
  }, []);

  // External Action button trigger (Button A triggers laser)
  useEffect(() => {
    if (virtualActionA && isPlaying && !isGameOver) {
      fireLaser();
      onClearVirtualActionA();
    }
  }, [virtualActionA, isPlaying, isGameOver, onClearVirtualActionA]);

  // Handle external virtual joystick movement
  useEffect(() => {
    if (!virtualDirection || !isPlaying || isGameOver) return;
    if (virtualDirection === 'LEFT') {
      playerXRef.current = Math.max(10, playerXRef.current - 22);
    } else if (virtualDirection === 'RIGHT') {
      playerXRef.current = Math.min(360, playerXRef.current + 22);
    }
  }, [virtualDirection, isPlaying, isGameOver]);

  // Handle external system reset button
  useEffect(() => {
    if (resetTriggerCount > 0) {
      setupGame();
    }
  }, [resetTriggerCount, setupGame]);

  // Bind standard keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameActive) return;
      keysPressedRef.current[e.code] = true;

      // Arrow left/right or Space actions
      if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'Space' && isPlaying && !isGameOver) {
        fireLaser();
      } else if (e.code === 'Space' && !isPlaying && !isGameOver) {
        setupGame();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!gameActive) return;
      keysPressedRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameActive, isPlaying, isGameOver, setupGame]);

  const fireLaser = () => {
    // Only allow max 3 lasers concurrently
    if (lasersRef.current.length >= 3) return;
    synth.playLaser();
    lasersRef.current.push({
      x: playerXRef.current + 12, // center of ship
      y: 365,
      vy: -10,
    });
  };

  const spawnExplosion = (x: number, y: number, color: string) => {
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 1.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 20 + Math.floor(Math.random() * 20),
      });
    }
    synth.playExplosion();
  };

  // Level Up / Spawn faster waves
  const nextWave = () => {
    setLevel((prev) => prev + 1);
    const invaders: Invader[] = [];
    const colors = ['#f43f5e', '#a855f7', '#06b6d4'];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        invaders.push({
          x: 40 + col * 45,
          y: 40 + row * 30,
          width: 25,
          height: 18,
          color: colors[row] || '#fff',
          scoreVal: (3 - row) * 12 * level,
        });
      }
    }
    invadersRef.current = invaders;
    synth.playPowerup();
  };

  const handleGameOver = () => {
    setIsGameOver(true);
    setIsPlaying(false);
    isPlayingRef.current = false;
    synth.playGameOver();
  };

  // High-performance canvas paint loop running via requestAnimationFrame
  useEffect(() => {
    let animId: number;

    const paint = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(paint);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Clear Frame / Draw starry neon backgrounds
      ctx.fillStyle = '#09090b'; 
      ctx.fillRect(0, 0, 400, 400);

      // Simple grid wireframe lines
      ctx.strokeStyle = '#ffffff06';
      ctx.lineWidth = 1;
      for (let i = 0; i < 400; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 400);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(400, i);
        ctx.stroke();
      }

      // 2. Playable Game Updates (Only run if active and playing)
      if (isPlayingRef.current) {
        // A. Keyboard continuous horizontal movement updates
        if (keysPressedRef.current['ArrowLeft'] || keysPressedRef.current['KeyA']) {
          playerXRef.current = Math.max(10, playerXRef.current - playerSpeed);
        }
        if (keysPressedRef.current['ArrowRight'] || keysPressedRef.current['KeyD']) {
          playerXRef.current = Math.min(360, playerXRef.current + playerSpeed);
        }

        // B. Update Lasers
        const lasers = lasersRef.current;
        for (let i = lasers.length - 1; i >= 0; i--) {
          const l = lasers[i];
          l.y += l.vy;
          // Boundary cleanup
          if (l.y < 0) {
            lasers.splice(i, 1);
          }
        }

        // C. Update Invaders movement
        const invaders = invadersRef.current;
        let changeDir = false;
        const speedMultiplier = 1 + level * 0.25;

        invaders.forEach((inv) => {
          inv.x += 1.4 * invaderDirectionRef.current * speedMultiplier;
          if (inv.x > 365 || inv.x < 10) {
            changeDir = true;
          }
        });

        if (changeDir) {
          invaderDirectionRef.current *= -1;
          invaders.forEach((inv) => {
            inv.y += 12; // dropping down
            // Check bottom crash loss trigger
            if (inv.y >= 355) {
              handleGameOver();
            }
          });
        }

        // D. Laser invader collision checks
        for (let li = lasers.length - 1; li >= 0; li--) {
          const l = lasers[li];
          for (let ii = invaders.length - 1; ii >= 0; ii--) {
            const inv = invaders[ii];
            // Rect collision
            if (
              l.x >= inv.x &&
              l.x <= inv.x + inv.width &&
              l.y >= inv.y &&
              l.y <= inv.y + inv.height
            ) {
              // Hit!
              spawnExplosion(inv.x + inv.width / 2, inv.y + inv.height / 2, '#ffffff');
              scoreRef.current += inv.scoreVal;
              setScore(scoreRef.current);

              invaders.splice(ii, 1);
              lasers.splice(li, 1);
              break;
            }
          }
        }

        // If waves are absolutely demolished, spawn next wave
        if (invaders.length === 0) {
          nextWave();
        }
      }

      // 3. RENDER ALL ENTITIES
      // A. Player Spaceship Drawing
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(playerXRef.current + 12, 365); // Nose
      ctx.lineTo(playerXRef.current, 385); // Left back wing
      ctx.lineTo(playerXRef.current + 24, 385); // Right back wing
      ctx.closePath();
      ctx.fill();

      // Engine fire stream
      if (isPlayingRef.current) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(playerXRef.current + 12, 388 + Math.random() * 4, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // B. Lasers Drawing
      lasersRef.current.forEach((l) => {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(l.x - 1.5, l.y, 3, 12);
      });

      // C. Invaders Drawing
      invadersRef.current.forEach((inv) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(inv.x, inv.y, inv.width, inv.height);

        // Grid Eye Slots
        ctx.fillStyle = '#000000';
        ctx.fillRect(inv.x + 4, inv.y + 5, 3, 3);
        ctx.fillRect(inv.x + 18, inv.y + 5, 3, 3);
      });

      // D. Particles Update and Draw
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x, p.y, p.size, p.size);

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      // Keep animation firing
      animId = requestAnimationFrame(paint);
    };

    animId = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(animId);
  }, [level]);

  const submitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initials.trim()) return;
    onScoreSubmit(score, initials.substring(0, 3).toUpperCase());
    setHasSubmitted(true);
    synth.playPowerup();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full select-none text-white relative">
      <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-square rounded-none border border-white/15 bg-black p-1.5 flex flex-col overflow-hidden">
        {/* Statistics Floating Panel */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-red-600 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
              SYS::SHOOTER_WING
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">Points:</span>
              <span className="text-white font-black text-sm italic">{score}</span>
            </div>
            <div>
              <span className="text-zinc-500 text-[9px] uppercase mr-1">WAVE:</span>
              <span className="text-red-500 font-black">{level}</span>
            </div>
          </div>
        </div>

        {/* Board paint Canvas */}
        <div className="flex-1 relative bg-black border border-white/5 rounded-none overflow-hidden flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className="w-full h-full block"
          />

          {/* welcome overlay */}
          {!isPlaying && !isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="p-3 bg-white text-black border border-white mb-4 rounded-none font-black italic uppercase tracking-tighter">
                ACTIVE
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-white italic">
                GRID DEFENDER
              </h3>
              <p className="text-xs text-zinc-500 font-mono mt-1 mb-5 max-w-[230px]">
                Defend the core cyber framework. Annihilate invading virus code grids.
              </p>
              <button
                onClick={setupGame}
                className="px-6 py-3 bg-white text-black hover:bg-zinc-200 rounded-none font-black text-xs tracking-widest active:scale-95 transition-all shadow-md uppercase"
              >
                INITIALIZE DEFENSE
              </button>
            </div>
          )}

          {/* over overlay */}
          {isGameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-5 text-center z-10">
              <span className="text-red-500 font-mono text-[9px] tracking-[0.25em] uppercase block mb-1 font-black">
                CORE SHIELD COLLAPSED
              </span>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                WING DEFAMED
              </h3>

              <div className="my-4 bg-zinc-900 border border-white/10 rounded-none py-3.5 px-6 leading-none">
                <span className="text-[9px] font-mono text-zinc-500 block uppercase mb-1 font-bold">
                  SECTOR VIRUSES ERADICATED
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
                  ✓ LOG SAVED TO LEDGER
                </p>
              )}

              <button
                onClick={setupGame}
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
