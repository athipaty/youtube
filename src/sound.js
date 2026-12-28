// Music and sound effects are made from scratch here, so there is no copyright to worry about.
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const BEAT = 60 / 84, BAR = BEAT * 4;
const TENSE = new Set(['bhMicro', 'bhCar', 'rdNight', 'rdBag', 'rdFollow', 'egWait', 'egDoor', 'egTap', 'egFloor', 'egStop', 'egBone', 'crHook', 'crFly', 'crBike', 'crStop', 'tnQuiet', 'tnBark', 'tnRip', 'tnHelp', 'tnWhy', 'pdBruise', 'pdFloor', 'storm', 'volcano', 'heart', 'hallway', 'scamCall', 'scammer', 'afraid', 'transfer', 'dropGlass', 'dadTired', 'sonWorried', 'checkSmile', 'checkArms', 'checkSpeech', 'ambulance', 'lenderNight', 'fonWorried', 'ledger', 'signPaper', 'kongNervous', 'choke', 'mumPanic', 'backBlow', 'thrust', 'scratch', 'virus', 'labResult', 'fernScared', 'bagHook', 'granDizzy', 'granFall', 'basShock', 'basBag', 'pressure', 'pondHook', 'silent', 'maliStop', 'shout', 'throwCan', 'reach', 'phuStill', 'cprPhu', 'noteHook', 'lostDad', 'busStop', 'lampWait', 'nightDrive', 'windowDrive', 'nodOff', 'kidShout', 'tanShaken', 'noSale', 'winAngry', 'hangBottle', 'winFaint', 'nurseSugar', 'knockDoor', 'potBoil', 'darkRoom', 'switchSpark', 'shutValve', 'hornMystery', 'sleepSeat', 'hotVan', 'knockGlass', 'climbSeat', 'kdRush', 'kdMillion', 'kdBreak', 'kdShout']);
const WARM_CHORDS = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]];
const TENSE_CHORDS = [[45, 52, 60, 64], [41, 48, 56, 60], [38, 45, 53, 57], [40, 47, 56, 59]];

function note(ctx, out, { at, midi, length, level, type = 'sine', attack = 0.01, cutoff }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(midi);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + attack);
  g.gain.setTargetAtTime(0, at + Math.max(attack, length * 0.55), length * 0.18);
  if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f).connect(g); } else o.connect(g);
  g.connect(out); o.start(at); o.stop(at + length * 1.6);
}

let noiseData;
function noise(ctx, out, { at, length, level, type = 'bandpass', from, to = from, q = 1, attack = 0.005 }) {
  if (!noiseData) { noiseData = new Float32Array(48000 * 2); for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1; }
  const b = ctx.createBuffer(1, noiseData.length, 48000); b.copyToChannel(noiseData, 0);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; s.loop = true; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + attack); g.gain.linearRampToValueAtTime(0, at + length);
  s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + length);
}

// A cartoon yawn: a breathy voice that rises, then slides down.
function yawnSound(ctx, out, at, length, level, up = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 1100;
  o.frequency.setValueAtTime(hz(52 + up), at); o.frequency.exponentialRampToValueAtTime(hz(60 + up), at + length * 0.35); o.frequency.exponentialRampToValueAtTime(hz(45 + up), at + length);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + length * 0.2); g.gain.linearRampToValueAtTime(0, at + length);
  o.connect(f).connect(g).connect(out); o.start(at); o.stop(at + length);
  noise(ctx, out, { at, length, level: level * 0.5, type: 'bandpass', from: 700, to: 1300, q: 1.2, attack: length * 0.2 });
}

// A mosquito's whine, gliding from one note to another.
function buzz(ctx, out, at, length, level, from, to) {
  if (length <= 0.1) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 2600;
  o.frequency.setValueAtTime(hz(from), at); o.frequency.exponentialRampToValueAtTime(hz(to), at + length);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + 0.05); g.gain.linearRampToValueAtTime(0, at + length);
  o.connect(f).connect(g).connect(out); o.start(at); o.stop(at + length);
}

export function addMusic(ctx, destination, timeline) {
  const { items, duration } = timeline;
  const bus = ctx.createGain(), tone = ctx.createBiquadFilter(), echo = ctx.createDelay(1), feedback = ctx.createGain(), wet = ctx.createGain();
  tone.type = 'lowpass'; tone.frequency.value = 3800; echo.delayTime.value = BEAT * 0.75; feedback.gain.value = 0.32; wet.gain.value = 0.35;
  bus.connect(tone); tone.connect(echo).connect(feedback).connect(echo); echo.connect(wet);
  const level = ctx.createGain(); tone.connect(level); wet.connect(level); level.connect(destination);
  // Loud between sentences, quieter while the narrator speaks.
  level.gain.setValueAtTime(0.9, 0);
  for (const s of items) {
    level.gain.setTargetAtTime(0.45, Math.max(0, s.at + s.speechStart - 0.1), 0.12);
    level.gain.setTargetAtTime(0.9, s.at + s.speechEnd, 0.2);
  }
  level.gain.setTargetAtTime(0, Math.max(0, duration - 1), 0.3);

  for (let bar = 0; bar * BAR < duration; bar++) {
    const at = bar * BAR, scene = items.findLast((s) => s.at <= at + BAR / 2) || items[0];
    const calm = scene.mood.startsWith('film_'), tense = TENSE.has(scene.mood), chord = (tense ? TENSE_CHORDS : WARM_CHORDS)[bar % 4];
    chord.forEach((m) => note(ctx, bus, { at, midi: m + (tense ? 0 : 12), length: BAR, level: 0.05, type: 'triangle', attack: 0.5, cutoff: tense ? 700 : 1500 }));
    note(ctx, bus, { at, midi: chord[0] - 12, length: BAR * 0.9, level: 0.16, attack: 0.04 });
    if (tense) {
      for (let i = 0; i < 8; i++) note(ctx, bus, { at: at + i * BEAT / 2, midi: chord[0], length: 0.22, level: i % 4 ? 0.07 : 0.13, type: 'sawtooth', cutoff: 420 });
    } else if (calm) { // documentary: a slow, sparse melody and no drums
      [[0, 3], [3, 2], [6, 1]].forEach(([b, n]) => note(ctx, bus, { at: at + b * BEAT / 2, midi: chord[n] + 12, length: 1.8, level: 0.045, attack: 0.03 }));
    } else {
      [0, 2, 1, 3, 2, 3, 1, 2].forEach((n, i) => note(ctx, bus, { at: at + i * BEAT / 2, midi: chord[n] + 24, length: 0.55, level: i % 2 ? 0.045 : 0.075, type: 'triangle' }));
    }
    if (bar > 1 && !calm) for (let i = 0; i < 4; i++) {
      if (i % 2 === 0) note(ctx, bus, { at: at + i * BEAT, midi: 31, length: 0.2, level: 0.26, attack: 0.004 });
      noise(ctx, bus, { at: at + (i + 0.5) * BEAT, length: 0.05, level: 0.05, type: 'highpass', from: 6500 });
    }
  }
}

const splashAt = (c, o, at) => { noise(c, o, { at, length: 0.7, level: 0.3, type: 'lowpass', from: 2400, to: 300, q: 0.6 }); noise(c, o, { at: at + 0.15, length: 0.5, level: 0.09, type: 'highpass', from: 2600 }); };
// A van horn: two notes a third apart.
const horn = (c, o, at, length = 0.3, level = 0.07) => [65, 69].forEach((midi) => note(c, o, { at, midi, length, level, type: 'sawtooth' }));
// A slow snore, and a short bark.
const snoreAt = (c, o, at, level = 0.1) => { noise(c, o, { at, length: 0.9, level, type: 'lowpass', from: 260, to: 620, q: 5, attack: 0.35 }); note(c, o, { at, midi: 33, length: 0.75, level: level * 0.7, type: 'sawtooth', attack: 0.3, cutoff: 300 }); noise(c, o, { at: at + 1, length: 0.7, level: level * 0.35, from: 1500, to: 800, q: 1.5, attack: 0.15 }); };
const barkAt = (c, o, at, level = 0.16) => { noise(c, o, { at, length: 0.16, level, from: 900, to: 420, q: 2 }); note(c, o, { at, midi: 57, length: 0.1, level: level * 0.6, type: 'sawtooth', attack: 0.01, cutoff: 1300 }); note(c, o, { at: at + 0.06, midi: 50, length: 0.12, level: level * 0.5, type: 'sawtooth', cutoff: 900 }); };
const seBubbles = (c, o, at, length) => { for (let d = 0, i = 0; d < length; d += 0.13 + ((i * 7) % 5) * 0.05, i++) note(c, o, { at: at + d, midi: 66 + ((i * 11) % 17), length: 0.08, level: 0.035 }); };
const EFFECTS = {
  // Tham Luang
  // The dinosaur of Chiang Muan, second film: steps of a giant, mud, stone, a hill that rises, rain, a pond that turns to coal, one tooth
  dmHook: (c, o, at, len) => { for (let i = 0; i < 3; i++) noise(c, o, { at: at + 0.15 + i * 0.6, length: 0.4, level: 0.15, type: 'lowpass', from: 150, to: 50, q: 1.5 }); [64, 71].forEach((m, i) => note(c, o, { at: at + len * 0.36 + i * 0.14, midi: m, length: 0.6, level: 0.045 })); [57, 60, 66].forEach((m, i) => note(c, o, { at: at + len * 0.68 + i * 0.2, midi: m, length: 0.9, level: 0.05 })); },
  dmFind: (c, o, at, len) => { for (let i = 0; i < 7; i++) note(c, o, { at: at + 1.3 + i * 0.09, midi: 79 + (i * 5) % 12, length: 0.12, level: 0.03 }); note(c, o, { at: at + len * 0.3, midi: 52, length: 1, level: 0.055 }); [64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.62 + i * 0.12, midi: m, length: 0.9, level: 0.05 })); [67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.1, midi: m, length: 1, level: 0.05 })); },
  dmDig: (c, o, at, len) => { for (let i = 0; i < 11; i++) noise(c, o, { at: at + 0.8 + i * 0.2, length: 0.05, level: 0.07, from: 1700, to: 800, q: 3 }); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * 0.3 + i * 0.5, midi: 72 + i * 2, length: 0.2, level: 0.04 }); noise(c, o, { at: at + len * 0.55, length: 0.8, level: 0.05, from: 500, to: 1500, q: 1, attack: 0.2 }); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.1, midi: m, length: 0.9, level: 0.05 })); },
  dmLive: (c, o, at, len) => { noise(c, o, { at: at + 0.8, length: 1.6, level: 0.08, from: 300, to: 1500, q: 0.8, attack: 0.6 }); noise(c, o, { at: at + len * 0.25, length: 2.2, level: 0.05, from: 900, to: 1500, q: 0.7, attack: 0.5 }); for (let i = 0; i < 3; i++) noise(c, o, { at: at + len * 0.5 + i * 0.6, length: 0.4, level: 0.12, type: 'lowpass', from: 150, to: 50, q: 1.5 }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.8 + i * 0.3, length: 0.08, level: 0.05, from: 2600, to: 1500, q: 2 }); },
  dmBury: (c, o, at, len) => { noise(c, o, { at: at + 0.15, length: 0.7, level: 0.16, type: 'lowpass', from: 220, to: 50, q: 1 }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + 1.2 + i * 0.42, length: 0.32, level: 0.085, type: 'lowpass', from: 420, to: 130, q: 1 }); [64, 60].forEach((m, i) => note(c, o, { at: at + len * 0.42 + i * 0.5, midi: m, length: 0.5, level: 0.045 })); seBubbles(c, o, at + len * 0.7, len * 0.25); },
  dmRise: (c, o, at, len) => { noise(c, o, { at: at + 0.8, length: len * 0.35, level: 0.14, type: 'lowpass', from: 90, to: 240, q: 1.2, attack: 0.8 }); noise(c, o, { at: at + len * 0.46, length: len * 0.26, level: 0.06, from: 3200, to: 2400, q: 0.6, attack: 0.3 }); [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.1, midi: m, length: 1, level: 0.05 })); },
  dmWho: (c, o, at, len) => { [60, 63, 66, 69].forEach((m, i) => note(c, o, { at: at + 0.8 + i * 0.2, midi: m, length: 0.6, level: 0.045 })); note(c, o, { at: at + len * 0.3, midi: 55, length: 0.9, level: 0.05 }); noise(c, o, { at: at + len * 0.5, length: 0.9, level: 0.05, from: 400, to: 1600, q: 1, attack: 0.2 }); [67, 71, 74, 79].forEach((m, i) => note(c, o, { at: at + len * 0.8 + i * 0.13, midi: m, length: 1, level: 0.045 })); },
  dmLake: (c, o, at, len) => { note(c, o, { at: at + 0.4, midi: 50, length: 1.2, level: 0.055 }); seBubbles(c, o, at + len * 0.38, len * 0.22); for (let i = 0; i < 4; i++) noise(c, o, { at: at + len * 0.68 + i * 0.4, length: 0.35, level: 0.12, type: 'lowpass', from: 380, to: 80, q: 1 }); note(c, o, { at: at + len * 0.92, midi: 43, length: 1.2, level: 0.06 }); },
  dmBeast: (c, o, at, len) => { noise(c, o, { at: at + len * 0.14, length: 1.2, level: 0.09, type: 'lowpass', from: 300, to: 70, q: 1, attack: 0.1 }); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * 0.24 + i * 0.2, midi: 76 - i * 3, length: 0.18, level: 0.035 }); seBubbles(c, o, at + len * 0.4, 1.2); [55, 62, 67].forEach((m, i) => note(c, o, { at: at + len * 0.58 + i * 0.12, midi: m, length: 0.8, level: 0.05 })); [72, 76, 79].forEach((m, i) => note(c, o, { at: at + len * 0.8 + i * 0.12, midi: m, length: 0.7, level: 0.045 })); },
  dmTooth: (c, o, at, len) => { [72, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.13, midi: m, length: 1.1, level: 0.045 })); [60, 64].forEach((m, i) => note(c, o, { at: at + len * 0.24 + i * 0.15, midi: m, length: 0.8, level: 0.045 })); for (let i = 0; i < 9; i++) noise(c, o, { at: at + len * 0.48 + i * 0.13, length: 0.07, level: 0.06, from: 1200, to: 400, q: 2 }); noise(c, o, { at: at + len * 0.6, length: 1.6, level: 0.05, from: 500, to: 1100, q: 0.7, attack: 0.6 }); [64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.12, midi: m, length: 1, level: 0.05 })); },
  dmName: (c, o, at, len) => { [67, 72].forEach((m, i) => note(c, o, { at: at + 0.7 + i * 0.9, midi: m, length: 0.6, level: 0.05 })); [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.6 + i * 0.13, midi: m, length: 1.1, level: 0.05 })); },
  dmGo: (c, o, at, len) => { [60, 64, 67].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.14, midi: m, length: 0.9, level: 0.045 })); note(c, o, { at: at + len * 0.36, midi: 54, length: 0.7, level: 0.055 }); noise(c, o, { at: at + len * 0.69 + 0.6, length: 0.08, level: 0.12, from: 4200, to: 1800, q: 1.5 }); [72, 79].forEach((m, i) => note(c, o, { at: at + len * 0.88 + i * 0.12, midi: m, length: 0.7, level: 0.045 })); },
  dmEnd: (c, o, at, len) => { for (let i = 0; i < 3; i++) noise(c, o, { at: at + 0.4 + i * 0.6, length: 0.4, level: 0.12, type: 'lowpass', from: 150, to: 50, q: 1.5 }); [67, 71, 74].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.12, midi: m, length: 1.2, level: 0.05 })); },
  // Phayao the kingdom, second film: a moat, an army that becomes a friend, two armies, bricks, a road south, silence, and bricks again
  kyHook: (c, o, at, len) => { [48, 60, 67].forEach((m) => note(c, o, { at: at + 0.05, midi: m, length: 1.4, level: 0.055 })); [64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.34 + i * 0.16, midi: m, length: 0.7, level: 0.045 })); noise(c, o, { at: at + len * 0.66, length: 2, level: 0.08, from: 1300, to: 220, q: 0.8, attack: 0.3 }); [57, 52].forEach((m, i) => note(c, o, { at: at + len * 0.75 + i * 0.25, midi: m, length: 1.1, level: 0.055 })); },
  kyBorn: (c, o, at, len) => { [60, 64, 67].forEach((m, i) => note(c, o, { at: at + 0.6 + i * 0.13, midi: m, length: 0.8, level: 0.045 })); noise(c, o, { at: at + len * 0.4, length: 2, level: 0.05, from: 500, to: 1400, q: 0.8, attack: 0.5 }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.64 + i * 0.26, length: 0.14, level: 0.09, type: 'lowpass', from: 480, to: 170, q: 2 }); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.87 + i * 0.1, midi: m, length: 0.9, level: 0.05 })); },
  kyKing: (c, o, at, len) => { for (let i = 0; i < 9; i++) noise(c, o, { at: at + 0.5 + i * 0.3, length: 0.12, level: 0.09, type: 'lowpass', from: 260, to: 100, q: 2 }); note(c, o, { at: at + len * 0.26, midi: 48, length: 1.2, level: 0.06 }); [60, 64].forEach((m, i) => note(c, o, { at: at + len * 0.6 + i * 0.16, midi: m, length: 0.7, level: 0.045 })); [64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.12, midi: m, length: 1, level: 0.05 })); },
  kyThree: (c, o, at, len) => { [67, 71].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.16, midi: m, length: 0.8, level: 0.045 })); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.38 + i * 0.28, midi: m, length: 1.4, level: 0.05 })); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.78 + i * 0.1, midi: m, length: 1.1, level: 0.05 })); },
  kyFall: (c, o, at, len) => { [64, 60, 57].forEach((m, i) => note(c, o, { at: at + 0.8 + i * 0.24, midi: m, length: 0.8, level: 0.05 })); for (let i = 0; i < 14; i++) noise(c, o, { at: at + len * 0.3 + i * 0.26, length: 0.11, level: 0.09, type: 'lowpass', from: 260, to: 100, q: 2 }); noise(c, o, { at: at + len * 0.6, length: 0.9, level: 0.13, type: 'lowpass', from: 420, to: 70, q: 1 }); [50, 46].forEach((m, i) => note(c, o, { at: at + len * 0.72 + i * 0.22, midi: m, length: 1.1, level: 0.07 })); },
  kyGold: (c, o, at, len) => { [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + 0.8 + i * 0.15, midi: m, length: 1, level: 0.045 })); noise(c, o, { at: at + len * 0.4, length: 1.2, level: 0.05, from: 500, to: 1700, q: 1, attack: 0.3 }); seBubbles(c, o, at + len * 0.75, len * 0.2); },
  kyBuddha: (c, o, at, len) => { for (let i = 0; i < 5; i++) noise(c, o, { at: at + 0.9 + i * 0.32, length: 0.07, level: 0.09, from: 1500, to: 700, q: 3 }); for (let i = 0; i < 6; i++) note(c, o, { at: at + len * 0.27 + i * 0.09, midi: 84 + (i * 5) % 12, length: 0.16, level: 0.035 }); noise(c, o, { at: at + len * 0.41, length: 0.8, level: 0.07, from: 300, to: 1500, q: 0.9, attack: 0.2 }); note(c, o, { at: at + len * 0.64, midi: 52, length: 1.2, level: 0.06 }); for (let i = 0; i < 9; i++) noise(c, o, { at: at + len * 0.8 + i * 0.2, length: 0.06, level: 0.075, from: 1500, to: 700, q: 3 }); [60, 67, 72, 79].forEach((m) => note(c, o, { at: at + len * 0.94, midi: m, length: 2, level: 0.045 })); },
  kyBurma: (c, o, at, len) => { [50, 46].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.22, midi: m, length: 1, level: 0.065 })); [60, 64].forEach((m, i) => note(c, o, { at: at + len * 0.3 + i * 0.14, midi: m, length: 0.6, level: 0.045 })); for (let i = 0; i < 16; i++) noise(c, o, { at: at + len * 0.45 + i * 0.24, length: 0.11, level: 0.09, type: 'lowpass', from: 260, to: 100, q: 2 }); for (let i = 0; i < 10; i++) noise(c, o, { at: at + len * 0.76 + i * 0.19, length: 0.05, level: 0.06, from: 900, to: 400, q: 2 }); },
  kyEmpty: (c, o, at, len) => { noise(c, o, { at: at + 0.2, length: len * 0.9, level: 0.07, from: 700, to: 300, q: 0.7, attack: 1 }); [57, 52, 45].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.5, midi: m, length: 1.8, level: 0.05 })); for (let i = 0; i < 5; i++) note(c, o, { at: at + len * 0.6 + i * 0.31, midi: 95 - (i % 2) * 2, length: 0.05, level: 0.02 }); },
  kyBack: (c, o, at, len) => { [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.12 + i * 0.13, midi: m, length: 0.9, level: 0.05 })); for (let i = 0; i < 8; i++) noise(c, o, { at: at + len * 0.34 + i * 0.2, length: 0.05, level: 0.06, from: 900, to: 400, q: 2 }); noise(c, o, { at: at + len * 0.55, length: 0.8, level: 0.11, type: 'lowpass', from: 420, to: 80, q: 1 }); note(c, o, { at: at + len * 0.56, midi: 46, length: 1, level: 0.065 }); for (let i = 0; i < 12; i++) noise(c, o, { at: at + len * 0.77 + i * 0.2, length: 0.06, level: 0.08, from: 1500, to: 700, q: 3 }); },
  kyHall: (c, o, at, len) => { for (let i = 0; i < 8; i++) noise(c, o, { at: at + 1 + i * 0.3, length: 0.09, level: 0.09, type: 'lowpass', from: 900, to: 260, q: 2 }); [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.11, midi: m, length: 1.3, level: 0.05 })); },
  kyProv: (c, o, at, len) => { [60, 64].forEach((m, i) => note(c, o, { at: at + 0.8 + i * 0.15, midi: m, length: 0.7, level: 0.045 })); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.66 + i * 0.12, midi: m, length: 1.2, level: 0.055 })); },
  kyEnd: (c, o, at, len) => { noise(c, o, { at: at + 0.4, length: 1.4, level: 0.05, from: 1700, to: 500, q: 1, attack: 0.3 }); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.35 + i * 0.15, midi: m, length: 1.1, level: 0.045 })); [67, 71, 74].forEach((m, i) => note(c, o, { at: at + len * 0.74 + i * 0.12, midi: m, length: 1.2, level: 0.05 })); },
  // Phayao lake, second film: a pond, a gate, a rising lake, a stone in the mud, a dry year, and mud from the hills
  kwHook: (c, o, at, len) => { note(c, o, { at: at + 0.05, midi: 36, length: 1.6, level: 0.08 }); seBubbles(c, o, at + 0.3, len * 0.8); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.13, midi: m, length: 0.8, level: 0.045 })); },
  kwWhere: (c, o, at, len) => { noise(c, o, { at: at + 0.4, length: 1.6, level: 0.07, from: 1900, to: 400, q: 1, attack: 0.3 }); [67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.27 + i * 0.13, midi: m, length: 0.6, level: 0.045 })); noise(c, o, { at: at + len * 0.5, length: len * 0.22, level: 0.06, from: 500, to: 1500, q: 0.8, attack: 0.5 }); [62, 67, 71].forEach((m, i) => note(c, o, { at: at + len * 0.8 + i * 0.13, midi: m, length: 0.7, level: 0.045 })); },
  kwBefore: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + 0.4 + i * 0.13, midi: 76 - i * 2, length: 0.1, level: 0.035, type: 'triangle' }); for (let i = 0; i < 7; i++) note(c, o, { at: at + len * 0.6 + i * 0.19, midi: 88 + (i % 3) * 3, length: 0.07, level: 0.035 }); noise(c, o, { at: at + len * 0.8, length: len * 0.1, level: 0.09, from: 2600, to: 3400, q: 0.6, attack: 0.2 }); [55, 52].forEach((m, i) => note(c, o, { at: at + len * 0.92 + i * 0.16, midi: m, length: 0.4, level: 0.05 })); },
  kwGate: (c, o, at, len) => { for (let i = 0; i < 4; i++) noise(c, o, { at: at + 1.1 + i * 0.22, length: 0.16, level: 0.1, type: 'lowpass', from: 500, to: 180, q: 2 }); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.25 + i * 0.12, midi: m, length: 0.5, level: 0.045 })); noise(c, o, { at: at + len * 0.42, length: len * 0.36, level: 0.11, from: 260, to: 1100, q: 0.7, attack: 0.6 }); seBubbles(c, o, at + len * 0.6, len * 0.2); [64, 60].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.22, midi: m, length: 0.7, level: 0.05 })); },
  kwDepth: (c, o, at, len) => { noise(c, o, { at: at + 0.2, length: 0.7, level: 0.08, from: 400, to: 2000, q: 1, attack: 0.1 }); [72, 74, 76, 77].forEach((m, i) => note(c, o, { at: at + len * 0.4 + i * 0.12, midi: m, length: 0.12, level: 0.045, type: 'triangle' })); seBubbles(c, o, at + len * 0.6, len * 0.35); },
  kwFind: (c, o, at, len) => { seBubbles(c, o, at + 0.3, len * 0.25); [67, 71, 74, 79].forEach((m, i) => note(c, o, { at: at + len * 0.2 + i * 0.12, midi: m, length: 0.9, level: 0.045 })); noise(c, o, { at: at + len * 0.45, length: 1.4, level: 0.08, from: 300, to: 1400, q: 0.8, attack: 0.4 }); [62, 65].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.15, midi: m, length: 0.6, level: 0.05 })); },
  kwStone: (c, o, at, len) => { seBubbles(c, o, at + 0.2, len * 0.2); [48, 60].forEach((m) => note(c, o, { at: at + len * 0.22, midi: m, length: 1, level: 0.06 })); for (let i = 0; i < 8; i++) noise(c, o, { at: at + len * 0.26 + i * 0.14, length: 0.06, level: 0.05, from: 1800, to: 900, q: 3 }); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.45 + i * 0.12, midi: m, length: 1.1, level: 0.05 })); [55, 62].forEach((m) => note(c, o, { at: at + len * 0.85, midi: m, length: 1.4, level: 0.05 })); },
  kwBack: (c, o, at, len) => { [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + 0.8 + i * 0.14, midi: m, length: 1.1, level: 0.05 })); [0.4, 0.66, 0.82].forEach((k) => { note(c, o, { at: at + len * k, midi: 79, length: 1.8, level: 0.045 }); note(c, o, { at: at + len * k, midi: 67, length: 1.8, level: 0.035 }); }); seBubbles(c, o, at + len * 0.7, len * 0.25); },
  kwDry: (c, o, at, len) => { noise(c, o, { at: at + len * 0.12, length: 1.8, level: 0.08, from: 1300, to: 250, q: 0.8, attack: 0.3 }); [57, 53].forEach((m, i) => note(c, o, { at: at + len * 0.2 + i * 0.2, midi: m, length: 0.8, level: 0.05 })); [72, 74, 76].forEach((m, i) => note(c, o, { at: at + len * (0.53 + i * 0.07), midi: m, length: 0.2, level: 0.05, type: 'triangle' })); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.1, midi: m, length: 1, level: 0.05 })); },
  kwMud: (c, o, at, len) => { [50, 46].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.2, midi: m, length: 0.7, level: 0.07 })); noise(c, o, { at: at + len * 0.2, length: len * 0.2, level: 0.1, from: 2600, to: 3200, q: 0.6, attack: 0.3 }); noise(c, o, { at: at + len * 0.24, length: len * 0.17, level: 0.08, type: 'lowpass', from: 300, to: 160, q: 1, attack: 0.4 }); note(c, o, { at: at + len * 0.44, midi: 72, length: 0.25, level: 0.055, type: 'triangle' }); note(c, o, { at: at + len * 0.54, midi: 60, length: 0.4, level: 0.06, type: 'triangle' }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.83 + i * 0.36, length: 0.2, level: 0.09, type: 'lowpass', from: 420, to: 160, q: 2 }); },
  kwEnd: (c, o, at, len) => { seBubbles(c, o, at + 0.3, len * 0.5); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + 0.6 + i * 0.16, midi: m, length: 1.2, level: 0.045 })); noise(c, o, { at: at + len * 0.72, length: 1.1, level: 0.06, from: 400, to: 1700, q: 1, attack: 0.3 }); [67, 71, 74].forEach((m, i) => note(c, o, { at: at + len * 0.85 + i * 0.12, midi: m, length: 1.2, level: 0.05 })); },
  // Wiang Nong Lom: water, a dragged eel, three great thuds, then the hunt for proof
  wlHook: (c, o, at, len) => { note(c, o, { at: at + 0.05, midi: 36, length: 1.6, level: 0.08 }); seBubbles(c, o, at + 0.3, len * 0.8); [60, 63, 67].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.13, midi: m, length: 0.8, level: 0.045 })); },
  wlWhere: (c, o, at, len) => { noise(c, o, { at: at + 0.3, length: 1.2, level: 0.07, from: 500, to: 1900, q: 1, attack: 0.4 }); [67, 72, 76].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.13, midi: m, length: 0.6, level: 0.045 })); seBubbles(c, o, at + len * 0.4, len * 0.55); },
  wlEel: (c, o, at, len) => { [64, 67, 71, 74].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.15, midi: m, length: 0.6, level: 0.045 })); noise(c, o, { at: at + len * 0.28, length: 0.8, level: 0.1, from: 900, to: 300, q: 1, attack: 0.05 }); for (let i = 0; i < 8; i++) note(c, o, { at: at + len * 0.51 + i * 0.24, midi: 45 + (i % 2) * 5, length: 0.12, level: 0.055, type: 'triangle' }); [72, 76, 79].forEach((m, i) => note(c, o, { at: at + len * 0.67 + i * 0.08, midi: m, length: 0.3, level: 0.04, type: 'triangle' })); [64, 60].forEach((m, i) => note(c, o, { at: at + len * 0.86 + i * 0.25, midi: m, length: 0.6, level: 0.045 })); },
  wlNight: (c, o, at, len) => { [0.07, 0.29, 0.52].forEach((k, i) => { note(c, o, { at: at + len * k, midi: 31 - i, length: 1.2 + i * 0.4, level: 0.13 + i * 0.03 }); noise(c, o, { at: at + len * k, length: 1.1 + i * 0.6, level: 0.13 + i * 0.05, type: 'lowpass', from: 240, to: 70, q: 1, attack: 0.02 }); }); noise(c, o, { at: at + len * 0.58, length: len * 0.2, level: 0.15, from: 300, to: 1300, q: 0.7, attack: 0.5 }); seBubbles(c, o, at + len * 0.7, len * 0.25); [57, 60, 64].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.15, midi: m, length: 1, level: 0.045 })); },
  wlAsk: (c, o, at, len) => { [62, 65, 69].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.13, midi: m, length: 0.5, level: 0.045 })); for (let i = 0; i < 6; i++) note(c, o, { at: at + len * 0.4 + i * 0.14, midi: 84, length: 0.04, level: 0.04, type: 'triangle' }); [67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.78 + i * 0.12, midi: m, length: 0.6, level: 0.05 })); },
  wlDig: (c, o, at, len) => { for (let i = 0; i < 16; i++) note(c, o, { at: at + len * 0.24 + i * 0.14, midi: 72 + (i % 5) * 2, length: 0.06, level: 0.035, type: 'triangle' }); [48, 47].forEach((m, i) => note(c, o, { at: at + len * 0.5 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); [43, 55, 62].forEach((m) => note(c, o, { at: at + len * 0.64, midi: m, length: 1.8, level: 0.06 })); [48, 47].forEach((m, i) => note(c, o, { at: at + len * 0.88 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); },
  wlFault: (c, o, at, len) => { noise(c, o, { at: at + len * 0.2, length: 1.4, level: 0.07, from: 300, to: 1500, q: 2, attack: 0.3 }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.4 + i * 0.3, length: 0.16, level: 0.1, type: 'lowpass', from: 500, to: 180, q: 2 }); note(c, o, { at: at + len * 0.68, midi: 30, length: 1.4, level: 0.15 }); noise(c, o, { at: at + len * 0.68, length: 1.3, level: 0.15, type: 'lowpass', from: 260, to: 70, q: 1, attack: 0.02 }); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.87 + i * 0.09, midi: m, length: 0.9, level: 0.05 })); },
  wlLiquid: (c, o, at, len) => { [62, 66].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.14, midi: m, length: 0.5, level: 0.045 })); seBubbles(c, o, at + len * 0.2, len * 0.2); noise(c, o, { at: at + len * 0.4, length: len * 0.36, level: 0.13, type: 'lowpass', from: 210, to: 90, q: 1, attack: 0.15 }); for (let i = 0; i < 14; i++) note(c, o, { at: at + len * 0.4 + i * 0.22, midi: 33 + (i % 2) * 2, length: 0.2, level: 0.07 }); seBubbles(c, o, at + len * 0.58, len * 0.24); note(c, o, { at: at + len * 0.84, midi: 38, length: 1, level: 0.09 }); },
  wlBasin: (c, o, at, len) => { [48, 47].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); seBubbles(c, o, at + len * 0.22, len * 0.16); noise(c, o, { at: at + len * 0.42, length: len * 0.36, level: 0.08, type: 'lowpass', from: 170, to: 240, q: 3, attack: 0.5 }); noise(c, o, { at: at + len * 0.74, length: 1.5, level: 0.08, from: 400, to: 1500, q: 0.8, attack: 0.3 }); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.1, midi: m, length: 0.9, level: 0.05 })); },
  wlSum: (c, o, at, len) => { [67, 72].forEach((m, i) => note(c, o, { at: at + 0.7 + i * 0.1, midi: m, length: 0.5, level: 0.05 })); [48, 47].forEach((m, i) => note(c, o, { at: at + len * 0.36 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); [60, 64, 67, 71].forEach((m, i) => note(c, o, { at: at + len * 0.64 + i * 0.16, midi: m, length: 1.2, level: 0.045 })); },
  wlNow: (c, o, at, len) => { note(c, o, { at: at + 0.4, midi: 40, length: 0.8, level: 0.08 }); noise(c, o, { at: at + len * 0.28, length: 1.6, level: 0.12, type: 'lowpass', from: 230, to: 80, q: 1, attack: 0.1 }); noise(c, o, { at: at + len * 0.52, length: len * 0.4, level: 0.09, type: 'lowpass', from: 210, to: 100, q: 1, attack: 0.1 }); [72, 74, 76].forEach((m, i) => note(c, o, { at: at + len * (0.58 + i * 0.11), midi: m, length: 0.2, level: 0.055, type: 'triangle' })); },
  wlEnd: (c, o, at, len) => { [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.16, midi: m, length: 1.2, level: 0.045 })); seBubbles(c, o, at + len * 0.7, len * 0.25); [67, 71, 74].forEach((m, i) => note(c, o, { at: at + len * 0.78 + i * 0.12, midi: m, length: 1.2, level: 0.05 })); },
  nlHook: (c, o, at, len) => { noise(c, o, { at: at + 0.05, length: 1.6, level: 0.14, type: 'lowpass', from: 80, to: 240, q: 1, attack: 0.5 }); [0.6, 1.5, 2.7, 3.6].forEach((d, i) => note(c, o, { at: at + d, midi: 88 - (i % 2) * 5, length: 0.35, level: 0.04 })); [57, 60, 64].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.12, midi: m, length: 0.9, level: 0.05 })); },
  nlWhere: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 1.4, level: 0.08, from: 600, to: 2800, q: 1, attack: 0.4 }); note(c, o, { at: at + 1.2, midi: 76, length: 0.4, level: 0.05 }); note(c, o, { at: at + len * 0.36, midi: 81, length: 0.06, level: 0.06, type: 'triangle' }); noise(c, o, { at: at + len * 0.7, length: 1.4, level: 0.14, type: 'lowpass', from: 90, to: 300, q: 1, attack: 0.5 }); },
  nlRain: (c, o, at, len) => { note(c, o, { at: at + 0.1, midi: 81, length: 0.06, level: 0.06, type: 'triangle' }); for (let i = 0; i < 9; i++) note(c, o, { at: at + 1.7 + i * 0.16, midi: 55 + (i % 2) * 3, length: 0.05, level: 0.04, type: 'triangle' }); noise(c, o, { at: at + len * 0.58, length: len * 0.42, level: 0.07, from: 2600, to: 2200, q: 0.5, attack: 0.5 }); noise(c, o, { at: at + len * 0.64, length: 1.7, level: 0.16, type: 'lowpass', from: 140, to: 60, q: 1, attack: 0.15 }); },
  nlWhy: (c, o, at, len) => { noise(c, o, { at: at + 0.05, length: len * 0.6, level: 0.055, from: 2400, to: 1900, q: 0.5, attack: 0.3 }); for (let i = 0; i < 18; i++) note(c, o, { at: at + 1.3 + i * 0.17, midi: 84 - ((i * 5) % 13), length: 0.08, level: 0.03 }); for (let i = 0; i < 8; i++) note(c, o, { at: at + len * 0.58 + i * 0.13, midi: 52 + i, length: 0.1, level: 0.045, type: 'triangle' }); seBubbles(c, o, at + len * 0.78, len * 0.2); },
  nlLive: (c, o, at, len) => { [57, 60, 64].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.16, midi: m, length: 0.7, level: 0.045 })); for (let i = 0; i < 9; i++) note(c, o, { at: at + len * 0.26 + i * 0.42, midi: 86 - ((i * 5) % 9), length: 0.16, level: 0.045 }); [60, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.52 + i * 0.25, midi: m, length: 1.6, level: 0.04 })); for (let i = 0; i < 9; i++) noise(c, o, { at: at + len * 0.75 + i * 0.36, length: 0.09, level: 0.09, from: 1500, to: 700, q: 2 }); },
  nlPlan: (c, o, at, len) => { note(c, o, { at: at + 0.4, midi: 52, length: 0.6, level: 0.05 }); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * 0.18 + i * 0.4, midi: 72 + i * 2, length: 0.08, level: 0.05, type: 'triangle' }); for (let i = 0; i < 8; i++) note(c, o, { at: at + len * 0.35 + i * 0.22, midi: 69 - i, length: 0.1, level: 0.04, type: 'triangle' }); noise(c, o, { at: at + len * 0.52, length: len * 0.24, level: 0.07, type: 'lowpass', from: 300, to: 420, q: 4, attack: 0.3 }); [0.31, 0.79].forEach((k) => [48, 47].forEach((m, i) => note(c, o, { at: at + len * k + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' }))); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.87 + i * 0.1, midi: m, length: 0.9, level: 0.05 })); },
  nlDive: (c, o, at, len) => { [60, 62, 64, 67].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.12, level: 0.05, type: 'triangle' })); seBubbles(c, o, at + len * 0.36, len * 0.5); [48, 47].forEach((m, i) => note(c, o, { at: at + len * 0.87 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); },
  nlClimb: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 1, level: 0.07, from: 600, to: 2000, q: 1, attack: 0.3 }); for (let i = 0; i < 12; i++) note(c, o, { at: at + len * 0.3 + i * len * 0.045, midi: 76 - i, length: 0.07, level: 0.04, type: 'triangle' }); [48, 47].forEach((m, i) => note(c, o, { at: at + len * 0.87 + i * 0.13, midi: m, length: 0.22, level: 0.07, type: 'triangle' })); },
  nlPump: (c, o, at, len) => { for (let d = 0.1; d < len * 0.27; d += 0.16) note(c, o, { at: at + d, midi: 38, length: 0.08, level: 0.05, type: 'triangle' }); noise(c, o, { at: at + 0.2, length: len * 0.7, level: 0.05, from: 900, to: 1300, q: 0.7, attack: 0.4 }); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.57 + i * 0.11, length: 0.08, level: 0.09, type: 'lowpass', from: 420, to: 160, q: 2 }); [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.09, midi: m, length: 0.9, level: 0.055 })); },
  nlFound: (c, o, at, len) => { seBubbles(c, o, at + 0.2, len * 0.32); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.38 + i * 0.1, midi: m, length: 1, level: 0.06 })); },
  nlOut: (c, o, at, len) => { note(c, o, { at: at + 0.4, midi: 52, length: 0.5, level: 0.05 }); seBubbles(c, o, at + len * 0.25, len * 0.45); for (let i = 0; i < 13; i++) note(c, o, { at: at + len * 0.42 + i * len * 0.038, midi: 64 + i, length: 0.14, level: 0.045 }); [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + len * 0.93 + i * 0.07, midi: m, length: 0.7, level: 0.05 })); },
  nlEnd: (c, o, at, len) => { [57, 64, 69].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.35, midi: m, length: 1.8, level: 0.045 })); [60, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.36 + i * 0.3, midi: m, length: 1.8, level: 0.045 })); [67, 71, 74, 79].forEach((m, i) => note(c, o, { at: at + len * 0.68 + i * 0.09, midi: m, length: 0.8, level: 0.05 })); },
  // the map film of Phayao lake
  psHook: (c, o, at, len) => { noise(c, o, { at: at + 0.05, length: len * 0.98, level: 0.05, from: 1500, to: 1100, q: 0.6, attack: 0.5 }); [84, 88].forEach((m, i) => note(c, o, { at: at + 0.9 + i * 0.12, midi: m, length: 0.4, level: 0.04 })); [64, 67, 71].forEach((m, i) => note(c, o, { at: at + len * 0.42 + i * 0.09, midi: m, length: 0.8, level: 0.06 })); },
  psWhere: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 1.3, level: 0.08, from: 600, to: 2800, q: 1, attack: 0.4 }); note(c, o, { at: at + 1.0, midi: 76, length: 0.4, level: 0.05 }); for (let i = 0; i < 8; i++) note(c, o, { at: at + len * 0.6 + i * 0.12, midi: 70 + i, length: 0.06, level: 0.035, type: 'triangle' }); },
  psFall: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: len * 0.95, level: 0.055, from: 1300, to: 1000, q: 0.6, attack: 0.6 }); note(c, o, { at: at + 0.6, midi: 81, length: 0.06, level: 0.06, type: 'triangle' }); for (let i = 0; i < 8; i++) note(c, o, { at: at + len * 0.48 + i * 0.07, midi: 60 + i * 2, length: 0.07, level: 0.05, type: 'triangle' }); },
  psWarm: (c, o, at, len) => { for (let i = 0; i < 9; i++) note(c, o, { at: at + 0.9 + i * 0.11, midi: 60 + i, length: 0.08, level: 0.04, type: 'triangle' }); [67, 71, 74].forEach((m, i) => note(c, o, { at: at + len * 0.72 + i * 0.09, midi: m, length: 0.8, level: 0.05 })); },
  psWhy: (c, o, at, len) => { [57, 60, 63].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.2, midi: m, length: 0.6, level: 0.05 })); noise(c, o, { at: at + len * 0.13, length: 1.5, level: 0.16, type: 'lowpass', from: 90, to: 320, q: 1, attack: 0.5 }); for (let i = 0; i < 26; i++) noise(c, o, { at: at + len * 0.28 + i * 0.11, length: 0.05, level: 0.03, from: 3200, to: 2400, q: 2 }); for (let i = 0; i < 12; i++) note(c, o, { at: at + len * 0.5 + i * len * 0.018, midi: 64 - i, length: 0.12, level: 0.04 }); for (let i = 0; i < 12; i++) note(c, o, { at: at + len * 0.8 + i * len * 0.013, midi: 60 + i * 2, length: 0.1, level: 0.035 }); },
  psPool: (c, o, at, len) => { [0, 0.18, 0.4].forEach((d, i) => note(c, o, { at: at + 0.9 + d, midi: 70 + i * 4, length: 0.14, level: 0.06 })); noise(c, o, { at: at + len * 0.5, length: len * 0.48, level: 0.07, from: 900, to: 1500, q: 0.6, attack: 0.6 }); },
  psClear: (c, o, at, len) => { [79, 84, 88].forEach((m, i) => note(c, o, { at: at + 0.7 + i * 0.09, midi: m, length: 0.6, level: 0.04 })); note(c, o, { at: at + len * 0.5, midi: 91, length: 0.5, level: 0.05 }); note(c, o, { at: at + len * 0.5 + 0.1, midi: 86, length: 0.5, level: 0.035 }); },
  psEnd: (c, o, at, len) => { noise(c, o, { at: at + 0.5, length: 2.2, level: 0.05, from: 400, to: 900, q: 0.7, attack: 0.9 }); noise(c, o, { at: at + len * 0.42, length: len * 0.55, level: 0.045, from: 1300, to: 1000, q: 0.6, attack: 0.6 }); [67, 71, 74, 79].forEach((m, i) => note(c, o, { at: at + len * 0.72 + i * 0.08, midi: m, length: 0.8, level: 0.05 })); },
  dnHook: (c, o, at, len) => { [0, 1, 2, 3].forEach((i) => { note(c, o, { at: at + 0.15 + i * 0.55, midi: 31, length: 0.4, level: 0.2, type: 'triangle' }); noise(c, o, { at: at + 0.15 + i * 0.55, length: 0.25, level: 0.08, type: 'lowpass', from: 260, to: 90, q: 1 }); }); note(c, o, { at: at + len * 0.36, midi: 72, length: 0.12, level: 0.05 }); noise(c, o, { at: at + len * 0.64, length: 0.8, level: 0.08, from: 2600, to: 500, q: 1, attack: 0.2 }); [0, 1, 2, 3, 4].forEach((i) => note(c, o, { at: at + len * 0.72 + i * 0.09, midi: 74 + i * 2, length: 0.09, level: 0.045 })); },
  dnWhere: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 1.3, level: 0.08, from: 600, to: 2800, q: 1, attack: 0.4 }); noise(c, o, { at: at + len * 0.36, length: 1.2, level: 0.08, from: 2800, to: 500, q: 1, attack: 0.3 }); [0, 1, 2, 3, 4, 5].forEach((i) => note(c, o, { at: at + len * 0.44 + i * 0.09, midi: 72 + i * 2, length: 0.08, level: 0.04 })); [60, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.82 + i * 0.06, midi: m, length: 0.8, level: 0.055 })); },
  dnDig: (c, o, at, len) => { for (let i = 0; i < 16; i++) note(c, o, { at: at + 0.7 + i * 0.16, midi: 76 + (i % 4) * 2, length: 0.05, level: 0.04, type: 'triangle' }); note(c, o, { at: at + len * 0.36, midi: 67, length: 0.4, level: 0.06 }); [60, 64, 67].forEach((m, i) => note(c, o, { at: at + len * 0.72 + i * 0.08, midi: m, length: 0.8, level: 0.055 })); },
  dnThen: (c, o, at, len) => { noise(c, o, { at: at + 0.3, length: 1.4, level: 0.08, from: 2400, to: 400, q: 1, attack: 0.5 }); for (let i = 0; i < 6; i++) { const t = at + len * 0.38 + i * len * 0.045; note(c, o, { at: t, midi: 36 + i, length: 0.3, level: 0.16, type: 'triangle' }); noise(c, o, { at: t, length: 0.25, level: 0.07, type: 'lowpass', from: 500, to: 140, q: 1 }); } noise(c, o, { at: at + len * 0.8, length: 1.6, level: 0.13, type: 'lowpass', from: 120, to: 420, q: 1, attack: 0.6 }); },
  dnMystery: (c, o, at, len) => { [57, 60, 63].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.22, midi: m, length: 0.7, level: 0.06 })); [67, 72, 76, 79].forEach((m, i) => note(c, o, { at: at + len * 0.6 + i * 0.08, midi: m, length: 0.7, level: 0.045 })); },
  dnApe: (c, o, at, len) => { noise(c, o, { at: at + 0.3, length: 1.2, level: 0.07, from: 600, to: 2400, q: 1, attack: 0.4 }); [72, 79, 84].forEach((m, i) => note(c, o, { at: at + len * 0.36 + i * 0.07, midi: m, length: 0.9, level: 0.05 })); note(c, o, { at: at + len * 0.72, midi: 55, length: 0.6, level: 0.08, type: 'triangle' }); },
  dnName: (c, o, at, len) => { for (let i = 0; i < 10; i++) note(c, o, { at: at + 0.9 + i * 0.06, midi: 79, length: 0.03, level: 0.035, type: 'triangle' }); noise(c, o, { at: at + len * 0.52, length: 1.6, level: 0.09, from: 500, to: 3000, q: 1, attack: 0.5 }); [0, 1, 2].forEach((i) => note(c, o, { at: at + len * 0.7 + i * 0.35, midi: 72 + i * 3, length: 0.6, level: 0.045 })); },
  dnEnd: (c, o, at, len) => { noise(c, o, { at: at + 0.2, length: 1.4, level: 0.08, from: 2800, to: 500, q: 1, attack: 0.4 }); [0, 1].forEach((i) => note(c, o, { at: at + 1.6 + i * 0.5, midi: 31, length: 0.4, level: 0.15, type: 'triangle' })); [67, 71, 74, 79].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.08, midi: m, length: 0.8, level: 0.05 })); },
  kgHook: (c, o, at, len) => { [48, 55, 60, 64].forEach((m, i) => note(c, o, { at: at + 0.05 + i * 0.04, midi: m, length: 1.1, level: 0.06, type: 'triangle' })); [0.36, 0.48].forEach((d) => note(c, o, { at: at + len * d, midi: 45, length: 0.3, level: 0.12, type: 'triangle' })); noise(c, o, { at: at + len * 0.64, length: 1.7, level: 0.1, from: 2600, to: 260, q: 1, attack: 0.3 }); },
  kgBorn: (c, o, at, len) => { [0, 1, 2, 3, 4, 5].forEach((i) => note(c, o, { at: at + 0.3 + i * 0.13, midi: 67 + (i % 3) * 4, length: 0.12, level: 0.04 })); noise(c, o, { at: at + len * 0.35, length: 1.2, level: 0.05, from: 600, to: 1500, q: 1, attack: 0.4 }); noise(c, o, { at: at + len * 0.68, length: 1.3, level: 0.08, from: 500, to: 2600, q: 1, attack: 0.4 }); },
  kgKing: (c, o, at, len) => { [0, 1, 2, 3, 4, 5].forEach((i) => note(c, o, { at: at + len * 0.37 + i * 0.22, midi: 38 + (i % 2) * 3, length: 0.2, level: 0.16, type: 'triangle' })); [60, 64, 67, 72].forEach((m, i) => note(c, o, { at: at + len * 0.84 + i * 0.08, midi: m, length: 0.7, level: 0.05 })); },
  kgThree: (c, o, at, len) => { noise(c, o, { at: at + 0.4, length: 0.9, level: 0.06, from: 700, to: 2200, q: 1, attack: 0.3 }); [0, 1, 2].forEach((i) => note(c, o, { at: at + len * 0.38 + i * 0.3, midi: 60 + i * 4, length: 0.6, level: 0.07 })); note(c, o, { at: at + len * 0.8, midi: 76, length: 0.7, level: 0.05 }); },
  kgFall: (c, o, at, len) => { [0, 1, 2, 3].forEach((i) => note(c, o, { at: at + 0.7 + i * 0.2, midi: 38, length: 0.2, level: 0.16, type: 'triangle' })); noise(c, o, { at: at + 1.9, length: 0.8, level: 0.15, type: 'lowpass', from: 700, to: 120, q: 1 }); note(c, o, { at: at + len * 0.6, midi: 53, length: 1.2, level: 0.07 }); },
  kgBuddha: (c, o, at, len) => [0.34, 0.68].forEach((d) => [60, 67, 72, 79].forEach((m, i) => note(c, o, { at: at + len * d + i * 0.03, midi: m, length: 1.9, level: 0.04 }))),
  kgEmpty: (c, o, at, len) => { [0, 1, 2, 3, 4, 5, 6].forEach((i) => note(c, o, { at: at + 0.8 + i * 0.2, midi: 36 + (i % 2) * 2, length: 0.2, level: 0.15, type: 'triangle' })); noise(c, o, { at: at + len * 0.66, length: len * 0.3, level: 0.07, type: 'lowpass', from: 900, to: 300, q: 0.8, attack: 0.8 }); note(c, o, { at: at + len * 0.72, midi: 50, length: 1.6, level: 0.06 }); },
  kgBack: (c, o, at, len) => { [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => note(c, o, { at: at + 0.6 + i * 0.18, midi: 64 + [0, 3, 7, 12][i % 4], length: 0.14, level: 0.045 })); [60, 64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + len * 0.76 + i * 0.07, midi: m, length: 0.9, level: 0.05 })); },
  kgEnd: (c, o, at, len) => { noise(c, o, { at: at + 0.4, length: 1.2, level: 0.06, from: 500, to: 2200, q: 1, attack: 0.4 }); [0, 1, 2].forEach((i) => note(c, o, { at: at + len * 0.66 + i * 0.4, midi: 72 + i * 4, length: 0.3, level: 0.06 })); },
  pkHook: (c, o, at, len) => { note(c, o, { at: at + 0.05, midi: 67, length: 0.4, level: 0.07, type: 'triangle' }); [0.74, 0.79, 0.84].forEach((d, i) => note(c, o, { at: at + len * d, midi: 60 + i * 4, length: 0.4, level: 0.07 })); },
  pkSky: (c, o, at, len) => { noise(c, o, { at: at + 0.05, length: 1.0, level: 0.11, from: 500, to: 3400, q: 1, attack: 0.4 }); noise(c, o, { at: at + 1.8, length: 1.8, level: 0.1, from: 3200, to: 400, q: 1, attack: 0.3 }); noise(c, o, { at: at + len * 0.72, length: 1.6, level: 0.07, from: 500, to: 2400, q: 1, attack: 0.4 }); },
  pkMarsh: (c, o, at, len) => { [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => note(c, o, { at: at + 0.3 + i * 0.17, midi: 84 - i * 2, length: 0.09, level: 0.04 })); [0.45, 0.52, 0.59, 0.72, 0.77].forEach((d, i) => note(c, o, { at: at + len * d, midi: 79 + (i % 3) * 3, length: 0.12, level: 0.045 })); },
  pkGate: (c, o, at, len) => { noise(c, o, { at: at + 1.6, length: 0.7, level: 0.14, type: 'lowpass', from: 500, to: 160, q: 1 }); note(c, o, { at: at + 2.3, midi: 38, length: 0.5, level: 0.2, type: 'triangle' }); noise(c, o, { at: at + len * 0.28, length: len * 0.45, level: 0.07, type: 'lowpass', from: 500, to: 1400, q: 0.7, attack: 0.8 }); splashAt(c, o, at + len * 0.3); },
  pkLost: (c, o, at, len) => { note(c, o, { at: at + 0.4, midi: 57, length: 0.9, level: 0.07 }); [0, 1, 2].forEach((i) => note(c, o, { at: at + len * 0.45 + i * 0.1, midi: 72 + i * 4, length: 0.7, level: 0.05 })); },
  pkName: (c, o, at, len) => { note(c, o, { at: at + 1.0, midi: 41, length: 0.4, level: 0.16, type: 'triangle' }); [0, 1, 2, 3].forEach((i) => note(c, o, { at: at + len * 0.3 + i * 0.09, midi: 67 + [0, 4, 7, 12][i], length: 0.8, level: 0.055 })); },
  pkMore: (c, o, at, len) => { noise(c, o, { at: at + len * 0.32, length: 1.5, level: 0.07, type: 'lowpass', from: 1400, to: 400, q: 0.7, attack: 0.4 }); note(c, o, { at: at + len * 0.7, midi: 72, length: 0.6, level: 0.06 }); },
  pkNow: (c, o, at, len) => [0.36, 0.52, 0.68, 0.84].forEach((d) => [72, 79, 84].forEach((m, i) => note(c, o, { at: at + len * d + i * 0.02, midi: m, length: 1.4, level: 0.035 }))),
  pkEnd: (c, o, at, len) => { noise(c, o, { at: at + len * 0.72, length: 1.3, level: 0.09, from: 500, to: 3000, q: 1, attack: 0.4 }); for (let i = 0; i < 9; i++) note(c, o, { at: at + len * 0.86 + i * 0.09, midi: 72 + i, length: 0.12, level: 0.045 }); },
  mbHook: (c, o, at, len) => [0.68, 0.72, 0.76, 0.8, 0.84].forEach((d, i) => note(c, o, { at: at + len * d, midi: 72 + i * 3, length: 0.14, level: 0.06, type: 'triangle' })),
  mbCar: (c, o, at) => { noise(c, o, { at, length: 1.0, level: 0.1, from: 700, to: 3000, q: 1.2, attack: 0.2 }); horn(c, o, at + 1.25); },
  mbCell: (c, o, at, len) => [0.1, 0.13, 0.16, 0.36, 0.42, 0.48, 0.6, 0.68].forEach((d, i) => note(c, o, { at: at + len * d, midi: 76 + (i % 3) * 4, length: 0.12, level: 0.04 })),
  mbFirst: (c, o, at, len) => [0.3, 0.33, 0.42, 0.45].forEach((d) => [81, 85].forEach((midi) => note(c, o, { at: at + len * d, midi, length: 0.1, level: 0.035, type: 'square' }))),
  mbPrice: (c, o, at, len) => [0.38, 0.42, 0.46, 0.5, 0.54, 0.58].forEach((d, i) => note(c, o, { at: at + len * d, midi: 95 + (i % 3) * 2, length: 0.1, level: 0.035 })),
  mbText: (c, o, at, len) => [84, 88, 91, 96].forEach((midi, i) => note(c, o, { at: at + len * 0.34 + i * 0.12, midi, length: 0.3, level: 0.045 })),
  mbSmart: (c, o, at, len) => [76, 72, 67].forEach((midi, i) => note(c, o, { at: at + len * 0.56 + i * 0.17, midi, length: 0.2, level: 0.055, type: 'triangle' })),
  mbCamera: (c, o, at, len) => [0.09, 0.52].forEach((d) => { noise(c, o, { at: at + len * d, length: 0.06, level: 0.14, from: 3200, to: 2400, q: 1.5 }); noise(c, o, { at: at + len * d + 0.09, length: 0.07, level: 0.11, from: 2200, to: 1600, q: 1.5 }); }),
  mbTouch: (c, o, at, len) => { [0, 1, 2, 3, 4, 5].forEach((i) => note(c, o, { at: at + 1.5 + i * 0.09, midi: 88 - i * 3, length: 0.08, level: 0.045 })); [0.36, 0.46, 0.56].forEach((d) => note(c, o, { at: at + len * d, midi: 91, length: 0.12, level: 0.05 })); note(c, o, { at: at + len * 0.8, midi: 55, length: 0.25, level: 0.07, type: 'triangle' }); },
  mbMoon: (c, o, at, len) => { noise(c, o, { at: at + 0.9, length: 2.2, level: 0.08, from: 500, to: 1800, q: 1, attack: 0.4 }); [79, 83, 86].forEach((midi, i) => note(c, o, { at: at + len * 0.55 + i * 0.14, midi, length: 0.4, level: 0.04 })); },
  mbEnd: (c, o, at) => [0, 1, 2, 3, 4, 5].forEach((i) => note(c, o, { at: at + 0.5 + i * 0.22, midi: 72 + [0, 4, 7, 12, 16, 19][i], length: 0.25, level: 0.05, type: 'triangle' })),
  ctHook: (c, o, at, len) => { note(c, o, { at: at + len * 0.13, midi: 64, length: 0.25, level: 0.08, type: 'triangle' }); noise(c, o, { at: at + len * 0.17, length: 1.3, level: 0.12, from: 3400, to: 500, q: 1.2, attack: 0.15 }); },
  ctMine: (c, o, at, len) => [0.36, 0.44, 0.52, 0.72, 0.8].forEach((d, i) => note(c, o, { at: at + len * d, midi: 96 + (i % 2) * 3, length: 0.09, level: 0.035 })),
  ctDrill: (c, o, at) => noise(c, o, { at: at + 0.6, length: 1.6, level: 0.05, from: 1900, to: 2300, q: 5, attack: 0.3 }),
  ctDiamond: (c, o, at) => [88, 91, 95, 100].forEach((midi, i) => note(c, o, { at: at + 0.5 + i * 0.13, midi, length: 0.35, level: 0.035 })),
  ctMantle: (c, o, at, len) => noise(c, o, { at: at + len * 0.89, length: len * 0.1, level: 0.1, type: 'lowpass', from: 420, to: 260, q: 1, attack: 0.1 }),
  ctOuter: (c, o, at, len) => { noise(c, o, { at: at + 0.3, length: 1.3, level: 0.09, from: 600, to: 1500, q: 1.2, attack: 0.3 }); seBubbles(c, o, at + len * 0.26, 1.6); },
  ctGold: (c, o, at) => [84, 88, 91, 96].forEach((midi, i) => note(c, o, { at: at + 0.25 + i * 0.08, midi, length: 0.25, level: 0.045 })),
  ctInner: (c, o, at) => noise(c, o, { at: at + 0.2, length: 1.2, level: 0.08, from: 1500, to: 600, q: 1.2, attack: 0.2 }),
  ctCentre: (c, o, at, len) => { [72, 76, 79, 83].forEach((midi, i) => note(c, o, { at: at + 0.5 + i * 0.16, midi, length: 0.7, level: 0.045 })); noise(c, o, { at: at + len * 0.8, length: len * 0.2, level: 0.09, from: 500, to: 3200, q: 1.2, attack: 0.5 }); },
  ctRise: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 1.6, level: 0.09, from: 3000, to: 900, q: 1, attack: 0.2 }); splashAt(c, o, at + len * 0.44); },
  ctEnd: (c, o, at, len) => { noise(c, o, { at: at + len * 0.12, length: 1.1, level: 0.09, from: 3000, to: 600, q: 1.2, attack: 0.15 }); [79, 84].forEach((midi, i) => note(c, o, { at: at + len * 0.9 + i * 0.14, midi, length: 0.45, level: 0.045 })); },
  spHook: (c, o, at) => { noise(c, o, { at: at + 1.3, length: 1.1, level: 0.12, from: 500, to: 3600, q: 1.4, attack: 0.2 }); horn(c, o, at + 0.05, 0.12, 0.04); horn(c, o, at + 0.24, 0.16, 0.04); },
  spCity: (c, o, at) => noise(c, o, { at: at + 0.1, length: 1.4, level: 0.06, from: 900, to: 3200, q: 1, attack: 0.4 }),
  spCloud: (c, o, at) => noise(c, o, { at: at + 0.3, length: 1.2, level: 0.05, from: 2600, to: 1400, q: 0.7, attack: 0.5 }),
  spPlane: (c, o, at) => { noise(c, o, { at: at + 0.1, length: 2.2, level: 0.05, from: 700, to: 1500, q: 0.8, attack: 0.9 }); [0, 0.22].forEach((d, i) => note(c, o, { at: at + 1.6 + d, midi: i ? 72 : 76, length: 0.3, level: 0.05 })); },
  spAir: (c, o, at) => { for (let i = 0; i < 10; i++) note(c, o, { at: at + 1.5 + i * 0.07, midi: 70 + i, length: 0.07, level: 0.035 }); },
  spBoil: (c, o, at) => seBubbles(c, o, at + 0.8, 4),
  spOzone: (c, o, at) => { for (let i = 0; i < 7; i++) note(c, o, { at: at + 0.3 + i * 0.4, midi: 88 - (i % 3) * 3, length: 0.14, level: 0.03 }); },
  spJump: (c, o, at, len) => { noise(c, o, { at: at + len * 0.42, length: 1.2, level: 0.1, from: 2800, to: 700, q: 1.2, attack: 0.1 }); noise(c, o, { at: at + len * 0.9, length: 0.25, level: 0.14, type: 'lowpass', from: 1400, to: 300, q: 0.7 }); },
  spMeteor: (c, o, at, len) => [0.05, 0.3, 0.62, 0.8].forEach((d) => noise(c, o, { at: at + len * d, length: 0.6, level: 0.06, from: 4200, to: 1200, q: 1.6, attack: 0.05 })),
  spLine: (c, o, at) => [72, 76, 79, 84].forEach((midi, i) => note(c, o, { at: at + 2 + i * 0.09, midi, length: 0.4, level: 0.055 })),
  spStation: (c, o, at) => noise(c, o, { at: at + 0.3, length: 1.6, level: 0.06, from: 700, to: 2800, q: 1.2, attack: 0.5 }),
  spFall: (c, o, at, len) => { for (let i = 0; i < 16; i++) note(c, o, { at: at + len * 0.84 + i * 0.11, midi: 76 + (i % 8), length: 0.08, level: 0.03 }); },
  spEnd: (c, o, at, len) => [79, 84].forEach((midi, i) => note(c, o, { at: at + len * 0.42 + i * 0.14, midi, length: 0.5, level: 0.045 })),
  tnHook: (c, o, at) => { snoreAt(c, o, at + 0.05, 0.13); },
  tnGrill: (c, o, at, len) => noise(c, o, { at, length: len, level: 0.025, type: 'highpass', from: 4200, attack: 0.3 }),
  tnInside: (c, o, at, len) => noise(c, o, { at: at + len * 0.76, length: len * 0.13, level: 0.09, from: 1800, to: 4200, q: 3, attack: 0.05 }),
  egDoor: (c, o, at, len) => [0.75, 0.78, 0.81, 0.92, 0.95].forEach((d) => noise(c, o, { at: at + len * d, length: 0.09, level: 0.16, type: 'lowpass', from: 700, to: 180, q: 1 })),
  egTap: (c, o, at, len) => { for (let i = 0; i < 9; i++) { const d = 0.374 + i * 0.748; if (d > len * 0.12 && d < len - 0.1) { const near = d > len * 0.45 ? 1 : 0.45; note(c, o, { at: at + d, midi: 86, length: 0.12, level: 0.07 * near, type: 'triangle' }); noise(c, o, { at: at + d, length: 0.05, level: 0.14 * near, from: 3200, to: 1500, q: 3 }); } } },
  egStop: (c, o, at, len) => noise(c, o, { at: at + len * 0.38, length: 0.12, level: 0.16, from: 1500, to: 400, q: 1 }),
  egBone: (c, o, at, len) => noise(c, o, { at: at + len * 0.3, length: 0.25, level: 0.15, from: 2200, to: 300, q: 1 }),
  rdBag: (c, o, at, len) => noise(c, o, { at: at + len * 0.3, length: 0.35, level: 0.09, from: 1800, to: 4200, q: 4 }),
  rdFollow: (c, o, at, len) => { for (let d = 0.3; d < len - 0.3; d += 0.56) noise(c, o, { at: at + d, length: 0.07, level: 0.08, type: 'lowpass', from: 500, to: 160, q: 1 }); },
  rdNote: (c, o, at, len) => { for (let i = 0; i < 9; i++) noise(c, o, { at: at + len * (0.54 + i * 0.042), length: 0.09, level: 0.05, from: i % 2 ? 3800 : 3000, to: i % 2 ? 2800 : 4200, q: 2 }); },
  bhLate: (c, o, at, len) => [0.64, 0.68, 0.72, 0.76].forEach((d, i) => note(c, o, { at: at + len * d, midi: 79 + i * 2, length: 0.09, level: 0.06, type: 'square' })),
  bhCoffee: (c, o, at, len) => { for (let d = len * 0.43; d < len * 0.7; d += 0.7) note(c, o, { at: at + d, midi: 81, length: 0.2, level: 0.045, type: 'square' }); noise(c, o, { at: at + len * 0.77, length: 0.14, level: 0.2, type: 'lowpass', from: 700, to: 160, q: 1 }); },
  bhCar: (c, o, at, len) => noise(c, o, { at: at + 0.1, length: len * 0.76, level: 0.07, type: 'lowpass', from: 260, to: 420, q: 1 }),
  bhMorning: (c, o, at, len) => [0.52, 0.56, 0.6].forEach((d) => note(c, o, { at: at + len * d, midi: 88, length: 0.14, level: 0.07, type: 'square' })),
  ckHook: (c, o, at, len) => noise(c, o, { at, length: len * 0.64, level: 0.05, from: 2600, to: 2400, q: 0.7 }),
  ckSplash: (c, o, at, len) => { noise(c, o, { at, length: len * 0.74, level: 0.05, from: 2600, to: 2400, q: 0.7 }); [0.45, 0.54, 0.68].forEach((d, i) => note(c, o, { at: at + len * d, midi: 76 + i * 4, length: 0.12, level: 0.07, type: 'triangle' })); },
  ckSink: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + len * (0.46 + i * 0.024), midi: 72 + i * 2, length: 0.08, level: 0.06, type: 'square' }); },
  ckHeat: (c, o, at, len) => noise(c, o, { at: at + len * 0.36, length: len * 0.6, level: 0.09, from: 4200, to: 5200, q: 0.8 }),
  ckDo: (c, o, at, len) => noise(c, o, { at: at + len * 0.29, length: 0.3, level: 0.14, type: 'lowpass', from: 900, to: 250, q: 1 }),
  riHook: (c, o, at, len) => { noise(c, o, { at: at + len * 0.36, length: 1.1, level: 0.09, from: 300, to: 2600, q: 0.8, attack: 0.5 }); for (const d of [0, 0.14]) note(c, o, { at: at + len * 0.72 + d, midi: 79 + d * 36, length: 0.3, level: 0.09, type: 'triangle' }); },
  riMouth: (c, o, at, len) => { for (let d = len * 0.16; d < len * 0.9; d += 0.52) noise(c, o, { at: at + d, length: 0.09, level: 0.07, type: 'lowpass', from: 900, to: 300, q: 1 }); },
  riThroat: (c, o, at, len) => { note(c, o, { at: at + 0.2, midi: 45, length: 0.25, level: 0.16 }); note(c, o, { at: at + 0.42, midi: 38, length: 0.3, level: 0.16 }); noise(c, o, { at: at + len * 0.72, length: 1.3, level: 0.08, from: 500, to: 2400, q: 0.9, attack: 0.4 }); },
  riStomach: (c, o, at, len) => { noise(c, o, { at: at + 0.35, length: 0.7, level: 0.16, type: 'lowpass', from: 2400, to: 300, q: 0.8 }); for (let i = 0; i < 26; i++) note(c, o, { at: at + 1 + i * (len - 1.6) / 26, midi: 58 + (i * 7) % 15, length: 0.09, level: 0.03 }); },
  riSmall: (c, o, at, len) => { noise(c, o, { at: at + len * 0.2, length: 1, level: 0.08, from: 400, to: 2200, q: 0.8, attack: 0.4 }); for (let i = 0; i < 7; i++) note(c, o, { at: at + len * 0.56 + i * 0.1, midi: 72 + [0, 4, 7, 12, 16, 19, 24][i], length: 0.25, level: 0.05, type: 'triangle' }); },
  riColon: (c, o, at) => { [64, 67, 72, 76].forEach((m, i) => note(c, o, { at: at + 0.15 + i * 0.1, midi: m, length: 0.4, level: 0.1, type: 'triangle' })); },
  riAll: (c, o, at, len) => { noise(c, o, { at, length: 1.2, level: 0.09, from: 300, to: 2600, q: 0.8, attack: 0.5 }); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * 0.45 + i * 0.22, midi: 74 + i * 3, length: 0.3, level: 0.08, type: 'triangle' }); },
  riEnd: (c, o, at) => noise(c, o, { at: at + 0.6, length: 1.3, level: 0.08, from: 2400, to: 400, q: 0.8, attack: 0.5 }),
  seTop: (c, o, at, len) => { splashAt(c, o, at + len * 0.36); seBubbles(c, o, at + len * 0.5, len * 0.45); },
  seSun: (c, o, at, len) => seBubbles(c, o, at + 0.3, len - 0.5),
  seWhale: (c, o, at, len) => { for (const [d, a, b] of [[0.36, 90, 210], [0.68, 190, 80]]) noise(c, o, { at: at + len * d, length: 1.7, level: 0.12, from: a * 2, to: b * 2, q: 14, attack: 0.5 }); },
  seGlow: (c, o, at, len) => { for (let i = 0; i < 9; i++) note(c, o, { at: at + 0.3 + i * (len - 0.8) / 9, midi: 76 + [0, 7, 3, 10, 5, 12][i % 6], length: 0.9, level: 0.035, attack: 0.08 }); },
  seShip: (c, o, at) => noise(c, o, { at: at + 0.1, length: 1.1, level: 0.07, type: 'lowpass', from: 900, to: 160, q: 0.8, attack: 0.3 }), // nothing low or groaning here: it made the voice sound broken
  sePress: (c, o, at, len) => { for (let i = 0; i < 5; i++) note(c, o, { at: at + 0.3 + i * 0.42, midi: 40 - i, length: 0.3, level: 0.13 }); noise(c, o, { at: at + len * 0.38, length: 0.3, level: 0.16, type: 'lowpass', from: 1200, to: 160, q: 0.8 }); },
  sePeak: (c, o, at) => noise(c, o, { at, length: 1.5, level: 0.09, from: 300, to: 2400, q: 0.8, attack: 0.6 }),
  seFloor: (c, o, at, len) => { noise(c, o, { at: at + 0.4, length: 0.8, level: 0.14, type: 'lowpass', from: 700, to: 120, q: 0.8 }); [57, 60, 64, 69].forEach((m, i) => note(c, o, { at: at + len * 0.64 + i * 0.09, midi: m, length: 0.6, level: 0.09, type: 'triangle' })); },
  seEnd: (c, o, at, len) => { noise(c, o, { at: at + 0.5, length: len - 0.6, level: 0.08, from: 300, to: 2600, q: 0.8, attack: 0.9 }); seBubbles(c, o, at + 0.5, len - 0.7); },
  baHook: (c, o, at, len) => { noise(c, o, { at, length: 0.6, level: 0.12, from: 400, to: 2600, q: 0.8 }); for (const d of [0, 0.12]) note(c, o, { at: at + 0.1 + d, midi: 81, length: 0.12, level: 0.08, type: 'square', cutoff: 2400 }); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * 0.5 + i * 0.12, midi: 72 - i * 4, length: 0.2, level: 0.09, type: 'triangle' }); },
  baHeat: (c, o, at, len) => { noise(c, o, { at: at + len * 0.1, length: len * 0.5, level: 0.045, from: 3000, to: 5200, q: 1, attack: 0.6 }); note(c, o, { at: at + len * 0.68, midi: 50, length: 0.4, level: 0.12, type: 'sawtooth', cutoff: 900 }); },
  baTest: (c, o, at, len) => { for (let i = 0; i < 12; i++) note(c, o, { at: at + len * (0.54 + i * 0.027), midi: 79 - i, length: 0.06, level: 0.05, type: 'triangle' }); },
  baFull: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + len * (0.04 + i * 0.03), midi: 64 + i * 2, length: 0.1, level: 0.06, type: 'triangle' }); for (const d of [0, 0.12]) note(c, o, { at: at + len * 0.74 + d, midi: 76 + d * 40, length: 0.22, level: 0.09, type: 'triangle' }); },
  baZero: (c, o, at, len) => { for (let i = 0; i < 3; i++) note(c, o, { at: at + 0.1 + i * 0.16, midi: 62 - i * 5, length: 0.2, level: 0.08, type: 'square', cutoff: 1300 }); for (let i = 0; i < 3; i++) note(c, o, { at: at + len * (0.68 + i * 0.065), midi: 72 + i * 4, length: 0.16, level: 0.08, type: 'triangle' }); },
  baApps: (c, o, at, len) => { for (let d = 0.1; d < len * 0.29; d += 0.67) noise(c, o, { at: at + d, length: 0.22, level: 0.07, from: 900, to: 3200, q: 1.2 }); noise(c, o, { at: at + len * 0.66, length: 0.9, level: 0.08, from: 400, to: 1700, q: 0.8 }); },
  baPillow: (c, o, at, len) => noise(c, o, { at: at + len * 0.36, length: len * 0.55, level: 0.07, type: 'lowpass', from: 300, to: 1200, q: 0.8, attack: 0.8 }),
  baSwell: (c, o, at, len) => { note(c, o, { at: at + len * 0.1, midi: 40, length: 0.9, level: 0.1, type: 'sawtooth', cutoff: 500 }); for (const d of [0.49, 0.62, 0.76]) note(c, o, { at: at + len * d, midi: 74, length: 0.18, level: 0.09, type: 'square', cutoff: 1800 }); },
  baEnd: (c, o, at, len) => { for (let i = 0; i < 5; i++) note(c, o, { at: at + len * (0.42 + i * 0.08), midi: 79 - i * 3, length: 0.16, level: 0.08, type: 'triangle' }); },
  chHook: (c, o, at, len) => { noise(c, o, { at, length: 0.7, level: 0.14, from: 400, to: 2600, q: 0.8 }); noise(c, o, { at: at + 0.7, length: len * 0.5 - 0.7, level: 0.035, type: 'lowpass', from: 900, to: 700, q: 0.8 }); note(c, o, { at: at + len * 0.42, midi: 79, length: 0.2, level: 0.1, type: 'triangle' }); },
  chGate: (c, o, at, len) => { for (const d of [0.5, 0.55, 0.85, 0.89, 0.93]) note(c, o, { at: at + len * d, midi: 76, length: 0.16, level: 0.07, type: 'square', cutoff: 2200 }); noise(c, o, { at: at + len * 0.84, length: 0.08, level: 0.16, from: 1400, to: 500, q: 1 }); },
  chSweat: (c, o, at, len) => { for (const [d, m] of [[0.3, 72], [0.59, 76], [0.7, 79]]) note(c, o, { at: at + len * d, midi: m, length: 0.18, level: 0.09, type: 'triangle' }); },
  chWater: (c, o, at, len) => { for (let i = 0; i < 9; i++) note(c, o, { at: at + 0.2 + (i * (len - 0.6)) / 9, midi: 70 + ((i * 5) % 9), length: 0.07, level: 0.045, type: 'sine' }); },
  chMilk: (c, o, at, len) => { noise(c, o, { at: at + len * 0.42, length: 1, level: 0.06, from: 3200, to: 900, q: 0.8 }); for (let i = 0; i < 3; i++) note(c, o, { at: at + len * 0.78 + i * 0.09, midi: 72 + i * 4, length: 0.2, level: 0.08, type: 'triangle' }); },
  chPith: (c, o, at, len) => { noise(c, o, { at: at + len * 0.25, length: 0.4, level: 0.06, from: 2400, to: 1200, q: 2 }); noise(c, o, { at: at + len * 0.45, length: 0.8, level: 0.09, from: 400, to: 2000, q: 0.8 }); },
  chBird: (c, o, at, len) => { for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * (0.22 + i * 0.03), length: 0.06, level: 0.08, from: 2600, to: 1500, q: 2 }); for (const d of [0.53, 0.57, 0.8, 0.84]) note(c, o, { at: at + len * d, midi: 93, length: 0.1, level: 0.04 }); },
  chEnd: (c, o, at, len) => { for (let i = 0; i < 5; i++) note(c, o, { at: at + len * (0.46 + i * 0.08), midi: 67 + i * 3, length: 0.16, level: 0.08, type: 'triangle' }); },
  ywHook: (c, o, at) => { yawnSound(c, o, at, 1.1, 0.1); noise(c, o, { at: at + 0.75, length: 0.4, level: 0.08, from: 500, to: 1800, q: 1 }); },
  ywHop: (c, o, at, len) => { for (let i = 0; i < 4; i++) { const d = at + (len * (i + 0.95)) / 4.6; note(c, o, { at: d, midi: 67 + i * 3, length: 0.14, level: 0.08, type: 'triangle' }); note(c, o, { at: d + 0.07, midi: 72 + i * 3, length: 0.14, level: 0.06, type: 'triangle' }); } },
  ywLab: (c, o, at, len) => { for (let i = 0; i < 4; i++) note(c, o, { at: at + len * (0.55 + i * 0.07), midi: 72 + i * 2, length: 0.16, level: 0.08, type: 'triangle' }); },
  ywDog: (c, o, at, len) => { yawnSound(c, o, at + len * 0.44, 0.7, 0.045, 12); yawnSound(c, o, at + len * 0.86, 0.6, 0.045, 12); },
  ywBrain: (c, o, at, len) => { note(c, o, { at: at + len * 0.52, midi: 46, length: 0.4, level: 0.13, type: 'sawtooth', cutoff: 900 }); noise(c, o, { at: at + len * 0.66, length: len * 0.28, level: 0.04, type: 'lowpass', from: 700, to: 1500, q: 0.8, attack: 0.4 }); },
  ywDrive: (c, o, at, len) => { noise(c, o, { at, length: len * 0.5, level: 0.06, type: 'lowpass', from: 260, to: 200, q: 0.8, attack: 0.2 }); for (const d of [0.28, 0.32]) note(c, o, { at: at + len * d, midi: 69, length: 0.18, level: 0.08, type: 'square', cutoff: 1500 }); },
  ywEnd: (c, o, at, len) => { for (let i = 0; i < 4; i++) note(c, o, { at: at + len * (0.32 + i * 0.125), midi: 67 + i * 4, length: 0.16, level: 0.08, type: 'triangle' }); },
  mqHook: (c, o, at, len) => { buzz(c, o, at, 0.75, 0.05, 74, 86); buzz(c, o, at + 0.8, len - 1.2, 0.007, 83, 82); },
  mqBreath: (c, o, at, len) => { buzz(c, o, at, len - 0.3, 0.007, 81, 83); for (let d = 0.4; d < len - 1; d += 1.8) noise(c, o, { at: at + d, length: 0.9, level: 0.035, type: 'lowpass', from: 900, to: 400, q: 0.7, attack: 0.3 }); },
  mqEggs: (c, o, at, len) => { for (let i = 0; i < 12; i++) note(c, o, { at: at + len * (0.8 + i * 0.012), midi: 74 + i, length: 0.06, level: 0.04, type: 'triangle' }); },
  mqWater: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + len * (0.61 + i * 0.03), midi: 72 + i * 2, length: 0.09, level: 0.05, type: 'square' }); },
  mqStop: (c, o, at, len) => { noise(c, o, { at: at + len * 0.22, length: 0.7, level: 0.1, from: 1600, to: 600, q: 0.8 }); noise(c, o, { at: at + len * 0.53, length: 0.35, level: 0.07, from: 5200, to: 6200, q: 1 }); noise(c, o, { at: at + len * 0.68, length: len * 0.3, level: 0.06, type: 'lowpass', from: 500, to: 700, q: 0.8, attack: 0.3 }); },
  mqEnd: (c, o, at, len) => buzz(c, o, at, len - 0.2, 0.007, 82, 84),
  crHook: (c, o, at, len) => [0.72, 0.78, 0.84].forEach((d) => noise(c, o, { at: at + len * d, length: 0.09, level: 0.1, from: 900, to: 300, q: 1 })),
  crFly: (c, o, at, len) => { noise(c, o, { at: at + len * 0.52, length: 0.4, level: 0.2, from: 500, to: 70, q: 0.7 }); noise(c, o, { at: at + len * 0.72, length: 0.5, level: 0.24, from: 900, to: 80, q: 0.7 }); },
  crBike: (c, o, at, len) => { [0, 0.22].forEach((d) => horn(c, o, at + len * 0.24 + d, 0.16, 0.05)); noise(c, o, { at: at + len * 0.77, length: len * 0.12, level: 0.09, from: 1500, to: 2300, q: 7 }); },
  crStop: (c, o, at, len) => { noise(c, o, { at, length: Math.min(1, len * 0.24), level: 0.16, from: 2500, to: 1300, q: 7 }); noise(c, o, { at: at + len * 0.75, length: 0.3, level: 0.24, from: 420, to: 70, q: 0.7 }); },
  crKeys: (c, o, at, len) => { for (let i = 0; i < 4; i++) noise(c, o, { at: at + len * 0.14 + i * 0.07, length: 0.05, level: 0.06, from: 5200, to: 6800, q: 8 }); noise(c, o, { at: at + len * 0.56, length: 0.05, level: 0.18, from: 3200, to: 1200, q: 2 }); },
  tnOut: (c, o, at, len) => { for (let i = 0; i < 2; i++) snoreAt(c, o, at + len * 0.55 + i * 2.1, 0.07); },
  tnBark: (c, o, at, len) => { [0.02, 0.09, 0.24, 0.29].forEach((d) => barkAt(c, o, at + len * d)); for (let i = 0; i < 6; i++) noise(c, o, { at: at + len * 0.36 + i * 0.2, length: 0.12, level: 0.07, from: 2600, to: 1500, q: 1 }); },
  tnRip: (c, o, at, len) => { noise(c, o, { at: at + len * 0.36, length: len * 0.13, level: 0.17, from: 1200, to: 4800, q: 0.8 }); [0.61, 0.65, 0.92, 0.96].forEach((d) => barkAt(c, o, at + len * d, 0.2)); },
  tnHelp: (c, o, at) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + i * 0.17, midi: 40, length: 0.08, level: 0.13 }); },
  tnBack: (c, o, at, len) => [72, 76, 79].forEach((m, i) => note(c, o, { at: at + len * 0.7 + i * 0.12, midi: m, length: 0.6, level: 0.07 })),
  tnDoc: (c, o, at, len) => note(c, o, { at: at + len * 0.27, midi: 38, length: 0.6, level: 0.16 }),
  tnEnd: (c, o, at, len) => { snoreAt(c, o, at + 0.1, 0.09); snoreAt(c, o, at + len * 0.44, 0.06); snoreAt(c, o, at + len * 0.86, 0.09); },
  money: (c, o, at) => [0.1, 0.35, 0.55, 0.95, 1.3].forEach((d, i) => { note(c, o, { at: at + d, midi: 88 + (i % 3) * 3, length: 0.3, level: 0.09 }); note(c, o, { at: at + d + 0.05, midi: 95 + (i % 2) * 5, length: 0.4, level: 0.07 }); }),
  jar: (c, o, at, len) => { for (let t = 0.86; t < len; t += 0.9) { note(c, o, { at: at + t, midi: 91, length: 0.2, level: 0.08 }); note(c, o, { at: at + t + 0.03, midi: 98, length: 0.35, level: 0.06 }); } },
  phone: (c, o, at) => { for (const r of [0.05, 1.6]) for (let i = 0; i < 8; i++) note(c, o, { at: at + r + i * 0.09, midi: i % 2 ? 88 : 84, length: 0.09, level: 0.09 }); },
  // The glass breaks 1.1 seconds into the animation.
  dropGlass: (c, o, at) => { noise(c, o, { at: at + 1.1, length: 0.35, level: 0.4, type: 'highpass', from: 3200 }); [96, 103, 99, 107, 101].forEach((m, i) => note(c, o, { at: at + 1.1 + i * 0.055, midi: m, length: 0.3, level: 0.08 })); },
  scratch: (c, o, at) => { for (let i = 0; i < 3; i++) noise(c, o, { at: at + 0.38 + i * 0.1, length: 0.07, level: 0.12, from: 2600, q: 2 }); },
  wash: (c, o, at, len) => noise(c, o, { at: at + 0.2, length: Math.min(len - 0.4, 7), level: 0.045, from: 1800, q: 0.6 }),
  virus: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  vaccine: (c, o, at) => [72, 76, 79].forEach((m, i) => note(c, o, { at: at + 2 + i * 0.6, midi: m, length: 0.3, level: 0.08 })),
  puppyMeet: (c, o, at) => [76, 81].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.13, midi: m, length: 0.3, level: 0.08 })),
  dogLove: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  granFall: (c, o, at) => { note(c, o, { at: at + 0.3, midi: 38, length: 0.5, level: 0.2 }); noise(c, o, { at: at + 0.3, length: 0.18, level: 0.14, from: 500, q: 0.8 }); },
  twoPills: (c, o, at) => [67, 74, 79].forEach((m, i) => note(c, o, { at: at + 3.9 + i * 0.08, midi: m, length: 0.4, level: 0.08 })),
  pressure: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  pillBox: (c, o, at) => { for (let i = 0; i < 9; i++) noise(c, o, { at: at + 0.9 + i * 0.24, length: 0.04, level: 0.09, from: 3000, q: 3 }); },
  granWell: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  homeWait: (c, o, at) => [79, 84].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.15, midi: m, length: 0.5, level: 0.07 })),
  hornMystery: (c, o, at) => [0.05, 0.45, 0.85].forEach((d) => horn(c, o, at + d)),
  hornGame: (c, o, at, len) => [0, 0.36, 0.72].forEach((d) => horn(c, o, at + len * 0.4 + d * 0.8, 0.2, 0.035)),
  newDriver: (c, o, at, len) => [0, 0.16].forEach((d) => note(c, o, { at: at + len * 0.6 + d, midi: 91, length: 0.08, level: 0.08 })),
  hotVan: (c, o, at, len) => { for (let i = 0; i < 10; i++) note(c, o, { at: at + len * (0.38 + i * 0.038), midi: 60 + i * 2, length: 0.1, level: 0.06, type: 'triangle' }); },
  knockGlass: (c, o, at) => { for (let i = 0; i < 8; i++) { note(c, o, { at: at + 0.6 + i * 0.3, midi: 50, length: 0.09, level: 0.13 }); } },
  climbSeat: (c, o, at, len) => [0, 0.42].forEach((d) => horn(c, o, at + len * 0.86 + d, 0.28, 0.06)),
  hornLoud: (c, o, at, len) => [0.06, 0.17, 0.28].forEach((d) => horn(c, o, at + len * d, 0.42, 0.06)),
  kidSafe: (c, o, at) => [72, 76, 79].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  backCheck: (c, o, at, len) => [0, 1, 2].forEach((i) => note(c, o, { at: at + len * (0.53 + i * 0.133), midi: 72 + i * 4, length: 0.2, level: 0.09, type: 'triangle' })),
  allHonk: (c, o, at, len) => [0, 0.3, 0.6].forEach((d) => horn(c, o, at + len - 1.1 + d, 0.18, 0.03)),
  pdHook: (c, o, at) => [57, 60, 64, 63].forEach((m, i) => note(c, o, { at: at + 0.1 + i * 0.16, midi: m, length: 0.3, level: 0.08, type: 'triangle' })),
  pdDeny: (c, o, at, len) => [0, 1].forEach((i) => note(c, o, { at: at + len * 0.67 + i * 0.16, midi: 50 - i * 4, length: 0.22, level: 0.12, type: 'triangle' })),
  pdTowel: (c, o, at, len) => [0, 1, 2].forEach((i) => noise(c, o, { at: at + len * (0.52 + i * 0.09), length: 0.16, level: 0.12, from: 2600, to: 900, q: 1 })),
  pdFloor: (c, o, at, len) => { noise(c, o, { at: at + len * 0.62, length: 0.35, level: 0.16, from: 700, to: 3200, q: 3 }); note(c, o, { at: at + len * 0.74, midi: 36, length: 0.4, level: 0.26 }); },
  pdSolve: (c, o, at, len) => [0.12, 0.2, 0.28].forEach((d, i) => note(c, o, { at: at + len * d, midi: 72 + i * 4, length: 0.35, level: 0.09 })),
  pdDoctor: (c, o, at, len) => note(c, o, { at: at + len * 0.63, midi: 38, length: 0.5, level: 0.2 }),
  pdFix: (c, o, at, len) => [0.46, 0.62, 0.83].forEach((d, i) => note(c, o, { at: at + len * d, midi: 76 + i * 3, length: 0.4, level: 0.08 })),
  pdSing: (c, o, at, len) => noise(c, o, { at, length: len, level: 0.035, from: 3200, q: 0.6, attack: 0.3 }),
  pdThanks: (c, o, at) => [76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.2 + i * 0.12, midi: m, length: 0.5, level: 0.06 })),
  pdClose: (c, o, at, len) => { note(c, o, { at: at + len * 0.15, midi: 40, length: 0.18, level: 0.26 }); noise(c, o, { at: at + len * 0.15, length: 0.08, level: 0.16, type: 'lowpass', from: 700, to: 200 }); },
  kdPull: (c, o, at, len) => [60, 64, 67, 71].forEach((m, i) => note(c, o, { at: at + len * 0.6 + i * 0.1, midi: m, length: 0.3, level: 0.07 })),
  kdRush: (c, o, at) => noise(c, o, { at, length: 1.6, level: 0.1, from: 500, q: 1 }),
  kdMillion: (c, o, at, len) => { noise(c, o, { at: at + len * 0.84, length: 0.12, level: 0.2, from: 1800, q: 2 }); note(c, o, { at: at + len * 0.84, midi: 38, length: 1, level: 0.2 }); },
  kdGift: (c, o, at, len) => [0, 1, 2].forEach((i) => note(c, o, { at: at + len * 0.46 + i * 0.22, midi: 86, length: 0.12, level: 0.07 })),
  kdHeard: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.2 + i * 0.14, midi: m, length: 0.6, level: 0.06 })),
  knockDoor: (c, o, at) => { for (let i = 0; i < 6; i++) { const d = i * 0.28 + (i > 2 ? 0.35 : 0); note(c, o, { at: at + d, midi: 38, length: 0.14, level: 0.26 }); noise(c, o, { at: at + d, length: 0.09, level: 0.14, type: 'lowpass', from: 600, to: 200 }); } },
  uncleSniff: (c, o, at) => [0.5, 0.95].forEach((d) => noise(c, o, { at: at + d, length: 0.25, level: 0.06, from: 1400, to: 2400, attack: 0.1 })),
  potBoil: (c, o, at, len) => { for (let i = 0; i < 14; i++) note(c, o, { at: at + len * 0.4 + i * 0.12, midi: 52 + (i * 5) % 9, length: 0.07, level: 0.07 }); noise(c, o, { at: at + len * 0.62, length: len * 0.36, level: 0.06, from: 4200, to: 3800, attack: 0.1 }); },
  darkRoom: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  switchSpark: (c, o, at, len) => { noise(c, o, { at: at + len * 0.16, length: 0.25, level: 0.13, from: 5200, to: 3000 }); noise(c, o, { at: at + len * 0.63, length: 1.3, level: 0.24, type: 'lowpass', from: 700, to: 60 }); note(c, o, { at: at + len * 0.63, midi: 30, length: 0.9, level: 0.22 }); },
  fireTruck: (c, o, at) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + 0.1 + i * 0.36, midi: i % 2 ? 69 : 74, length: 0.34, level: 0.05, type: 'triangle' }); },
  salute: (c, o, at) => [67, 72, 76].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.16, midi: m, length: 0.6, level: 0.07 })),
  nightPatrol: (c, o, at, len) => [0, 1, 2].forEach((i) => note(c, o, { at: at + len * (0.22 + i * 0.2), midi: 76 + i * 3, length: 0.18, level: 0.07, type: 'triangle' })),
  fanNo: (c, o, at, len) => note(c, o, { at: at + len * 0.4, midi: 50, length: 0.35, level: 0.14 }),
  bringFood: (c, o, at) => [0.15, 0.4].forEach((d) => note(c, o, { at: at + d, midi: 55, length: 0.1, level: 0.12 })),
  uncleLaugh: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  noSale: (c, o, at) => [0, 0.22].forEach((d) => note(c, o, { at: at + 0.75 + d, midi: 48, length: 0.2, level: 0.14 })),
  winDrink: (c, o, at, len) => [0, 1, 2].forEach((i) => note(c, o, { at: at + len * (0.44 + i * 0.11), midi: 74 + i * 3, length: 0.16, level: 0.09, type: 'triangle' })),
  waterInstead: (c, o, at, len) => { noise(c, o, { at: at + 0.1, length: 0.35, level: 0.1, from: 700, to: 1800 }); note(c, o, { at: at + len * 0.74, midi: 60, length: 0.14, level: 0.1, type: 'triangle' }); },
  hangBottle: (c, o, at, len) => [76, 79, 83].forEach((m, i) => note(c, o, { at: at + len * (0.46 + i * 0.1), midi: m, length: 0.3, level: 0.08 })),
  winFaint: (c, o, at, len) => { note(c, o, { at: at + len * 0.38, midi: 36, length: 0.4, level: 0.2 }); noise(c, o, { at: at + len * 0.38, length: 0.3, level: 0.12, type: 'lowpass', from: 400, to: 120 }); },
  nurseSugar: (c, o, at, len) => { for (let i = 0; i < 3; i++) note(c, o, { at: at + 0.9 + i * 0.32, midi: 88, length: 0.1, level: 0.08 }); },
  auntieCare: (c, o, at) => [67, 71, 74].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.15, midi: m, length: 0.5, level: 0.06 })),
  sugarSpoons: (c, o, at, len) => { for (let i = 0; i < 11; i++) noise(c, o, { at: at + len * (0.06 + 0.033 * i), length: 0.09, level: 0.09, from: 3200, to: 4200 }); note(c, o, { at: at + len * 0.56, midi: 79, length: 0.4, level: 0.09 }); },
  freeWater: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  lampWait: (c, o, at, len) => EFFECTS.clock(c, o, at, Math.min(len, 6)),
  packCar: (c, o, at) => [74, 79].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.16, midi: m, length: 0.14, level: 0.08, type: 'triangle' })),
  nightDrive: (c, o, at, len) => noise(c, o, { at, length: len, level: 0.12, type: 'lowpass', from: 190, to: 170, attack: 0.4 }),
  windowDrive: (c, o, at, len) => { noise(c, o, { at: at + 0.3, length: len - 0.4, level: 0.05, from: 900, to: 1300, q: 0.5, attack: 0.5 }); for (let i = 0; i < 12; i++) note(c, o, { at: at + 0.5 + i * 0.3, midi: [72, 76, 79, 76][i % 4], length: 0.2, level: 0.05, type: 'triangle' }); },
  nodOff: (c, o, at, len) => { EFFECTS.heart(c, o, at, len); for (let i = 0; i < 4; i++) note(c, o, { at: at + len * (0.42 + 0.125 * i), midi: 84, length: 0.1, level: 0.1 }); noise(c, o, { at: at + len * 0.42, length: len * 0.55, level: 0.16, type: 'lowpass', from: 200, to: 420, attack: 0.5 }); },
  // The tyres squeal when he wakes and steers back.
  kidShout: (c, o, at, len) => noise(c, o, { at: at + len * 0.45, length: 0.8, level: 0.13, from: 1500, to: 900, q: 7 }),
  tanShaken: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  dawnWait: (c, o, at, len) => [71, 71].forEach((m, i) => note(c, o, { at: at + len * 0.88 + i * 0.22, midi: m, length: 0.14, level: 0.07, type: 'triangle' })),
  hugMum: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  wakeMyth: (c, o, at, len) => { note(c, o, { at: at + len * 0.36, midi: 50, length: 0.35, level: 0.14 }); [79, 84].forEach((m, i) => note(c, o, { at: at + len * 0.58 + i * 0.1, midi: m, length: 0.3, level: 0.09 })); },
  homeLamp: (c, o, at, len) => { for (let i = 0; i < 3; i++) noise(c, o, { at: at + 0.5 + i * 1.1, length: 0.5, level: 0.09, type: 'lowpass', from: 900, to: 120 }); },
  noteHook: (c, o, at) => { for (let i = 0; i < 5; i++) noise(c, o, { at: at + 0.4 + i * 0.11, length: 0.08, level: 0.08, from: 2800 + (i % 3) * 600, q: 1.5 }); },
  dadAsk: (c, o, at) => note(c, o, { at: at + 0.4, midi: 79, length: 0.15, level: 0.09 }),
  omTired: (c, o, at) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + 0.3 + i * 0.55, midi: 70 + i * 2, length: 0.13, level: 0.09, type: 'triangle' }); },
  lostDad: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  busStop: (c, o, at, len) => { for (let t = len * 0.26; t < len * 0.48; t += 0.24) noise(c, o, { at: at + t, length: 0.1, level: 0.5, type: 'lowpass', from: 260, to: 90 }); },
  dadNote: (c, o, at, len) => [0.24, 0.4, 0.62, 0.8].forEach((f) => { for (let i = 0; i < 6; i++) noise(c, o, { at: at + f * len + i * len * 0.017, length: 0.06, level: 0.06, from: 2600 + (i % 3) * 700, q: 1.5 }); }),
  forgetTwo: (c, o, at, len) => { [79, 84].forEach((m, i) => note(c, o, { at: at + len * 0.26 + i * 0.1, midi: m, length: 0.3, level: 0.08 })); note(c, o, { at: at + len * 0.45, midi: 50, length: 0.35, level: 0.14 }); },
  omSmile: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  pondHook: (c, o, at, len) => { splashAt(c, o, at + 0.15); EFFECTS.heart(c, o, at, len); },
  ballFall: (c, o, at, len) => splashAt(c, o, at + len * 0.79),
  silent: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  throwCan: (c, o, at, len) => splashAt(c, o, at + len * 0.58),
  reach: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  pullUp: (c, o, at, len) => splashAt(c, o, at + len * 0.5),
  phuStill: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  // The presses in the animation go 110 times a minute.
  cprPhu: (c, o, at, len) => { for (let t = Math.ceil(len * 0.45 / (60 / 110)) * (60 / 110) + 0.14; t < len; t += 60 / 110) note(c, o, { at: at + t, midi: 38, length: 0.14, level: 0.16 }); },
  phuBack: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.12, midi: m, length: 0.5, level: 0.07 })),
  vestEnd: (c, o, at) => [76, 81].forEach((m, i) => note(c, o, { at: at + 0.4 + i * 0.13, midi: m, length: 0.3, level: 0.08 })),
  choke: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  backBlow: (c, o, at, len) => { for (let s = 0.6; s < len - 0.2; s += 0.75) { note(c, o, { at: at + s, midi: 38, length: 0.16, level: 0.2 }); noise(c, o, { at: at + s, length: 0.06, level: 0.12, from: 700, q: 1 }); } },
  thrust: (c, o, at, len) => { for (let s = 0.6; s < len - 0.2; s += 0.75) note(c, o, { at: at + s, midi: 41, length: 0.22, level: 0.16 }); },
  popOut: (c, o, at) => { note(c, o, { at: at + 0.5, midi: 84, length: 0.12, level: 0.16 }); [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 1.3 + i * 0.11, midi: m, length: 0.5, level: 0.07 })); },
  cutFood: (c, o, at, len) => { for (let s = 0.3; s < Math.min(len, 5); s += 0.63) noise(c, o, { at: at + s, length: 0.04, level: 0.1, from: 1500, q: 2 }); },
  signPaper: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  desk: (c, o, at, len) => { for (let i = 0; i < Math.min(16, len * 3); i++) noise(c, o, { at: at + 0.3 + i * 0.17 + (i % 3) * 0.04, length: 0.025, level: 0.08, from: 2900 + (i % 4) * 300, q: 3 }); },
  thanks: (c, o, at) => [72, 76, 79, 84].forEach((m, i) => note(c, o, { at: at + 0.3 + i * 0.12, midi: m, length: 0.6, level: 0.07 })),
  versus: (c, o, at, len) => { note(c, o, { at: at + len * 0.05, midi: 50, length: 0.35, level: 0.16 }); [79, 86].forEach((m, i) => note(c, o, { at: at + len * 0.36 + i * 0.1, midi: m, length: 0.4, level: 0.1 })); },
  rates: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + len * (0.04 + i * 0.13), midi: 72 + i * 2, length: 0.15, level: 0.08, type: 'triangle' }); },
  stall: (c, o, at, len) => { for (let t = 0.02; t < len - 0.2; t += Math.PI / 5) noise(c, o, { at: at + t, length: 0.09, level: 0.16, type: 'lowpass', from: 420, to: 160 }); },
  lender: (c, o, at) => { for (let i = 0; i < 5; i++) noise(c, o, { at: at + 0.35 + i * 0.09, length: 0.06, level: 0.12, type: 'highpass', from: 3800 }); },
  lenderNight: (c, o, at) => [0.12, 0.42, 0.72].forEach((d) => noise(c, o, { at: at + d, length: 0.16, level: 0.8, type: 'lowpass', from: 320, to: 90 })),
  ledger: (c, o, at, len) => { for (let i = 0; i < 15; i++) noise(c, o, { at: at + len * (0.12 + (0.55 * i) / 15), length: 0.03, level: 0.14, from: 2400, q: 4 }); note(c, o, { at: at + len * 0.76, midi: 40, length: 0.4, level: 0.25 }); },
  compare: (c, o, at, len) => { for (let i = 0; i < 6; i++) note(c, o, { at: at + len * 0.1 + i * 0.13, midi: 60 + i * 3, length: 0.16, level: 0.07, type: 'triangle' }); },
  sonWorried: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  ambulance: (c, o, at, len) => { for (let t = 0.1, i = 0; t < len - 0.5; t += 0.6, i++) note(c, o, { at: at + t, midi: i % 2 ? 74 : 79, length: 0.55, level: 0.045, attack: 0.05, type: 'triangle' }); },
  scamCall: (c, o, at) => { for (const r of [0.05, 1.6]) for (let i = 0; i < 8; i++) note(c, o, { at: at + r + i * 0.09, midi: i % 2 ? 80 : 74, length: 0.09, level: 0.12, type: 'triangle' }); },
  scammer: (c, o, at) => note(c, o, { at, midi: 28, length: 3, level: 0.2, attack: 0.5 }),
  afraid: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  transfer: (c, o, at, len) => EFFECTS.heart(c, o, at, len),
  hangup: (c, o, at) => { note(c, o, { at: at + 0.5, midi: 52, length: 0.12, level: 0.3 }); [79, 84, 91].forEach((m, i) => note(c, o, { at: at + 0.65 + i * 0.09, midi: m, length: 0.5, level: 0.09 })); },
  hotline: (c, o, at) => [77, 82, 82, 77].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.2, midi: m, length: 0.14, level: 0.13 })),
  door: (c, o, at) => [76, 83].forEach((m, i) => note(c, o, { at: at + 0.35 + i * 0.16, midi: m, length: 0.9, level: 0.06 })),
  note: (c, o, at) => { for (let i = 0; i < 7; i++) noise(c, o, { at: at + 0.5 + i * 0.13, length: 0.09, level: 0.07, from: 2600 + (i % 3) * 700, q: 1.5 }); },
  hallway: (c, o, at, len) => { for (let t = 0.2; t < len - 0.3; t += 0.92) { noise(c, o, { at: at + t, length: 0.13, level: 0.75, type: 'lowpass', from: 260, to: 90 }); noise(c, o, { at: at + t + 0.09, length: 0.05, level: 0.1, from: 1500 }); } },
  letter: (c, o, at) => [72, 76, 79, 83, 88].forEach((m, i) => note(c, o, { at: at + 1 + i * 0.16, midi: m, length: 1, level: 0.07 })),
  clock: (c, o, at, len) => { for (let t = 0; t < len; t += 0.5) noise(c, o, { at: at + t, length: 0.025, level: 0.22, from: (t * 2) % 2 ? 2600 : 3400, q: 6 }); },
  storm: (c, o, at, len) => {
    noise(c, o, { at, length: len, level: 0.045, type: 'highpass', from: 2500, attack: 0.5 });
    // Matches the lightning in the storm animation: 3.1 seconds apart, starting at 1.7.
    for (let t = 1.7; t < len - 0.3; t += 3.1) noise(c, o, { at: at + t, length: Math.min(1.8, len - t), level: 0.6, type: 'lowpass', from: 240, to: 50, attack: 0.04 });
  },
  heart: (c, o, at, len) => { for (let t = 0.05; t < len; t += 1 / 1.15) { note(c, o, { at: at + t, midi: 33, length: 0.16, level: 0.3 }); note(c, o, { at: at + t + 0.22, midi: 30, length: 0.16, level: 0.2 }); } },
  volcano: (c, o, at, len) => noise(c, o, { at, length: len, level: 0.35, type: 'lowpass', from: 130, to: 80, attack: 0.3 }),
  growth: (c, o, at) => [60, 62, 64, 67, 69, 72].forEach((m, i) => note(c, o, { at: at + 0.2 + i * 0.18, midi: m + 12, length: 0.25, level: 0.08, type: 'triangle' })),
  idea: (c, o, at) => [84, 88, 91, 96].forEach((m, i) => note(c, o, { at: at + 0.5 + i * 0.07, midi: m, length: 0.7, level: 0.07 })),
  ocean: (c, o, at, len) => noise(c, o, { at, length: len, level: 0.08, type: 'lowpass', from: 900, to: 400, attack: 1 }),
  rocket: (c, o, at) => noise(c, o, { at, length: 2, level: 0.35, type: 'lowpass', from: 200, to: 900, attack: 0.4 }),
};

// These also suit a photo. The others only make sense with their animation.
const AMBIENT = new Set(['storm', 'ocean', 'volcano', 'heart']);

export function addEffects(ctx, out, timeline) {
  timeline.items.forEach((s, i) => {
    if (i) noise(ctx, out, { at: Math.max(0, s.at - 0.12), length: 0.5, level: 0.16, from: 400, to: 3200, q: 0.8, attack: 0.2 });
    if (s.big?.trim()) { note(ctx, out, { at: s.at + 0.18, midi: 76, length: 0.12, level: 0.16 }); note(ctx, out, { at: s.at + 0.25, midi: 83, length: 0.22, level: 0.14 }); }
    if (!s.image || AMBIENT.has(s.scene)) EFFECTS[s.scene]?.(ctx, out, s.at, s.duration);
  });
}
