// Procedural Web Audio API synthesizer for Cosmic Rain & Space Lo-Fi Music
class SpaceAudioEngine {
  constructor() {
    this.ctx = null;
    this.rainActive = false;
    this.musicActive = false;
    this.rainNodes = null;
    this.musicTimer = null;
    this.musicGain = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleRain() {
    this.ensureContext();
    this.rainActive = !this.rainActive;
    if (this.rainActive) {
      this.startRain();
    } else {
      this.stopRain();
    }
    return this.rainActive;
  }

  startRain() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise for warm rain sound
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, this.ctx.currentTime + 0.8);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();

    this.rainNodes = { source, gain };
  }

  stopRain() {
    if (this.rainNodes) {
      const { source, gain } = this.rainNodes;
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      setTimeout(() => {
        try { source.stop(); } catch (_) {}
      }, 450);
      this.rainNodes = null;
    }
  }

  toggleMusic() {
    this.ensureContext();
    this.musicActive = !this.musicActive;
    if (this.musicActive) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
    return this.musicActive;
  }

  startMusic() {
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.ctx.destination);

    // Ambient space synth chord progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
    const chords = [
      [261.63, 329.63, 392.00, 493.88, 587.33],
      [220.00, 261.63, 329.63, 392.00, 493.88],
      [174.61, 220.00, 261.63, 329.63, 392.00],
      [196.00, 246.94, 293.66, 329.63, 440.00]
    ];
    let step = 0;

    const playChord = () => {
      if (!this.musicActive) return;
      const notes = chords[step % chords.length];
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);

        noteGain.gain.setValueAtTime(0.0001, now + idx * 0.12);
        noteGain.gain.linearRampToValueAtTime(0.14 / notes.length, now + idx * 0.12 + 0.35);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

        osc.connect(noteGain);
        noteGain.connect(this.musicGain);
        osc.start(now + idx * 0.12);
        osc.stop(now + 3.5);
      });

      step++;
    };

    playChord();
    this.musicTimer = setInterval(playChord, 3200);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain) {
      this.musicGain.disconnect();
      this.musicGain = null;
    }
  }
}

export const audioEngine = new SpaceAudioEngine();
