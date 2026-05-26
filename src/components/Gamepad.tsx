/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Play, RefreshCcw } from 'lucide-react';
import { synth } from '../utils/synth';

interface GamepadProps {
  onDirectionPress: (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
  onActionPress: (action: 'A' | 'B') => void;
  gameLabel: string;
}

export function Gamepad({ onDirectionPress, onActionPress, gameLabel }: GamepadProps) {
  const handleDir = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    synth.playTic();
    onDirectionPress(dir);
  };

  const handleAction = (act: 'A' | 'B') => {
    if (act === 'A') {
      onActionPress('A');
    } else {
      synth.playTic();
      onActionPress('B');
    }
  };

  return (
    <div className="bg-black border border-white/10 rounded-none p-5 select-none relative overflow-hidden">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">
        {/* Left Side: Joystick D-Pad */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-mono font-black uppercase text-zinc-500 tracking-widest mb-3">
            FLUID DIRECTION DECK
          </span>
          <div className="relative w-36 h-36 bg-zinc-900 border border-white/10 p-2 flex items-center justify-center rounded-none">
            {/* Center Core Cap */}
            <div className="w-12 h-12 bg-black border border-white/10 flex items-center justify-center pointer-events-none z-10 rounded-none shadow-md">
              <div className="w-3.5 h-3.5 bg-red-600 animate-pulse" />
            </div>
 
            {/* UP button */}
            <button
              onClick={() => handleDir('UP')}
              className="absolute top-1.5 left-1/2 -translate-x-1/2 p-2 rounded-none bg-black hover:bg-white text-white hover:text-black border border-white/10 hover:border-white transition-all hover:scale-105 active:scale-90"
              title="Move Up"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
 
            {/* DOWN button */}
            <button
              onClick={() => handleDir('DOWN')}
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 p-2 rounded-none bg-black hover:bg-white text-white hover:text-black border border-white/10 hover:border-white transition-all hover:scale-105 active:scale-90"
              title="Move Down"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
 
            {/* LEFT button */}
            <button
              onClick={() => handleDir('LEFT')}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 p-2 rounded-none bg-black hover:bg-white text-white hover:text-black border border-white/10 hover:border-white transition-all hover:scale-105 active:scale-90"
              title="Move Left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
 
            {/* RIGHT button */}
            <button
              onClick={() => handleDir('RIGHT')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-none bg-black hover:bg-white text-white hover:text-black border border-white/10 hover:border-white transition-all hover:scale-105 active:scale-90"
              title="Move Right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
 
        {/* Center label describing game support */}
        <div className="flex-1 text-center hidden md:block border-x border-white/10 px-4">
          <div className="text-[10px] font-mono tracking-widest text-zinc-600 uppercase mb-1 font-bold">
            CONTROLS OVERVIEW
          </div>
          <p className="text-xs font-mono text-zinc-400 max-w-[200px] mx-auto text-center font-medium">
            Play using keyboard arrows and Spacebar, or click/tap virtual D-Pad and Buttons.
          </p>
          <div className="mt-2.5 inline-flex items-center gap-1.5 bg-zinc-900 border border-white/10 px-2.5 py-1 rounded-none text-[10px] font-mono text-white font-black italic uppercase">
            ACTIVE PORT: {gameLabel}
          </div>
        </div>
 
        {/* Right Side: Action Buttons */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-mono font-black uppercase text-zinc-500 tracking-widest mb-3">
            MECHANICAL CONTROLS
          </span>
          <div className="flex items-center gap-6">
            {/* Button B: Secondary / Reset / Pause */}
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={() => handleAction('B')}
                className="w-14 h-14 rounded-none bg-black border border-red-600/50 hover:bg-red-650 hover:text-white text-red-500 transition-all hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
                title="Button B (Reset)"
              >
                <RefreshCcw className="w-5 h-5" />
              </button>
              <span className="text-[9px] font-mono text-red-500 uppercase tracking-widest font-black italic">
                B: RESET
              </span>
            </div>
 
            {/* Button A: Main Trigger */}
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={() => handleAction('A')}
                className="w-16 h-16 rounded-none bg-white border border-white text-black hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
                title="Button A (Action)"
              >
                <Play className="w-6 h-6 fill-black ml-0.5" />
              </button>
              <span className="text-[9px] font-mono text-white uppercase tracking-widest font-black italic">
                A: ACTION
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
