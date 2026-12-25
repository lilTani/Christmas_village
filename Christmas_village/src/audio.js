// Procedural Web Audio API Christmas Music Box, Celesta, Strings & Sleigh Bells Synthesizer

const NOTE_FREQ = {};
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (let oct = 2; oct <= 7; oct++) {
  for (let i = 0; i < 12; i++) {
    const midi = (oct + 1) * 12 + i;
    NOTE_FREQ[`${NAMES[i]}${oct}`] = 440 * Math.pow(2, (midi - 69) / 12);
  }
}

// Each track: tempo (bpm), chords (bass + pad notes per bar), melody ([note, beats], null = rest)
const TRACKS = [
  {
    title: 'Jingle Bells',
    bpm: 132,
    sleighBells: true,
    melody: [
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
      ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
      ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1],
      ['D5', 2], ['G5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
      ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
      ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1],
      ['C5', 4],
    ],
    chords: [
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['C3', 'E4', 'G4'],
      ['D3', 'F#4', 'A4'], ['G3', 'B3', 'D4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['C3', 'E4', 'G4'],
      ['G3', 'B3', 'F4'], ['C3', 'E4', 'G4'],
    ],
  },
  {
    title: 'We Wish You a Merry Christmas',
    bpm: 138,
    sleighBells: true,
    melody: [
      ['G4', 1],
      ['C5', 1], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
      ['A4', 1], ['A4', 1], ['A4', 1],
      ['D5', 1], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['B4', 1], ['G4', 1], ['G4', 1],
      ['E5', 1], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5],
      ['C5', 1], ['A4', 1], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1], ['D5', 1], ['B4', 1],
      ['C5', 3],
    ],
    chords: [
      ['G3', 'B3', 'D4'],
      ['C3', 'E4', 'G4'], ['F3', 'A4', 'C5'],
      ['D3', 'F#4', 'A4'], ['G3', 'B3', 'D4'],
      ['E3', 'G#4', 'B4'], ['A3', 'C4', 'E4'],
      ['F3', 'A4', 'D4'], ['C3', 'E4', 'G4'],
    ],
  },
  {
    title: 'Deck the Halls',
    bpm: 130,
    sleighBells: true,
    melody: [
      ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1],
      ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
      ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5],
      ['C5', 1], ['B4', 1], ['C5', 2],
      ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1],
      ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
      ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5],
      ['C5', 1], ['B4', 1], ['C5', 2],
      ['D5', 1.5], ['E5', 0.5], ['F5', 1], ['D5', 1],
      ['E5', 1.5], ['F5', 0.5], ['G5', 1], ['D5', 1],
      ['E5', 0.5], ['F#5', 0.5], ['G5', 1], ['A5', 0.5], ['B5', 0.5], ['C6', 1],
      ['B5', 1], ['A5', 1], ['G5', 2],
      ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1],
      ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
      ['A5', 0.5], ['A5', 0.5], ['A5', 0.5], ['A5', 0.5], ['G5', 1.5], ['F5', 0.5],
      ['E5', 1], ['D5', 1], ['C5', 2],
    ],
    chords: [
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['G3', 'B3', 'C4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['G3', 'B3', 'C4'],
      ['G3', 'B3', 'D4'], ['C3', 'E4', 'G4'],
      ['D3', 'F#4', 'A4'], ['G3', 'B3', 'D4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['G3', 'B3', 'C4'],
    ],
  },
  {
    title: 'Silent Night',
    bpm: 84,
    sleighBells: false,
    melody: [
      ['G4', 1.5], ['A4', 0.5], ['G4', 1],
      ['E4', 3],
      ['G4', 1.5], ['A4', 0.5], ['G4', 1],
      ['E4', 3],
      ['D5', 2], ['D5', 1],
      ['B4', 3],
      ['C5', 2], ['C5', 1],
      ['G4', 3],
      ['A4', 2], ['A4', 1],
      ['C5', 1.5], ['B4', 0.5], ['A4', 1],
      ['G4', 1.5], ['A4', 0.5], ['G4', 1],
      ['E4', 3],
      ['A4', 2], ['A4', 1],
      ['C5', 1.5], ['B4', 0.5], ['A4', 1],
      ['G4', 1.5], ['A4', 0.5], ['G4', 1],
      ['E4', 3],
      ['D5', 2], ['D5', 1],
      ['F5', 1.5], ['D5', 0.5], ['B4', 1],
      ['C5', 3],
      ['E5', 3],
      ['C5', 1.5], ['G4', 0.5], ['E4', 1],
      ['G4', 1.5], ['F4', 0.5], ['D4', 1],
      ['C4', 3],
    ],
    chords: [
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['G3', 'B3', 'F4'], ['G3', 'B3', 'D4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['F3', 'A4', 'C5'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['F3', 'A4', 'C5'], ['F3', 'A4', 'C5'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['G3', 'B3', 'F4'], ['G3', 'B3', 'D4'],
      ['C3', 'E4', 'G4'], ['C3', 'E4', 'G4'],
      ['C3', 'E4', 'G4'], ['G3', 'B3', 'F4'],
      ['C3', 'E4', 'G4'],
    ],
  },
];

export class ChristmasAudio {
  constructor(onTrackChange = () => {}) {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.noiseBuffer = null;
    this.isPlaying = false;
    this.trackIndex = 0;
    this.volume = 0.55;
    this.stepTimer = null;
    this.chordTimer = null;
    this.melodyStep = 0;
    this.chordStep = 0;
    this.onTrackChange = onTrackChange;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.72;

      // Soft gentle cathedral/snowy-valley reverb impulse
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = this._createReverbImpulse(2.4, 2.8);
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.34;

      this.master.connect(this.ctx.destination);
      this.reverb.connect(reverbGain);
      reverbGain.connect(this.master);

      // Shared white noise buffer for sleigh bells & steam whistle breath
      const len = this.ctx.sampleRate * 1.0;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _createReverbImpulse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const buf = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buf;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume * 0.72, this.ctx.currentTime, 0.04);
    }
  }

  getTrackTitle() {
    return TRACKS[this.trackIndex].title;
  }

  play() {
    if (!this.ensureContext()) return false;
    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.onTrackChange(this.getTrackTitle(), true);
    this._scheduleMelody();
    this._scheduleChord();
    return true;
  }

  pause() {
    this.isPlaying = false;
    clearTimeout(this.stepTimer);
    clearTimeout(this.chordTimer);
    this.onTrackChange(this.getTrackTitle(), false);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
    this.melodyStep = 0;
    this.chordStep = 0;
    this.onTrackChange(this.getTrackTitle(), this.isPlaying);
    if (this.isPlaying) {
      clearTimeout(this.stepTimer);
      clearTimeout(this.chordTimer);
      this._scheduleMelody();
      this._scheduleChord();
    }
  }

  prevTrack() {
    this.trackIndex = (this.trackIndex - 1 + TRACKS.length) % TRACKS.length;
    this.melodyStep = 0;
    this.chordStep = 0;
    this.onTrackChange(this.getTrackTitle(), this.isPlaying);
    if (this.isPlaying) {
      clearTimeout(this.stepTimer);
      clearTimeout(this.chordTimer);
      this._scheduleMelody();
      this._scheduleChord();
    }
  }

  _scheduleMelody() {
    if (!this.isPlaying) return;
    const track = TRACKS[this.trackIndex];
    const beatMs = 60000 / track.bpm;
    const [note, beats] = track.melody[this.melodyStep];

    if (note && NOTE_FREQ[note]) {
      this._playCelesta(NOTE_FREQ[note], (beats * beatMs) / 1000, 0.24);
    }

    this.melodyStep++;
    if (this.melodyStep >= track.melody.length) {
      this.stepTimer = setTimeout(() => {
        if (!this.isPlaying) return;
        this.nextTrack();
      }, beats * beatMs + 900);
      return;
    }
    this.stepTimer = setTimeout(() => this._scheduleMelody(), beats * beatMs);
  }

  _scheduleChord() {
    if (!this.isPlaying) return;
    const track = TRACKS[this.trackIndex];
    const beatsPerBar = track.title === 'Silent Night' ? 3 : track.title.startsWith('We Wish') ? 3 : 4;
    const beatMs = 60000 / track.bpm;
    const barMs = beatsPerBar * beatMs;
    const chord = track.chords[this.chordStep % track.chords.length];

    // Warm string pad chord
    chord.forEach((n, idx) => {
      const f = NOTE_FREQ[n];
      if (!f) return;
      if (idx === 0) {
        this._playWarmPad(f, barMs / 1000, 0.11);
      } else {
        this._playWarmPad(f * 0.5, barMs / 1000, 0.055);
        this._playHarpPluck(f, 0.06, idx * (beatMs * 0.25) / 1000);
      }
    });

    // Subtle crisp sleigh bells on beats
    if (track.sleighBells) {
      for (let b = 0; b < beatsPerBar; b++) {
        this._playSleighBellHit((b * beatMs) / 1000, b % 2 === 0 ? 0.055 : 0.032);
      }
    }

    this.chordStep++;
    this.chordTimer = setTimeout(() => this._scheduleChord(), barMs);
  }

  _playCelesta(freq, dur, amp = 0.22) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.value = freq;
    // Sparkling music-box harmonic overtone
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 3;

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.12;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(amp, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.55, dur * 1.45));

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.6, dur * 1.5));
    osc2.stop(now + Math.max(0.6, dur * 1.5));
  }

  _playHarpPluck(freq, amp = 0.06, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(g);
    g.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 1.15);
  }

  _playWarmPad(freq, dur, amp = 0.08) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = 620;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(amp, now + 0.35);
    g.gain.linearRampToValueAtTime(amp * 0.72, now + dur * 0.75);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.25);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);

    osc.start(now);
    osc.stop(now + dur + 0.3);
  }

  _playSleighBellHit(delay = 0, amp = 0.05) {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 6200 + Math.random() * 1800;
    bp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.16);
  }

  playTrainWhistle() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freqs = [392, 493.88, 587.33]; // G4-B4-D5 warm steam chord whistle
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.985, now);
      osc.frequency.linearRampToValueAtTime(f, now + 0.18);
      osc.frequency.linearRampToValueAtTime(f * 0.99, now + 1.2);
      filter.type = 'bandpass';
      filter.frequency.value = f * 1.6;
      filter.Q.value = 2.0;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.055, now + 0.12);
      g.gain.setValueAtTime(i === 0 ? 0.08 : 0.05, now + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      g.connect(this.reverb);
      osc.start(now);
      osc.stop(now + 1.5);
    });
  }

  playSleighBellsBurst() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    for (let i = 0; i < 6; i++) {
      this._playSleighBellHit(i * 0.075, 0.12 - i * 0.012);
    }
  }

  playSparkle(freq = 1046.5) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this._playCelesta(freq, 0.55, 0.14);
  }
}
