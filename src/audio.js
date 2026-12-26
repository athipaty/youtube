import { parseScript } from './script.js';
import { toSpeech } from './speech.js';
import { quick } from './timeline.js';
import { addEffects, addMusic } from './sound.js';

const RATE = 48000;
let shared;
export function audioContext() { return (shared ??= new AudioContext({ sampleRate: RATE })); }

const cache = new Map();
export const audioKey = (scene, project) => `${project.voice}|${project.rate}|${scene.text.trim()}`;
export const cached = (key) => cache.get(key);

const PAUSE = 0.42; // between sentences
const TURN = 0.3; // when another character starts to speak
const LONGEST = 0.38; // silences inside a sentence are shortened to this

// Trims the silence around a sentence and shortens overlong gaps inside it.
function tighten(buffer) {
  const d = buffer.getChannelData(0), step = 480, loud = [];
  for (let i = 0; i < d.length; i += step) {
    let peak = 0;
    for (let k = i; k < Math.min(i + step, d.length); k++) peak = Math.max(peak, Math.abs(d[k]));
    loud.push(peak > 0.012);
  }
  const first = loud.indexOf(true), last = loud.lastIndexOf(true);
  if (first < 0) return d;
  const kept = [], most = Math.round((LONGEST * RATE) / step);
  let quiet = 0;
  for (let i = Math.max(0, first - 2); i <= Math.min(loud.length - 1, last + 6); i++) {
    // Look ahead, so that the end of a word and the start of the next stay whole.
    if (loud[i]) { quiet = 0; kept.push(i); continue; }
    quiet++;
    const next = loud.indexOf(true, i), left = next < 0 ? 0 : next - i;
    if (quiet <= most / 2 || left <= most / 2) kept.push(i);
  }
  const out = new Float32Array(kept.length * step);
  kept.forEach((w, n) => out.set(d.subarray(w * step, Math.min((w + 1) * step, d.length)), n * step));
  return out;
}

async function speak(text, voice, rate, password) {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-app-password': encodeURIComponent(password) },
    body: JSON.stringify({ text: toSpeech(text), voice, rate }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `The voice service failed (${res.status}).`), { status: res.status });
  const bytes = Uint8Array.from(atob(data.audio), (ch) => ch.charCodeAt(0));
  return tighten(await audioContext().decodeAudioData(bytes.buffer));
}

// Records each sentence on its own, then joins them with measured pauses.
export async function narrate(scene, project, password) {
  const key = audioKey(scene, project);
  if (cache.has(key)) return;
  const script = parseScript(scene.text);
  if (!script.length) throw new Error('A scene has no words to read.');
  const sounds = await Promise.all(script.map((p) => speak(p.text, p.voice || project.voice, project.rate, password)));
  let at = 0.1;
  const parts = sounds.map((d, i) => {
    if (i) at += (script[i].voice === script[i - 1].voice ? PAUSE : TURN) * quick(project.rate);
    const from = at; at += d.length / RATE;
    return { from, to: at };
  });
  const buffer = audioContext().createBuffer(1, Math.ceil(at * RATE) + 1, RATE);
  sounds.forEach((d, i) => buffer.copyToChannel(d, 0, Math.round(parts[i].from * RATE)));
  cache.set(key, { buffer, parts });
}

// The preview and the finished video both use this mix, so they sound the same.
export function mixdown(timeline, { music, effects }) {
  const ctx = new OfflineAudioContext(2, Math.ceil(timeline.duration * RATE), RATE);
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -6; master.knee.value = 4; master.ratio.value = 12; master.attack.value = 0.002; master.release.value = 0.15;
  const trim = ctx.createGain(); trim.gain.value = 0.85;
  master.connect(trim).connect(ctx.destination);
  for (const item of timeline.items) {
    if (!item.buffer) continue;
    const src = ctx.createBufferSource(); src.buffer = item.buffer; src.connect(master); src.start(item.at);
  }
  if (music) { const g = ctx.createGain(); g.gain.value = 0.5; g.connect(master); addMusic(ctx, g, timeline); }
  if (effects) { const g = ctx.createGain(); g.gain.value = 0.6; g.connect(master); addEffects(ctx, g, timeline); }
  return ctx.startRendering();
}
