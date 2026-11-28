// Every sound is synthesised with the Web Audio API at run time: the gobble, jumps, flaps, hits,
// the knife whoosh, the oven roar, the farmer's alarm sting and an original banjo-and-bass jig that
// speeds up stage by stage. Nothing is loaded, so the game stays offline and its own.

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

// An original jig in D major, two bars of melody over a walking bass (MIDI notes, 0 = rest).
const MELODY = [74, 0, 78, 81, 79, 78, 76, 0, 74, 76, 78, 74, 73, 0, 69, 0, 71, 74, 78, 76, 74, 73, 71, 69, 71, 0, 74, 73, 74, 0, 0, 0];
const BASS = [50, 0, 57, 0, 55, 0, 57, 0, 50, 0, 57, 0, 45, 0, 52, 0, 47, 0, 54, 0, 55, 0, 52, 0, 45, 0, 49, 0, 50, 0, 45, 0];
const TENSE_MELODY = [74, 75, 74, 0, 70, 0, 74, 77, 76, 75, 74, 0, 69, 70, 72, 0, 74, 75, 74, 0, 79, 77, 75, 74, 72, 70, 69, 0, 74, 0, 62, 0];
const TENSE_BASS = [38, 0, 38, 45, 38, 0, 38, 45, 36, 0, 36, 43, 36, 0, 43, 41, 38, 0, 38, 45, 34, 0, 34, 41, 33, 0, 33, 40, 38, 0, 38, 0];

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicBus = null;
  let noise = null;
  let muted = false;
  let tempo = 118;
  let tense = false;
  let musicOn = false;
  let step = 0;
  let nextTime = 0;
  let timer = null;

  function ensure() {
    if (ctx) return true;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.32;
    musicBus.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function tone(freq, start, length, { type = 'square', gain = 0.2, slide = 0, bus = master, attack = 0.005 } = {}) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), start + length);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(amp).connect(bus);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  function hiss(start, length, { gain = 0.25, from = 3000, to = 800, q = 1, type = 'bandpass' } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + length);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
    src.connect(filter).connect(amp).connect(master);
    src.start(start);
    src.stop(start + length + 0.02);
  }

  const SOUNDS = {
    gobble(t) {
      for (let i = 0; i < 5; i += 1) tone(520 - i * 40, t + i * 0.055, 0.06, { type: 'sawtooth', gain: 0.12, slide: 0.6 });
    },
    jump(t) {
      tone(330, t, 0.16, { type: 'square', gain: 0.1, slide: 2.1 });
    },
    flap(t) {
      hiss(t, 0.14, { gain: 0.3, from: 1800, to: 500, q: 0.7 });
      tone(460, t, 0.1, { type: 'triangle', gain: 0.08, slide: 1.6 });
    },
    slide(t) {
      hiss(t, 0.3, { gain: 0.18, from: 900, to: 300, q: 0.5, type: 'lowpass' });
    },
    dash(t) {
      hiss(t, 0.28, { gain: 0.26, from: 600, to: 4000, q: 1.4 });
    },
    corn(t) {
      tone(988, t, 0.07, { type: 'square', gain: 0.07 });
      tone(1319, t + 0.06, 0.1, { type: 'square', gain: 0.07 });
    },
    pie(t) {
      [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * 0.06, 0.12, { type: 'triangle', gain: 0.12 }));
    },
    stumble(t) {
      tone(140, t, 0.2, { type: 'triangle', gain: 0.3, slide: 0.5 });
      hiss(t, 0.15, { gain: 0.2, from: 500, to: 120, type: 'lowpass' });
    },
    hurt(t) {
      tone(300, t, 0.32, { type: 'sawtooth', gain: 0.18, slide: 0.35 });
      hiss(t, 0.25, { gain: 0.25, from: 2500, to: 400 });
    },
    knife(t) {
      hiss(t, 0.35, { gain: 0.22, from: 6000, to: 1500, q: 3 });
    },
    clang(t) {
      tone(1760, t, 0.25, { type: 'square', gain: 0.06, slide: 0.98 });
      tone(2637, t, 0.18, { type: 'triangle', gain: 0.05 });
    },
    oven(t) {
      hiss(t, 0.9, { gain: 0.32, from: 400, to: 180, q: 0.4, type: 'lowpass' });
      tone(70, t, 0.8, { type: 'sawtooth', gain: 0.08, slide: 0.8 });
    },
    warn(t) {
      tone(880, t, 0.08, { type: 'square', gain: 0.06 });
      tone(880, t + 0.12, 0.08, { type: 'square', gain: 0.06 });
    },
    spotted(t) {
      tone(1046, t, 0.09, { type: 'square', gain: 0.12 });
      tone(1568, t + 0.08, 0.22, { type: 'square', gain: 0.12 });
    },
    hide(t) {
      hiss(t, 0.25, { gain: 0.2, from: 1200, to: 300, q: 0.8 });
    },
    stage(t) {
      [587, 740, 880, 1175].forEach((f, i) => tone(f, t + i * 0.09, 0.16, { type: 'square', gain: 0.08 }));
    },
    caught(t) {
      [392, 370, 349, 262].forEach((f, i) => tone(f, t + i * 0.22, 0.3, { type: 'sawtooth', gain: 0.12 }));
    },
    escaped(t) {
      [523, 659, 784, 1046, 784, 1046, 1319].forEach((f, i) => tone(f, t + i * 0.11, 0.2, { type: 'square', gain: 0.1 }));
    },
    click(t) {
      tone(660, t, 0.05, { type: 'square', gain: 0.06 });
    },
  };

  function playStep(time) {
    const mel = tense ? TENSE_MELODY : MELODY;
    const bass = tense ? TENSE_BASS : BASS;
    const i = step % mel.length;
    const beat = 60 / tempo / 2;
    if (mel[i]) tone(NOTE(mel[i]), time, beat * 0.9, { type: 'triangle', gain: 0.16, bus: musicBus });
    if (bass[i]) tone(NOTE(bass[i]), time, beat * 1.6, { type: 'square', gain: 0.07, bus: musicBus });
    if (i % 2 === 0) hissMusic(time, i % 8 === 0 ? 0.08 : 0.035);
    step += 1;
  }

  function hissMusic(time, gain) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(filter).connect(amp).connect(musicBus);
    src.start(time);
    src.stop(time + 0.06);
  }

  function schedule() {
    if (!ctx || !musicOn) return;
    while (nextTime < ctx.currentTime + 0.15) {
      playStep(nextTime);
      nextTime += 60 / tempo / 2;
    }
  }

  return {
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
    },
    play(name) {
      if (!ctx || muted || !SOUNDS[name]) return;
      SOUNDS[name](ctx.currentTime + 0.005);
    },
    startMusic(newTempo, isTense = false) {
      tempo = newTempo;
      tense = isTense;
      if (!ctx) return;
      if (!musicOn) {
        musicOn = true;
        step = 0;
        nextTime = ctx.currentTime + 0.05;
        timer = window.setInterval(schedule, 50);
      }
    },
    setTempo(newTempo, isTense) {
      tempo = newTempo;
      tense = isTense;
    },
    stopMusic() {
      musicOn = false;
      if (timer) window.clearInterval(timer);
      timer = null;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.8;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
