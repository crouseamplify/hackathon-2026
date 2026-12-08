// Chip: a tiny 4-channel chiptune player (two pulse waves, triangle bass, noise drums) on WebAudio.
// All songs here are original compositions written for this game.
(() => {
  // ---------- Songs ----------
  // Patterns are space-separated tokens; "|" is just a bar marker for reading.
  // Notes: C4, F#5, Bb3 · "-" holds the previous note · "." is a rest.
  // Drums: k kick, s snare, h closed hat, o open hat, "." rest.
  // div = tokens per beat (2 = eighth notes, 4 = sixteenths). Shorter patterns loop inside longer songs.

  /** Sixteenth-note arpeggio over a chord, one bar long. */
  const arp = (a, b, c, d) => `${a} ${b} ${c} ${d} ${c} ${b} ${a} ${b} ${c} ${d} ${c} ${b} ${a} ${b} ${c} ${b} | `;

  const SONGS = {
    conveyor: {
      title: 'Conveyor Bop', use: 'Gameplay', mood: 'Bright, bouncy, major key', bpm: 140,
      lead: { div: 2, vol: 0.07, duty: 0.25, p: `
        C5 E5 G5 E5 C6 - G5 - | A5 - G5 E5 C5 - E5 - | F5 A5 C6 A5 G5 F5 E5 F5 | G5 - - - D5 - G4 - |
        C5 E5 G5 E5 C6 - G5 - | A5 - C6 B5 A5 - E5 - | F5 - A5 - G5 - E5 D5 | C5 - - - . . G4 - |` },
      harm: { div: 1, vol: 0.03, duty: 0.5, p: 'E4 G4 E4 G4 | E4 A4 E4 A4 | F4 A4 F4 A4 | D4 G4 D4 B3 |' },
      bass: { div: 2, vol: 0.12, p: `
        C2 C3 C2 C3 C2 C3 G2 B2 | A1 A2 A1 A2 A1 A2 E2 G2 | F1 F2 F1 F2 F1 F2 C2 E2 | G1 G2 G1 G2 G1 G2 D2 B1 |` },
      drums: { div: 4, p: 'k . h . s . h . k . h . s . h h |' }
    },

    funk: {
      title: 'Forklift Funk', use: 'Gameplay', mood: 'Laid-back, syncopated groove', bpm: 116,
      lead: { div: 2, vol: 0.065, duty: 0.25, p: `
        . . E5 G5 . A5 . G5 | E5 - D5 - . . B4 - | . . A5 C6 . B5 . A5 | F#5 - - - D#5 - B4 - |
        . . E5 G5 . A5 . B5 | D6 - B5 - A5 - G5 - | . . A5 C6 . E6 . D6 | B5 - - - . . . . |` },
      harm: { div: 2, vol: 0.03, duty: 0.5, p: '. B4 . . . G4 . . | . B4 . . . G4 . . | . C5 . . . A4 . . | . D#5 . . . A4 . . |' },
      bass: { div: 4, vol: 0.13, p: `
        E2 . E3 . . E2 . D3 . . E2 . G2 . A2 . | E2 . E3 . . E2 . D3 . . E2 . B1 . D2 . |
        A1 . A2 . . A1 . G2 . . A1 . C2 . B1 . | B1 . B2 . . B1 . A2 . . B1 . D2 . D#2 . |` },
      drums: { div: 4, p: 'k . h . s . h k k . h . s . h o |' }
    },

    nightshift: {
      title: 'Night Shift', use: 'Gameplay', mood: 'Moody synthwave, minor key', bpm: 108,
      lead: { div: 2, vol: 0.06, duty: 0.125, p: `
        E5 - - - D5 - C5 - | C5 - - - A4 - - - | G5 - - - E5 - G5 - | D5 - - - - - B4 - |
        E5 - - - A5 - - - | F5 - E5 - C5 - - - | E5 - G5 - C6 - B5 - | B5 - - - - - . . |` },
      harm: { div: 4, vol: 0.025, duty: 0.5, p: arp('A3', 'C4', 'E4', 'A4') + arp('F3', 'A3', 'C4', 'F4') + arp('C4', 'E4', 'G4', 'C5') + arp('G3', 'B3', 'D4', 'G4') },
      bass: { div: 2, vol: 0.12, p: `
        A1 A1 A2 A1 A1 A1 A2 A1 | F1 F1 F2 F1 F1 F1 F2 F1 | C2 C2 C3 C2 C2 C2 C3 C2 | G1 G1 G2 G1 G1 G1 G2 G1 |` },
      drums: { div: 4, p: 'k . . . h . . . s . . . h . . h |' }
    },

    boss: {
      title: 'Boss Order', use: 'Boss level', mood: 'Driving and urgent, minor key', bpm: 168,
      lead: { div: 2, vol: 0.07, duty: 0.25, p: `
        D5 - F5 - A5 - D6 - | C6 Bb5 A5 F5 D5 - - - | E5 - G5 - C6 - E6 - | C#6 - A5 - E5 - C#5 - |
        D6 - A5 - F5 - D5 - | F5 G5 A5 Bb5 A5 - F5 - | G5 A5 Bb5 C6 Bb5 - G5 - | A5 - E5 - C#5 - A4 - |` },
      harm: { div: 1, vol: 0.03, duty: 0.5, p: 'F4 A4 F4 A4 | F4 Bb4 F4 Bb4 | G4 C5 G4 C5 | E4 A4 C#5 A4 |' },
      bass: { div: 2, vol: 0.13, p: `
        D2 D2 D3 D2 D2 D2 D3 D2 | Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb2 Bb1 | C2 C2 C3 C2 C2 C2 C3 C2 | A1 A1 A2 A1 A1 A1 C#2 E2 |` },
      drums: { div: 4, p: 'k h h k s h h k k h h k s h s h |' }
    },

    deadline: {
      title: 'Deadline', use: 'Boss level', mood: 'Tense, creeping chromatic', bpm: 152,
      lead: { div: 2, vol: 0.065, duty: 0.125, p: `
        B4 - C5 - B4 - - - | D5 - C5 - B4 - A#4 - | E5 - F5 - E5 - - - | G5 F#5 F5 E5 D#5 - B4 - |
        B5 - C6 - B5 - - - | D6 - C6 - B5 - A#5 - | E6 - D6 - C6 - B5 - | D#6 - - - B5 - - - |` },
      harm: { div: 2, vol: 0.028, duty: 0.5, p: 'G4 . G4 . G4 . F#4 . | G4 . G4 . A4 . F#4 . |' },
      bass: { div: 2, vol: 0.13, p: 'E2 E2 F2 E2 E2 E2 G2 F#2 |' },
      drums: { div: 4, p: 'k h h h s h h h k h k h s h h o |' }
    },

    title: {
      title: 'Clock In', use: 'Title screen', mood: 'Short heroic fanfare loop', bpm: 126,
      lead: { div: 2, vol: 0.07, duty: 0.25, p: `
        F5 - C5 - F5 A5 C6 - | Bb5 - A5 - G5 - F5 - | G5 - A5 - Bb5 - D6 - | C6 - - - - - . . |` },
      harm: { div: 1, vol: 0.03, duty: 0.5, p: 'A4 C5 A4 C5 | D5 F5 D5 F5 | Bb4 D5 Bb4 D5 | A4 C5 E5 C5 |' },
      bass: { div: 2, vol: 0.12, p: 'F2 - C3 - F2 - C3 - | Bb1 - F2 - Bb1 - F2 - | G1 - D2 - G1 - D2 - | C2 - G2 - C2 - E2 - |' },
      drums: { div: 4, p: 'k . . . s . . h k . k . s . h h |' }
    }
  };

  // ---------- Compile patterns into per-step events ----------
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(token) {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(token);
    if (!m) throw new Error(`Bad note: ${token}`);
    return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  }

  /** Turns a channel pattern into { length (16th steps), events: Map(step -> [{ note|hit, steps }]) }. */
  function compileChannel(ch, drums) {
    const tokens = ch.p.split(/\s+/).filter((t) => t && t !== '|');
    const per = 4 / ch.div; // 16th steps per token
    const events = new Map();
    let last = null;
    tokens.forEach((tok, i) => {
      const step = i * per;
      if (tok === '-') { if (last) last.steps += per; return; }
      if (tok === '.') { last = null; return; }
      const ev = drums ? { hit: tok, steps: per } : { note: midi(tok), steps: per };
      if (!events.has(step)) events.set(step, []);
      events.get(step).push(ev);
      last = ev;
    });
    return { length: tokens.length * per, events, ch };
  }

  function compile(song) {
    const channels = ['lead', 'harm', 'bass', 'drums'].filter((k) => song[k]).map((k) => ({ kind: k, ...compileChannel(song[k], k === 'drums') }));
    return { bpm: song.bpm, channels, length: Math.max(...channels.map((c) => c.length)) };
  }

  // ---------- Voices ----------
  let ctx = null;
  let master = null;
  let noise = null;
  const pulses = {};

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** A pulse wave with the given duty cycle (0.125, 0.25, 0.5), like 80s console square channels. */
  function pulseWave(duty) {
    if (pulses[duty]) return pulses[duty];
    const n = 64;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let k = 1; k < n; k++) real[k] = (2 * Math.sin(Math.PI * k * duty)) / (Math.PI * k);
    pulses[duty] = ctx.createPeriodicWave(real, imag);
    return pulses[duty];
  }

  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function tone(type, note, t, dur, vol, duty) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulseWave(duty)); else o.type = 'triangle';
    o.frequency.value = freq(note);
    const end = t + Math.max(0.03, dur - 0.012);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.setTargetAtTime(vol * 0.65, t + 0.012, 0.06);
    g.gain.setValueAtTime(vol * 0.65, end - 0.01);
    g.gain.linearRampToValueAtTime(0, end);
    o.connect(g).connect(master);
    o.start(t); o.stop(end + 0.02);
  }

  function hit(kind, t) {
    if (kind === 'k') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(160, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(master);
      o.start(t); o.stop(t + 0.18);
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    const g = ctx.createGain();
    const len = kind === 's' ? 0.13 : kind === 'o' ? 0.18 : 0.04;
    f.frequency.value = kind === 's' ? 1200 : 7000;
    g.gain.setValueAtTime(kind === 's' ? 0.22 : 0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 0.5); src.stop(t + len + 0.02);
  }

  // ---------- Scheduler ----------
  let current = null; // { name, song, step, nextTime }
  let timer = null;
  let tempo = 1;
  let listeners = [];

  function schedule() {
    const s = current.song;
    const stepDur = 60 / (s.bpm * tempo) / 4;
    while (current.nextTime < ctx.currentTime + 0.12) {
      const t = current.nextTime;
      s.channels.forEach((c) => {
        const evs = c.events.get(current.step % c.length);
        if (!evs) return;
        evs.forEach((ev) => {
          if (c.kind === 'drums') hit(ev.hit, t);
          else tone(c.kind === 'bass' ? 'tri' : 'pulse', ev.note, t, ev.steps * stepDur, c.ch.vol, c.ch.duty);
        });
      });
      current.step = (current.step + 1) % s.length;
      current.nextTime += stepDur;
    }
    listeners.forEach((fn) => fn(current));
  }

  function play(name) {
    init();
    if (ctx.state === 'suspended') ctx.resume();
    stop();
    current = { name, song: compile(SONGS[name]), step: 0, nextTime: ctx.currentTime + 0.06 };
    timer = setInterval(schedule, 25);
    schedule();
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    current = null;
  }

  window.Chip = {
    SONGS,
    play,
    stop,
    setTempo(mult) { tempo = mult; },
    setVolume(v) { init(); master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    /** Freeze and unfreeze playback (the scheduler follows the audio clock, so it picks up where it left off). */
    pause() { if (ctx) ctx.suspend(); },
    resume() { if (ctx) ctx.resume(); },
    get playing() { return current && current.name; },
    /** Position info for a visualizer: { step, length }. */
    onTick(fn) { listeners.push(fn); },
    compile
  };
})();
