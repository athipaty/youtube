import { SCENES, W, H, easeOut } from './scenes.js';

export const FPS = 30;
const GAP = 0.3; // quiet time after each scene's narration
const FADE = 0.35;
const CAPTION_CHARS = 17;

// Thai vowel and tone marks sit above or below a letter and take no width.
const visible = (s) => s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\s]/g, '').length;

// These words belong to the word after them. Splitting ไม่ | แน่นอน would show the opposite meaning.
const LEADING = new Set(['ไม่', 'ไม่ได้', 'อย่า', 'ห้าม', 'ค่า', 'การ', 'ความ', 'ที่', 'จะ', 'และ', 'หรือ', 'แต่', 'เมื่อ', 'ใน', 'ราว', 'แค่', 'ประมาณ']);
// Numbers also stay with their unit (18 ชั่วโมง).
const leads = (w) => LEADING.has(w) || /^[\d,.]+$/.test(w || '');

// Thai has no spaces between words, so let the browser find word boundaries
// and never cut a caption in the middle of a word.
export function splitCaptions(text) {
  const words = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text.replace(/\s+/g, ' ').trim())].map((s) => s.segment);
  const out = [];
  let cur = [];
  const flush = (keep = []) => { const line = cur.join('').trim(); if (line) out.push(line); cur = keep; };
  for (const w of words) {
    const last = cur.findLast((x) => x !== ' ');
    if (w === ' ' && visible(cur.join('')) >= CAPTION_CHARS * 0.5 && !leads(last)) { flush(); continue; }
    // Thai repeat mark and punctuation stay attached to the word before them.
    if (cur.length && !/^[ๆฯ!?.,%"”)\s]+$/.test(w) && visible(cur.join('') + w) > CAPTION_CHARS) {
      // Carry a leading word over to the next caption with the word it belongs to.
      const from = cur.lastIndexOf(last);
      if (leads(last) && from > 0) { const carried = cur.splice(from); flush(carried); } else flush();
    }
    cur.push(w);
  }
  flush();
  // Avoid leaving one tiny word alone on screen.
  if (out.length > 1 && visible(out.at(-1)) < 4) { const last = out.pop(); out[out.length - 1] += ` ${last}`; }
  return out;
}

const estimate = (text, rate) => Math.max(1.5, visible(text) / (11 * rate));

// narration: a map from scene id to { buffer, start, end } where start/end bound the audible speech.
export function buildTimeline(project, narration) {
  let at = 0;
  const items = project.scenes.filter((s) => s.text.trim()).map((s) => {
    const n = narration[s.id];
    const start = n ? n.start : 0.1;
    const end = n ? n.end : 0.1 + estimate(s.text, project.rate);
    const duration = end + GAP;
    const parts = splitCaptions(s.text);
    const total = parts.reduce((sum, p) => sum + visible(p) + 1, 0);
    let c = start;
    const captions = parts.map((p) => { const from = c; c += ((visible(p) + 1) / total) * (end - start); return { text: p, from, to: c }; });
    if (captions.length) captions.at(-1).to = duration;
    const item = { ...s, at, duration, captions, buffer: n?.buffer };
    at += duration;
    return item;
  });
  return { items, duration: at };
}

function fitText(c, text, size, maxWidth) {
  c.font = `700 ${size}px Kanit`;
  const w = c.measureText(text).width;
  if (w > maxWidth) c.font = `700 ${(size * maxWidth) / w}px Kanit`;
}

function outlined(c, text, x, y, fill, stroke, width) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = stroke; c.lineWidth = width; c.strokeText(text, x, y);
  c.fillStyle = fill; c.fillText(text, x, y);
}

function drawScene(c, item, local) {
  c.save();
  (SCENES[item.scene] || SCENES.burst).draw(c, local, Math.min(1, local / item.duration));
  c.restore();
}

export function drawFrame(c, timeline, time) {
  const { items } = timeline;
  if (!items.length) { c.fillStyle = '#14162b'; c.fillRect(0, 0, W, H); return; }
  let i = items.findIndex((s) => time < s.at + s.duration);
  if (i < 0) i = items.length - 1;
  const item = items[i], local = Math.max(0, time - item.at);

  if (i > 0 && local < FADE) {
    // The new scene opens as a growing circle over the end of the last one.
    drawScene(c, items[i - 1], items[i - 1].duration + local);
    c.save(); c.beginPath(); c.arc(W / 2, 760, 1500 * easeOut(local / FADE), 0, Math.PI * 2); c.clip();
    drawScene(c, item, local); c.restore();
  } else drawScene(c, item, local);

  // Darken behind the caption so it stays readable on bright scenes.
  const g = c.createLinearGradient(0, 1120, 0, 1620);
  g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(0.45, 'rgba(10,8,30,.42)'); g.addColorStop(1, 'rgba(10,8,30,0)');
  c.fillStyle = g; c.fillRect(0, 1120, W, 500);

  if (item.big?.trim()) {
    const k = easeOut((local - 0.15) / 0.35);
    if (k > 0) {
      c.save(); c.globalAlpha = k; c.translate(W / 2, 270); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
      fitText(c, item.big, 150, 900); outlined(c, item.big, 0, 0, '#ffd95f', '#17132f', 30); c.restore();
    }
  }
  const cap = item.captions.find((x) => local >= x.from && local < x.to);
  if (cap) {
    const k = easeOut((local - cap.from) / 0.14);
    c.save(); c.translate(W / 2, 1340); c.scale(0.88 + 0.12 * k, 0.88 + 0.12 * k);
    fitText(c, cap.text, 92, 940); outlined(c, cap.text, 0, 0, '#fff', '#17132f', 24); c.restore();
  }
}
