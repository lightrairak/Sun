import { AudioSourceType, RepeatCount, SynthTimbre } from './customAudioStore';

// Polyphonic Web Audio API Music Box, Custom Melody Sequencer & Custom Audio Player
// Supports per-scene audio switching and exact play-count limits (1x, 2x, 3x, 5x, or loop)

const NOTE_FREQS: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

interface MelodyEvent {
  note: string;
  chord?: string[];
  beats: number;
}

const BIRTHDAY_MELODY: MelodyEvent[] = [
  { note: 'C4', beats: 0.75 },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', chord: ['F4', 'A4'], beats: 1 },
  { note: 'C4', beats: 1 },
  { note: 'F4', chord: ['A4', 'C5'], beats: 1 },
  { note: 'E4', chord: ['G4', 'C5'], beats: 2 },

  { note: 'C4', beats: 0.75 },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', chord: ['G4', 'Bb4'], beats: 1 },
  { note: 'C4', beats: 1 },
  { note: 'G4', chord: ['Bb4', 'C5'], beats: 1 },
  { note: 'F4', chord: ['A4', 'C5'], beats: 2 },

  { note: 'C4', beats: 0.75 },
  { note: 'C4', beats: 0.25 },
  { note: 'C5', chord: ['F4', 'A4'], beats: 1 },
  { note: 'A4', beats: 1 },
  { note: 'F4', chord: ['Bb4', 'D5'], beats: 1 },
  { note: 'E4', beats: 1 },
  { note: 'D4', chord: ['G4', 'Bb4'], beats: 1.5 },

  { note: 'Bb4', beats: 0.75 },
  { note: 'Bb4', beats: 0.25 },
  { note: 'A4', chord: ['F4', 'C5'], beats: 1 },
  { note: 'F4', beats: 1 },
  { note: 'G4', chord: ['E4', 'C5'], beats: 1 },
  { note: 'F4', chord: ['A4', 'C5'], beats: 2.5 },

  { note: 'A4', chord: ['F4', 'C5'], beats: 1 },
  { note: 'C5', beats: 1 },
  { note: 'F5', chord: ['A4', 'D5'], beats: 1.5 },
  { note: 'D5', beats: 0.5 },
  { note: 'C5', chord: ['F4', 'A4'], beats: 1 },
  { note: 'A4', beats: 1 },
  { note: 'G4', chord: ['Bb4', 'D5'], beats: 1.5 },
  { note: 'Bb4', beats: 0.5 },
  { note: 'A4', chord: ['F4', 'C5'], beats: 1 },
  { note: 'G4', chord: ['E4', 'Bb4'], beats: 1 },
  { note: 'F4', chord: ['A4', 'C5'], beats: 2.5 },
];

export interface PlaybackStatus {
  isPlaying: boolean;
  completedPlays: number;
  repeatCount: RepeatCount;
  source: AudioSourceType;
}

class MusicBoxController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private stepIndex = 0;
  private customStepIndex = 0;
  private timerId: number | null = null;

  private source: AudioSourceType = 'birthday';
  private repeatCount: RepeatCount = 'loop';
  private completedPlays = 0;

  private timbre: SynthTimbre = 'musicbox';
  private bpm = 120;
  private customGrid: string[][] = [];

  private stepListeners = new Set<(step: number) => void>();
  private statusListeners = new Set<(status: PlaybackStatus) => void>();

  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;
  private celebrationAudioEl: HTMLAudioElement | null = null;
  private celebrationUrl: string | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playSynthTone(freq: number, startTime: number, duration: number, volume = 0.22, timbreOverride?: SynthTimbre) {
    if (!this.ctx || !this.masterGain) return;
    const activeTimbre = timbreOverride ?? this.timbre;

    if (activeTimbre === 'piano') {
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 2, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, startTime);
      filter.frequency.exponentialRampToValueAtTime(550, startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume * 0.95, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration * 1.15);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.2;

      osc.connect(filter);
      sub.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      sub.start(startTime);
      osc.stop(startTime + duration * 1.2 + 0.05);
      sub.stop(startTime + duration * 1.2 + 0.05);
      return;
    }

    if (activeTimbre === 'bell') {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      const overGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 3, startTime);

      oscGain.gain.setValueAtTime(0.0001, startTime);
      oscGain.gain.exponentialRampToValueAtTime(volume * 0.9, startTime + 0.008);
      oscGain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration * 1.3);

      overGain.gain.setValueAtTime(0.0001, startTime);
      overGain.gain.exponentialRampToValueAtTime(volume * 0.16, startTime + 0.006);
      overGain.gain.exponentialRampToValueAtTime(0.0004, startTime + duration * 0.45);

      osc.connect(oscGain);
      overtone.connect(overGain);
      oscGain.connect(this.masterGain);
      overGain.connect(this.masterGain);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + duration * 1.35);
      overtone.stop(startTime + duration * 0.5);
      return;
    }

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    oscGain.gain.setValueAtTime(0.0001, startTime);
    oscGain.gain.exponentialRampToValueAtTime(volume, startTime + 0.018);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);

    const shimmer = this.ctx.createOscillator();
    const shimmerGain = this.ctx.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, startTime);

    shimmerGain.gain.setValueAtTime(0.0001, startTime);
    shimmerGain.gain.exponentialRampToValueAtTime(volume * 0.22, startTime + 0.01);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration * 0.55);

    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.masterGain);
    shimmer.start(startTime);
    shimmer.stop(startTime + duration * 0.6);
  }

  private notifyStep(step: number) {
    this.stepListeners.forEach((cb) => cb(step));
  }

  private notifyStatus() {
    const status: PlaybackStatus = {
      isPlaying: this.isPlaying && !this.isMuted,
      completedPlays: this.completedPlays,
      repeatCount: this.repeatCount,
      source: this.source,
    };
    this.statusListeners.forEach((cb) => cb(status));
  }

  public subscribeStep(cb: (step: number) => void) {
    this.stepListeners.add(cb);
    return () => {
      this.stepListeners.delete(cb);
    };
  }

  public subscribeStatus(cb: (status: PlaybackStatus) => void) {
    this.statusListeners.add(cb);
    cb({
      isPlaying: this.isPlaying && !this.isMuted,
      completedPlays: this.completedPlays,
      repeatCount: this.repeatCount,
      source: this.source,
    });
    return () => {
      this.statusListeners.delete(cb);
    };
  }

  private finishOnePlayCycle(): boolean {
    this.completedPlays += 1;
    this.notifyStatus();
    if (this.repeatCount !== 'loop' && this.completedPlays >= this.repeatCount) {
      this.stop();
      return false; // reached repeat limit
    }
    return true;
  }

  private scheduleNextNote = () => {
    if (!this.isPlaying) return;
    if (this.source === 'custom-audio' || this.source === 'silent') return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.source === 'custom-melody') {
      const grid = this.customGrid.length > 0 ? this.customGrid : [[]];
      const currentStep = this.customStepIndex % grid.length;
      const notes = grid[currentStep] || [];
      const stepMs = (60000 / this.bpm) * 0.5;
      const now = ctx.currentTime + 0.02;

      notes.forEach((n, idx) => {
        const f = NOTE_FREQS[n];
        if (f) {
          this.playSynthTone(f, now + idx * 0.012, 0.72, 0.21);
        }
      });

      this.notifyStep(currentStep);

      const nextStep = currentStep + 1;
      if (nextStep >= grid.length) {
        this.customStepIndex = 0;
        const shouldContinue = this.finishOnePlayCycle();
        if (!shouldContinue) return;
      } else {
        this.customStepIndex = nextStep;
      }

      this.timerId = window.setTimeout(this.scheduleNextNote, stepMs);
      return;
    }

    // Built-in Happy Birthday arrangement
    const event = BIRTHDAY_MELODY[this.stepIndex];
    const beatMs = (60000 / Math.max(80, this.bpm)) * 0.92;
    const noteDurSec = (event.beats * beatMs) / 1000;
    const now = ctx.currentTime + 0.03;

    const mainFreq = NOTE_FREQS[event.note];
    if (mainFreq) {
      this.playSynthTone(mainFreq, now, Math.max(0.85, noteDurSec * 1.45), 0.24);
    }

    if (event.chord) {
      event.chord.forEach((chordNote, idx) => {
        const chordFreq = NOTE_FREQS[chordNote];
        if (chordFreq) {
          this.playSynthTone(chordFreq * 0.5, now + idx * 0.025, 1.35, 0.09);
        }
      });
    }

    const nextIdx = this.stepIndex + 1;
    if (nextIdx >= BIRTHDAY_MELODY.length) {
      this.stepIndex = 0;
      const shouldContinue = this.finishOnePlayCycle();
      if (!shouldContinue) return;
    } else {
      this.stepIndex = nextIdx;
    }

    this.timerId = window.setTimeout(this.scheduleNextNote, event.beats * beatMs);
  };

  public configureSynth(opts: { timbre?: SynthTimbre; bpm?: number; customGrid?: string[][] }) {
    if (opts.timbre !== undefined) this.timbre = opts.timbre;
    if (opts.bpm !== undefined) this.bpm = opts.bpm;
    if (opts.customGrid !== undefined) this.customGrid = opts.customGrid;
  }

  /** Switch active playback rule for a scene (or when editing current scene rule) */
  public applyScenePlayback(opts: {
    source: AudioSourceType;
    repeatCount: RepeatCount;
    customBlob?: Blob | null;
    resetCounter?: boolean;
    autoStartIfPlaying?: boolean;
  }) {
    const wasPlaying = this.isPlaying;
    this.stopTimerOnly();
    this.pauseCustomAudioElement();

    this.source = opts.source;
    this.repeatCount = opts.repeatCount;
    if (opts.resetCounter !== false) {
      this.completedPlays = 0;
      this.stepIndex = 0;
      this.customStepIndex = 0;
    }

    if (opts.source === 'custom-audio') {
      this.setCustomAudioBlob(opts.customBlob ?? null);
    }

    if (opts.source === 'silent') {
      this.isPlaying = false;
      this.notifyStep(-1);
      this.notifyStatus();
      return;
    }

    if (wasPlaying || opts.autoStartIfPlaying) {
      this.isPlaying = true;
      if (this.source === 'custom-audio') {
        this.playCustomAudioElement();
      } else {
        this.scheduleNextNote();
      }
    }
    this.notifyStatus();
  }

  private setCustomAudioBlob(blob: Blob | null) {
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.onended = null;
      this.customAudioEl.src = '';
    }

    if (!blob) {
      this.customAudioEl = null;
      return;
    }

    const url = URL.createObjectURL(blob);
    this.customAudioUrl = url;
    const audio = new Audio(url);
    audio.volume = 0.75;
    audio.muted = this.isMuted;
    audio.loop = this.repeatCount === 'loop';

    audio.onended = () => {
      if (!this.isPlaying || this.source !== 'custom-audio') return;
      const shouldContinue = this.finishOnePlayCycle();
      if (shouldContinue && this.customAudioEl) {
        this.customAudioEl.currentTime = 0;
        void this.customAudioEl.play().catch(() => {});
      }
    };

    this.customAudioEl = audio;
  }

  private playCustomAudioElement() {
    if (this.customAudioEl) {
      this.customAudioEl.loop = this.repeatCount === 'loop';
      this.customAudioEl.muted = this.isMuted;
      this.customAudioEl.currentTime = 0;
      void this.customAudioEl.play().catch(() => {});
    } else {
      // Fallback safely if no blob exists
      this.source = 'birthday';
      this.scheduleNextNote();
    }
  }

  private pauseCustomAudioElement() {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
  }

  private stopTimerOnly() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public start() {
    if (this.source === 'silent') return;
    this.ensureContext();
    if (this.isPlaying) return;
    this.completedPlays = 0;
    this.stepIndex = 0;
    this.customStepIndex = 0;
    this.isPlaying = true;
    if (this.source === 'custom-audio') {
      this.playCustomAudioElement();
    } else {
      this.scheduleNextNote();
    }
    this.notifyStatus();
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.28, now, 0.08);
    }
    if (this.customAudioEl) {
      this.customAudioEl.muted = muted;
      if (!muted && this.isPlaying && this.source === 'custom-audio') {
        void this.customAudioEl.play().catch(() => {});
      }
    }
    if (!muted && !this.isPlaying && this.source !== 'silent') {
      this.start();
    }
    this.notifyStatus();
  }

  public previewNote(note: string) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const freq = NOTE_FREQS[note];
    if (!freq) return;

    const prevGain = this.masterGain.gain.value;
    if (this.isMuted || prevGain < 0.05) {
      this.masterGain.gain.setValueAtTime(0.26, ctx.currentTime);
    }
    this.playSynthTone(freq, ctx.currentTime + 0.01, 0.65, 0.24);
    if (this.isMuted) {
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime + 0.55, 0.08);
    }
  }

  public playCelebrationSound(opts?: {
    source: 'chime' | 'custom-audio' | 'silent';
    blob?: Blob | null;
    repeatCount?: 1 | 2 | 3;
  }) {
    if (this.isMuted) return;
    const mode = opts?.source ?? 'chime';
    if (mode === 'silent') return;

    if (mode === 'custom-audio' && opts?.blob) {
      if (this.celebrationUrl) {
        URL.revokeObjectURL(this.celebrationUrl);
      }
      if (this.celebrationAudioEl) {
        this.celebrationAudioEl.pause();
      }
      const url = URL.createObjectURL(opts.blob);
      this.celebrationUrl = url;
      const audio = new Audio(url);
      audio.volume = 0.85;
      let played = 0;
      const target = opts.repeatCount ?? 1;
      audio.onended = () => {
        played += 1;
        if (played < target) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        }
      };
      this.celebrationAudioEl = audio;
      void audio.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const target = opts?.repeatCount ?? 1;
    const notes = ['C5', 'E5', 'G5', 'A5', 'F5', 'G5', 'C5'];
    for (let r = 0; r < target; r += 1) {
      const offset = r * 0.85;
      notes.forEach((n, idx) => {
        const f = NOTE_FREQS[n];
        if (f) {
          this.playSynthTone(f, ctx.currentTime + offset + idx * 0.09, 1.0, 0.22, 'bell');
        }
      });
    }
  }

  public playEnvelopeOpenSound() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const notes = ['F4', 'A4', 'C5', 'F5'];
    notes.forEach((n, idx) => {
      const f = NOTE_FREQS[n];
      if (f) {
        this.playSynthTone(f, ctx.currentTime + idx * 0.07, 0.9, 0.16, 'musicbox');
      }
    });
  }

  public stop() {
    this.isPlaying = false;
    this.stopTimerOnly();
    this.pauseCustomAudioElement();
    this.notifyStep(-1);
    this.notifyStatus();
  }
}

export const musicBox = new MusicBoxController();
