// Turns Thai text into speech with Google Cloud Text-to-Speech.
// Runs as a Vercel function in production and inside the Vite dev server locally,
// so the API key never reaches the browser.
import { timingSafeEqual } from 'node:crypto';

const MAX_CHARS = 1500; // numbers grow when written out as words

export async function synthesize({ text, voice, rate }, key) {
  const clean = typeof text === 'string' ? text.trim() : '';
  if (!clean) return { status: 400, body: { error: 'This scene has no text to read.' } };
  if (clean.length > MAX_CHARS) {
    return { status: 400, body: { error: `A scene can have at most ${MAX_CHARS} characters. Split it into two.` } };
  }
  if (!/^th-TH-[\w-]+$/.test(voice || '')) return { status: 400, body: { error: 'Unknown voice.' } };

  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { 'x-goog-api-key': key } : {}) },
    body: JSON.stringify({
      // A space in a Thai script is a pause. Saying so keeps the voice from choosing its own places to stop.
      // Hotline numbers follow straight on.
      input: { markup: clean.replace(/[[\]]/g, '').replace(/(?<!สายด่วน|เบอร์|หมายเลข)\s+/g, ' [pause short] ') },
      voice: { languageCode: 'th-TH', name: voice },
      audioConfig: { audioEncoding: 'MP3', speakingRate: Math.min(1.5, Math.max(0.7, Number(rate) || 1)) },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.audioContent) {
    return { status: 502, body: { error: `Google voice service: ${data.error?.message || res.status}` } };
  }
  return { status: 200, body: { audio: data.audioContent } };
}

function samePassword(a, b) {
  let given = '';
  try { given = decodeURIComponent(a || ''); } catch { /* malformed header: treat as wrong */ }
  const x = Buffer.from(given);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const { GOOGLE_TTS_API_KEY, APP_PASSWORD } = process.env;
  if (!GOOGLE_TTS_API_KEY || !APP_PASSWORD) {
    return res.status(500).json({ error: 'Set GOOGLE_TTS_API_KEY and APP_PASSWORD in the Vercel project settings.' });
  }
  if (!samePassword(req.headers['x-app-password'], APP_PASSWORD)) {
    return res.status(401).json({ error: 'Wrong or missing app password.' });
  }
  try {
    const { status, body } = await synthesize(req.body || {}, GOOGLE_TTS_API_KEY);
    return res.status(status).json(body);
  } catch {
    return res.status(502).json({ error: 'Could not reach the Google voice service.' });
  }
}
