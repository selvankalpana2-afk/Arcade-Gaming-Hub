/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Gamepad2, Coins, Clock, Trophy, Heart } from 'lucide-react';
import { synth } from '../utils/synth';

interface CabinetHeaderProps {
  currentMuteState: boolean;
  onMuteToggle: (muted: boolean) => void;
  credits: number;
  onAddCredit: () => void;
  highScore: number;
}

export function CabinetHeader({
  currentMuteState,
  onMuteToggle,
  credits,
  onAddCredit,
  highScore,
}: CabinetHeaderProps) {
  const [timeStr, setTimeStr] = useState('14:37:47');

  useEffect(() => {
    // Keep it synchronized with UTC timer or Local Timer
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toUTCString().replace(/.*(\d{2}:\d{2}:\d{2}).*/, '$1') + ' UTC'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleMuteToggleClick = () => {
    const nextState = !currentMuteState;
    synth.setMuted(nextState);
    onMuteToggle(nextState);
    if (!nextState) {
      synth.playPowerup();
    } else {
      synth.playTic();
    }
  };

  const handleInsertCoin = () => {
    synth.playCoin();
    onAddCredit();
  };

  return (
    <header className="relative w-full border-b border-white/10 bg-black py-4 px-6 select-none shrink-0">
      {/* Heavy stark white contrast top-border accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto">
        {/* Stark Hub Title Logo */}
        <div className="flex items-center gap-4">
          <div className="relative px-3 py-1.5 bg-red-600 border border-red-700 animate-pulse text-white font-black uppercase tracking-tighter italic text-sm">
            LIVE NOW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-black uppercase tracking-[0.25em] text-zinc-500">
                MODULE :: X-CORE
              </span>
              <span className="text-[9px] font-mono bg-white/10 border border-white/20 text-zinc-300 px-1.5 py-0.5 font-bold uppercase round-none">
                SYS::0x82A
              </span>
            </div>
            <h1 className="text-2xl font-black italic tracking-tighter text-white uppercase leading-none">
              ARCADE <span className="text-transparent border-text" style={{ WebkitTextStroke: '1px white' }}>LEAGUE</span>
            </h1>
          </div>
        </div>

        {/* Dashboard Panels */}
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5">
          {/* High Score Stats Panel */}
          <div className="flex items-center gap-3 bg-zinc-900 border border-white/10 rounded-sm px-4 py-2">
            <Trophy className="w-4 h-4 text-white" />
            <div className="leading-none">
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">
                CABINET RECORD
              </span>
              <span className="text-base font-black italic text-white tracking-wider">
                {highScore.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Credits Counter & Insert Coin Button */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-3 bg-zinc-900 border border-white/10 rounded-sm px-4 py-2">
              <Coins className="w-4 h-4 text-white" />
              <div className="leading-none">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block">
                  COIN CREDITS
                </span>
                <span className="text-sm font-black text-white italic">
                  {credits > 0 ? `${credits} CR` : 'FREE PLAY'}
                </span>
              </div>
            </div>

            <button
              onClick={handleInsertCoin}
              className="px-5 py-2 text-xs font-black uppercase tracking-widest rounded-none bg-white text-black hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-md flex items-center gap-1.5"
            >
              Insert Coin
            </button>
          </div>

          {/* Real-Time UTC Clock */}
          <div className="hidden sm:flex items-center gap-2.5 bg-zinc-900 border border-white/10 rounded-sm px-3.5 py-2">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs font-mono text-zinc-300 tracking-wide font-bold">
              {timeStr}
            </span>
          </div>

          {/* Sound Synthesizer Controller */}
          <button
            onClick={handleMuteToggleClick}
            className={`p-2.5 rounded-none border transition-all hover:scale-105 active:scale-95 cursor-pointer ${
              currentMuteState
                ? 'bg-zinc-950 border-red-600/50 text-red-500 hover:bg-zinc-900'
                : 'bg-zinc-900 border-white/15 text-white hover:border-white hover:text-white'
            }`}
            title={currentMuteState ? 'Unmute Synthesizer' : 'Mute Sound'}
          >
            {currentMuteState ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
