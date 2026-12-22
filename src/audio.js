const RATE = 48000;
let shared;
export function audioContext() { return (shared ??= new AudioContext({ sampleRate: RATE })); }

const cache = new Map();
export const audioKey = (scene, project) => `${project.voice}|${project.rate}|${scene.text.trim()}`;
export const cached = (key) => cache.get(key);

// Find where speech starts and ends, so captions line up with the voice.
function speechBounds(buffer) {
  const d = buffer.getChannelData(0), step = 240;
  const loud = (i) => { for (let k = i; k < i + step && k < d.length; k++) if (Math.abs(d[k]) > 0.012) return true; return false; };
  let a = 0, b = d.length;
  while (a < d.length && !loud(a)) a += step;
  while (b > a && !loud(Math.max(0, b - step))) b -= step;
  return a >= d.length ? { start: 0, end: buffer.duration } : { start: a / RATE, end: b / RATE };
}

export async function narrate(scene, project, password) {
  const key = audioKey(scene, project);
  if (cache.has(key)) return;
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-app-password': encodeURIComponent(password) },
    body: JSON.stringify({ text: scene.text, voice: project.voice, rate: project.rate }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `The voice service failed (${res.status}).`), { status: res.status });
  const bytes = Uint8Array.from(atob(data.audio), (ch) => ch.charCodeAt(0));
  const buffer = await audioContext().decodeAudioData(bytes.buffer);
  cache.set(key, { buffer, ...speechBounds(buffer) });
}

export function mixdown(timeline) {
  const ctx = new OfflineAudioContext(2, Math.ceil(timeline.duration * RATE), RATE);
  for (const item of timeline.items) {
    if (!item.buffer) continue;
    const src = ctx.createBufferSource(); src.buffer = item.buffer; src.connect(ctx.destination); src.start(item.at);
  }
  return ctx.startRendering();
}
