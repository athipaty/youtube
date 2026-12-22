// Every animation is a pure function of time: draw(ctx, t, p)
//   t = seconds since the scene began, p = progress through the scene (0 to 1).
// The stage is always 1080 x 1920. Captions sit around y 1230-1450,
// so keep the main action above y 1150.
export const W = 1080;
export const H = 1920;
const TAU = Math.PI * 2;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const mod = (a, n) => ((a % n) + n) % n;
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeBack = (x) => { const c = clamp(x) - 1; return 1 + 2.7 * c * c * c + 1.7 * c * c; };
// Repeatable random number for item i, so every frame agrees with the last one.
const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

function sky(c, ...stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill();
}
function glow(c, x, y, r, rgb, a = 0.5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function line(c, pts, color, width) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function stars(c, t, n = 130, drift = 6, maxY = H) {
  for (let i = 0; i < n; i++) {
    const x = mod(rnd(i) * W - t * drift * (0.4 + rnd(i, 3)), W);
    c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * (0.6 + rnd(i, 4)) + i));
    circle(c, x, rnd(i, 1) * maxY, 1.5 + rnd(i, 2) * 3, '#fff8e7');
  }
  c.globalAlpha = 1;
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill; c.beginPath();
  for (const [dx, dy, r] of [[-95, 12, 52], [-35, -25, 72], [45, -12, 62], [105, 16, 46]]) {
    c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
  }
  c.roundRect(x - 145 * s, y + 8 * s, 295 * s, 55 * s, 27 * s); c.fill();
}
function hills(c, base, amp, freq, shift, fill) {
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 12) {
    const u = (x + shift) * freq;
    c.lineTo(x, base - amp * (0.5 + 0.32 * Math.sin(u) + 0.18 * Math.sin(u * 2.3 + 1.7)));
  }
  c.lineTo(W, H); c.fillStyle = fill; c.fill();
}
function peaks(c, base, amp, step, seed, shift, fill, snow) {
  const first = Math.floor(shift / step) - 1;
  for (let i = first; i < first + Math.ceil(W / step) + 4; i++) {
    const x = i * step - shift, h = amp * (0.6 + 0.4 * rnd(i, seed)), half = step * 0.95;
    c.beginPath(); c.moveTo(x - half, base); c.lineTo(x, base - h); c.lineTo(x + half, base); c.fillStyle = fill; c.fill();
    if (snow) {
      const k = 0.24, sy = base - h * (1 - k);
      c.beginPath(); c.moveTo(x, base - h); c.lineTo(x + half * k, sy);
      c.lineTo(x + half * k * 0.35, sy - 22); c.lineTo(x, sy + 16); c.lineTo(x - half * k * 0.4, sy - 18); c.lineTo(x - half * k, sy);
      c.fillStyle = snow; c.fill();
    }
  }
  c.fillStyle = fill; c.fillRect(0, base - 2, W, H - base + 2);
}
function moonDisc(c, x, y, r, t, spin = 7) {
  glow(c, x, y, r * 2.1, '255,236,190', 0.35);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  c.fillStyle = '#f3e6c4'; c.fillRect(x - r, y - r, r * 2, r * 2);
  for (let i = 0; i < 16; i++) {
    const cr = r * (0.06 + 0.13 * rnd(i, 9));
    const cx = x - r * 1.4 + mod(rnd(i, 5) * r * 2.8 + t * spin, r * 2.8), cy = y - r + rnd(i, 6) * r * 2;
    circle(c, cx, cy, cr, '#d9c79c'); circle(c, cx + cr * 0.16, cy + cr * 0.16, cr * 0.8, '#e5d6af');
  }
  const g = c.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.4, x, y, r * 1.35);
  g.addColorStop(0, 'rgba(40,30,80,0)'); g.addColorStop(1, 'rgba(40,30,80,.75)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function globe(c, x, y, r, t) {
  glow(c, x, y, r * 1.7, '110,190,255', 0.45);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  c.fillStyle = '#2478c7'; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.fillStyle = '#5dbb75';
  // Land is a set of blobs on a sphere: longitude turns, and blobs flatten near the edge.
  for (let k = 0; k < 7; k++) for (let j = 0; j < 7; j++) {
    const lon = (k / 7) * TAU + (rnd(j, k) - 0.5) * 0.75 + t * 0.35;
    const lat = (rnd(k, 20) - 0.5) * 1.7 + (rnd(j, k + 40) - 0.5) * 0.65;
    const depth = Math.cos(lon) * Math.cos(lat);
    if (depth < 0.02) continue;
    const s = r * (0.13 + 0.12 * rnd(j, k + 60));
    c.beginPath(); c.ellipse(x + r * Math.sin(lon) * Math.cos(lat), y + r * Math.sin(lat), s * Math.max(0.15, Math.cos(lon)), s * Math.cos(lat), 0, 0, TAU); c.fill();
  }
  for (let i = 0; i < 6; i++) {
    const cx = x - r * 1.5 + mod(rnd(i, 71) * r * 3 + t * r * 0.13, r * 3), cy = y + (rnd(i, 72) - 0.5) * r * 1.5;
    rrect(c, cx, cy, r * 0.5, r * 0.06, r, 'rgba(255,255,255,.75)');
    rrect(c, cx + r * 0.12, cy - r * 0.05, r * 0.25, r * 0.08, r, 'rgba(255,255,255,.75)');
  }
  const g = c.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.4, x, y, r * 1.3);
  g.addColorStop(0, 'rgba(5,10,50,0)'); g.addColorStop(1, 'rgba(5,10,50,.8)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function limb(c, x, y, a1, l1, a2, l2, color, w) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
  const ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  line(c, [[x, y], [kx, ky], [ex, ey]], color, w);
  return [ex, ey];
}

const moon = (c, t, p) => {
  sky(c, '#0b0d2a', '#1d1f56', '#4b3479'); stars(c, t);
  moonDisc(c, W / 2, 690, 285 + 45 * p, t);
  cloud(c, 160 + t * 16, 1090, 1.25, 'rgba(170,150,220,.35)');
  cloud(c, 930 - t * 20, 1190, 1.6, 'rgba(120,100,190,.45)');
  peaks(c, 1720, 330, 260, 2, 60 + t * 5, '#191642');
};

const earthMoon = (c, t) => {
  sky(c, '#070a22', '#111a4a', '#1e2f6e'); stars(c, t, 150, 3);
  const cx = W / 2, cy = 720, rx = 440, ry = 165, tilt = -0.28;
  const a = t * 0.75 + 0.5, dx = Math.cos(a) * rx, dy = Math.sin(a) * ry;
  const mx = cx + dx * Math.cos(tilt) - dy * Math.sin(tilt), my = cy + dx * Math.sin(tilt) + dy * Math.cos(tilt);
  c.setLineDash([4, 20]); c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.4)';
  c.beginPath(); c.ellipse(cx, cy, rx, ry, tilt, 0, TAU); c.stroke(); c.setLineDash([]);
  const drawMoon = () => moonDisc(c, mx, my, 62 + 16 * Math.sin(a), t, 3);
  if (Math.sin(a) < 0) { drawMoon(); globe(c, cx, cy, 240, t); } else { globe(c, cx, cy, 240, t); drawMoon(); }
};

const rocket = (c, t, p) => {
  sky(c, '#120f3a', '#3b2a7a', '#e0709a'); stars(c, t, 90, 0, 1100);
  for (let i = 0; i < 9; i++) {
    cloud(c, rnd(i, 1) * W, mod(rnd(i, 2) * 2300 + t * (240 + 200 * rnd(i, 3)), 2300) - 190, 0.8 + rnd(i, 4), `rgba(255,225,240,${0.18 + 0.2 * rnd(i, 5)})`);
  }
  const x = W / 2 + Math.sin(t * 1.4) * 22, y = lerp(1500, 690, easeOut(t / 1.5)) - p * 50;
  for (let i = 0; i < 26; i++) {
    const k = mod(rnd(i, 8) + t * 1.5, 1);
    circle(c, x + (rnd(i, 9) - 0.5) * 210 * k, y + 280 + k * 640, 18 + k * 62, `rgba(255,240,235,${0.55 * (1 - k)})`);
  }
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.4 + 1) * 0.05);
  glow(c, 0, 300, 260, '255,170,60', 0.65);
  const f = 1 + 0.18 * Math.sin(t * 38);
  for (const [w, h, col] of [[66, 235, '#ff7a3c'], [42, 160, '#ffc94d'], [20, 90, '#fff6d5']]) {
    c.beginPath(); c.moveTo(-w, 205); c.quadraticCurveTo(-w * 0.7, 205 + h * f * 0.6, 0, 205 + h * f); c.quadraticCurveTo(w * 0.7, 205 + h * f * 0.6, w, 205); c.fillStyle = col; c.fill();
  }
  c.fillStyle = '#e94f64';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 85, 40); c.quadraticCurveTo(s * 205, 120, s * 180, 260); c.lineTo(s * 75, 195); c.fill(); }
  c.beginPath(); c.moveTo(0, -300); c.bezierCurveTo(150, -160, 125, 90, 80, 210); c.lineTo(-80, 210); c.bezierCurveTo(-125, 90, -150, -160, 0, -300); c.fillStyle = '#fbf3ea'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#e94f64'; c.fillRect(-150, -300, 300, 120); c.fillStyle = 'rgba(60,40,110,.14)'; c.fillRect(35, -300, 150, 520); c.restore();
  circle(c, 0, -70, 60, '#39306e'); circle(c, 0, -70, 44, '#7fd6f2'); circle(c, -14, -84, 13, '#e3f8ff');
  c.restore();
};

const ocean = (c, t) => {
  sky(c, '#102a5c', '#2f6fa3', '#f4a98a', '#f4a98a'); stars(c, t, 45, 2, 480);
  moonDisc(c, 760, 430, 125, t, 2);
  const wave = (y, a, len, speed, fill) => {
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, y + a * Math.sin(x / len + t * speed) + a * 0.4 * Math.sin(x / (len * 0.43) - t * speed * 1.3));
    c.lineTo(W, H); c.fillStyle = fill; c.fill();
  };
  wave(880, 14, 170, 0.8, '#2c7fae');
  c.save(); c.translate(760, 0);
  for (let i = 0; i < 9; i++) rrect(c, -70 + Math.sin(t * 1.6 + i) * 22 - i * 3, 905 + i * 20, 140 + i * 6, 7, 4, `rgba(255,240,200,${0.55 - i * 0.05})`);
  c.restore();
  // A whale breathes, dives and comes back up.
  const a = t * 0.9, wy = 985 - Math.max(-0.35, Math.sin(a)) * 125;
  c.save(); c.translate(430, wy); c.rotate(-0.1 - 0.12 * Math.cos(a));
  c.fillStyle = '#1b3e66'; c.beginPath(); c.ellipse(0, 0, 270, 125, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(215, -45); c.quadraticCurveTo(340, -50, 375, -190); c.quadraticCurveTo(400, -115, 470, -150); c.quadraticCurveTo(420, 10, 215, 65); c.fill();
  c.fillStyle = '#cfe4ea'; c.beginPath(); c.ellipse(-45, 65, 205, 58, 0.05, 0, TAU); c.fill();
  circle(c, -170, -12, 13, '#fff'); circle(c, -172, -11, 7, '#0a1730');
  c.restore();
  if (Math.sin(a) > 0.2) {
    const k = clamp((Math.sin(a) - 0.2) * 2);
    for (let i = 0; i < 16; i++) { const u = mod(rnd(i) + t * 1.2, 1), s = (rnd(i, 1) - 0.5) * 2; circle(c, 330 + s * 125 * u, wy - 120 - 210 * k * Math.sin(u * Math.PI), 11 * (1 - u * 0.5), `rgba(225,246,255,${0.85 * k})`); }
  }
  wave(1010, 24, 130, 1.2, '#1f6695'); wave(1150, 30, 160, -1, '#17507d'); wave(1330, 34, 190, 1.1, '#103d66'); wave(1540, 36, 220, -0.8, '#0b2c4f');
};

const city = (c, t) => {
  sky(c, '#141238', '#46296e', '#f0776b', '#f0776b'); stars(c, t, 70, 2, 700); moonDisc(c, 270, 400, 95, t, 2);
  [[260, 1300, 560, 12, '#54336f', 1], [200, 1500, 720, 26, '#33225a', 2], [240, 1780, 760, 46, '#1b1440', 3]].forEach(([w, base, h, v, fill, seed]) => {
    const first = Math.floor((t * v) / w) - 1;
    for (let i = first; i < first + Math.ceil(W / w) + 3; i++) {
      const bw = w - 14, bh = h * (0.45 + 0.55 * rnd(i, seed)), x = i * w - t * v, y = base - bh;
      c.fillStyle = fill; c.fillRect(x, y, bw, H - y);
      if (rnd(i, seed + 5) > 0.55) c.fillRect(x + bw / 2 - 4, y - 75, 8, 75);
      for (let r = 0; r * 52 < bh - 40; r++) for (let k = 0; k * 46 < bw - 46; k++) {
        const n = i * 97 + r * 13 + k;
        if (rnd(n, seed + 9) < 0.45) continue;
        c.globalAlpha = rnd(n, 4) > 0.93 ? 0.35 + 0.6 * Math.abs(Math.sin(t * 1.5 + n)) : 0.85;
        c.fillStyle = rnd(n, 2) > 0.3 ? '#ffd27a' : '#8fd8ea'; c.fillRect(x + 24 + k * 46, y + 28 + r * 52, 20, 26);
      }
      c.globalAlpha = 1;
    }
  });
  c.fillStyle = '#0f0b29'; c.fillRect(0, 1750, W, 170);
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1, x = mod(rnd(i) * 1500 + dir * t * (260 + 120 * rnd(i, 1)), 1500) - 210, y = dir > 0 ? 1855 : 1790;
    glow(c, x + dir * 80, y, 90, '255,230,150', 0.6); rrect(c, x - 70, y - 22, 140, 36, 14, ['#e94f64', '#39b6b0', '#f2b544'][i % 3]); rrect(c, x - 38, y - 46, 76, 32, 12, '#f6e9da');
  }
};

const storm = (c, t) => {
  sky(c, '#151c33', '#2c3a59', '#52647e');
  const ph = mod(t + 1.4, 3.1), flash = ph < 0.5 ? (1 - ph / 0.5) * (Math.sin(ph * 45) > -0.3 ? 1 : 0.3) : 0;
  const n = Math.floor((t + 1.4) / 3.1);
  if (flash > 0) {
    c.fillStyle = `rgba(200,220,255,${0.35 * flash})`; c.fillRect(0, 0, W, H);
    let x = 330 + rnd(n) * 420; const pts = [[x, 520]];
    for (let i = 1; i < 9; i++) { x += (rnd(i, n + 1) - 0.5) * 170; pts.push([x, 520 + i * 95]); }
    line(c, pts, `rgba(170,200,255,${0.4 * flash})`, 38); line(c, pts, `rgba(255,250,215,${flash})`, 12);
  }
  hills(c, 1420, 150, 0.005, 100, '#1d2a40'); hills(c, 1560, 130, 0.007, 500, '#131d30');
  for (let i = 0; i < 7; i++) cloud(c, mod(rnd(i, 1) * 1500 + t * (14 + 16 * rnd(i, 2)), 1500) - 210, 330 + 210 * rnd(i, 3), 1.6 + 0.8 * rnd(i, 4), i % 2 ? '#36435e' : '#46546f');
  c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(185,215,240,.5)'; c.beginPath();
  for (let i = 0; i < 150; i++) {
    const len = 45 + 45 * rnd(i, 3), y = mod(rnd(i, 1) * 1500 + t * (1300 + 500 * rnd(i, 2)), 1500) + 480, x = rnd(i) * 1250 - (y - 480) * 0.13;
    c.moveTo(x, y); c.lineTo(x - len * 0.13, y + len);
  }
  c.stroke();
};

const sunrise = (c, t, p) => {
  sky(c, '#355c9a', '#f08d76', '#ffd58a', '#ffd58a');
  const y = lerp(1130, 640, easeOut(Math.min(1, t / 5))) - p * 30;
  glow(c, W / 2, y, 760, '255,240,170', 0.8);
  c.save(); c.translate(W / 2, y); c.rotate(t * 0.06); c.fillStyle = 'rgba(255,248,205,.17)';
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-75, -1300); c.lineTo(75, -1300); c.fill(); }
  c.restore(); circle(c, W / 2, y, 165, '#fff3c4');
  cloud(c, 190 + t * 14, 470, 1.1, 'rgba(255,240,230,.7)'); cloud(c, 890 - t * 11, 640, 0.85, 'rgba(255,240,230,.6)');
  peaks(c, 1330, 430, 330, 3, 90 + t * 5, '#a2627f', '#ffe9dc'); peaks(c, 1530, 390, 290, 7, 40 + t * 11, '#6d4570');
  hills(c, 1660, 160, 0.006, t * 24, '#3b2c55');
  for (let i = 0; i < 6; i++) {
    const x = mod(i * 78 + t * 85 + (i % 2) * 35, 1500) - 200, by = 520 + (i % 3) * 58 + Math.sin(t * 1.5 + i) * 14, f = Math.sin(t * 8 + i) * 17;
    c.beginPath(); c.moveTo(x - 32, by - f); c.quadraticCurveTo(x - 13, by - 14, x, by); c.quadraticCurveTo(x + 13, by - 14, x + 32, by - f); c.strokeStyle = '#3b2c55'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  }
};

const forest = (c, t) => {
  sky(c, '#0f3a4a', '#1f6d68', '#9ccf96'); glow(c, 760, 470, 560, '240,255,190', 0.55);
  [[165, 1230, 480, 8, '#3f8f7c', 1], [205, 1430, 650, 18, '#236257', 2], [270, 1720, 830, 34, '#113c3b', 3]].forEach(([w, base, h, v, col, seed]) => {
    const first = Math.floor((t * v) / w) - 1;
    for (let i = first; i < first + Math.ceil(W / w) + 3; i++) {
      const th = h * (0.7 + 0.3 * rnd(i, seed)), sway = Math.sin(t * 1.1 + i) * 9;
      c.fillStyle = col;
      for (let k = 0; k < 4; k++) {
        const y = base - th + (k * th) / 4.6, tw = w * (0.32 + 0.17 * k);
        c.beginPath(); c.moveTo(i * w - t * v + sway * (1 - k / 4), y); c.lineTo(i * w - t * v + tw, y + th * 0.36); c.lineTo(i * w - t * v - tw, y + th * 0.36); c.fill();
      }
    }
    c.fillRect(0, base - 60, W, H - base + 60);
  });
  for (let i = 0; i < 34; i++) {
    const x = rnd(i) * W + Math.sin(t * 0.7 + i) * 55, y = 560 + rnd(i, 1) * 1100 + Math.cos(t * 0.9 + i * 2) * 45, a = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
    glow(c, x, y, 38, '255,240,130', 0.75 * a); c.globalAlpha = a; circle(c, x, y, 6, '#fffbd0'); c.globalAlpha = 1;
  }
};

const volcano = (c, t) => {
  sky(c, '#1c0f2b', '#5e1f3b', '#d6533c');
  for (let i = 0; i < 24; i++) { const k = mod(rnd(i, 3) + t * 0.16, 1); circle(c, W / 2 + (rnd(i, 4) - 0.5) * 420 * k + 90 * k, 780 - k * 640, 45 + 125 * k, `rgba(58,38,62,${0.75 * (1 - k)})`); }
  glow(c, W / 2, 780, 470 + 45 * Math.sin(t * 7), '255,150,50', 0.75);
  for (let i = 0; i < 42; i++) {
    const k = mod(rnd(i) + t * (0.45 + 0.25 * rnd(i, 1)), 1), vx = (rnd(i, 2) - 0.5) * 900, up = 480 + 330 * rnd(i, 5);
    circle(c, W / 2 + vx * k, 790 - up * 4 * k * (1 - k) * 0.8 + 260 * k * k, 17 * (1 - k * 0.6), k < 0.5 ? '#ffd45c' : '#ff7a3c');
  }
  c.beginPath(); c.moveTo(-60, 1520); c.quadraticCurveTo(330, 1300, 430, 790); c.lineTo(650, 790); c.quadraticCurveTo(750, 1300, 1140, 1520); c.lineTo(W, H); c.lineTo(0, H); c.fillStyle = '#321b35'; c.fill();
  c.lineCap = 'round';
  [[480, -170], [545, 25], [610, 215]].forEach(([x, dx], i) => {
    const g = easeOut((t - i * 0.25) / 2.2); c.beginPath(); c.moveTo(x, 795);
    for (let k = 0.05; k <= g; k += 0.05) c.lineTo(x + dx * k * k + Math.sin(k * 9 + i) * 24, 795 + k * 650);
    c.strokeStyle = '#ff6a35'; c.lineWidth = 36; c.stroke(); c.strokeStyle = '#ffd15a'; c.lineWidth = 13; c.stroke();
  });
  c.beginPath(); c.ellipse(W / 2, 790, 111, 22, 0, 0, TAU); c.fillStyle = '#ffbd4a'; c.fill();
};

const idea = (c, t) => {
  sky(c, '#1f1b4d', '#4a358c', '#7b4fa8');
  const on = clamp((t - 0.5) * 5) * (t < 0.95 && Math.sin(t * 40) < 0 ? 0.35 : 1), s = easeBack(t / 0.6), x = W / 2, y = 660 + Math.sin(t * 1.6) * 16;
  glow(c, x, y, 640, '255,220,110', 0.6 * on);
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.12, r = 325 + 22 * Math.sin(t * 4 + i * 2), k = on * easeOut((t - 0.55) * 2);
    if (k > 0) line(c, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * (r + 85 * k), Math.sin(a) * (r + 85 * k)]], '#ffdf7e', 17);
  }
  c.beginPath(); c.arc(0, -20, 205, Math.PI * 0.8, Math.PI * 2.2); c.bezierCurveTo(125, 155, 95, 175, 88, 245); c.lineTo(-88, 245); c.bezierCurveTo(-95, 175, -125, 155, -166, 100);
  c.fillStyle = '#8c80bd'; c.fill(); c.globalAlpha = on; c.fillStyle = '#ffd95f'; c.fill(); c.globalAlpha = 1;
  line(c, [[-42, 235], [-62, 60], [-20, 100], [0, 55], [20, 100], [62, 60], [42, 235]], on > 0.5 ? '#fffbe0' : '#665a9a', 11);
  c.beginPath(); c.arc(-15, -30, 150, Math.PI * 1.05, Math.PI * 1.35); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 20; c.stroke();
  for (let i = 0; i < 3; i++) rrect(c, -90 + i * 10, 258 + i * 40, 180 - i * 20, 30, 15, i % 2 ? '#c9c2e6' : '#ece7fb');
  c.restore();
  for (let i = 0; i < 22; i++) { const k = mod(rnd(i) + t * 0.13, 1); c.globalAlpha = Math.sin(k * Math.PI) * 0.7; circle(c, rnd(i, 1) * W, 1750 - k * 1500, 5 + 9 * rnd(i, 2), i % 2 ? '#ffd95f' : '#ff9db0'); }
  c.globalAlpha = 1;
};

const clock = (c, t) => {
  sky(c, '#0e3b4d', '#17707a', '#f2b57c');
  const x = W / 2, y = 690;
  for (let i = 0; i < 4; i++) { const k = mod(t * 0.22 + i / 4, 1); c.beginPath(); c.arc(x, y, 330 + k * 480, 0, TAU); c.strokeStyle = `rgba(255,235,205,${0.35 * (1 - k)})`; c.lineWidth = 10; c.stroke(); }
  c.save(); c.translate(x, y); const s = easeBack(t / 0.6); c.scale(s, s);
  circle(c, 0, 24, 345, 'rgba(5,30,45,.35)'); circle(c, 0, 0, 340, '#f0634f'); circle(c, 0, 0, 290, '#fff5e4');
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 === 0; line(c, [[Math.sin(a) * (big ? 228 : 252), Math.cos(a) * (big ? 228 : 252)], [Math.sin(a) * 266, Math.cos(a) * 266]], big ? '#17424f' : '#bfae98', big ? 13 : 5); }
  const hand = (a, l, w, col) => line(c, [[-Math.sin(a) * 34, Math.cos(a) * 34], [Math.sin(a) * l, -Math.cos(a) * l]], col, w);
  hand(t * 0.18 + 5.2, 140, 23, '#17424f'); hand(t * 2.1, 212, 15, '#17424f');
  const tick = Math.floor(t * 2) + easeBack(mod(t * 2, 1) * 4); hand((tick / 60) * TAU * 2.5, 235, 7, '#f0634f'); circle(c, 0, 0, 21, '#f0634f');
  c.restore();
};

const growth = (c, t) => {
  sky(c, '#0d2b3e', '#125a60', '#1d8a77');
  c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(110, 460 + i * 105); c.lineTo(970, 460 + i * 105); c.stroke(); }
  const v = [0.2, 0.33, 0.29, 0.52, 0.7, 0.98], pts = [];
  v.forEach((h, i) => {
    const k = easeBack((t - 0.15 - i * 0.18) / 0.6), bh = 590 * h * k + (k > 0.9 ? Math.sin(t * 2 + i) * 6 : 0), x = 135 + i * 140;
    if (bh > 2) rrect(c, x, 1090 - bh, 104, bh, [22, 22, 4, 4], i === 5 ? '#ffcf5a' : ['#56c7a5', '#49b7a8'][i % 2]);
    pts.push([x + 52, 1035 - 590 * h]);
  });
  line(c, [[110, 1093], [970, 1093]], 'rgba(255,255,255,.75)', 8);
  const g = clamp((t - 1.1) / 1.2) * 5, full = Math.floor(g), shown = pts.slice(0, full + 1);
  if (full < 5) { const [a, b] = [pts[full], pts[full + 1]], f = g - full; shown.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
  if (g > 0) {
    line(c, shown, '#ff7d6b', 15); const [hx, hy] = shown.at(-1); circle(c, hx, hy, 23 + 5 * Math.sin(t * 6), '#ff7d6b'); circle(c, hx, hy, 11, '#fff');
  }
};

const money = (c, t) => {
  sky(c, '#14342f', '#1f6650', '#5fa35d'); glow(c, W / 2, 720, 620, '255,235,130', 0.35);
  const coin = (x, y, r, spin) => {
    const sx = Math.max(0.08, Math.abs(Math.cos(spin)));
    c.save(); c.translate(x, y); c.scale(sx, 1); circle(c, 5 / sx, 5, r, '#b97d1e'); circle(c, 0, 0, r, '#f7bf3e'); circle(c, 0, 0, r * 0.78, '#ffd76e');
    c.fillStyle = '#b97d1e'; c.font = `700 ${r * 1.05}px Kanit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('฿', 0, r * 0.05); c.restore();
  };
  for (let i = 0; i < 24; i++) coin(rnd(i) * W, mod(rnd(i, 1) * 2100 + t * (210 + 230 * rnd(i, 2)), 2100) - 100, 26 + 30 * rnd(i, 3), t * (2 + 2 * rnd(i, 4)) + i);
  [6, 10, 14].forEach((n, k) => {
    for (let i = 0; i < n; i++) {
      const q = easeOut((t - 0.1 * i - 0.15 * k) / 0.35); if (q <= 0) continue;
      const x = 215 + k * 220, y = lerp(200, 1085 - i * 40, q);
      rrect(c, x, y, 190, 42, 20, '#b97d1e'); rrect(c, x, y - 7, 190, 37, 18, i % 2 ? '#f7bf3e' : '#ffd05a');
    }
  });
};

const heart = (c, t) => {
  sky(c, '#3a1140', '#8a2456', '#f0716f');
  const b = mod(t * 1.15, 1), beat = 1 + 0.12 * Math.exp(-b * 9) + 0.07 * Math.exp(-Math.abs(b - 0.25) * 16);
  const shape = (s) => { c.beginPath(); c.moveTo(0, 95 * s); c.bezierCurveTo(-190 * s, -30 * s, -115 * s, -165 * s, 0, -70 * s); c.bezierCurveTo(115 * s, -165 * s, 190 * s, -30 * s, 0, 95 * s); };
  c.save(); c.translate(W / 2, 690);
  for (let i = 0; i < 3; i++) { const k = mod(t * 0.45 + i / 3, 1); shape(2.3 + k * 3); c.strokeStyle = `rgba(255,205,205,${0.4 * (1 - k)})`; c.lineWidth = 13; c.stroke(); }
  c.save(); c.scale(beat, beat); shape(2.65); c.fillStyle = '#ff4d63'; c.fill(); c.clip(); c.fillStyle = 'rgba(120,10,60,.2)'; c.beginPath(); c.ellipse(170, 90, 230, 340, 0.5, 0, TAU); c.fill(); c.restore();
  c.save(); c.scale(beat, beat); c.rotate(-0.6); c.beginPath(); c.ellipse(-50, -230, 72, 27, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore(); c.restore();
  const pts = [];
  for (let x = 0; x <= W; x += 6) { const u = mod(x / 460 - t * 0.7, 1); let v = 0; if (u > 0.4 && u < 0.6) v = Math.sin(((u - 0.4) / 0.2) * TAU * 1.5) * Math.sin(((u - 0.4) / 0.2) * Math.PI) * 95; pts.push([x, 1095 - v]); }
  line(c, pts, 'rgba(255,235,225,.9)', 9);
};

const walk = (c, t) => {
  sky(c, '#4a9cc7', '#a5d8d8', '#ffe6b0'); circle(c, 830, 430, 95, '#fff4c2'); glow(c, 830, 430, 330, '255,245,190', 0.6);
  for (let i = 0; i < 5; i++) cloud(c, mod(rnd(i, 1) * 1500 - t * (22 + 20 * rnd(i, 2)), 1500) - 210, 340 + 260 * rnd(i, 3), 0.8 + 0.5 * rnd(i, 4), 'rgba(255,255,255,.8)');
  hills(c, 1060, 240, 0.004, t * 30, '#7fc29b'); hills(c, 1140, 170, 0.006, t * 75, '#4f9f82');
  for (let i = Math.floor((t * 190) / 380) - 1, n = i + 5; i < n; i++) { const x = i * 380 - t * 190 + 120 * rnd(i, 3); rrect(c, x - 11, 960, 22, 190, 8, '#76523f'); circle(c, x, 920, 82, '#2f8068'); circle(c, x - 50, 968, 58, '#2f8068'); circle(c, x + 50, 964, 62, '#37907a'); }
  c.fillStyle = '#e9b872'; c.fillRect(0, 1125, W, H); c.fillStyle = '#d79f58';
  for (let i = 0; i < 30; i++) rrect(c, mod(rnd(i) * 1300 - t * 260, 1300) - 110, 1170 + rnd(i, 1) * 720, 70 + 60 * rnd(i, 2), 9, 5, '#d79f58');
  const a = t * 6.2, x = 500, hip = 895 - Math.abs(Math.cos(a)) * 15, sh = hip - 205;
  c.beginPath(); c.ellipse(x, 1137, 125, 17, 0, 0, TAU); c.fillStyle = 'rgba(90,55,30,.25)'; c.fill();
  const leg = (ph, col) => { const q = Math.sin(a + ph), a1 = q * 0.52, a2 = a1 - Math.max(0, Math.cos(a + ph)) * 0.95; const [fx, fy] = limb(c, x, hip, a1, 118, a2, 108, col, 46); line(c, [[fx, fy + 6], [fx + 34, fy + 6]], '#3a2747', 33); };
  const arm = (ph, col) => { const q = Math.sin(a + ph) * 0.6; const [hx, hy] = limb(c, x, sh + 22, q, 88, q + 0.6, 78, col, 35); circle(c, hx, hy, 20, '#f0b88f'); };
  arm(0, '#c74250'); leg(Math.PI, '#2b3c6b'); rrect(c, x - 108, sh + 5, 78, 158, 30, '#f2b544'); leg(0, '#35508c');
  rrect(c, x - 55, sh - 12, 112, 232, 50, '#ea5a5f'); rrect(c, x - 16, sh - 45, 36, 55, 15, '#dfa078');
  circle(c, x + 10, sh - 100, 72, '#f0b88f'); c.beginPath(); c.arc(x + 2, sh - 112, 77, Math.PI * 0.78, Math.PI * 1.9); c.quadraticCurveTo(x + 10, sh - 145, x - 30, sh - 85); c.fillStyle = '#3a2747'; c.fill();
  const blink = mod(t, 2.7) < 0.12 ? 0.15 : 1; c.beginPath(); c.ellipse(x + 47, sh - 98, 7, 10 * blink, 0, 0, TAU); c.fillStyle = '#2a1b36'; c.fill();
  c.beginPath(); c.arc(x + 43, sh - 74, 17, 0.2, 1.9); c.strokeStyle = '#a24f45'; c.lineWidth = 6; c.stroke(); arm(Math.PI, '#ea5a5f');
};

// A character seen from the front, from the waist up. (x, y) is the chin.
function person(c, x, y, k, t, { shirt, hair, long, mood = 1, seed = 0 }) {
  c.save(); c.translate(x, y + Math.sin(t * 1.8 + seed) * 5); c.scale(k, k);
  if (long) { rrect(c, -112, -205, 224, 300, 95, hair); }
  rrect(c, -24, -20, 48, 80, 18, '#dfa078');
  c.beginPath(); c.moveTo(-150, 330); c.bezierCurveTo(-165, 90, -120, 42, -45, 34); c.quadraticCurveTo(0, 72, 45, 34); c.bezierCurveTo(120, 42, 165, 90, 150, 330); c.fillStyle = shirt; c.fill();
  c.beginPath(); c.ellipse(0, -90, 88, 102, 0, 0, TAU); c.fillStyle = '#f3bf98'; c.fill();
  c.beginPath(); c.moveTo(-97, -72); c.bezierCurveTo(-115, -235, 115, -235, 97, -72); c.bezierCurveTo(80, -130, 40, -150, long ? -20 : 20, -152); c.bezierCurveTo(-45, -140, -85, -125, -97, -72); c.fillStyle = hair; c.fill();
  const shut = mod(t + seed, 3.1) < 0.13 ? 0.1 : 1;
  for (const e of [-34, 34]) { c.beginPath(); c.ellipse(e, -85, 9, 13 * shut, 0, 0, TAU); c.fillStyle = '#2a1b36'; c.fill(); circle(c, e * 1.6, -52, 15, 'rgba(240,120,110,.35)'); }
  c.beginPath(); if (mood > 0) c.arc(0, -55, 24, 0.25, Math.PI - 0.25); else c.arc(0, -18, 24, Math.PI + 0.35, -0.35);
  c.strokeStyle = '#a24f45'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); c.restore();
}
function jarOf(c, x, y, k, coins) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.save(); c.beginPath(); c.roundRect(-118, -285, 236, 285, 46); c.clip();
  for (let i = 0; i < coins; i++) { const row = Math.floor(i / 5), cx = -92 + (i % 5) * 46 + (row % 2) * 12, cy = -14 - row * 19; c.beginPath(); c.ellipse(cx, cy + 5, 34, 14, 0, 0, TAU); c.fillStyle = '#b97d1e'; c.fill(); c.beginPath(); c.ellipse(cx, cy, 34, 14, 0, 0, TAU); c.fillStyle = i % 3 ? '#f7bf3e' : '#ffd76e'; c.fill(); }
  c.restore();
  c.beginPath(); c.roundRect(-120, -287, 240, 290, 48); c.fillStyle = 'rgba(200,235,250,.2)'; c.fill(); c.strokeStyle = 'rgba(235,250,255,.8)'; c.lineWidth = 9; c.stroke();
  rrect(c, -98, -318, 196, 38, 16, 'rgba(235,250,255,.75)'); rrect(c, -90, -240, 17, 165, 9, 'rgba(255,255,255,.6)'); c.restore();
}

const jar = (c, t) => {
  sky(c, '#3a2758', '#8a4a6b', '#e79a6c'); glow(c, 800, 330, 520, '255,220,140', 0.5);
  rrect(c, 640, 330, 300, 380, 24, '#5b3a63'); rrect(c, 662, 352, 256, 336, 14, '#26305e'); circle(c, 840, 440, 38, '#f3e6c4');
  c.fillStyle = '#5b3a63'; c.fillRect(784, 352, 12, 336); c.fillRect(662, 514, 256, 12);
  person(c, 345, 800, 1.35, t, { shirt: '#4fb3a5', hair: '#33213f', long: true });
  c.fillStyle = '#6e3f3d'; c.fillRect(0, 1110, W, H); c.fillStyle = '#8c5548'; c.fillRect(0, 1100, W, 34);
  const n = 12 + Math.min(40, Math.floor(t / 0.9) * 3); jarOf(c, 740, 1104, 1.12, n);
  const f = mod(t, 0.9) / 0.9, y = lerp(690, 1040, f * f);
  if (f < 0.95) { c.save(); c.translate(740, y); c.scale(Math.max(0.15, Math.abs(Math.cos(t * 7))), 1); circle(c, 0, 0, 34, '#b97d1e'); circle(c, 0, 0, 28, '#ffd76e'); c.restore(); }
  line(c, [[500, 1010], [600, 830], [712, 650 + Math.sin(t * 7) * 8]], '#4fb3a5', 62); circle(c, 716, 640 + Math.sin(t * 7) * 8, 38, '#f3bf98');
};

const friends = (c, t) => {
  sky(c, '#4b3a80', '#e0716f', '#ffc37d'); glow(c, W / 2, 700, 680, '255,235,160', 0.8); circle(c, W / 2, 700, 180, '#ffedb8');
  cloud(c, 170 + t * 12, 450, 1, 'rgba(255,225,215,.5)'); cloud(c, 900 - t * 10, 540, 0.8, 'rgba(255,225,215,.45)');
  hills(c, 1130, 200, 0.005, 200, '#8b4a72'); hills(c, 1260, 150, 0.007, 700, '#4f2d5a');
  person(c, 330, 850, 1.05, t, { shirt: '#ea5a5f', hair: '#3a2747', seed: 1 }); person(c, 750, 850, 1.05, t, { shirt: '#4fb3a5', hair: '#33213f', long: true, seed: 2 });
  rrect(c, 90, 1112, 900, 48, 18, '#7a4a3c'); rrect(c, 160, 1150, 44, 250, 12, '#5e372f'); rrect(c, 876, 1150, 44, 250, 12, '#5e372f');
  jarOf(c, 330, 1114, 0.62, 3 + Math.min(12, Math.floor(t * 2))); jarOf(c, 750, 1114, 0.62, 3 + Math.min(12, Math.floor(t * 2 + 0.5)));
};

const letter = (c, t) => {
  sky(c, '#120e2e', '#33204f', '#6d3558'); stars(c, t, 60, 2, 900);
  const open = easeOut((t - 0.5) / 0.9), up = easeOut((t - 1.1) / 1.4), y = 850 + Math.sin(t * 1.3) * 12;
  glow(c, W / 2, y - 120, 620, '255,215,130', 0.25 + 0.5 * open);
  c.save(); c.translate(W / 2, y);
  const flap = (dir) => { c.beginPath(); c.moveTo(-300, -170); c.lineTo(0, -170 + dir * 210); c.lineTo(300, -170); c.closePath(); c.fillStyle = dir > 0 ? '#e7c793' : '#b98f5d'; c.fill(); };
  rrect(c, -300, -170, 600, 380, 18, '#b98f5d'); if (open > 0.5) flap(-(open - 0.5) * 2);
  rrect(c, -250, -130 - 270 * up, 500, 400, 10, '#fff6df');
  for (let i = 0; i < 6; i++) rrect(c, -205, -90 - 270 * up + i * 38, i === 5 ? 220 : 410 - (i % 2) * 60, 9, 5, '#b9a58c');
  c.beginPath(); c.moveTo(-300, -165); c.lineTo(0, 60); c.lineTo(300, -165); c.lineTo(300, 192); c.quadraticCurveTo(300, 210, 282, 210); c.lineTo(-282, 210); c.quadraticCurveTo(-300, 210, -300, 192); c.closePath(); c.fillStyle = '#dcb67f'; c.fill();
  line(c, [[-285, 195], [0, 20], [285, 195]], '#c49a63', 6); if (open <= 0.5) { flap(1 - open * 2); circle(c, 0, 25 - open * 150, 40 * (1 - open), '#c9414f'); }
  c.restore();
  for (let i = 0; i < 26; i++) { const k = mod(rnd(i) + t * 0.2, 1); c.globalAlpha = Math.sin(k * Math.PI) * 0.8 * open; circle(c, W / 2 + (rnd(i, 1) - 0.5) * 760, y - 620 * k, 4 + 6 * rnd(i, 2), '#ffe08a'); }
  c.globalAlpha = 1;
};

const burst = (c, t) => {
  sky(c, '#2b1a5a', '#6a2f86', '#e8637a');
  c.save(); c.translate(W / 2, 700); c.rotate(t * 0.12);
  for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); if (i % 2) continue; c.beginPath(); c.moveTo(0, 0); c.lineTo(-310, -1700); c.lineTo(310, -1700); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill(); }
  c.restore();
  const cols = ['#ffcf5a', '#ff8d7a', '#7fdcd2', '#f6efff'];
  for (let i = 0; i < 38; i++) {
    const a = rnd(i) * TAU + t * (0.1 + 0.25 * rnd(i, 1)), d = (190 + 390 * rnd(i, 2)) * easeBack(t / 0.9) + Math.sin(t * 1.5 + i) * 24, s = 14 + 32 * rnd(i, 3);
    c.save(); c.translate(W / 2 + Math.cos(a) * d, 700 + Math.sin(a) * d); c.rotate(t + i); c.fillStyle = cols[i % 4];
    if (i % 3 === 0) circle(c, 0, 0, s * 0.7, cols[i % 4]); else if (i % 3 === 1) rrect(c, -s / 2, -s / 2, s, s, 7, cols[i % 4]); else { c.beginPath(); c.moveTo(0, -s * 0.7); c.lineTo(s * 0.65, s * 0.5); c.lineTo(-s * 0.65, s * 0.5); c.fill(); }
    c.restore();
  }
  for (let i = 3; i > 0; i--) circle(c, W / 2, 700, (70 + i * 40 + Math.sin(t * 2.5 + i) * 13) * easeBack(t / 0.7), ['#fff3cf', '#ffcf5a', '#ff8d7a'][i - 1]);
};

// `words` picks an animation for a new scene. The first match with the most hits wins.
export const SCENES = {
  burst: { name: 'Shapes', draw: burst, words: [] },
  moon: { name: 'Moon', draw: moon, words: ['ดวงจันทร์', 'พระจันทร์', 'กลางคืน', 'ดาว', 'ฝัน', 'นอน'] },
  earth: { name: 'Earth and moon', draw: earthMoon, words: ['โลก', 'โคจร', 'ดาวเคราะห์', 'จักรวาล', 'อวกาศ', 'ประเทศ'] },
  rocket: { name: 'Rocket', draw: rocket, words: ['จรวด', 'ยาน', 'เดินทาง', 'เริ่มต้น', 'บิน', 'นักบิน', 'พุ่ง'] },
  ocean: { name: 'Ocean', draw: ocean, words: ['ทะเล', 'มหาสมุทร', 'คลื่น', 'ปลา', 'วาฬ', 'น้ำ'] },
  city: { name: 'City at night', draw: city, words: ['เมือง', 'กรุงเทพ', 'ตึก', 'รถ', 'ถนน', 'ไฟฟ้า'] },
  storm: { name: 'Storm', draw: storm, words: ['ฝน', 'พายุ', 'ฟ้าผ่า', 'ฟ้าร้อง', 'อันตราย', 'กลัว'] },
  sunrise: { name: 'Sunrise', draw: sunrise, words: ['พระอาทิตย์', 'ดวงอาทิตย์', 'เช้า', 'ภูเขา', 'หวัง', 'ร้อน'] },
  forest: { name: 'Forest', draw: forest, words: ['ป่า', 'ต้นไม้', 'ธรรมชาติ', 'สัตว์', 'ใบไม้'] },
  volcano: { name: 'Volcano', draw: volcano, words: ['ภูเขาไฟ', 'ลาวา', 'ระเบิด', 'ไฟไหม้'] },
  idea: { name: 'Light bulb', draw: idea, words: ['คิด', 'ไอเดีย', 'รู้', 'สมอง', 'เรียน', 'ทำไม', 'ความลับ'] },
  clock: { name: 'Clock', draw: clock, words: ['เวลา', 'ชั่วโมง', 'นาที', 'วินาที', 'ปี', 'วันละ', 'อดีต', 'อนาคต'] },
  growth: { name: 'Rising chart', draw: growth, words: ['เพิ่ม', 'เติบโต', 'เปอร์เซ็นต์', 'สถิติ', 'สำเร็จ', 'มากขึ้น'] },
  money: { name: 'Coins', draw: money, words: ['เงิน', 'บาท', 'รวย', 'ราคา', 'ลงทุน', 'ธุรกิจ', 'ออม'] },
  heart: { name: 'Heartbeat', draw: heart, words: ['หัวใจ', 'รัก', 'สุขภาพ', 'ร่างกาย', 'เลือด', 'ความรู้สึก'] },
  jar: { name: 'Woman saving coins', draw: jar, words: ['ขวดโหล', 'หยอด', 'กระปุก', 'เหรียญ'] },
  friends: { name: 'Two friends', draw: friends, words: ['เพื่อน', 'ด้วยกัน', 'ครอบครัว', 'สองคน'] },
  letter: { name: 'Secret letter', draw: letter, words: ['จดหมาย', 'ข้อความ', 'ซ่อน'] },
  walk: { name: 'Person walking', draw: walk, words: ['เดิน', 'คน', 'ชีวิต', 'มนุษย์', 'ออกกำลัง', 'ก้าว'] },
};

export function pickScene(text) {
  let best = 'burst', top = 0;
  for (const [id, s] of Object.entries(SCENES)) {
    // Longer matches count for more, so ภูเขาไฟ (volcano) beats ภูเขา (mountain).
    const score = s.words.reduce((n, w) => n + (text.includes(w) ? w.length : 0), 0);
    if (score > top) { best = id; top = score; }
  }
  return best;
}
