/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class ArcadeSynth {
  private ctx: AudioContext | null = null;
  private muted: boolean = true;

  constructor() {
    this.muted = true; // start muted by default to respect user gesture policies
  }

  isMuted() {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted && !this.ctx) {
      this.initCtx();
    }
  }

  private initCtx() {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported in this browser.', e);
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, gainSequence: { time: number; val: number }[]) {
    if (this.muted) return;
    if (!this.ctx) this.initCtx();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      const now = this.ctx.currentTime;
      gainNode.gain.setValueAtTime(0, now);

      gainSequence.forEach((val) => {
        gainNode.gain.linearRampToValueAtTime(val.val, now + val.time);
      });

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.error('Tone generation failed', e);
    }
  }

  playCoin() {
    // Classic 2-tone retro coin sound
    const now = 0;
    setTimeout(() => {
      this.playTone(987.77, 'square', 0.25, [
        { time: 0.01, val: 0.1 },
        { time: 0.08, val: 0.1 },
        { time: 0.09, val: 0.0 },
      ]);
    }, 0);
    setTimeout(() => {
      this.playTone(1318.51, 'square', 0.25, [
        { time: 0.01, val: 0.15 },
        { time: 0.22, val: 0.1 },
        { time: 0.25, val: 0.0 },
      ]);
    }, 80);
  }

  playLaser() {
    // Pitch slide down laser
    if (this.muted) return;
    if (!this.ctx) this.initCtx();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sawtooth';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.16);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {
      console.error('Laser synth error', e);
    }
  }

  playExplosion() {
    // Low noise impact explosion
    if (this.muted) return;
    if (!this.ctx) this.initCtx();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    try {
      // Noise buffer or low sawtooth roll
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      osc.type = 'triangle';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.4);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      console.error('Explosion synth error', e);
    }
  }

  playMatchSuccess() {
    // Plink tone major arpeggio
    const scale = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    scale.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.15, [
          { time: 0.01, val: 0.12 },
          { time: 0.14, val: 0.0 },
        ]);
      }, idx * 60);
    });
  }

  playMatchError() {
    // Double buzz
    this.playTone(150, 'sawtooth', 0.15, [
      { time: 0.01, val: 0.15 },
      { time: 0.12, val: 0.0 },
    ]);
    setTimeout(() => {
      this.playTone(130, 'sawtooth', 0.15, [
        { time: 0.01, val: 0.15 },
        { time: 0.12, val: 0.0 },
      ]);
    }, 100);
  }

  playCardFlip() {
    this.playTone(330, 'sine', 0.08, [
      { time: 0.01, val: 0.05 },
      { time: 0.07, val: 0.0 },
    ]);
  }

  playGameOver() {
    // Desynchronized descending arpeggio
    const freqs = [523.25, 493.88, 440.00, 392.00, 349.23, 311.13, 261.63];
    freqs.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sawtooth', 0.25, [
          { time: 0.02, val: 0.15 },
          { time: 0.2, val: 0.05 },
          { time: 0.25, val: 0.0 },
        ]);
      }, idx * 120);
    });
  }

  playPowerup() {
    const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    freqs.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.18, [
          { time: 0.01, val: 0.12 },
          { time: 0.15, val: 0.02 },
          { time: 0.18, val: 0.0 },
        ]);
      }, idx * 45);
    });
  }

  playTic() {
    // Short select beep
    this.playTone(660, 'sine', 0.05, [
      { time: 0.01, val: 0.08 },
      { time: 0.04, val: 0.0 },
    ]);
  }
}

export const synth = new ArcadeSynth();
