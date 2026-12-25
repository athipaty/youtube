// The picture layer for documentary videos: rendered 3D shots with labels, numbers and graphs on top.
// Load it in the page before making the video: import('/film/film.js').then((m) => m.install('/film-shots/')).
import { SCENES, W, H } from '/src/scenes.js';

const TAU = Math.PI * 2, LOOPS = { vessel: 6, osmo: 5, fuller: 5, villi: 5, heart: 4, glom: 5, tubule: 5 }, ONCE = ['artery', 'glombad'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, x) => a + (b - a) * x, ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const store = new Map(); let base = '/', now = null, meta = {};
const fetchPicture = async (u) => createImageBitmap(await (await fetch(u)).blob());
async function load(name) {
  if (store.has(name)) return store.get(name);
  const n = meta[name]; let v;
  if (n) v = await Promise.all(Array.from({ length: n }, (_, i) => fetchPicture(`${base}${name}/${String(i).padStart(4, '0')}.jpg`))); else v = await fetchPicture(`${base}${name}.jpg`);
  store.set(name, v); return v;
}
const NEEDS = { hose: ['hose', 'hose2'], cycle: ['glombad'], calm: ['vessel'], label: ['sauce'] };
const needs = (scene) => NEEDS[scene] || [scene];

// Called before every frame: loads the shots around this moment and lets go of the others.
async function ready(timeline, time) {
  const i = Math.max(0, timeline.items.findIndex((s) => time < s.at + s.duration)); now = timeline.items;
  const keep = new Set([i - 1, i].flatMap((k) => needs(now[k]?.scene.replace('film_', '') || '')).filter(Boolean));
  for (const [k, v] of store) if (!keep.has(k)) { (Array.isArray(v) ? v : [v]).forEach((b) => b.close()); store.delete(k); }
  for (const k of keep) await load(k);
}

function picture(c, name, t, { from = 0, len = 3, dim = 0 } = {}) {
  const v = store.get(name); if (!v) return;
  let b = v;
  if (Array.isArray(v)) b = ONCE.includes(name) ? v[Math.round(clamp((t - from) / len) * (v.length - 1))] : v[Math.floor((t / LOOPS[name]) * v.length) % v.length];
  c.imageSmoothingQuality = 'high'; c.drawImage(b, 0, 0, W, H);
  if (dim) { c.fillStyle = `rgba(4,8,18,${dim})`; c.fillRect(0, 0, W, H); }
}
const font = (c, size, weight = 700) => { c.font = `${weight} ${size}px Kanit`; };
function text(c, s, x, y, size, fill = '#fff', align = 'center', max = 960) {
  font(c, size); const w = c.measureText(s).width; if (w > max) font(c, (size * max) / w);
  c.textAlign = align; c.textBaseline = 'middle'; c.save(); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 16; c.shadowOffsetY = 3; c.fillStyle = fill; c.fillText(s, x, y); c.restore();
}
const box = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
// The name of the subject, small and calm, at the top.
const title = (c, t, s) => { const k = ease(t / 0.5); c.save(); c.globalAlpha *= k; const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(2,6,16,.72)'); g.addColorStop(1, 'rgba(2,6,16,0)'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, 480); box(c, 90, 178, 10, 84 * k, 5, '#ff5a4d'); text(c, s, 126, 222, 72, '#fff', 'left', 850); c.restore(); };
// A label with a thin line to the thing it names.
function tip(c, t, at, s, x, y, tx, ty, color = '#ff5a4d', size = 54) {
  const k = ease((t - at) / 0.4); if (k <= 0) return; c.save(); c.globalAlpha *= k; font(c, size); const w = c.measureText(s).width + 52, h = size * 1.5;
  c.beginPath(); c.moveTo(x, y); c.lineTo(mix(x, tx, k), mix(y, ty, k)); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(tx, ty, 13 * k, 0, TAU); c.fillStyle = color; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
  box(c, x - w / 2, y - h / 2, w, h, 16, 'rgba(8,14,28,.88)'); box(c, x - w / 2, y - h / 2, 9, h, 4, color); text(c, s, x + 3, y + 3, size); c.restore();
}
// at: when it appears. The box rises a little as it fades in.
const card = (c, t, at, x, y, w, h, draw) => { const k = ease((t - at) / 0.45); if (k <= 0) return; c.save(); c.globalAlpha *= k; c.translate(0, (1 - k) * 40); box(c, x, y, w, h, 28, 'rgba(8,14,28,.86)'); draw(k); c.restore(); };
const big = (c, t, at, number, unit, y = 1060, color = '#ffd95f') => card(c, t, at, 130, y - 125, 820, 250, () => { text(c, number, W / 2, y - 32, 128, color, 'center', 760); text(c, unit, W / 2, y + 76, 54, '#fff', 'center', 760); });
const key = (c, t, at, items, y = 1110) => { const k = ease((t - at) / 0.4); if (k <= 0) return; c.save(); c.globalAlpha *= k; font(c, 50); const ws = items.map(([s]) => c.measureText(s).width + 90), all = ws.reduce((a, b) => a + b, 0) + 30; let x = (W - all) / 2; box(c, x - 16, y - 46, all + 20, 92, 24, 'rgba(8,14,28,.86)'); items.forEach(([s, col, sq], i) => { if (sq) box(c, x + 14, y - 19, 38, 38, 7, col); else { c.beginPath(); c.arc(x + 33, y, 20, 0, TAU); c.fillStyle = col; c.fill(); } text(c, s, x + 68, y + 3, 50, '#fff', 'left'); x += ws[i]; }); c.restore(); };
function gauge(c, x, y, r, v, t) {
  c.beginPath(); c.arc(x, y, r + 26, 0, TAU); c.fillStyle = 'rgba(8,14,28,.88)'; c.fill();
  ['#3fbf74', '#f5c242', '#ff5a4d'].forEach((col, i) => { c.beginPath(); c.arc(x, y, r - 12, Math.PI * (0.8 + i * 0.467), Math.PI * (0.8 + (i + 1) * 0.467)); c.strokeStyle = col; c.lineWidth = 26; c.stroke(); });
  const a = Math.PI * (0.8 + 1.4 * clamp(v)) + Math.sin(t * 9) * 0.02 * v; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 38), y + Math.sin(a) * (r - 38)); c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fillStyle = '#fff'; c.fill(); text(c, 'ความดัน', x, y + r * 0.62, r * 0.3);
}
const RED = '#ff5a4d', BLUE = '#4ea6ff', GOLD = '#ffd95f', GREEN = '#45c97d', WHITE = '#f3f6ff';
// Each scene: draw(c, t, p, when), where when(word) is the second at which that word appears in the captions.
export const FILM = {
  soup(c, t, p, when) { picture(c, 'soup', t); title(c, t, 'โซเดียมในหนึ่งชาม'); c.save(); c.translate(0, 55); card(c, t, 0.5, 90, 890, 900, 300, () => { const a = ease((t - 0.8) / 1.6), b = ease((t - when('ขณะที่')) / 1.2); text(c, 'หนึ่งชาม', 130, 960, 50, '#fff', 'left'); text(c, `${Math.round(2300 * a).toLocaleString('en')} มก.`, 950, 960, 62, RED, 'right'); box(c, 130, 1000, 820 * a, 26, 13, RED); if (b > 0) { c.globalAlpha *= b; text(c, 'ทั้งวัน ไม่ควรเกิน', 130, 1090, 50, '#fff', 'left'); text(c, '2,000 มก.', 950, 1090, 62, GREEN, 'right'); box(c, 130, 1130, 713 * b, 26, 13, GREEN); } }); c.restore(); },
  spoon(c, t, p, when) { picture(c, 'spoon', t); title(c, t, 'เกลือกับโซเดียม'); const w = when('ช้อนชา') - 0.4; c.save(); c.globalAlpha *= 1 - ease((t - w + 0.3) / 0.3); c.translate(0, 230); card(c, t, 0.4, 90, 830, 900, 170, () => { const a = ease((t - 0.7) / 1); box(c, 130, 910, 820, 56, 14, '#8893a8'); box(c, 130, 910, 328 * a, 56, 14, GOLD); text(c, 'โซเดียม 40%', 136, 870, 46, GOLD, 'left'); text(c, 'คลอไรด์ 60%', 944, 870, 46, '#c9d2e4', 'right'); }); c.restore(); big(c, t, w, '1 ช้อนชา', '= โซเดียม 2,000 มก.', 1130, WHITE); },
  sauce(c, t, p, when) { picture(c, 'sauce', t); title(c, t, 'โซเดียมที่มองไม่เห็น'); const w = when('น้ำปลา'); tip(c, t, w, 'น้ำปลา', 190, 460, 290, 640); tip(c, t, when('ซอส'), 'ซอสปรุงรส', 780, 420, 560, 590); tip(c, t, when('ซุปก้อน'), 'ซุปก้อน', 560, 1190, 600, 1040, GOLD); tip(c, t, when('ไส้กรอก'), 'ไส้กรอก', 860, 760, 850, 930); const f = when('หนึ่งช้อนโต๊ะ') - 0.3; if (t > f) { c.save(); c.globalAlpha *= ease((t - f) / 0.4); c.fillStyle = 'rgba(4,8,18,.6)'; c.fillRect(-60, -60, W + 120, H + 120); c.restore(); title(c, 9, 'โซเดียมที่มองไม่เห็น'); big(c, t, f, '1,300 มก.', 'น้ำปลา 1 ช้อนโต๊ะ', 780, RED); } },
  villi(c, t) { picture(c, 'villi', t); title(c, t, 'ในลำไส้เล็ก'); tip(c, t, 1.6, 'ผนังลำไส้เล็ก', 720, 1010, 540, 820); key(c, t, 0.7, [['โซเดียม', WHITE, 1], ['น้ำ', BLUE]], 1150); },
  osmo(c, t, p, when) { picture(c, 'osmo', t); title(c, t, 'ในหลอดเลือด'); key(c, t, 0.7, [['โซเดียม', WHITE, 1], ['น้ำ', BLUE], ['เม็ดเลือดแดง', '#d3202c']], 1150); const w = when('ออสโมซิส') - 0.2; card(c, t, w, 190, 900, 700, 160, () => { text(c, 'ออสโมซิส', W / 2, 984, 104, GOLD); }); },
  brain(c, t, p, when) { picture(c, 'brain', t); title(c, t, 'สมองสั่งงาน 2 อย่าง'); [['1', 'กระหายน้ำ', when('อย่างแรก')], ['2', 'ให้ไตเก็บน้ำไว้', when('อย่างที่สอง')]].forEach(([n, s, w], i) => card(c, t, w, 130, 1470 + i * 140, 820, 122, () => { c.beginPath(); c.arc(210, 1531 + i * 140, 40, 0, TAU); c.fillStyle = i ? BLUE : GOLD; c.fill(); font(c, 56); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0b1424'; c.fillText(n, 210, 1534 + i * 140); text(c, s, 280, 1534 + i * 140, 66, '#fff', 'left', 640); })); },
  fuller(c, t, p, when) { picture(c, 'fuller', t); title(c, t, 'เลือดมากขึ้น ความดันสูงขึ้น'); const w = when('แรงดัน'); gauge(c, W / 2, 1010, 150, mix(0.2, 0.86, ease((t - w + 0.6) / 1.6)), t); },
  hose(c, t, p, when) { const w = when('แต่เปิด'), k = ease((t - w) / 0.6); picture(c, 'hose', t); if (k > 0) { c.save(); c.globalAlpha *= k; picture(c, 'hose2', t); c.restore(); } title(c, t, 'เหมือนสายยางรดน้ำ'); gauge(c, W / 2, 980, 165, mix(0.15, 0.88, ease((t - w) / 1.2)), t); },
  heart(c, t, p, when) { picture(c, 'heart', t); title(c, t, 'หัวใจทำงานหนักขึ้น'); big(c, t, 0.9, '100,000 ครั้ง', 'ต่อวัน โดยประมาณ', 1560); },
  artery(c, t, p, when) { const w = when('ผนังหลอดเลือด'); picture(c, 'artery', t, { from: w, len: 5.5 }); title(c, t, 'ภาพตัดขวางหลอดเลือด'); const k = ease((t - w - 0.8) / 1); card(c, t, 0.3, 190, 1050, 700, 110, () => { c.save(); c.globalAlpha *= 1 - k; text(c, 'หลอดเลือดปกติ', W / 2, 1108, 64, GREEN); c.restore(); c.save(); c.globalAlpha *= k; text(c, 'ความดันสูงมาหลายปี', W / 2, 1108, 64, RED); c.restore(); }); tip(c, t, w + 0.6, 'ผนังหนาขึ้น', 230, 400, 330, 560); tip(c, t, when('ช่องที่'), 'ช่องเลือดแคบลง', 740, 950, 490, 790); },
  body(c, t, p, when) { picture(c, 'body', t); title(c, t, '3 อวัยวะที่รับผลกระทบมาก'); tip(c, t, when('สมอง'), 'สมอง', 850, 440, 565, 400); tip(c, t, when('หัวใจ'), 'หัวใจ', 860, 640, 585, 830); tip(c, t, when('และไต'), 'ไต', 170, 1100, 440, 1080); },
  bodykid(c, t, p, when) { picture(c, 'bodykid', t); title(c, t, 'ไตอยู่ตรงนี้'); tip(c, t, when('ชายโครง') - 0.6, 'ใต้ชายโครง', 800, 470, 625, 700); big(c, t, when('ราวหนึ่งล้าน') - 0.6, '1,000,000', 'หน่วยกรอง ในไตหนึ่งข้าง', 1560); },
  glom(c, t, p, when) { picture(c, 'glom', t); title(c, t, 'หน่วยกรอง 1 หน่วย'); tip(c, t, when('หลอดเลือดฝอย', 1.5), 'หลอดเลือดฝอย', 270, 1090, 470, 800); tip(c, t, 0.8, 'เลือดเข้า', 180, 540, 330, 400, RED, 46); tip(c, t, 1.1, 'เลือดออก', 900, 540, 790, 410, RED, 46); key(c, t, when('ผนังของมัน', when('คอยกรอง')), [['น้ำ', BLUE], ['เกลือ', WHITE, 1]], 1215); },
  tanks(c, t, p, when) { picture(c, 'tanks', t); title(c, t, 'ไตกรองวันละเท่านี้'); big(c, t, when('180') - 0.2, '180 ลิตร', '= ถัง 20 ลิตร 9 ถัง', 1560); },
  tubule(c, t, p, when) { picture(c, 'tubule', t); title(c, t, 'น้ำส่วนใหญ่ถูกดูดกลับ'); tip(c, t, 1.0, '99% กลับเข้าเลือด', 330, 1090, 290, 700, BLUE); tip(c, t, when('ปัสสาวะ') - 0.8, 'ปัสสาวะ 1–2 ลิตร', 740, 1200, 900, 1130, GOLD); },
  glombad(c, t, p, when) { const w = when('มันจะเกิด'); picture(c, 'glombad', t, { from: w - 1.2, len: 3.6 }); title(c, t, 'เมื่อรับแรงดันสูงนานเกินไป'); tip(c, t, w + 1, 'แผลเป็น หยุดทำงาน', 330, 1080, 520, 800); const e = when('สร้างหน่วย'); card(c, t, e, 190, 1140, 700, 110, () => text(c, 'สร้างใหม่ไม่ได้', W / 2, 1198, 76, RED)); },
  cycle(c, t, p, when) { picture(c, 'glombad', 99, { dim: 0.66 }); title(c, t, 'วงจรที่ทำร้ายไต'); const N = [['หน่วยกรองเหลือน้อยลง', 540, 440, 0.2, WHITE], ['ขับน้ำและเกลือได้น้อยลง', 540, 760, when('ไตก็'), BLUE], ['ความดันยิ่งสูงขึ้น', 540, 1080, when('ความดันยิ่ง'), RED]]; N.forEach(([s, x, y, at, col], i) => { card(c, t, at, 170, y - 75, 740, 150, () => { box(c, 170, y - 75, 14, 150, 7, col); text(c, s, x + 6, y + 4, 66, '#fff', 'center', 660); }); if (i < 2) { const k = ease((t - N[i + 1][3] + 0.3) / 0.4); if (k > 0) { c.save(); c.globalAlpha *= k; c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.moveTo(540, y + 92); c.lineTo(540, y + 200); c.stroke(); c.beginPath(); c.moveTo(505, y + 190); c.lineTo(575, y + 190); c.lineTo(540, y + 236); c.fill(); c.restore(); } } }); const w = when('แล้วกลับ'), k = ease((t - w) / 1); if (k > 0) { c.save(); c.strokeStyle = c.fillStyle = RED; c.lineWidth = 14; c.lineCap = 'round'; const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([920 + 95 * Math.sin(u * Math.PI), 1080 - 640 * u]); } c.beginPath(); pts.slice(0, 1 + Math.round(40 * k)).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); if (k > 0.95) { c.beginPath(); c.moveTo(912, 440); c.lineTo(962, 412); c.lineTo(960, 474); c.fill(); } for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; if (u < k) { c.beginPath(); c.arc(920 + 95 * Math.sin(u * Math.PI), 1080 - 640 * u, 16, 0, TAU); c.fillStyle = '#fff'; c.fill(); } } c.restore(); } },
  decline(c, t, p, when) { picture(c, 'decline', t); title(c, t, 'ไตค่อยๆ เสื่อม โดยไม่มีอาการ'); tip(c, t, 0.6, 'ปกติ', 640, 420, 330, 560, GREEN); tip(c, t, when('กว่าจะ'), 'เริ่มมีอาการ', 800, 1010, 810, 800, GOLD); tip(c, t, when('ถ้าไต'), 'เหลือไม่ถึง 15% = ไตวาย', 620, 1185, 340, 1110, RED); },
  people(c, t, p, when) { picture(c, 'people', t); title(c, t, 'โรคไตเรื้อรังในคนไทย'); big(c, t, when('17') - 0.3, '17 ใน 100 คน', 'จำนวนมากยังไม่รู้ตัว', 1560, RED); },
  tests(c, t, p, when) { picture(c, 'tests', t); title(c, t, 'ตรวจให้รู้ ก่อนมีอาการ'); tip(c, t, when('ตรวจเลือด'), 'ตรวจเลือด: ไตกรองดีแค่ไหน', 470, 1050, 250, 800, RED, 50); tip(c, t, when('และตรวจปัสสาวะ'), 'ตรวจปัสสาวะ: มีโปรตีนรั่วไหม', 715, 560, 800, 900, GOLD, 50); },
  bpm(c, t, p, when) { picture(c, 'bpm', t); title(c, t, 'วัดความดัน'); tip(c, t, when('ตัวบน'), 'ตัวบน 140 ขึ้นไป', 330, 440, 560, 690, RED); tip(c, t, when('ตัวล่าง'), 'ตัวล่าง 90 ขึ้นไป', 360, 1080, 560, 860, RED); const e = when('ควรไป'); card(c, t, e, 190, 1140, 700, 110, () => text(c, 'ควรพบแพทย์', W / 2, 1198, 72, GOLD)); },
  calm(c, t, p, when) { picture(c, 'vessel', t * 0.8, { dim: 0.3 }); title(c, t, 'ลดโซเดียม เห็นผลเร็ว'); card(c, t, 0.6, 120, 520, 840, 600, () => { text(c, 'ความดัน', 170, 590, 52, '#fff', 'left'); text(c, 'ภาพประกอบแนวโน้ม', 910, 590, 36, '#b9c4da', 'right'); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(190, 640); c.lineTo(190, 1010); c.lineTo(900, 1010); c.stroke(); const k = ease((t - when('งานวิจัย')) / 3.4); c.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = 200 + 680 * u, y = 700 + 210 * ease(u * 1.05) + 8 * Math.sin(u * 22); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.strokeStyle = GREEN; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.stroke(); text(c, 'วันแรก', 200, 1060, 48, '#fff', 'left'); text(c, 'ครบ 1 สัปดาห์', 900, 1060, 48, GREEN, 'right'); }); },
  broth(c, t, p, when) { picture(c, 'broth', t); title(c, t, 'เริ่มจากชามนี้'); [['เหลือน้ำซุปไว้', when('แล้วเหลือ')], ['ชิมก่อนปรุงทุกครั้ง', when('ชิมก่อน')], ['ลดน้ำปลาลงครึ่งหนึ่ง', when('ให้ลด')]].forEach(([s, w], i) => card(c, t, w, 130, 840 + i * 128, 820, 114, () => { c.strokeStyle = GREEN; c.lineWidth = 14; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(180, 898 + i * 128); c.lineTo(204, 922 + i * 128); c.lineTo(246, 872 + i * 128); c.stroke(); text(c, s, 290, 900 + i * 128, 66, '#fff', 'left', 620); })); },
  label(c, t, p, when) { picture(c, 'sauce', t, { dim: 0.62 }); title(c, t, 'อ่านฉลากให้ครบ 2 จุด'); const k = ease(t / 0.6); c.save(); c.globalAlpha *= k; c.translate(540, 735 + (1 - k) * 60); c.rotate(-0.015); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50; box(c, -390, -420, 780, 800, 14, '#fbfaf5'); c.shadowBlur = 0; const T = (s, x, y, z, a = 'left', col = '#16181d') => { font(c, z); c.textAlign = a; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }; const L = (y, w) => { c.fillStyle = '#16181d'; c.fillRect(-350, y, 700, w); }; T('ข้อมูลโภชนาการ', 0, -360, 70, 'center'); L(-312, 14); T('หนึ่งหน่วยบริโภค: ครึ่งซอง', -350, -262, 44); T('จำนวนหน่วยบริโภคต่อซอง:', -350, -190, 44); T('2', 346, -190, 60, 'right'); L(-146, 14); [['พลังงาน', '180 กิโลแคลอรี'], ['ไขมัน', '7 ก.'], ['น้ำตาล', '2 ก.'], ['โซเดียม', '700 มก.']].forEach(([a, b], i) => { T(a, -350, -88 + i * 88, i === 3 ? 58 : 46); T(b, 346, -88 + i * 88, i === 3 ? 58 : 46, 'right'); L(-44 + i * 88, 3); }); T('(ฉลากตัวอย่าง)', 0, 335, 36, 'center', '#7b8088'); const ring = (y, h, at) => { const q = ease((t - at) / 0.4); if (q > 0) { c.strokeStyle = RED; c.lineWidth = 11; c.beginPath(); c.roundRect(-370, y, 740 * q, h, 18); c.stroke(); } }; ring(134, 82, when('ให้ดูโซเดียม')); ring(-232, 82, when('แล้วดู')); c.restore(); card(c, t, when('ต้องเอา'), 130, 1140, 820, 124, () => text(c, '700 × 2 = 1,400 มก.', W / 2, 1205, 82, GOLD)); },
  crystals(c, t, p, when) { picture(c, 'crystals', t); title(c, t, 'ระวังเกลือโซเดียมต่ำ'); card(c, t, when('โพแทสเซียม') - 0.3, 130, 890, 820, 120, () => text(c, 'ใช้โพแทสเซียมแทน', W / 2, 954, 74, GOLD)); card(c, t, when('คนที่เป็น'), 130, 1030, 820, 190, () => { text(c, 'ผู้ป่วยโรคไต', W / 2, 1086, 62, '#fff'); text(c, 'ถามแพทย์ก่อนใช้', W / 2, 1168, 80, RED); }); },
};

export async function install(path, counts) {
  base = path; meta = counts; globalThis.filmReady = ready;
  for (const [name, draw] of Object.entries(FILM)) SCENES[`film_${name}`] = { name, words: [], film: true, draw: (c, t, p) => {
    const item = now?.find((s) => s.scene === `film_${name}`), when = (w, otherwise = Infinity) => { const i = item?.captions.findIndex((x) => x.text.replace(/\s/g, '').includes(w)); if (i >= 0) return item.captions[i].from; let all = '', hit; for (const x of item?.captions || []) { const before = all.length; all += x.text.replace(/\s/g, ''); const j = all.indexOf(w); if (hit === undefined && j >= 0) hit = j >= before ? x.from : item.captions.find((q, n) => item.captions.slice(0, n + 1).map((z) => z.text.replace(/\s/g, '')).join('').length > j).from; } /* a label whose word is not in this script stays hidden */ return hit ?? otherwise; };
    draw(c, t, p, when);
  } };
}
