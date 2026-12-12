const MUTE_STORAGE_KEY = 'tictactoe_muted';

export class AudioManager {
  #sounds = {
    x: new Audio(`${import.meta.env.BASE_URL}sounds/x.mp3`),
    o: new Audio(`${import.meta.env.BASE_URL}sounds/o.mp3`),
    win: new Audio(`${import.meta.env.BASE_URL}sounds/win.mp3`),
  };
  #muted = false;
  #audioCtx = null;
  #activeOscillators = new Set();

  constructor() {
    this.#sounds.x.volume = 0.35;
    this.#sounds.o.volume = 0.25;
    this.#muted = this.#loadMutedState();
  }

  get muted() {
    return this.#muted;
  }

  setMuted(muted) {
    this.#muted = Boolean(muted);
    this.#saveMutedState(this.#muted);
    if (this.#muted) {
      this.stopAll();
    }
  }

  toggleMute() {
    this.setMuted(!this.#muted);
    return this.#muted;
  }

  play(name) {
    if (this.#muted) return;
    const sound = this.#sounds[name];
    if (!sound) return;
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }

  playDraw() {
    if (this.#muted) return;

    const ctx = this.#getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [
      { freq: 329.63, start: 0, duration: 0.26, gain: 0.6 },    // E4
      { freq: 293.66, start: 0.16, duration: 0.34, gain: 0.6 }, // D4
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const startTime = now + note.start;
      const endTime = startTime + note.duration;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, startTime);

      gainNode.gain.setValueAtTime(0.0001, startTime);
      gainNode.gain.linearRampToValueAtTime(note.gain, startTime + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      this.#activeOscillators.add(osc);
      osc.onended = () => {
        this.#activeOscillators.delete(osc);
        osc.disconnect();
        gainNode.disconnect();
      };

      osc.start(startTime);
      osc.stop(endTime + 0.02);
    }
  }

  stopAll() {
    for (const sound of Object.values(this.#sounds)) {
      sound.pause();
      sound.currentTime = 0;
    }
    for (const osc of this.#activeOscillators) {
      try {
        osc.stop();
      } catch {
        // Ignore if already stopped
      }
      osc.disconnect();
    }
    this.#activeOscillators.clear();
  }

  destroy() {
    this.stopAll();
    if (this.#audioCtx && this.#audioCtx.state !== 'closed') {
      this.#audioCtx.close().catch(() => {});
      this.#audioCtx = null;
    }
  }

  #getAudioContext() {
    if (this.#audioCtx) return this.#audioCtx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.#audioCtx = new AudioCtx();
    return this.#audioCtx;
  }

  #loadMutedState() {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  #saveMutedState(muted) {
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // Ignore storage errors
    }
  }
}
