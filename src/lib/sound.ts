/* Synthesized 2012 Xbox 360 Metro Console UI Sound Engine (Web Audio API) */

export type ConsoleSound = "pivot" | "focus" | "select" | "back" | "guide" | "achievement";

const STORAGE_KEY = "jonesy-sound-enabled";

class ConsoleSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;

  constructor() {
    this.enabled = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "false") this.enabled = false;
    } catch {
      // Ignore storage errors
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(sound: ConsoleSound): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (sound === "pivot") {
      // Crisp airy Metro slide whoosh + soft harmonic lift
      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(2.1, now);
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1750, now + 0.07);
      filter.frequency.exponentialRampToValueAtTime(680, now + 0.14);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);

      const tone = ctx.createOscillator();
      const toneGain = ctx.createGain();
      tone.type = "sine";
      tone.frequency.setValueAtTime(360, now);
      tone.frequency.exponentialRampToValueAtTime(560, now + 0.09);
      toneGain.gain.setValueAtTime(0.001, now);
      toneGain.gain.linearRampToValueAtTime(0.022, now + 0.02);
      toneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      tone.connect(toneGain).connect(ctx.destination);
      tone.start(now);
      tone.stop(now + 0.12);
      return;
    }

    if (sound === "focus") {
      // Short tactile Metro tile click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(820, now);
      osc.frequency.exponentialRampToValueAtTime(1040, now + 0.028);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
      return;
    }

    if (sound === "select") {
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.04;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.045, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.11);
      });
      return;
    }

    if (sound === "back") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(250, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
      return;
    }

    if (sound === "guide") {
      [440, 659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.035;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.036, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.17);
      });
      return;
    }

    if (sound === "achievement") {
      const notes = [
        { freq: 523.25, delay: 0, dur: 0.16 },
        { freq: 659.25, delay: 0.07, dur: 0.18 },
        { freq: 1046.5, delay: 0.14, dur: 0.36 },
      ];
      for (const note of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + note.delay;
        osc.frequency.setValueAtTime(note.freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.058, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + note.dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + note.dur + 0.02);
      }
    }
  }
}

export const consoleSound = new ConsoleSoundEngine();
