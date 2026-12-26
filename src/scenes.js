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

const walker = (shirt, sleeve, pack) => (c, t) => {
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
  arm(0, sleeve); leg(Math.PI, '#2b3c6b'); rrect(c, x - 108, sh + 5, 78, 158, 30, pack); leg(0, '#35508c');
  rrect(c, x - 55, sh - 12, 112, 232, 50, shirt); rrect(c, x - 16, sh - 45, 36, 55, 15, '#dfa078');
  circle(c, x + 10, sh - 100, 72, '#f0b88f'); c.beginPath(); c.arc(x + 2, sh - 112, 77, Math.PI * 0.78, Math.PI * 1.9); c.quadraticCurveTo(x + 10, sh - 145, x - 30, sh - 85); c.fillStyle = '#3a2747'; c.fill();
  const blink = mod(t, 2.7) < 0.12 ? 0.15 : 1; c.beginPath(); c.ellipse(x + 47, sh - 98, 7, 10 * blink, 0, 0, TAU); c.fillStyle = '#2a1b36'; c.fill();
  c.beginPath(); c.arc(x + 43, sh - 74, 17, 0.2, 1.9); c.strokeStyle = '#a24f45'; c.lineWidth = 6; c.stroke(); arm(Math.PI, shirt);
};
const walk = walker('#ea5a5f', '#c74250', '#f2b544');
const walkBlue = walker('#5f7fb8', '#48649a', '#8a5a44');

// A character seen from the front, from the waist up. (x, y) is the chin.
function person(c, x, y, k, t, { shirt, hair, long, mood = 1, seed = 0, bun, glasses, tears, droop = 0, talk }) {
  c.save(); c.translate(x, y + Math.sin(t * 1.8 + seed) * 5); c.scale(k, k);
  if (bun) circle(c, 0, -225, 62, hair);
  if (long) { rrect(c, -112, -205, 224, 300, 95, hair); }
  rrect(c, -24, -20, 48, 80, 18, '#dfa078');
  c.beginPath(); c.moveTo(-150, 330); c.bezierCurveTo(-165, 90, -120, 42, -45, 34); c.quadraticCurveTo(0, 72, 45, 34); c.bezierCurveTo(120, 42, 165, 90, 150, 330); c.fillStyle = shirt; c.fill();
  c.beginPath(); c.ellipse(0, -90, 88, 102, 0, 0, TAU); c.fillStyle = '#f3bf98'; c.fill();
  c.beginPath(); c.moveTo(-97, -72); c.bezierCurveTo(-115, -235, 115, -235, 97, -72); c.bezierCurveTo(80, -130, 40, -150, long ? -20 : 20, -152); c.bezierCurveTo(-45, -140, -85, -125, -97, -72); c.fillStyle = hair; c.fill();
  const shut = mod(t + seed, 3.1) < 0.13 ? 0.1 : 1;
  for (const e of [-34, 34]) { c.beginPath(); c.ellipse(e, -85, 9, 13 * shut, 0, 0, TAU); c.fillStyle = '#2a1b36'; c.fill(); circle(c, e * 1.6, -52, 15, 'rgba(240,120,110,.35)'); }
  if (glasses) { c.strokeStyle = '#5b4a6b'; c.lineWidth = 6; for (const e of [-36, 36]) { c.beginPath(); c.arc(e, -84, 28, 0, TAU); c.stroke(); } line(c, [[-8, -86], [8, -86]], '#5b4a6b', 6); }
  if (tears) for (const e of [-36, 36]) { const k = mod(t * 0.6 + (e > 0 ? 0.4 : 0), 1); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(e, -62 + k * 75, 8, 13, 0, 0, TAU); c.fillStyle = '#8fdcff'; c.fill(); c.globalAlpha = 1; }
  // droop pulls one side of the mouth and eyelid down, a warning sign of a stroke.
  if (droop) {
    c.fillStyle = '#f3bf98'; c.fillRect(-50, -102, 32, 14 * droop); line(c, [[-52, -108 + 12 * droop], [-18, -108 + 8 * droop]], '#8a6455', 5);
    c.beginPath(); c.moveTo(-34, -24 + 22 * droop); c.quadraticCurveTo(-8, -20, 32, -46); c.strokeStyle = '#a24f45'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.restore(); return;
  }
  if (talk) { c.beginPath(); c.ellipse(0, -36, 17, 5 + 11 * Math.abs(Math.sin(t * 9)), 0, 0, TAU); c.fillStyle = '#8c3038'; c.fill(); c.restore(); return; }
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

function lunchBag(c, x, y, k, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.7) * 0.05); c.scale(k, k);
  line(c, [[-70, 95], [-14, 0], [14, 0], [70, 95]], '#f3e3c4', 11);
  c.beginPath(); c.moveTo(-105, 90); c.lineTo(105, 90); c.lineTo(122, 300); c.quadraticCurveTo(0, 325, -122, 300); c.fillStyle = '#f7ead0'; c.fill();
  rrect(c, -86, 150, 172, 112, 16, '#e8604f'); rrect(c, -86, 150, 172, 34, 14, '#ff8a6b'); c.restore();
}
function steam(c, x, y, t, k = 1) {
  for (let i = 0; i < 3; i++) {
    const pts = []; for (let j = 0; j <= 14; j++) pts.push([x + (i - 1) * 62 * k + Math.sin(j * 0.55 + t * 2.4 + i) * 15 * k, y - j * 13 * k]);
    line(c, pts, `rgba(255,255,255,${0.32 + 0.14 * Math.sin(t * 2 + i)})`, 13 * k);
  }
}

const door = (c, t) => {
  sky(c, '#e8b98a', '#d99a78', '#a9606a'); glow(c, 240, 260, 640, '255,240,190', 0.6);
  c.fillStyle = '#7c4a5c'; c.fillRect(0, 1230, W, H); c.fillStyle = '#935a63'; c.fillRect(0, 1215, W, 26);
  rrect(c, 250, 330, 580, 900, 14, '#5a3348'); rrect(c, 280, 360, 520, 870, 8, '#2f7f86');
  for (const [y, h] of [[410, 300], [770, 390]]) { rrect(c, 335, y, 410, h, 14, '#276c74'); rrect(c, 350, y + 15, 380, h - 30, 10, '#358f95'); }
  rrect(c, 480, 455, 120, 62, 12, '#f4d58a'); c.fillStyle = '#5a3348'; c.font = '700 46px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('304', 540, 489);
  circle(c, 735, 745, 32, '#c99a3f'); circle(c, 731, 740, 23, '#f4cf74');
  lunchBag(c, 720, 765, 1.15, t); steam(c, 725, 885, t, 0.65);
  rrect(c, 335, 1236, 410, 46, 10, '#5c3547');
};

const noodles = (c, t) => {
  sky(c, '#1d2740', '#34405f', '#5b5a78'); rrect(c, 90, 340, 250, 330, 14, '#48557a'); rrect(c, 108, 358, 214, 294, 8, '#121a33');
  for (let i = 0; i < 22; i++) { const y = 360 + mod(rnd(i) * 280 + t * 330, 280); line(c, [[115 + rnd(i, 1) * 195, y], [111 + rnd(i, 1) * 195, y + 14]], 'rgba(180,210,240,.55)', 3); }
  line(c, [[600, 0], [600, 330]], '#1a2238', 9); c.beginPath(); c.moveTo(520, 400); c.lineTo(560, 322); c.lineTo(640, 322); c.lineTo(680, 400); c.fillStyle = '#c98a4b'; c.fill();
  glow(c, 600, 560, 540, '255,205,130', 0.5);
  person(c, 600, 800, 1.3, t, { shirt: '#5f7fb8', hair: '#2b2036', mood: -1 });
  c.fillStyle = '#5c4038'; c.fillRect(0, 1085, W, H); c.fillStyle = '#74524a'; c.fillRect(0, 1075, W, 26);
  c.beginPath(); c.moveTo(395, 950); c.lineTo(805, 950); c.quadraticCurveTo(775, 1088, 680, 1088); c.lineTo(520, 1088); c.quadraticCurveTo(425, 1088, 395, 950); c.fillStyle = '#f1ede4'; c.fill();
  c.beginPath(); c.ellipse(600, 950, 205, 40, 0, 0, TAU); c.fillStyle = '#e6a24b'; c.fill();
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(480 + i * 40, 950, 24, Math.PI, TAU); c.strokeStyle = '#ffdf8f'; c.lineWidth = 7; c.stroke(); }
  steam(c, 600, 900, t, 0.8); rrect(c, 160, 985, 160, 98, 10, '#e8604f'); rrect(c, 180, 1010, 120, 30, 6, '#ffe2a8');
};

const phone = (c, t) => {
  sky(c, '#1a1c3d', '#3b2f63', '#7a4a78'); glow(c, W / 2, 700, 640, '150,220,255', 0.4);
  const ring = Math.sin(t * 42) * (mod(t, 1.6) < 0.8 ? 1 : 0);
  for (let i = 0; i < 3; i++) { const k = mod(t * 0.7 + i / 3, 1); c.beginPath(); c.arc(W / 2, 700, 330 + k * 280, 0, TAU); c.strokeStyle = `rgba(160,225,255,${0.35 * (1 - k)})`; c.lineWidth = 9; c.stroke(); }
  c.save(); c.translate(W / 2, 700); c.rotate(ring * 0.025);
  rrect(c, -215, -380, 430, 760, 58, '#120f26'); rrect(c, -190, -352, 380, 704, 38, '#29396b'); rrect(c, -60, -340, 120, 22, 11, '#120f26');
  circle(c, 0, -125, 108, '#f7c98b'); c.save(); c.beginPath(); c.arc(0, -125, 108, 0, TAU); c.clip(); person(c, 0, -65, 0.62, t, { shirt: '#c56b8a', hair: '#5a4a5c', bun: true }); c.restore();
  c.fillStyle = '#fff'; c.font = '700 86px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('แม่', 0, 62);
  for (const [x, col, a] of [[-95, '#ef5350', 2.35], [95, '#43c77a', 0]]) { circle(c, x, 230, 58, col); c.save(); c.translate(x, 230); c.rotate(a - 0.75); c.beginPath(); c.arc(0, -12, 32, 0.35, Math.PI - 0.35); c.strokeStyle = '#fff'; c.lineWidth = 15; c.lineCap = 'round'; c.stroke(); c.restore(); }
  c.restore();
};

// The paper shows this scene's big text, so anyone can write their own note.
const paperNote = (c, t, p, text) => {
  sky(c, '#f0b27a', '#d87f6b', '#8a4a63'); glow(c, W / 2, 660, 700, '255,240,190', 0.65);
  const k = easeBack(t / 0.6); c.save(); c.translate(W / 2, 700); c.rotate(-0.06 + Math.sin(t * 1.1) * 0.015); c.scale(k, k);
  rrect(c, -395, -245, 800, 520, 14, 'rgba(80,30,50,.28)'); rrect(c, -405, -260, 810, 520, 10, '#fff8e3');
  for (let i = 0; i < 6; i++) rrect(c, -360, -165 + i * 72, 720, 3, 2, '#d9cdb4');
  rrect(c, -90, -300, 180, 70, 6, 'rgba(244,190,110,.85)');
  let size = 118; c.font = `500 ${size}px Kanit`; const w = c.measureText(text || '').width; if (w > 700) size *= 700 / w;
  c.font = `500 ${size}px Kanit`; c.fillStyle = '#39477e'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.save(); c.beginPath(); c.rect(-400, -200, 800 * clamp((t - 0.5) / 1), 400); c.clip(); c.fillText(text || 'กินข้าวด้วยนะ', 0, 0); c.restore();
  c.save(); c.translate(270, 165); c.scale(0.42, 0.42); c.beginPath(); c.moveTo(0, 95); c.bezierCurveTo(-190, -30, -115, -165, 0, -70); c.bezierCurveTo(115, -165, 190, -30, 0, 95); c.fillStyle = '#e8604f'; c.fill(); c.restore(); c.restore();
};

const hallway = (c, t, p) => {
  sky(c, '#0c0d1f', '#1b1a36', '#0f0e20'); const vx = W / 2, vy = 640;
  c.fillStyle = '#25223f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(vx - 130, vy - 190); c.lineTo(vx - 130, vy + 210); c.lineTo(0, 1500); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(vx + 130, vy - 190); c.lineTo(vx + 130, vy + 210); c.lineTo(W, 1500); c.fill();
  c.fillStyle = '#3a2f49'; c.beginPath(); c.moveTo(0, 1500); c.lineTo(vx - 130, vy + 210); c.lineTo(vx + 130, vy + 210); c.lineTo(W, 1500); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#4b4468'; c.fillRect(vx - 130, vy - 190, 260, 400); glow(c, vx, vy, 390, '255,225,150', 0.55 + 0.12 * (Math.sin(t * 23) > 0.7 ? -2 : 0));
  for (const s of [-1, 1]) for (const [a, b] of [[0.18, 0.42], [0.55, 0.74]]) {
    const X = (k) => vx + s * lerp(W / 2, 130, k), T = (k) => lerp(330, vy - 125, k), B = (k) => lerp(1500, vy + 210, k);
    c.beginPath(); c.moveTo(X(a), T(a)); c.lineTo(X(b), T(b)); c.lineTo(X(b), B(b)); c.lineTo(X(a), B(a)); c.fillStyle = '#2d5662'; c.fill();
  }
  // Someone small walks slowly closer, carrying a bag.
  const k = 0.55 + 0.6 * p, y = lerp(870, 1090, p), sway = Math.sin(t * 3.4) * 9;
  c.save(); c.translate(vx + sway, y); c.scale(k, k);
  c.beginPath(); c.ellipse(0, 5, 135, 20, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); c.fillStyle = '#07060f';
  c.beginPath(); c.arc(0, -385, 62, 0, TAU); c.arc(0, -452, 30, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-60, -330); c.quadraticCurveTo(0, -355, 60, -330); c.lineTo(108, -20); c.lineTo(-108, -20); c.fill();
  rrect(c, -50, -30, 34, 34 + Math.max(0, sway), 10, '#07060f'); rrect(c, 16, -30, 34, 34 + Math.max(0, -sway), 10, '#07060f'); line(c, [[55, -300], [115, -170]], '#07060f', 34); c.restore();
  lunchBag(c, vx + sway + 116 * k, y - 170 * k, 0.5 * k, t * 1.6);
};

const auntie = (c, t) => {
  sky(c, '#3d3358', '#a2607a', '#f0a97c'); glow(c, W / 2, 640, 640, '255,225,160', 0.6);
  rrect(c, 95, 380, 890, 860, 20, 'rgba(60,35,70,.35)');
  person(c, 520, 800, 1.55, t, { shirt: '#9a6fb0', hair: '#cfc8d6', bun: true, glasses: true });
  c.fillStyle = '#9a6fb0'; c.fillRect(288, 1305, 464, 620);
  for (const [x, y] of [[395, 960], [520, 1010], [650, 955], [600, 1090], [440, 1090]]) for (let i = 0; i < 5; i++) circle(c, x + Math.cos(i * TAU / 5) * 14, y + Math.sin(i * TAU / 5) * 14, 9, '#e9cdf2');
  lunchBag(c, 830, 815, 1.05, t); circle(c, 830, 822, 40, '#f3bf98'); steam(c, 830, 925, t, 0.55);
};

const crying = (c, t) => {
  sky(c, '#1f2748', '#4a4a7d', '#a4708a'); glow(c, W / 2, 620, 620, '255,215,170', 0.45);
  person(c, W / 2, 830, 1.9, t, { shirt: '#5f7fb8', hair: '#2b2036', mood: -1, tears: true });
  c.fillStyle = '#5f7fb8'; c.fillRect(W / 2 - 285, 1450, 570, 480);
};

const memory = (c, t) => {
  sky(c, '#2a2342', '#5b3f5e', '#8d5a5c'); glow(c, 300, 930, 520 + 14 * Math.sin(t * 9), '255,205,120', 0.55);
  rrect(c, 330, 330, 420, 520, 16, '#8a6238'); rrect(c, 352, 352, 376, 476, 8, '#d9b98a');
  c.save(); c.beginPath(); c.rect(352, 352, 376, 476); c.clip(); person(c, W / 2, 660, 0.92, 1, { shirt: '#6f9a78', hair: '#3a2a33' }); c.restore();
  c.fillStyle = '#4c3238'; c.fillRect(0, 1105, W, H); c.fillStyle = '#6b4648'; c.fillRect(0, 1095, W, 24);
  rrect(c, 268, 985, 64, 112, 10, '#fff3dc'); c.beginPath(); c.moveTo(300, 905 + Math.sin(t * 11) * 5); c.quadraticCurveTo(326, 955, 300, 978); c.quadraticCurveTo(274, 955, 300, 905); c.fillStyle = '#ffc95a'; c.fill();
  c.beginPath(); c.arc(720, 1010, 92, 0, Math.PI); c.fillStyle = '#f1ede4'; c.fill(); c.beginPath(); c.ellipse(720, 1010, 92, 46, 0, Math.PI, TAU); c.fillStyle = '#fff'; c.fill();
  c.globalAlpha = Math.max(0, 1 - t / 5); steam(c, 720, 945, t, 0.55); c.globalAlpha = 1;
};

function handset(c, x, y, screen) {
  c.save(); c.translate(x, y); rrect(c, -245, -400, 490, 800, 62, '#0d0b1c'); c.save(); c.beginPath(); c.roundRect(-220, -372, 440, 744, 42); c.clip(); screen(); c.restore(); rrect(c, -62, -360, 124, 22, 11, '#0d0b1c'); c.restore();
}
function label(c, s, x, y, size, fill, max = 400, weight = 700) {
  c.font = `${weight} ${size}px Kanit`; const w = c.measureText(s).width; if (w > max) c.font = `${weight} ${(size * max) / w}px Kanit`;
  c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

const scamCall = (c, t) => {
  sky(c, '#220a1c', '#5b1230', '#a02a37'); glow(c, W / 2, 720, 680, '255,70,70', 0.35 + 0.15 * Math.sin(t * 6));
  const on = mod(t, 1.6) < 0.8 ? 1 : 0; c.save(); c.translate(Math.sin(t * 60) * 9 * on, 0);
  handset(c, W / 2, 720, () => {
    c.fillStyle = '#2b1530'; c.fillRect(-220, -372, 440, 744); circle(c, 0, -150, 105, '#6b3550'); label(c, '?', 0, -142, 150, '#ffd0d0');
    label(c, 'สายแปลก', 0, 15, 66, '#fff'); label(c, 'กำลังโทรเข้า', 0, 82, 36, '#e5b5c4', 400, 400);
    circle(c, -105, 245, 62 + 5 * on, '#ef4444'); circle(c, 105, 245, 62, '#3fbf74'); for (const x of [-105, 105]) { c.beginPath(); c.arc(x, 232, 33, 0.35, Math.PI - 0.35); c.strokeStyle = '#fff'; c.lineWidth = 15; c.lineCap = 'round'; c.stroke(); }
  }); c.restore();
};

const scammer = (c, t) => {
  sky(c, '#0a0712', '#2a0d1f', '#4a1220'); glow(c, W / 2, 560, 620, '255,50,50', 0.4 + 0.08 * Math.sin(t * 3));
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 330 + i * 105, W, 48); }
  c.save(); c.translate(W / 2, 800 + Math.sin(t * 1.6) * 6); c.fillStyle = '#05030a';
  c.beginPath(); c.moveTo(-390, 600); c.bezierCurveTo(-400, 230, -260, 130, -90, 105); c.lineTo(90, 105); c.bezierCurveTo(260, 130, 400, 230, 390, 600); c.lineTo(390, 1300); c.lineTo(-390, 1300); c.fill();
  c.beginPath(); c.ellipse(0, -80, 145, 185, 0, 0, TAU); c.fill(); rrect(c, -70, 50, 140, 110, 20, '#05030a');
  c.beginPath(); c.moveTo(-190, -150); c.bezierCurveTo(-215, -330, 215, -330, 190, -150); c.fill(); c.beginPath(); c.ellipse(0, -150, 205, 36, 0, 0, TAU); c.fill();
  const b = mod(t, 3.3) < 0.12 ? 0.1 : 1; for (const e of [-55, 55]) { glow(c, e, -85, 60, '255,60,60', 0.8); c.beginPath(); c.ellipse(e, -85, 24, 9 * b, e > 0 ? -0.25 : 0.25, 0, TAU); c.fillStyle = '#ff5a5a'; c.fill(); }
  c.beginPath(); c.arc(0, -20, 58, 0.25, Math.PI - 0.25); c.strokeStyle = '#ff5a5a'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
  c.save(); c.translate(165, -60); c.rotate(0.2); rrect(c, -34, -115, 68, 230, 16, '#1d1a2e'); rrect(c, -27, -100, 54, 190, 8, '#7fd6f2'); c.restore(); circle(c, 182, 10, 48, '#05030a'); line(c, [[190, 30], [320, 230], [300, 420]], '#05030a', 90); c.restore();
};

const granny = (worried) => (c, t) => {
  if (worried) sky(c, '#2a2348', '#5d3a63', '#a05a68'); else sky(c, '#f4c98a', '#eda077', '#a8627a');
  glow(c, W / 2, 620, 640, worried ? '255,120,120' : '255,245,200', worried ? 0.3 : 0.65); const sh = worried ? Math.sin(t * 34) * 4 : 0;
  person(c, W / 2 + sh, 810, 1.7, t, { shirt: '#c9785f', hair: '#d8d3dd', bun: true, glasses: true, mood: worried ? -1 : 1 });
  c.fillStyle = '#c9785f'; c.fillRect(W / 2 + sh - 255, 1360, 510, 570);
  if (worried) { const k = mod(t * 0.7, 1); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(385, 580 + k * 130, 13, 21, 0, 0, TAU); c.fillStyle = '#9be2ff'; c.fill(); c.globalAlpha = 1; c.save(); c.translate(715 + sh, 670); c.rotate(0.15); rrect(c, -38, -125, 76, 250, 18, '#1d1a2e'); c.restore(); circle(c, 728 + sh, 735, 52, '#f3bf98'); line(c, [[740 + sh, 775], [845 + sh, 990], [735 + sh, 1230]], '#c9785f', 100); }
};
const teacher = granny(false), afraid = granny(true);

const transfer = (c, t, p, text) => {
  sky(c, '#2a0f24', '#6a1c37', '#b5413f'); glow(c, W / 2, 740, 660, '255,120,90', 0.4);
  handset(c, W / 2, 720, () => {
    c.fillStyle = '#f7f4fb'; c.fillRect(-220, -372, 440, 744); c.fillStyle = '#5a3d9a'; c.fillRect(-220, -372, 440, 140); label(c, 'โอนเงิน', 0, -285, 54, '#fff');
    label(c, 'จำนวนเงิน', 0, -165, 36, '#7a7390', 400, 400); label(c, text || '850,000', 0, -85, 92, '#d6293e', 390); rrect(c, -180, -10, 360, 3, 1, '#ddd6ea'); label(c, 'บัญชีใครก็ไม่รู้', 0, 50, 38, '#4b4560');
    rrect(c, -170, 165, 340, 110, 30, '#e5384d'); label(c, 'ยืนยัน', 0, 222, 58, '#fff');
  });
  const y = lerp(1210, 985, easeOut(t / Math.max(2, 2.4))) + Math.sin(t * 38) * 5; c.save(); c.translate(610 + Math.sin(t * 31) * 5, y); c.rotate(-0.25); rrect(c, -38, -20, 76, 330, 38, '#f3bf98'); rrect(c, -24, -8, 48, 48, 22, '#ffdcc4'); c.restore();
};

const family = (c, t) => {
  sky(c, '#ffd28a', '#f39b72', '#a55a78'); glow(c, W / 2, 560, 700, '255,250,205', 0.75);
  person(c, 330, 850, 1.22, t, { shirt: '#c9785f', hair: '#d8d3dd', bun: true, glasses: true, seed: 1 }); person(c, 760, 870, 1.12, t, { shirt: '#4f9fd1', hair: '#3a2433', long: true, seed: 2 });
  c.fillStyle = '#c9785f'; c.fillRect(147, 1245, 366, 700); c.fillStyle = '#4f9fd1'; c.fillRect(592, 1232, 336, 700);
};

const hangup = (c, t) => {
  sky(c, '#0f3a40', '#1c7a70', '#7fc98a'); const hit = easeBack((t - 0.5) / 0.35);
  handset(c, W / 2, 720, () => { c.fillStyle = '#163238'; c.fillRect(-220, -372, 440, 744); label(c, t > 0.5 ? 'วางสายแล้ว' : 'กำลังคุยสาย', 0, -160, 64, '#fff'); label(c, 'สายแปลก', 0, -90, 38, '#a9cfcb', 400, 400); circle(c, 0, 150, 105 - (t > 0.5 && t < 0.7 ? 14 : 0), '#ef4444'); c.beginPath(); c.arc(0, 180, 52, Math.PI + 0.35, -0.35); c.strokeStyle = '#fff'; c.lineWidth = 24; c.lineCap = 'round'; c.stroke(); });
  if (t > 0.5) { c.save(); c.translate(800, 440); c.scale(hit, hit); circle(c, 0, 0, 118, '#fff'); circle(c, 0, 0, 102, '#35b56a'); line(c, [[-48, 4], [-12, 42], [54, -38]], '#fff', 27); c.restore(); }
  for (let i = 0; i < 14; i++) { const k = (t - 0.5) / 0.9; if (k <= 0 || k >= 1) break; const a = (i / 14) * TAU; circle(c, W / 2 + Math.cos(a) * 520 * k, 870 + Math.sin(a) * 420 * k, 14 * (1 - k), '#ffe58a'); }
};

// Big text becomes a list: the title first, then one point after each "|".
const checklist = (c, t, p, text) => {
  sky(c, '#1b2458', '#3a3c8c', '#6a4b9c'); const [title, ...points] = (text || 'จำไว้|ข้อหนึ่ง|ข้อสอง|ข้อสาม').split('|').map((s) => s.trim());
  rrect(c, 85, 235, 910, 900, 44, 'rgba(10,10,45,.35)'); rrect(c, 75, 220, 910, 900, 44, '#fffaf0'); rrect(c, 75, 220, 910, 190, 44, '#e8463f'); c.fillStyle = '#e8463f'; c.fillRect(75, 330, 910, 80); label(c, title, W / 2, 318, 92, '#fff', 820);
  const gap = 640 / Math.max(3, points.length);
  points.slice(0, 5).forEach((s, i) => { const k = easeBack((p - 0.22 - (i * 0.45) / points.length) / 0.05); if (k <= 0) return; const y = 420 + gap * (i + 0.55); c.save(); c.translate(190, y); c.scale(k, k); circle(c, 0, 0, 62, '#ffc83d'); label(c, String(i + 1), 0, 4, 78, '#3a2a10'); c.restore(); c.globalAlpha = clamp(k); c.font = '700 82px Kanit'; const w = c.measureText(s).width; if (w > 660) c.font = `700 ${(82 * 660) / w}px Kanit`; c.fillStyle = '#2b2450'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, 285, y + 4); c.globalAlpha = 1; });
};

// Big text is the number, or "heading|number".
const hotline = (c, t, p, text) => {
  const [head, number] = text?.includes('|') ? text.split('|').map((s) => s.trim()) : ['โทรทันที', text || '1441'];
  sky(c, '#0c2f5c', '#1766a8', '#4fb3d9'); for (let i = 0; i < 4; i++) { const k = mod(t * 0.45 + i / 4, 1); c.beginPath(); c.arc(W / 2, 700, 250 + k * 520, 0, TAU); c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; c.lineWidth = 12; c.stroke(); }
  const k = easeBack(t / 0.6) * (1 + 0.025 * Math.sin(t * 5)); c.save(); c.translate(W / 2, 700); c.scale(k, k); rrect(c, -430, -255, 860, 520, 60, '#fff'); rrect(c, -430, -255, 860, 150, 60, '#e8463f'); c.fillStyle = '#e8463f'; c.fillRect(-430, -180, 860, 75); label(c, head, 0, -178, 88, '#fff', 780); label(c, number, 0, 85, 330, '#123a6b', 780); c.restore();
};

// A second character style with mix-and-match looks, so that stories do not share one face.
// hair: 'receding' | 'quiff' | 'bob' | 'curly' | 'scarf' | 'slick' | 'long' | 'crop' | 'mop' | 'updo' | 'cap' | 'hijab' | 'buns' | 'ponytail' | 'helmet' | 'bald' | 'braids' | 'topknot' | 'sidepart' | 'perm' | 'spiky' | 'wavy' | 'bowl' | 'sidebraid' | 'straw' | 'headband' | 'flatcap' | 'comma' | 'shortcurl' | 'lowbun' | 'tousled' | 'twintails' | 'pixie' | 'clawclip' | 'undercut' | 'nursecap' | 'afro' | 'hime' | 'buzz' | 'firehelmet' | 'cowlick' | 'bucket' | 'puffs' | 'longwave' | 'curtain' | 'beanie';
// clothes: 'polo' | 'hoodie' | 'coat' | 'blouse' | 'apron' | 'floral' | 'suit' | 'uniform' | 'tie' | 'blazer' | 'dungaree' | 'stripe' | 'jacket' | 'towel' | 'cardigan' | 'flannel' | 'scrubs' | 'lace' | 'jersey' | 'pharmacist' | 'startee' | 'tank' | 'mohom' | 'whistle' | 'lifevest' | 'vneck' | 'denim' | 'labcoat' | 'shawl' | 'raglan' | 'bearpj' | 'halter' | 'winvest' | 'nurse' | 'workshirt' | 'pajama' | 'singlet' | 'firecoat' | 'varsity' | 'kinder' | 'turtleneck' | 'sweatervest' | 'leafshirt'. kid = a child's narrow body. face sets the width of the head.
// mood: 1 happy, 0 calm, -1 worried, -2 angry. droop (0 to 1) pulls one side of the face down.
// A moustache can have its own colour, when a helmet hides the hair.
const hairOf = (moustache, hairColor) => (typeof moustache === 'string' ? moustache : hairColor);
export function figure(c, x, y, k, t, { skin = '#e8ac80', hair = 'quiff', hairColor = '#231a2b', clothes = 'hoodie', shirt = '#d9534f', trim = '#fff', moustache, glasses, shades, shock, beard, goatee, freckles, wrinkles, stubble, sleep = 0, kid, blush, face = 1, mood = 1, droop = 0, talk, seed = 0 }) {
  const dark = 'rgba(70,25,20,.28)', ink = '#2a1c2e'; c.save(); c.translate(x, y + Math.sin(t * 1.8 + seed) * 5); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  if (hair === 'bob') { c.beginPath(); c.moveTo(-128, 25); c.bezierCurveTo(-160, -250, 160, -250, 128, 25); c.quadraticCurveTo(95, 52, 62, 20); c.lineTo(-62, 20); c.quadraticCurveTo(-95, 52, -128, 25); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'curly') for (let i = 0; i < 11; i++) circle(c, Math.cos(i * 0.36 + 2.86) * 118, -108 + Math.sin(i * 0.36 + 2.86) * 112, 46, hairColor);
  if (hair === 'long') { c.beginPath(); c.moveTo(-120, 230); c.bezierCurveTo(-150, 60, -150, -255, 0, -255); c.bezierCurveTo(150, -255, 150, 60, 120, 230); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'updo') { c.beginPath(); c.ellipse(0, -262, 74, 62, 0, 0, TAU); c.fillStyle = hairColor; c.fill(); line(c, [[-40, -250], [48, -285]], 'rgba(255,255,255,.18)', 9); }
  if (hair === 'hijab') { c.beginPath(); c.moveTo(-150, 215); c.bezierCurveTo(-165, -10, -150, -250, 0, -250); c.bezierCurveTo(150, -250, 165, -10, 150, 215); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'scarf') { circle(c, 72, -232, 50, hairColor); circle(c, 60, -245, 20, 'rgba(255,255,255,.12)'); }
  if (hair === 'buns') for (const q of [-1, 1]) { circle(c, q * 98, -205, 56, hairColor); circle(c, q * 88, -168, 20, trim); circle(c, q * 104, -220, 20, 'rgba(255,255,255,.14)'); }
  if (hair === 'ponytail') { c.beginPath(); c.moveTo(60, -225); c.bezierCurveTo(230, -260, 215, -40, 165, 95); c.bezierCurveTo(150, 10, 130, -90, 70, -130); c.fillStyle = hairColor; c.fill(); circle(c, 92, -200, 24, trim); }
  if (hair === 'perm') for (let i = 0; i < 9; i++) circle(c, Math.cos(i * 0.47 + 2.83) * 104, -120 + Math.sin(i * 0.47 + 2.83) * 98, 42, hairColor);
  if (hair === 'wavy') { c.beginPath(); c.moveTo(-104, -150); c.bezierCurveTo(-175, -60, -110, 0, -150, 70); c.bezierCurveTo(-170, 130, -120, 170, -70, 150); c.lineTo(80, 150); c.bezierCurveTo(130, 170, 170, 120, 148, 66); c.bezierCurveTo(112, 0, 172, -60, 104, -150); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'puffs') for (const q of [-1, 1]) { for (let i = 0; i < 9; i++) circle(c, q * 104 + Math.cos(i * TAU / 9) * 40, -214 + Math.sin(i * TAU / 9) * 40, 27, hairColor); circle(c, q * 104, -214, 46, hairColor); for (const z of [-1, 1]) { c.beginPath(); c.moveTo(q * 80, -176); c.lineTo(q * 80 + z * 40, -200); c.lineTo(q * 80 + z * 40, -152); c.closePath(); c.fillStyle = '#ff5f7e'; c.fill(); } circle(c, q * 80, -176, 11, '#ffd0da'); }
  if (hair === 'longwave') { c.beginPath(); c.moveTo(-104, -160); c.bezierCurveTo(-170, -90, -128, -20, -168, 50); c.bezierCurveTo(-196, 120, -150, 170, -160, 230); c.lineTo(160, 230); c.bezierCurveTo(150, 170, 196, 120, 168, 50); c.bezierCurveTo(128, -20, 170, -90, 104, -160); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'hime') { c.beginPath(); c.moveTo(-112, -120); c.bezierCurveTo(-134, 0, -140, 100, -132, 196); c.lineTo(132, 196); c.bezierCurveTo(140, 100, 134, 0, 112, -120); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'clawclip') { c.beginPath(); c.ellipse(-62, -206, 74, 50, -0.55, 0, TAU); c.fillStyle = hairColor; c.fill(); for (let i = 0; i < 4; i++) line(c, [[-118 + i * 26, -238 - i * 8], [-108 + i * 26, -192 - i * 8]], '#2fc2b2', 13); line(c, [[-126, -240], [-32, -266]], '#2fc2b2', 17); }
  if (hair === 'afro') { circle(c, 0, -140, 142, hairColor); for (let i = 0; i < 13; i++) { const a = Math.PI * (0.92 + i * 0.097); circle(c, Math.cos(a) * 126, -140 + Math.sin(a) * 126, 34, hairColor); } }
  if (hair === 'lowbun') { circle(c, 34, -214, 54, hairColor); c.beginPath(); c.arc(34, -214, 32, 3.4, 6); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 9; c.stroke(); line(c, [[-30, -190], [104, -244]], '#d9a83a', 9); circle(c, 106, -245, 13, '#d9a83a'); }
  if (hair === 'twintails') for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 84, -190); c.bezierCurveTo(q * 210, -270, q * 238, -110, q * 178, -6); c.bezierCurveTo(q * 168, -70, q * 130, -100, q * 96, -120); c.fillStyle = hairColor; c.fill(); circle(c, q * 104, -178, 24, '#ff6f7d'); circle(c, q * 98, -184, 8, '#fff'); }
  if (hair === 'headband') { c.beginPath(); c.moveTo(-122, 70); c.bezierCurveTo(-160, -250, 160, -250, 122, 70); c.quadraticCurveTo(140, 118, 96, 112); c.lineTo(-96, 112); c.quadraticCurveTo(-140, 118, -122, 70); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'topknot') { c.beginPath(); c.ellipse(0, -250, 44, 38, 0, 0, TAU); c.fillStyle = hairColor; c.fill(); rrect(c, -26, -226, 52, 14, 7, trim); }
  c.save(); if (kid) c.scale(0.7, 0.85);
  if (clothes === 'hoodie') { c.beginPath(); c.ellipse(0, 40, 128, 62, 0, 0, TAU); c.fillStyle = shirt; c.fill(); c.beginPath(); c.ellipse(0, 36, 96, 40, 0, 0, TAU); c.fillStyle = dark; c.fill(); }
  rrect(c, -36, -15, 72, 92, 20, skin); rrect(c, -36, 0, 72, 30, 10, dark);
  c.beginPath(); c.moveTo(-178, 1500); c.lineTo(-178, 190); c.bezierCurveTo(-178, 85, -120, 62, -46, 48); c.quadraticCurveTo(0, 96, 46, 48); c.bezierCurveTo(120, 62, 178, 85, 178, 190); c.lineTo(178, 1500); c.fillStyle = shirt; c.fill();
  if (clothes === 'polo') { for (const h of [205, 285, 365]) { c.fillStyle = trim; c.globalAlpha = 0.55; c.fillRect(-178, h, 356, 22); c.globalAlpha = 1; } for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 48, 40); c.lineTo(q * 92, 66); c.lineTo(q * 46, 128); c.lineTo(0, 78); c.fillStyle = trim; c.fill(); } for (const h of [112, 148]) circle(c, 0, h, 7, trim); }
  if (clothes === 'hoodie') { for (const q of [-1, 1]) { line(c, [[q * 34, 72], [q * 38, 165]], trim, 8); circle(c, q * 38, 172, 8, trim); } rrect(c, -95, 270, 190, 110, 30, dark); }
  if (clothes === 'coat') { c.beginPath(); c.moveTo(-50, 50); c.lineTo(0, 190); c.lineTo(50, 50); c.quadraticCurveTo(0, 96, -50, 50); c.fillStyle = trim; c.fill(); line(c, [[-52, 52], [0, 195], [0, 1500]], '#c4d3de', 6); line(c, [[52, 52], [0, 195]], '#c4d3de', 6); }
  if (clothes === 'apron') { rrect(c, -108, 190, 216, 1300, 26, trim); line(c, [[-88, 200], [-58, 66]], trim, 20); line(c, [[88, 200], [58, 66]], trim, 20); rrect(c, -62, 300, 124, 92, 18, dark); }
  if (clothes === 'floral') { for (let i = 0; i < 12; i++) { const fx = -138 + (i % 4) * 92 + ((i >> 2) % 2) * 26, fy = 145 + (i >> 2) * 92; for (let j = 0; j < 5; j++) circle(c, fx + Math.cos(j * 1.26) * 16, fy + Math.sin(j * 1.26) * 16, 13, trim); circle(c, fx, fy, 9, '#ffcf4a'); } c.beginPath(); c.moveTo(-46, 46); c.lineTo(0, 170); c.lineTo(46, 46); c.quadraticCurveTo(0, 80, -46, 46); c.fillStyle = skin; c.fill(); c.beginPath(); c.moveTo(-60, 60); c.quadraticCurveTo(0, 235, 60, 60); c.strokeStyle = '#f7c22f'; c.lineWidth = 15; c.stroke(); circle(c, 0, 152, 24, '#ffd95c'); }
  if (clothes === 'suit') { c.beginPath(); c.moveTo(-50, 48); c.lineTo(0, 250); c.lineTo(50, 48); c.quadraticCurveTo(0, 94, -50, 48); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 52, 46); c.lineTo(q * 108, 130); c.lineTo(q * 74, 150); c.lineTo(0, 268); c.closePath(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill(); } circle(c, 0, 310, 9, dark); }
  if (clothes === 'tie') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 48, 42); c.lineTo(q * 86, 72); c.lineTo(q * 40, 118); c.lineTo(0, 76); c.fillStyle = '#fff'; c.fill(); } line(c, [[-70, 72], [0, 250], [70, 72]], trim, 13); rrect(c, -48, 245, 96, 122, 12, '#fff'); rrect(c, -48, 245, 96, 30, 10, trim); circle(c, 0, 308, 19, '#c9d2de'); rrect(c, -28, 336, 56, 9, 4, '#9aa7b8'); }
  if (clothes === 'blazer') { c.beginPath(); c.moveTo(-50, 48); c.lineTo(0, 225); c.lineTo(50, 48); c.quadraticCurveTo(0, 94, -50, 48); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 54, 46); c.quadraticCurveTo(q * 128, 110, q * 60, 175); c.lineTo(0, 240); c.closePath(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill(); } for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.305; circle(c, Math.cos(a) * 66, 42 + Math.sin(a) * 52, 9, '#fff8ea'); } rrect(c, 78, 180, 62, 14, 5, '#ffd95c'); }
  if (clothes === 'uniform') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 48, 42); c.lineTo(q * 90, 70); c.lineTo(q * 42, 122); c.lineTo(0, 78); c.fillStyle = trim; c.fill(); rrect(c, q * 90 - 40, 185, 80, 66, 8, dark); rrect(c, q * 142 - 34, 82, 68, 20, 8, '#f2c94c'); } line(c, [[0, 85], [0, 1400]], dark, 6); }
  if (clothes === 'blouse') for (let i = 0; i < 12; i++) circle(c, -140 + (i % 4) * 92, 150 + (i >> 2) * 78, 13, trim);
  if (clothes === 'dungaree') { for (const q of [-1, 1]) line(c, [[q * 92, 72], [q * 78, 215]], trim, 30); rrect(c, -112, 200, 224, 1300, 26, trim); c.fillStyle = trim; c.fillRect(-178, 370, 356, 1130); for (const q of [-1, 1]) circle(c, q * 78, 226, 13, '#ffe08a'); rrect(c, -58, 262, 116, 76, 16, dark); }
  if (clothes === 'stripe') { c.save(); c.beginPath(); c.rect(-178, 125, 356, 1400); c.clip(); for (let h = 130; h < 1400; h += 62) { c.fillStyle = trim; c.fillRect(-178, h, 356, 28); } c.restore(); }
  if (clothes === 'jacket') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 40, 38); c.lineTo(q * 84, 30); c.lineTo(q * 74, 98); c.lineTo(0, 118); c.fillStyle = trim; c.fill(); } line(c, [[0, 112], [0, 1400]], dark, 9); for (const h of [235, 262]) { c.fillStyle = h < 250 ? '#f4f6f8' : trim; c.fillRect(-178, h, 356, h < 250 ? 27 : 12); } rrect(c, 46, 150, 74, 52, 8, dark); }
  if (clothes === 'cardigan') { c.beginPath(); c.moveTo(-54, 48); c.lineTo(-34, 1400); c.lineTo(34, 1400); c.lineTo(54, 48); c.quadraticCurveTo(0, 96, -54, 48); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) line(c, [[q * 56, 48], [q * 36, 210], [q * 34, 1400]], dark, 8); for (const h of [250, 320, 390]) circle(c, 50, h, 9, '#fff3d6'); }
  if (clothes === 'flannel') { c.save(); c.globalAlpha = 0.55; for (const x of [-130, -60, 60, 130]) { c.fillStyle = trim; c.fillRect(x - 13, 100, 26, 1300); } for (let h = 130; h < 1400; h += 86) { c.fillStyle = trim; c.fillRect(-178, h, 356, 26); } c.restore(); c.beginPath(); c.moveTo(-50, 48); c.lineTo(0, 170); c.lineTo(50, 48); c.quadraticCurveTo(0, 94, -50, 48); c.fillStyle = '#f4f0e8'; c.fill(); }
  if (clothes === 'scrubs') { c.beginPath(); c.moveTo(-46, 48); c.lineTo(0, 145); c.lineTo(46, 48); c.quadraticCurveTo(0, 90, -46, 48); c.fillStyle = skin; c.fill(); line(c, [[-50, 48], [0, 152], [50, 48]], trim, 13); line(c, [[-92, 66], [-74, 250], [-20, 285]], '#2d3a4a', 11); line(c, [[92, 66], [80, 215]], '#2d3a4a', 11); circle(c, -8, 290, 20, '#c9d2de'); rrect(c, 58, 240, 76, 80, 10, dark); }
  if (clothes === 'lace') { c.beginPath(); c.moveTo(-178, 1400); c.lineTo(-178, 270); c.lineTo(60, 62); c.lineTo(150, 84); c.lineTo(20, 420); c.lineTo(20, 1400); c.fillStyle = trim; c.fill(); for (let i = 0; i < 6; i++) line(c, [[-160 + i * 36, 290 - i * 32], [-120 + i * 36, 330 - i * 32]], 'rgba(255,255,255,.45)', 7); for (let i = 0; i < 7; i++) circle(c, -48 + i * 16, 62 + Math.sin(i / 6 * Math.PI) * 26, 7, '#fff6df'); }
  if (clothes === 'jersey') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 50, 48); c.bezierCurveTo(q * 120, 62, q * 178, 85, q * 178, 190); c.lineTo(q * 178, 400); c.lineTo(q * 118, 260); c.closePath(); c.fillStyle = trim; c.fill(); } c.beginPath(); c.moveTo(-50, 50); c.quadraticCurveTo(0, 104, 50, 50); c.strokeStyle = trim; c.lineWidth = 13; c.stroke(); label(c, '7', 0, 235, 150, trim); }
  if (clothes === 'pharmacist') { c.beginPath(); c.moveTo(-52, 48); c.lineTo(0, 215); c.lineTo(52, 48); c.quadraticCurveTo(0, 96, -52, 48); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 54, 46); c.lineTo(q * 102, 122); c.lineTo(q * 62, 140); c.lineTo(0, 232); c.closePath(); c.fillStyle = '#dfe9ea'; c.fill(); } line(c, [[0, 232], [0, 1400]], '#cfdcde', 6); rrect(c, 56, 215, 82, 82, 14, '#1f9d62'); rrect(c, 88, 228, 18, 56, 4, '#fff'); rrect(c, 69, 247, 56, 18, 4, '#fff'); rrect(c, -132, 222, 84, 44, 8, '#8fd1c0'); }
  if (clothes === 'startee') { for (const q of [-1, 1]) { c.fillStyle = trim; c.beginPath(); c.moveTo(q * 178, 250); c.lineTo(q * 118, 262); c.lineTo(q * 118, 290); c.lineTo(q * 178, 278); c.fill(); } c.beginPath(); c.moveTo(-48, 50); c.quadraticCurveTo(0, 104, 48, 50); c.strokeStyle = trim; c.lineWidth = 14; c.stroke(); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 26 : 60; c.lineTo(Math.cos(a) * q, 220 + Math.sin(a) * q); } c.closePath(); c.fillStyle = trim; c.fill(); }
  if (clothes === 'tank' || clothes === 'lifevest') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 100, 58); c.bezierCurveTo(q * 150, 72, q * 180, 90, q * 180, 190); c.lineTo(q * 180, 1500); c.lineTo(q * 138, 1500); c.lineTo(q * 134, 240); c.quadraticCurveTo(q * 100, 170, q * 100, 58); c.fillStyle = skin; c.fill(); } }
  if (clothes === 'tank') for (const h of [190, 262, 334]) { c.fillStyle = trim; c.fillRect(-130, h, 260, 30); }
  if (clothes === 'lifevest') { for (const q of [-1, 1]) { c.beginPath(); c.roundRect(q > 0 ? 10 : -138, 62, 128, 400, 34); c.fillStyle = trim; c.fill(); rrect(c, q > 0 ? 26 : -122, 128, 96, 24, 8, '#fff3a0'); } for (const h of [205, 320]) { rrect(c, -142, h, 284, 26, 8, '#2b2f45'); rrect(c, -28, h - 8, 56, 42, 9, '#e9edf2'); } }
  if (clothes === 'mohom') { line(c, [[0, 74], [0, 1400]], 'rgba(255,255,255,.35)', 7); for (const h of [150, 230, 310]) line(c, [[-34, h], [34, h]], 'rgba(255,255,255,.7)', 9); c.save(); c.beginPath(); c.moveTo(66, 40); c.lineTo(152, 66); c.lineTo(168, 560); c.lineTo(70, 560); c.closePath(); c.clip(); c.fillStyle = trim; c.fillRect(40, 30, 160, 560); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(40, 40 + i * 44, 160, 12); } for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(30,30,60,.35)'; c.fillRect(66 + i * 30, 30, 10, 560); } c.restore(); }
  if (clothes === 'whistle') { for (const q of [-1, 1]) { c.fillStyle = trim; c.beginPath(); c.moveTo(q * 178, 170); c.lineTo(q * 150, 90); c.lineTo(q * 128, 78); c.lineTo(q * 156, 180); c.lineTo(q * 156, 1400); c.lineTo(q * 178, 1400); c.fill(); c.beginPath(); c.moveTo(q * 44, 34); c.lineTo(q * 86, 58); c.lineTo(q * 60, 118); c.lineTo(0, 80); c.fill(); } line(c, [[0, 84], [0, 1400]], trim, 8); line(c, [[-46, 60], [0, 236], [46, 60]], '#ffd23f', 9); circle(c, 8, 252, 26, '#e8463f'); rrect(c, -34, 232, 42, 22, 6, '#e8463f'); circle(c, 8, 252, 10, '#7d1f22'); }
  if (clothes === 'vneck') { c.beginPath(); c.moveTo(-58, 46); c.lineTo(0, 200); c.lineTo(58, 46); c.quadraticCurveTo(0, 96, -58, 46); c.fillStyle = '#f7f1e2'; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 50, 36); c.lineTo(q * 86, 66); c.lineTo(q * 44, 128); c.lineTo(0, 84); c.fillStyle = '#fffaf0'; c.fill(); } line(c, [[-66, 56], [0, 214], [66, 56]], trim, 16); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const x = q * 98, h = 190 + i * 80; c.beginPath(); c.moveTo(x, h - 32); c.lineTo(x + 26, h); c.lineTo(x, h + 32); c.lineTo(x - 26, h); c.fillStyle = trim; c.fill(); } }
  if (clothes === 'denim') { c.beginPath(); c.moveTo(-50, 48); c.lineTo(-40, 1400); c.lineTo(40, 1400); c.lineTo(50, 48); c.quadraticCurveTo(0, 96, -50, 48); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 44, 34); c.lineTo(q * 96, 54); c.lineTo(q * 84, 132); c.lineTo(q * 42, 100); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); rrect(c, q * 104 - 34, 190, 68, 62, 8, 'rgba(255,255,255,.16)'); line(c, [[q * 104 - 34, 208], [q * 104 + 34, 208]], '#f0b45a', 5); circle(c, q * 104, 222, 7, '#f0c878'); line(c, [[q * 52, 120], [q * 46, 1400]], '#f0b45a', 5); } c.beginPath(); c.arc(0, 26, 92, 0.25, Math.PI - 0.25); c.strokeStyle = '#23222e'; c.lineWidth = 17; c.stroke(); for (const q of [-1, 1]) { rrect(c, q * 88 - 24, 26, 48, 74, 20, '#ff5a4e'); rrect(c, q * 88 - 12, 38, 24, 50, 11, '#23222e'); } }
  if (clothes === 'labcoat') { c.beginPath(); c.moveTo(-56, 48); c.lineTo(-22, 1400); c.lineTo(22, 1400); c.lineTo(56, 48); c.quadraticCurveTo(0, 96, -56, 48); c.fillStyle = trim; c.fill(); c.beginPath(); c.moveTo(-26, 70); c.lineTo(0, 118); c.lineTo(26, 70); c.fillStyle = skin; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 52, 44); c.lineTo(q * 100, 108); c.lineTo(q * 66, 134); c.lineTo(q * 24, 260); c.closePath(); c.fillStyle = '#e1e8ee'; c.fill(); } c.beginPath(); c.moveTo(-74, 58); c.bezierCurveTo(-96, 200, -50, 240, -30, 262); c.moveTo(74, 58); c.bezierCurveTo(96, 200, 60, 230, 62, 262); c.strokeStyle = '#33405c'; c.lineWidth = 12; c.stroke(); circle(c, 62, 280, 24, '#33405c'); circle(c, 62, 280, 13, '#c9d5e2'); rrect(c, -138, 230, 70, 10, 5, '#b9c7d3'); rrect(c, -120, 196, 9, 44, 4, '#2f7fd0'); }
  if (clothes === 'varsity') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 96, 66); c.bezierCurveTo(q * 140, 78, q * 178, 100, q * 180, 200); c.lineTo(q * 180, 1400); c.lineTo(q * 124, 1400); c.lineTo(q * 116, 230); c.closePath(); c.fillStyle = trim; c.fill(); } c.beginPath(); c.moveTo(-54, 42); c.lineTo(0, 170); c.lineTo(54, 42); c.fillStyle = '#fff'; c.fill(); for (const q of [-1, 1]) line(c, [[q * 58, 42], [0, 176]], trim, 18); line(c, [[0, 176], [0, 1400]], 'rgba(0,0,0,.3)', 8); for (let i = 0; i < 4; i++) circle(c, 0, 220 + i * 90, 11, trim); label(c, 'P', 66, 232, 88, trim); }
  if (clothes === 'kinder') { for (const q of [-1, 1]) line(c, [[q * 66, 50], [q * 74, 200]], trim, 34); rrect(c, -110, 176, 220, 1300, 26, trim); for (const q of [-1, 1]) { circle(c, q * 74, 196, 14, '#ffe14a'); c.beginPath(); c.ellipse(q * 34, 62, 40, 24, q * 0.4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#d5dcea'; c.lineWidth = 5; c.stroke(); } rrect(c, -62, 232, 124, 62, 10, '#fff'); label(c, 'ปัน', 0, 266, 50, '#2f4fa0'); }
  if (clothes === 'capelet') { for (let i = -4; i < 5; i++) line(c, [[i * 44, 60], [i * 52, 1400]], 'rgba(70,35,20,.22)', 9); c.beginPath(); c.moveTo(-70, 40); c.bezierCurveTo(-210, 70, -236, 180, -232, 300); c.quadraticCurveTo(0, 350, 232, 300); c.bezierCurveTo(236, 180, 210, 70, 70, 40); c.closePath(); c.fillStyle = trim; c.fill(); c.save(); c.clip(); for (let i = -5; i < 6; i++) line(c, [[i * 48, 30], [i * 60, 340]], 'rgba(255,225,170,.18)', 8); for (let i = 0; i < 6; i++) line(c, [[-240, 80 + i * 48], [240, 80 + i * 48]], 'rgba(255,225,170,.18)', 8); c.restore(); line(c, [[0, 70], [0, 322]], 'rgba(0,0,0,.25)', 7); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 66); c.lineTo(q * 62, 36); c.lineTo(q * 66, 104); c.closePath(); c.fillStyle = '#d2453c'; c.fill(); } circle(c, 0, 68, 17, '#a8322c'); }
  if (clothes === 'khaoma') { c.beginPath(); c.moveTo(-52, 40); c.quadraticCurveTo(0, 124, 52, 40); c.fillStyle = skin; c.fill(); line(c, [[-54, 42], [0, 104], [54, 42]], 'rgba(0,0,0,.12)', 8); c.beginPath(); c.moveTo(56, 34); c.lineTo(160, 78); c.lineTo(128, 460); c.lineTo(20, 460); c.closePath(); c.fillStyle = trim; c.fill(); c.save(); c.clip(); for (let i = 0; i < 12; i++) line(c, [[0, 50 + i * 40], [180, 50 + i * 40]], i % 2 ? '#fff3dc' : '#2f5f9e', 12); for (let i = 0; i < 5; i++) line(c, [[30 + i * 34, 30], [16 + i * 28, 470]], i % 2 ? 'rgba(255,243,220,.8)' : 'rgba(47,95,158,.8)', 11); c.restore(); }
  if (clothes === 'leafshirt') { for (let i = 0; i < 60; i++) { c.save(); c.translate(-150 + (i % 5) * 76 + (Math.floor(i / 5) % 2) * 34, 130 + Math.floor(i / 5) * 92); c.rotate(i * 1.3); for (const q of [-1, 0, 1]) { c.beginPath(); c.ellipse(q * 15, -Math.abs(q) * -8, 9, 26, q * 0.7, 0, TAU); c.fillStyle = trim; c.fill(); } c.restore(); } c.beginPath(); c.moveTo(-50, 40); c.lineTo(0, 150); c.lineTo(50, 40); c.fillStyle = skin; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 44, 34); c.lineTo(q * 104, 66); c.lineTo(q * 74, 136); c.lineTo(0, 154); c.closePath(); c.fillStyle = shirt; c.fill(); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 5; c.stroke(); } line(c, [[0, 154], [0, 1400]], 'rgba(0,0,0,.18)', 6); }
  if (clothes === 'turtleneck') { rrect(c, -56, 0, 112, 76, 20, trim); line(c, [[-50, 40], [50, 40]], 'rgba(0,0,0,.12)', 6); c.beginPath(); c.moveTo(-70, 82); c.quadraticCurveTo(0, 214, 70, 82); c.strokeStyle = '#f3c54a'; c.lineWidth = 8; c.stroke(); circle(c, 0, 152, 17, '#f3c54a'); for (let i = 0; i < 6; i++) line(c, [[-150 + i * 60, 250], [-150 + i * 60, 1400]], 'rgba(0,0,0,.07)', 9); }
  if (clothes === 'sweatervest') { c.beginPath(); c.moveTo(-104, 62); c.lineTo(0, 240); c.lineTo(104, 62); c.lineTo(132, 90); c.lineTo(132, 1400); c.lineTo(-132, 1400); c.lineTo(-132, 90); c.closePath(); c.fillStyle = trim; c.fill(); for (let i = 0; i < 4; i++) line(c, [[-132, 330 + i * 90], [132, 330 + i * 90]], 'rgba(255,255,255,.3)', 12); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 108); c.lineTo(q * 62, 36); c.lineTo(q * 92, 100); c.lineTo(q * 36, 146); c.closePath(); c.fillStyle = '#fff'; c.fill(); } rrect(c, -14, 116, 28, 92, 8, '#e8604f'); }
  if (clothes === 'pajama') { for (let i = 0; i < 20; i++) { const x = -140 + (i % 5) * 70, y = 130 + (i / 5 | 0) * 100 + (i % 2) * 40; circle(c, x, y, 17, trim); circle(c, x + 9, y - 6, 15, shirt); } for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 124); c.lineTo(q * 62, 40); c.quadraticCurveTo(q * 118, 80, q * 70, 140); c.closePath(); c.fillStyle = '#fff'; c.fill(); } line(c, [[0, 124], [0, 1400]], 'rgba(255,255,255,.6)', 8); for (let i = 0; i < 5; i++) circle(c, 0, 180 + i * 90, 10, '#fff'); }
  if (clothes === 'singlet') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 182, 1400); c.lineTo(q * 184, 200); c.bezierCurveTo(q * 178, 90, q * 124, 66, q * 92, 58); c.quadraticCurveTo(q * 78, 200, q * 128, 270); c.lineTo(q * 128, 1400); c.closePath(); c.fillStyle = skin; c.fill(); } c.beginPath(); c.moveTo(-60, 40); c.quadraticCurveTo(0, 210, 60, 40); c.closePath(); c.fillStyle = skin; c.fill(); c.strokeStyle = 'rgba(90,100,130,.35)'; c.lineWidth = 7; c.stroke(); for (let i = 0; i < 5; i++) line(c, [[-86 + i * 43, 240], [-86 + i * 43, 1400]], 'rgba(90,100,130,.13)', 6); c.beginPath(); c.moveTo(-128, 44); c.quadraticCurveTo(-150, 200, -118, 380); c.lineTo(-52, 372); c.quadraticCurveTo(-76, 190, -50, 44); c.fillStyle = trim; c.fill(); for (let i = 0; i < 5; i++) line(c, [[-134, 96 + i * 58], [-66, 92 + i * 58]], 'rgba(255,255,255,.6)', 9); line(c, [[-98, 50], [-92, 374]], 'rgba(255,255,255,.4)', 9); }
  if (clothes === 'firecoat') { line(c, [[0, 60], [0, 1400]], 'rgba(0,0,0,.35)', 12); for (const y of [230, 410]) { c.fillStyle = trim; c.fillRect(-182, y, 364, 52); c.fillStyle = '#e9edf2'; c.fillRect(-182, y + 17, 364, 18); } for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 6, 116); c.lineTo(q * 62, 26); c.quadraticCurveTo(q * 126, 60, q * 96, 134); c.closePath(); c.fillStyle = '#2b2a35'; c.fill(); } for (let i = 0; i < 3; i++) rrect(c, -26, 150 + i * 160, 52, 20, 6, '#c9ced6'); }
  if (clothes === 'halter') { for (let i = 0; i < 16; i++) { const x = -150 + (i % 4) * 100, y = 110 + (i >> 2) * 90; for (let j = 0; j < 5; j++) circle(c, x + Math.cos(j * TAU / 5) * 11, y + Math.sin(j * TAU / 5) * 11, 8, 'rgba(255,255,255,.55)'); circle(c, x, y, 6, '#ffd95c'); } for (const q of [-1, 1]) line(c, [[q * 52, 46], [q * 84, 190]], trim, 24); rrect(c, -112, 180, 224, 1200, 22, trim); rrect(c, -70, 300, 140, 96, 16, 'rgba(255,255,255,.28)'); }
  if (clothes === 'winvest') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 44, 44); c.lineTo(q * 128, 76); c.lineTo(q * 146, 1400); c.lineTo(q * 12, 1400); c.lineTo(q * 12, 190); c.closePath(); c.fillStyle = trim; c.fill(); line(c, [[q * 88, 66], [q * 88, 1400]], '#fff3c4', 17); } line(c, [[0, 190], [0, 1400]], '#7b3410', 8); rrect(c, 26, 176, 96, 82, 10, '#fff'); label(c, '17', 74, 219, 66, '#c2410c'); }
  if (clothes === 'nurse') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 44, 44); c.lineTo(q * 104, 80); c.lineTo(q * 20, 170); c.lineTo(0, 110); c.closePath(); c.fillStyle = trim; c.fill(); } line(c, [[0, 150], [0, 1400]], 'rgba(80,110,140,.3)', 7); for (let i = 0; i < 4; i++) circle(c, 0, 200 + i * 70, 9, trim); rrect(c, 54, 180, 88, 52, 8, trim); rrect(c, -110, 190, 46, 14, 3, '#e5484d'); rrect(c, -94, 174, 14, 46, 3, '#e5484d'); }
  if (clothes === 'workshirt') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 104); c.lineTo(q * 66, 36); c.lineTo(q * 104, 96); c.lineTo(q * 44, 156); c.closePath(); c.fillStyle = trim; c.fill(); rrect(c, q * 92 - 38, 190, 76, 80, 8, 'rgba(0,0,0,.14)'); line(c, [[q * 92 - 38, 212], [q * 92 + 38, 212]], trim, 8); } line(c, [[0, 110], [0, 1400]], 'rgba(0,0,0,.25)', 7); }
  if (clothes === 'shawl') { for (let i = 0; i < 14; i++) circle(c, -140 + (i % 5) * 70, 330 + (i / 5 | 0) * 90, 13, 'rgba(255,255,255,.3)'); c.beginPath(); c.moveTo(-60, 40); c.bezierCurveTo(-150, 60, -196, 100, -190, 300); c.lineTo(-30, 330); c.lineTo(0, 170); c.lineTo(30, 330); c.lineTo(190, 300); c.bezierCurveTo(196, 100, 150, 60, 60, 40); c.quadraticCurveTo(0, 104, -60, 40); c.fillStyle = trim; c.fill(); for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) line(c, [[q * (42 + i * 27), 326 - i * 5], [q * (42 + i * 27), 362 - i * 5]], trim, 9); line(c, [[q * 180, 236], [q * 24, 262]], 'rgba(255,255,255,.5)', 9); line(c, [[q * 172, 190], [q * 18, 214]], 'rgba(255,255,255,.3)', 9); } }
  if (clothes === 'raglan') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 46, 46); c.lineTo(q * 108, 270); c.lineTo(q * 118, 1400); c.lineTo(q * 178, 1400); c.lineTo(q * 178, 190); c.bezierCurveTo(q * 178, 85, q * 120, 62, q * 46, 46); c.fillStyle = trim; c.fill(); } c.beginPath(); c.moveTo(-48, 50); c.quadraticCurveTo(0, 104, 48, 50); c.strokeStyle = trim; c.lineWidth = 15; c.stroke(); for (const h of [118, 150, 182]) circle(c, 0, h, 7, trim); }
  if (clothes === 'bearpj') { for (const q of [-1, 1]) circle(c, q * 46, 152, 24, trim); circle(c, 0, 200, 66, trim); for (const q of [-1, 1]) circle(c, q * 24, 190, 8, ink); c.beginPath(); c.ellipse(0, 216, 24, 17, 0, 0, TAU); c.fillStyle = '#fff3dd'; c.fill(); circle(c, 0, 210, 8, ink); c.beginPath(); c.moveTo(-50, 48); c.quadraticCurveTo(0, 100, 50, 48); c.strokeStyle = '#fff'; c.lineWidth = 15; c.stroke(); }
  if (clothes === 'puffer') { for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-178, 150 + i * 96); c.quadraticCurveTo(0, 182 + i * 96, 178, 150 + i * 96); c.strokeStyle = 'rgba(0,0,0,.17)'; c.lineWidth = 9; c.stroke(); c.beginPath(); c.moveTo(-160, 172 + i * 96); c.quadraticCurveTo(-60, 192 + i * 96, -30, 192 + i * 96); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 10; c.stroke(); } line(c, [[0, 60], [0, 1400]], trim, 15); rrect(c, -86, 14, 172, 72, 34, trim); line(c, [[-60, 50], [60, 50]], 'rgba(0,0,0,.14)', 7); }
  if (clothes === 'towel') { for (const q of [-1, 1]) { line(c, [[q * 66, 62], [q * 84, 330]], '#fff', 54); for (const h of [270, 300]) line(c, [[q * 84 - 24, h], [q * 84 + 24, h]], trim, 9); } }
  c.restore();
  c.scale(face, 1);
  if (hair !== 'hijab') for (const q of [-1, 1]) { circle(c, q * 104, -78, 25, skin); circle(c, q * 104, -78, 12, dark); if (hair === 'updo') circle(c, q * 108, -44, 12, '#ffd95c'); }
  c.beginPath(); c.moveTo(-102, -130); c.bezierCurveTo(-104, -215, 104, -215, 102, -130); c.lineTo(100, -62); c.bezierCurveTo(98, 12, 52, 34, 0, 34); c.bezierCurveTo(-52, 34, -98, 12, -100, -62); c.fillStyle = skin; c.fill();
  if (hair === 'receding') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 112, -72); c.bezierCurveTo(q * 126, -165, q * 98, -205, q * 58, -204); c.bezierCurveTo(q * 84, -172, q * 90, -140, q * 88, -96); c.fillStyle = hairColor; c.fill(); } for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-58, -198 + i * 5); c.quadraticCurveTo(0, -222 + i * 13, 62, -196 + i * 5); c.strokeStyle = hairColor; c.lineWidth = 8; c.stroke(); } }
  if (hair === 'quiff') { c.beginPath(); c.moveTo(-108, -95); c.lineTo(-114, -165); c.bezierCurveTo(-120, -250, -20, -300, 96, -262); c.bezierCurveTo(138, -235, 122, -165, 108, -95); c.lineTo(92, -148); c.bezierCurveTo(40, -178, -40, -140, -90, -158); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'bob') { c.beginPath(); c.moveTo(-108, -70); c.bezierCurveTo(-125, -235, 125, -235, 108, -70); c.bezierCurveTo(98, -130, 70, -160, 30, -170); c.bezierCurveTo(-10, -128, -70, -120, -108, -70); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'curly') for (let i = 0; i < 7; i++) circle(c, -84 + i * 28, -178 - Math.sin(i * 0.52) * 20, 32, hairColor);
  if (hair === 'scarf') { c.beginPath(); c.moveTo(-108, -118); c.bezierCurveTo(-125, -250, 125, -250, 108, -118); c.bezierCurveTo(60, -178, -60, -178, -108, -118); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-110, -142); c.bezierCurveTo(-70, -215, 70, -215, 110, -142); c.lineTo(104, -180); c.bezierCurveTo(60, -243, -60, -243, -104, -180); c.closePath(); c.fillStyle = trim; c.fill(); for (let i = 0; i < 5; i++) circle(c, -76 + i * 38, -194 - Math.sin((i + 0.5) / 5 * Math.PI) * 14, 7, '#fff'); }
  if (hair === 'slick') { c.beginPath(); c.moveTo(-106, -84); c.bezierCurveTo(-128, -238, 128, -238, 106, -84); c.bezierCurveTo(100, -150, 58, -172, 0, -150); c.bezierCurveTo(-58, -172, -100, -150, -106, -84); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) line(c, [[i * 24, -164], [i * 27, -184]], 'rgba(255,255,255,.14)', 6); }
  if (hair === 'long') { c.beginPath(); c.moveTo(-110, -20); c.bezierCurveTo(-128, -245, 128, -245, 110, -20); c.bezierCurveTo(100, -100, 60, -170, 0, -182); c.bezierCurveTo(-60, -170, -100, -100, -110, -20); c.fillStyle = hairColor; c.fill(); }
  if (beard) { c.beginPath(); c.moveTo(-101, -78); c.bezierCurveTo(-104, 40, -50, 66, 0, 66); c.bezierCurveTo(50, 66, 104, 40, 101, -78); c.bezierCurveTo(82, -36, 52, -40, 0, -40); c.bezierCurveTo(-52, -40, -82, -36, -101, -78); c.fillStyle = beard; c.fill(); }
  if (hair === 'mop') { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, -226); c.bezierCurveTo(q * 90, -262, q * 150, -190, q * 122, -78); c.bezierCurveTo(q * 100, -92, q * 96, -118, q * 88, -132); c.bezierCurveTo(q * 58, -132, q * 18, -160, 0, -198); c.fillStyle = hairColor; c.fill(); } line(c, [[0, -222], [0, -200]], 'rgba(255,255,255,.2)', 5); }
  if (hair === 'updo') { c.beginPath(); c.moveTo(-108, -82); c.bezierCurveTo(-122, -248, 122, -248, 108, -82); c.bezierCurveTo(100, -140, 88, -168, 62, -178); c.bezierCurveTo(10, -150, -70, -150, -108, -82); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'cap') { for (const q of [-1, 1]) rrect(c, q * 98 - 13, -140, 26, 62, 10, beard || hairColor); c.beginPath(); c.moveTo(-118, -138); c.bezierCurveTo(-150, -258, 150, -258, 118, -138); c.closePath(); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.ellipse(0, -138, 128, 24, 0, 0, TAU); c.fillStyle = '#10172e'; c.fill(); circle(c, 0, -190, 24, '#ffd95c'); circle(c, 0, -190, 12, '#d99a2b'); }
  if (hair === 'hijab') { c.save(); c.beginPath(); c.rect(-170, -260, 340, 330); c.ellipse(0, -72, 88, 104, 0, 0, TAU, true); c.clip('evenodd'); c.beginPath(); c.ellipse(0, -90, 128, 150, 0, 0, TAU); c.fillStyle = hairColor; c.fill(); c.restore(); c.beginPath(); c.moveTo(-96, 0); c.quadraticCurveTo(10, 95, 118, 40); c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 9; c.stroke(); circle(c, 82, 66, 12, trim); }
  if (blush) for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 68, -42, 20, 13, 0, 0, TAU); c.fillStyle = 'rgba(235,90,90,.38)'; c.fill(); }
  if (hair === 'buns') { c.beginPath(); c.moveTo(-108, -88); c.bezierCurveTo(-122, -240, 122, -240, 108, -88); c.lineTo(94, -142); c.quadraticCurveTo(60, -128, 34, -146); c.quadraticCurveTo(0, -126, -34, -146); c.quadraticCurveTo(-60, -128, -94, -142); c.fillStyle = hairColor; c.fill(); line(c, [[0, -220], [0, -182]], 'rgba(255,255,255,.16)', 6); }
  if (hair === 'ponytail') { c.beginPath(); c.moveTo(-108, -66); c.bezierCurveTo(-126, -244, 126, -244, 108, -78); c.bezierCurveTo(96, -150, 30, -176, -34, -184); c.bezierCurveTo(-62, -160, -92, -130, -108, -66); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'helmet') { c.beginPath(); c.moveTo(-126, -72); c.bezierCurveTo(-160, -285, 160, -285, 126, -72); c.lineTo(100, -72); c.lineTo(98, -138); c.quadraticCurveTo(0, -172, -98, -138); c.lineTo(-100, -72); c.closePath(); c.fillStyle = trim; c.fill(); c.beginPath(); c.moveTo(-28, -231); c.lineTo(28, -231); c.lineTo(22, -157); c.lineTo(-22, -157); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(-106, -142); c.quadraticCurveTo(0, -180, 106, -142); c.strokeStyle = '#20303c'; c.lineWidth = 13; c.stroke(); for (const q of [-1, 1]) line(c, [[q * 110, -72], [q * 78, 4], [q * 22, 38]], '#20303c', 10); }
  if (hair === 'perm') { for (let i = 0; i < 8; i++) circle(c, -91 + i * 26, -168 - Math.sin(i / 7 * Math.PI) * 26, 29, hairColor); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-68 + i * 34, -192 - (i % 2) * 14, 13, 0.4, 3.4); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; c.stroke(); } }
  if (hair === 'spiky') { c.beginPath(); c.moveTo(-108, -92); c.lineTo(-124, -170); c.lineTo(-92, -176); c.lineTo(-96, -244); c.lineTo(-46, -212); c.lineTo(-24, -276); c.lineTo(16, -218); c.lineTo(60, -268); c.lineTo(68, -206); c.lineTo(118, -222); c.lineTo(110, -92); c.lineTo(92, -146); c.lineTo(58, -128); c.lineTo(34, -156); c.lineTo(-8, -126); c.lineTo(-38, -156); c.lineTo(-90, -140); c.closePath(); c.fillStyle = hairColor; c.lineJoin = 'round'; c.fill(); }
  if (hair === 'wavy') { c.beginPath(); c.moveTo(-110, -40); c.bezierCurveTo(-130, -246, 130, -246, 110, -40); c.bezierCurveTo(102, -104, 78, -150, 44, -178); c.bezierCurveTo(4, -140, -70, -132, -110, -40); c.fillStyle = hairColor; c.fill(); }
  if (stubble) { c.save(); c.beginPath(); c.moveTo(-100, -56); c.bezierCurveTo(-98, 12, -52, 34, 0, 34); c.bezierCurveTo(52, 34, 98, 12, 100, -56); c.bezierCurveTo(70, -34, 40, -34, 0, -34); c.bezierCurveTo(-40, -34, -70, -34, -100, -56); c.fillStyle = 'rgba(50,35,45,.24)'; c.fill(); c.restore(); }
  if (hair === 'deerstalker') { c.beginPath(); c.moveTo(-122, 6); c.bezierCurveTo(-146, -200, 146, -200, 122, 6); c.quadraticCurveTo(100, 24, 84, 0); c.lineTo(92, -128); c.quadraticCurveTo(0, -96, -92, -128); c.lineTo(-84, 0); c.quadraticCurveTo(-100, 24, -122, 6); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-124, -148); c.bezierCurveTo(-120, -300, 120, -300, 124, -148); c.closePath(); c.fillStyle = '#b07c4a'; c.fill(); c.save(); c.clip(); for (let i = -3; i < 4; i++) { line(c, [[i * 42, -300], [i * 42, -140]], 'rgba(90,45,25,.35)', 9); line(c, [[-130, -210 + i * 34], [130, -210 + i * 34]], 'rgba(255,235,190,.3)', 8); } c.restore(); c.beginPath(); c.ellipse(0, -146, 158, 26, 0, 0, TAU); c.fillStyle = '#8f5d36'; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 26, -268, 30, 15, q * 0.45, 0, TAU); c.fillStyle = '#d2453c'; c.fill(); } circle(c, 0, -264, 11, '#a8322c'); }
  if (hair === 'tufts') { for (const q of [-1, 1]) for (const [x, y, r] of [[108, -96, 30], [122, -66, 32], [112, -34, 26]]) circle(c, q * x, y, r, hairColor); for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(q * 14, -186); c.quadraticCurveTo(q * 26 + 10, -232, q * 44 + 16, -224); c.strokeStyle = hairColor; c.lineWidth = 9; c.stroke(); } }
  if (hair === 'bucket') { c.beginPath(); c.moveTo(-104, -150); c.lineTo(-82, -250); c.quadraticCurveTo(0, -274, 82, -250); c.lineTo(104, -150); c.closePath(); c.fillStyle = '#3f6fb8'; c.fill(); rrect(c, -106, -178, 212, 30, 6, '#ffd54a'); c.beginPath(); c.moveTo(-104, -156); c.lineTo(104, -156); c.quadraticCurveTo(168, -120, 160, -104); c.quadraticCurveTo(0, -152, -160, -104); c.quadraticCurveTo(-168, -120, -104, -156); c.fillStyle = '#345c9a'; c.fill(); for (const q of [-1, 1]) line(c, [[q * 106, -112], [q * 104, -58]], hairColor, 17); }
  if (hair === 'puffs') { c.beginPath(); c.moveTo(-109, -80); c.bezierCurveTo(-124, -240, 124, -240, 109, -80); c.bezierCurveTo(92, -146, 40, -166, 0, -198); c.bezierCurveTo(-40, -166, -92, -146, -109, -80); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'longwave') { c.beginPath(); c.moveTo(-114, -20); c.bezierCurveTo(-140, -246, 136, -252, 114, -20); c.bezierCurveTo(108, -90, 96, -134, 60, -164); c.bezierCurveTo(20, -120, -60, -110, -100, -98); c.closePath(); c.fillStyle = hairColor; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 44, -206, 40, 27, q * 0.1, 0, TAU); c.fillStyle = '#241c2e'; c.fill(); line(c, [[q * 60, -216], [q * 48, -200]], 'rgba(255,255,255,.55)', 7); } line(c, [[-8, -210], [8, -210]], '#241c2e', 9); }
  if (hair === 'curtain') { c.beginPath(); c.moveTo(-112, -46); c.bezierCurveTo(-134, -244, 134, -244, 112, -46); c.bezierCurveTo(108, -110, 60, -136, 0, -204); c.bezierCurveTo(-60, -136, -108, -110, -112, -46); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'pompom') { for (const q of [-1, 1]) { line(c, [[q * 108, -130], [q * 116, 10]], '#4a2f28', 34); line(c, [[q * 118, -130], [q * 130, 30]], hairColor, 26); circle(c, q * 132, 44, 27, '#fff3cf'); } line(c, [[-84, -118], [84, -118]], '#4a2f28', 30); c.beginPath(); c.moveTo(-116, -124); c.bezierCurveTo(-118, -300, 118, -300, 116, -124); c.closePath(); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 44 - 16, -206); c.lineTo(i * 44, -186); c.lineTo(i * 44 + 16, -206); c.strokeStyle = '#fff3cf'; c.lineWidth = 9; c.stroke(); } rrect(c, -124, -166, 248, 48, 22, '#fff3cf'); circle(c, 0, -270, 46, '#fff3cf'); for (let i = 0; i < 8; i++) circle(c, Math.cos(i * TAU / 8) * 40, -270 + Math.sin(i * TAU / 8) * 40, 17, '#fff3cf'); }
  if (hair === 'beanie') { c.beginPath(); c.moveTo(-114, -128); c.bezierCurveTo(-120, -286, 120, -286, 114, -128); c.closePath(); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) line(c, [[i * 38, -236 + Math.abs(i) * 14], [i * 44, -160]], 'rgba(0,0,0,.14)', 8); rrect(c, -122, -160, 244, 44, 18, '#e8604f'); }
  if (hair === 'hime') { c.beginPath(); c.moveTo(-112, -30); c.bezierCurveTo(-136, -246, 136, -246, 112, -30); c.lineTo(94, -30); c.lineTo(90, -104); c.lineTo(-90, -104); c.lineTo(-94, -30); c.closePath(); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) line(c, [[i * 34, -172], [i * 37, -112]], 'rgba(255,255,255,.13)', 7); rrect(c, 60, -168, 54, 16, 8, '#ffd95f'); rrect(c, 60, -144, 54, 16, 8, '#ff8da0'); }
  if (hair === 'buzz') { c.beginPath(); c.moveTo(-107, -84); c.bezierCurveTo(-122, -236, 122, -236, 107, -84); c.lineTo(94, -128); c.quadraticCurveTo(0, -170, -94, -128); c.closePath(); c.fillStyle = hairColor; c.fill(); for (let i = 0; i < 26; i++) circle(c, -62 + rnd(i) * 124, -180 + rnd(i, 3) * 30, 3.4, 'rgba(255,255,255,.35)'); }
  if (hair === 'firehelmet') { c.save(); c.translate(0, -26); c.beginPath(); c.moveTo(-134, -112); c.bezierCurveTo(-134, -290, 134, -290, 134, -112); c.closePath(); c.fillStyle = hairColor; c.fill(); rrect(c, -152, -128, 304, 34, 17, hairColor); rrect(c, -152, -112, 304, 12, 6, 'rgba(0,0,0,.2)'); line(c, [[0, -244], [0, -190]], 'rgba(255,255,255,.4)', 16); circle(c, 0, -164, 34, '#fff3c4'); label(c, '199', 0, -161, 36, '#c2261f', 62); for (const q of [-1, 1]) line(c, [[q * 106, -98], [q * 92, 14]], '#2b2a35', 9); c.restore(); }
  if (hair === 'cowlick') { c.beginPath(); c.moveTo(-108, -84); c.bezierCurveTo(-122, -238, 122, -238, 108, -84); c.lineTo(86, -132); c.lineTo(50, -118); c.lineTo(16, -140); c.lineTo(-26, -118); c.lineTo(-90, -134); c.closePath(); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-26, -196); c.quadraticCurveTo(-10, -270, 46, -262); c.quadraticCurveTo(10, -240, 26, -192); c.fill(); }
  if (hair === 'clawclip') { c.beginPath(); c.moveTo(-109, -40); c.bezierCurveTo(-134, -244, 132, -250, 110, -58); c.bezierCurveTo(104, -120, 84, -150, 42, -160); c.bezierCurveTo(-10, -128, -70, -130, -94, -104); c.closePath(); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(50, -196); c.quadraticCurveTo(-20, -160, -88, -168); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 9; c.stroke(); c.beginPath(); c.moveTo(100, -110); c.quadraticCurveTo(122, -50, 104, 10); c.strokeStyle = hairColor; c.lineWidth = 14; c.stroke(); for (const q of [-1, 1]) circle(c, q * 108, -34, 11, '#fff6e0'); }
  if (hair === 'undercut') { c.beginPath(); c.moveTo(-107, -70); c.bezierCurveTo(-116, -150, -104, -186, -84, -196); c.lineTo(84, -196); c.bezierCurveTo(104, -186, 116, -150, 107, -70); c.lineTo(88, -130); c.lineTo(-88, -130); c.closePath(); c.fillStyle = 'rgba(40,28,34,.55)'; c.fill(); c.beginPath(); c.moveTo(-88, -138); c.bezierCurveTo(-112, -262, 30, -292, 104, -238); c.bezierCurveTo(82, -232, 96, -190, 88, -142); c.bezierCurveTo(40, -170, -40, -172, -88, -138); c.fillStyle = hairColor; c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-66 + i * 40, -158); c.quadraticCurveTo(-40 + i * 40, -222, 24 + i * 26, -238); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 8; c.stroke(); } }
  if (hair === 'nursecap') { c.beginPath(); c.moveTo(-110, -30); c.bezierCurveTo(-132, -240, 132, -240, 110, -30); c.bezierCurveTo(104, -110, 60, -160, 0, -164); c.bezierCurveTo(-60, -160, -104, -110, -110, -30); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-78, -178); c.lineTo(-96, -262); c.quadraticCurveTo(0, -298, 96, -262); c.lineTo(78, -178); c.quadraticCurveTo(0, -212, -78, -178); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#cfdbe8'; c.lineWidth = 6; c.stroke(); rrect(c, -8, -262, 16, 48, 3, '#e5484d'); rrect(c, -24, -246, 48, 16, 3, '#e5484d'); }
  if (hair === 'afro') { c.beginPath(); c.moveTo(-108, -80); c.bezierCurveTo(-116, -200, 116, -200, 108, -80); c.quadraticCurveTo(60, -146, 0, -146); c.quadraticCurveTo(-60, -146, -108, -80); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'lowbun') { c.beginPath(); c.moveTo(-108, -70); c.bezierCurveTo(-126, -240, 126, -240, 110, -56); c.bezierCurveTo(104, -120, 60, -176, -6, -196); c.bezierCurveTo(-60, -176, -98, -124, -108, -70); c.fillStyle = hairColor; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(-6, -206); c.quadraticCurveTo(q * 78 - 4, -186, q * 100, -112); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 9; c.stroke(); circle(c, q * 106, -46, 11, '#e5b93f'); } }
  if (hair === 'tousled') { c.beginPath(); c.moveTo(-107, -92); c.bezierCurveTo(-126, -160, -122, -204, -84, -214); c.quadraticCurveTo(-74, -250, -28, -236); c.quadraticCurveTo(8, -268, 48, -238); c.quadraticCurveTo(96, -246, 104, -204); c.bezierCurveTo(128, -180, 118, -130, 107, -92); c.lineTo(94, -140); c.quadraticCurveTo(76, -158, 60, -138); c.quadraticCurveTo(40, -168, 16, -144); c.quadraticCurveTo(-8, -170, -32, -142); c.quadraticCurveTo(-56, -164, -92, -138); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'twintails') { c.beginPath(); c.moveTo(-108, -84); c.bezierCurveTo(-124, -242, 124, -242, 108, -84); c.lineTo(92, -128); c.quadraticCurveTo(0, -150, -92, -128); c.closePath(); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) line(c, [[i * 34, -178], [i * 38, -138]], 'rgba(255,255,255,.1)', 6); }
  if (hair === 'pixie') { c.beginPath(); c.moveTo(-112, -44); c.bezierCurveTo(-130, -246, 130, -250, 110, -74); c.lineTo(96, -96); c.bezierCurveTo(88, -150, 40, -176, 10, -178); c.bezierCurveTo(-30, -132, -70, -118, -92, -116); c.closePath(); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'flatcap') { for (const q of [-1, 1]) { rrect(c, q * 99 - 15, -146, 30, 78, 12, hairColor); } c.beginPath(); c.moveTo(-120, -146); c.bezierCurveTo(-150, -262, 60, -286, 128, -186); c.quadraticCurveTo(134, -160, 118, -146); c.quadraticCurveTo(0, -174, -120, -146); c.fillStyle = '#7a5a44'; c.fill(); c.beginPath(); c.moveTo(-124, -150); c.quadraticCurveTo(0, -182, 124, -150); c.quadraticCurveTo(136, -128, 100, -132); c.quadraticCurveTo(0, -152, -100, -132); c.quadraticCurveTo(-136, -128, -124, -150); c.fillStyle = '#5a4030'; c.fill(); circle(c, 6, -254, 11, '#5a4030'); for (let i = 0; i < 4; i++) line(c, [[-84 + i * 52, -176 - i % 2 * 6], [-66 + i * 44, -240 + Math.abs(i - 1.5) * 8]], 'rgba(255,235,200,.17)', 6); }
  if (hair === 'comma') { c.beginPath(); c.moveTo(-108, -96); c.bezierCurveTo(-118, -170, -112, -238, -30, -256); c.bezierCurveTo(70, -272, 136, -222, 110, -92); c.lineTo(98, -146); c.bezierCurveTo(70, -186, 26, -196, 2, -196); c.bezierCurveTo(34, -168, 26, -128, -14, -116); c.bezierCurveTo(-4, -146, -28, -170, -58, -178); c.bezierCurveTo(-84, -160, -94, -134, -96, -110); c.closePath(); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-40, -232); c.quadraticCurveTo(28, -246, 74, -206); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 9; c.stroke(); }
  if (hair === 'shortcurl') { for (let i = 0; i < 9; i++) circle(c, -96 + i * 24, -160 - Math.sin(i / 8 * Math.PI) * 44, 25, hairColor); for (let i = 0; i < 7; i++) circle(c, -72 + i * 24, -192 - Math.sin(i / 6 * Math.PI) * 28, 24, hairColor); for (const q of [-1, 1]) circle(c, q * 101, -128, 17, hairColor); }
  if (hair === 'bowl') { c.beginPath(); c.moveTo(-116, -70); c.bezierCurveTo(-134, -262, 134, -262, 116, -70); c.lineTo(94, -76); c.lineTo(92, -140); c.quadraticCurveTo(0, -122, -92, -140); c.lineTo(-94, -76); c.closePath(); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.arc(0, -120, 92, Math.PI * 1.22, Math.PI * 1.5); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 10; c.stroke(); }
  if (hair === 'sidebraid') { c.beginPath(); c.moveTo(-109, -66); c.bezierCurveTo(-126, -246, 126, -246, 109, -50); c.bezierCurveTo(100, -128, 74, -160, 52, -182); c.bezierCurveTo(10, -136, -66, -124, -109, -66); c.fillStyle = hairColor; c.fill(); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(112 - i * 5 + (i % 2) * 8, -30 + i * 38, 31 - i * 2, 25, i % 2 ? 0.5 : -0.5, 0, TAU); c.fillStyle = hairColor; c.fill(); line(c, [[96 - i * 5, -36 + i * 38], [126 - i * 5, -20 + i * 38]], 'rgba(255,255,255,.16)', 5); } rrect(c, 66, 178, 44, 18, 8, '#ff7aa8'); for (const [x, y] of [[-78, -168], [-60, -178], [-64, -156]]) circle(c, x, y, 13, '#fff'); circle(c, -67, -167, 9, '#ffc83d'); }
  if (hair === 'headband') { c.beginPath(); c.moveTo(-110, -40); c.bezierCurveTo(-130, -246, 130, -246, 110, -40); c.bezierCurveTo(104, -120, 70, -158, 0, -160); c.bezierCurveTo(-70, -158, -104, -120, -110, -40); c.fillStyle = hairColor; c.fill(); c.beginPath(); c.moveTo(-111, -128); c.bezierCurveTo(-84, -222, 84, -222, 111, -128); c.strokeStyle = '#ffd23f'; c.lineWidth = 20; c.stroke(); }
  if (hair === 'straw') { for (const q of [-1, 1]) rrect(c, q * 100 - 13, -142, 26, 62, 10, hairColor); c.beginPath(); c.ellipse(0, -148, 196, 40, 0, 0, TAU); c.fillStyle = '#d9a648'; c.fill(); c.beginPath(); c.moveTo(-104, -150); c.bezierCurveTo(-100, -290, 100, -290, 104, -150); c.quadraticCurveTo(0, -126, -104, -150); c.fillStyle = '#f0c464'; c.fill(); c.beginPath(); c.moveTo(-104, -160); c.quadraticCurveTo(0, -134, 104, -160); c.strokeStyle = '#b3402f'; c.lineWidth = 22; c.stroke(); for (let i = 0; i < 9; i++) line(c, [[-176 + i * 44, -146 + (i % 2) * 8], [-158 + i * 44, -140 + (i % 2) * 8]], 'rgba(120,75,20,.35)', 5); }
  if (wrinkles) for (const q of [-1, 1]) { line(c, [[q * 72, -84], [q * 88, -92]], 'rgba(120,60,45,.4)', 5); line(c, [[q * 72, -72], [q * 88, -70]], 'rgba(120,60,45,.4)', 5); c.beginPath(); c.moveTo(q * 46, -38); c.quadraticCurveTo(q * 62, -20, q * 54, 2); c.strokeStyle = 'rgba(120,60,45,.35)'; c.lineWidth = 5; c.stroke(); }
  if (freckles) for (const q of [-1, 1]) for (const [x, y] of [[54, -52], [68, -44], [80, -54]]) circle(c, q * x, y, 4, 'rgba(150,80,50,.6)');
  if (goatee) { c.beginPath(); c.moveTo(-30, 16); c.quadraticCurveTo(0, 4, 30, 16); c.quadraticCurveTo(24, 50, 0, 52); c.quadraticCurveTo(-24, 50, -30, 16); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'braids') { for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(q * (112 + i * 3), -22 + i * 44, 29 - i * 2, 27, q * 0.35, 0, TAU); c.fillStyle = hairColor; c.fill(); line(c, [[q * (98 + i * 3), -30 + i * 44], [q * (126 + i * 3), -14 + i * 44]], 'rgba(0,0,0,.18)', 5); } rrect(c, q * 125 - 17, 186, 34, 16, 7, '#ffcf4a'); c.beginPath(); c.moveTo(q * 125 - 14, 200); c.lineTo(q * 125 + 14, 200); c.lineTo(q * 128, 238); c.fillStyle = hairColor; c.fill(); } for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, -222); c.bezierCurveTo(q * 100, -240, q * 134, -160, q * 110, -46); c.bezierCurveTo(q * 98, -110, q * 62, -158, 0, -196); c.fillStyle = hairColor; c.fill(); } line(c, [[0, -220], [0, -198]], 'rgba(255,255,255,.22)', 5); }
  if (hair === 'topknot') { c.beginPath(); c.moveTo(-107, -98); c.bezierCurveTo(-118, -238, 118, -238, 107, -98); c.bezierCurveTo(96, -150, 60, -178, 0, -180); c.bezierCurveTo(-60, -178, -96, -150, -107, -98); c.fillStyle = hairColor; c.fill(); for (let i = -2; i < 3; i++) line(c, [[i * 34, -186 + Math.abs(i) * 7], [i * 15, -212]], 'rgba(255,255,255,.12)', 5); }
  if (hair === 'sidepart') { c.beginPath(); c.moveTo(-108, -80); c.bezierCurveTo(-126, -190, -96, -232, -52, -236); c.bezierCurveTo(40, -262, 128, -216, 110, -80); c.bezierCurveTo(104, -128, 92, -150, 74, -160); c.bezierCurveTo(20, -150, -30, -168, -56, -204); c.bezierCurveTo(-72, -160, -98, -140, -108, -80); c.fillStyle = hairColor; c.fill(); }
  if (hair === 'bald') { line(c, [[-44, -178], [-14, -186]], 'rgba(255,255,255,.4)', 11); for (const q of [-1, 1]) rrect(c, q * 101 - 12, -140, 24, 50, 10, hairColor); }
  if (hair === 'crop') { c.beginPath(); c.moveTo(-107, -105); c.bezierCurveTo(-118, -232, 118, -232, 107, -105); c.lineTo(94, -152); c.bezierCurveTo(50, -168, -50, -168, -94, -152); c.fillStyle = hairColor; c.fill(); }
  const blink = sleep ? Math.max(0.09, 1 - sleep) : mod(t + seed * 1.3, 3.4) < 0.13 ? 0.08 : 1;
  for (const q of [-1, 1]) {
    const e = q * 42, low = q < 0 ? droop : 0; c.save(); c.translate(e, -88 + low * 5); c.scale(1, blink); c.beginPath(); c.ellipse(0, 0, 21, 24, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); circle(c, 2, 2, 15, ink); circle(c, 7, -4, 5, '#fff'); c.restore();
    if (low) { c.beginPath(); c.ellipse(e, -108 + low * 8, 31, 22, 0, 0, TAU); c.fillStyle = skin; c.fill(); line(c, [[e - 25, -88 + low * 4], [e + 25, -91 + low * 4]], '#6b4038', 6); }
    const inner = mood === -2 ? 17 : mood < 0 ? -16 : 0; line(c, [[e - q * 26, -132 + inner + low * 10], [e + q * 26, -134 - inner * 0.5 + low * 12]], moustache ? hairOf(moustache, hairColor) : ink, moustache ? 14 : 10);
    if (glasses) { c.beginPath(); c.roundRect(e - 36, -121, 72, 64, 20); c.strokeStyle = '#24406b'; c.lineWidth = 8; c.stroke(); }
  }
  if (shades) { for (const q of [-1, 1]) { rrect(c, q * 45 - 40, -120, 80, 56, 20, '#17141f'); line(c, [[q * 45 - 20, -76], [q * 45 + 6, -108]], 'rgba(255,255,255,.35)', 9); } line(c, [[-104, -104], [104, -104]], '#17141f', 11); }
  if (glasses) line(c, [[-7, -92], [7, -92]], '#24406b', 8);
  c.beginPath(); c.moveTo(0, -76); c.quadraticCurveTo(20, -44, -4, -42); c.strokeStyle = 'rgba(120,55,40,.55)'; c.lineWidth = 8; c.stroke();
  if (droop) { c.beginPath(); c.moveTo(-46, 0 + 14 * droop); c.quadraticCurveTo(-4, -2, 42, -26); c.strokeStyle = '#8c3a34'; c.lineWidth = 11; c.stroke(); }
  else if (shock) { c.beginPath(); c.ellipse(0, -2, 25, 31, 0, 0, TAU); c.fillStyle = '#7a262d'; c.fill(); c.beginPath(); c.ellipse(0, 16, 16, 11, 0, 0, TAU); c.fillStyle = '#e8707a'; c.fill(); }
  else if (talk) { c.beginPath(); c.ellipse(0, -8, 23, 6 + 13 * Math.abs(Math.sin(t * 9)), 0, 0, TAU); c.fillStyle = '#7a262d'; c.fill(); }
  else if (mood > 0) { c.beginPath(); c.moveTo(-38, -20); c.quadraticCurveTo(0, 34, 38, -20); c.closePath(); c.fillStyle = '#7a262d'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-40, -22, 80, 13); c.restore(); }
  else { c.beginPath(); c.moveTo(-26, mood < 0 ? 4 : -6); c.quadraticCurveTo(0, mood < 0 ? -20 : -6, 26, mood < 0 ? 4 : -6); c.strokeStyle = '#8c3a34'; c.lineWidth = 10; c.stroke(); }
  if (moustache) { c.save(); c.translate(0, -26); c.rotate(-0.16 * droop); c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(30, -18, 50, 0, 54, 9); c.bezierCurveTo(28, 14, 12, 8, 0, 4); c.bezierCurveTo(-12, 8, -28, 14, -54, 9); c.bezierCurveTo(-50, 0, -30, -18, 0, -12); c.fillStyle = hairOf(moustache, hairColor); c.fill(); c.restore(); }
  c.restore();
}
export const DAD = { skin: '#d3946a', hair: 'receding', hairColor: '#8d8a94', clothes: 'polo', shirt: '#e6ae3c', trim: '#fff6df', moustache: true, seed: 1 };
const SON = { skin: '#e2a67a', hair: 'quiff', hairColor: '#241a30', clothes: 'hoodie', shirt: '#d64f55', trim: '#fff', seed: 2 };
const MUM = { skin: '#e6ae86', hair: 'curly', hairColor: '#4a2c2a', clothes: 'blouse', shirt: '#4f9a94', trim: '#ffe7a8', seed: 3 };
function glass(c, x, y, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-42, -62); c.lineTo(42, -62); c.lineTo(32, 62); c.lineTo(-32, 62); c.closePath(); c.fillStyle = 'rgba(220,245,255,.45)'; c.fill();
  c.beginPath(); c.moveTo(-38, -18); c.lineTo(38, -18); c.lineTo(31, 57); c.lineTo(-31, 57); c.closePath(); c.fillStyle = '#6cc4ee'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(0, 0, 0, 0); c.beginPath(); c.moveTo(-42, -62); c.lineTo(-32, 62); c.lineTo(32, 62); c.lineTo(42, -62); c.stroke(); c.restore();
}

const breakfast = (c, t) => {
  sky(c, '#ffe3a8', '#f8bb80', '#c9785f'); glow(c, 800, 420, 620, '255,255,225', 0.8);
  rrect(c, 640, 300, 330, 330, 20, '#fff7e0'); rrect(c, 660, 320, 290, 290, 10, '#9bd8f0'); circle(c, 860, 410, 46, '#ffe27a'); line(c, [[805, 320], [805, 610]], '#fff7e0', 14); line(c, [[660, 465], [950, 465]], '#fff7e0', 14);
  figure(c, 310, 850, 1.12, t, DAD); figure(c, 770, 850, 1.12, t, SON);
  c.beginPath(); c.ellipse(W / 2, 1130, 500, 115, 0, 0, TAU); c.fillStyle = '#7a4538'; c.fill(); c.beginPath(); c.ellipse(W / 2, 1115, 500, 110, 0, 0, TAU); c.fillStyle = '#a8654c'; c.fill();
  for (const x of [280, 800]) { c.beginPath(); c.arc(x, 1070, 78, 0, Math.PI); c.fillStyle = '#f5f0e6'; c.fill(); c.beginPath(); c.ellipse(x, 1070, 78, 38, 0, Math.PI, TAU); c.fillStyle = '#fff'; c.fill(); steam(c, x, 1010, t, 0.5); }
  glass(c, 450, 1060); glass(c, 630, 1060);
};

// The glass slips from the hand, falls and breaks at 1.1 seconds.
const dropGlass = (c, t) => {
  sky(c, '#3a3560', '#7a4a6a', '#d0785a'); glow(c, 640, 560, 560, '255,220,170', 0.4);
  const k = clamp((t - 0.45) / 0.65), hit = t - 1.1, x = 560, y = lerp(520, 1060, k * k);
  line(c, [[-60, 300], [250, 420], [430, 470]], DAD.shirt, 150); line(c, [[380, 455], [500, 490]], DAD.skin, 92);
  const open = clamp((t - 0.35) / 0.2); for (let i = 0; i < 4; i++) line(c, [[505, 462 + i * 26], [585 + 20 * open, 440 + i * (30 + 13 * open)]], DAD.skin, 27);
  c.fillStyle = '#5b3347'; c.fillRect(0, 1120, W, 800); c.fillStyle = '#6d3f50'; c.fillRect(0, 1120, W, 16);
  if (hit < 0) { c.save(); c.translate(x, y); c.rotate(k * 1.9); glass(c, 0, 0, 1.25); c.restore(); return; }
  c.save(); c.beginPath(); c.ellipse(x, 1140, 330 * easeOut(hit / 0.5), 44 * easeOut(hit / 0.5), 0, 0, TAU); c.fillStyle = 'rgba(120,205,240,.75)'; c.fill(); c.restore();
  for (let i = 0; i < 18; i++) {
    const a = -Math.PI * (0.08 + 0.84 * rnd(i)), v = 520 + rnd(i + 40) * 520, h = Math.min(hit, 0.95), px = x + Math.cos(a) * v * h, py = Math.min(1138 + (i % 4) * 9, 1100 + Math.sin(a) * v * h + 1150 * h * h), s = 17 + rnd(i + 9) * 24;
    c.save(); c.translate(px, py); c.rotate(i + h * 7); c.beginPath(); c.moveTo(-s, s * 0.7); c.lineTo(s * 0.2, -s); c.lineTo(s, s * 0.5); c.closePath(); c.fillStyle = i % 3 ? 'rgba(225,246,255,.9)' : '#7ccdf0'; c.fill(); c.restore();
  }
};

const dadTired = (c, t) => {
  sky(c, '#2d3560', '#5b4a78', '#b56a68'); glow(c, W / 2, 620, 620, '255,200,170', 0.35);
  c.save(); c.translate(W / 2, 1000); c.rotate(-0.07 + Math.sin(t * 1.2) * 0.02); figure(c, 0, -190, 1.7, t, { ...DAD, droop: 0.7 }); c.restore();
};
const sonWorried = (c, t) => {
  sky(c, '#1f2a55', '#3f4a86', '#b06a6a'); glow(c, W / 2, 620, 620, '255,225,180', 0.4); figure(c, W / 2, 810, 1.7, t, { ...SON, mood: -1 });
  const k = easeBack((t - 0.5) / 0.4); c.save(); c.translate(835, 520); c.scale(k, k); circle(c, 0, 0, 92, '#ffd84d'); label(c, '!', 0, 6, 150, '#3a2a10'); c.restore();
};

// The three checks: smile, raise both arms, speak.
function badge(c, n, t) { const k = easeBack((t - 0.1) / 0.4); c.save(); c.translate(150, 500); c.scale(k, k); circle(c, 0, 0, 84, '#ffc83d'); label(c, String(n), 0, 5, 112, '#3a2a10'); c.restore(); }
const checkSmile = (c, t, p) => {
  sky(c, '#1c4f63', '#2f8a8a', '#f0b27a'); glow(c, W / 2, 620, 600, '255,250,215', 0.5); const d = easeOut((p - 0.62) / 0.1);
  figure(c, W / 2, 850, 1.95, t, { ...DAD, droop: d || 0, mood: 1 }); badge(c, 1, t);
  if (d > 0.05) { c.save(); c.globalAlpha = clamp(d); const s = 1 + 0.06 * Math.sin(t * 7); c.beginPath(); c.arc(W / 2 - 55, 812, 78 * s, 0, TAU); c.strokeStyle = '#ff4b4b'; c.lineWidth = 14; c.stroke(); c.restore(); }
};
const checkArms = (c, t, p) => {
  sky(c, '#2b3a78', '#5667b5', '#f0a884'); glow(c, W / 2, 620, 600, '255,250,215', 0.45); const f = easeOut((p - 0.58) / 0.28), up = easeOut(t / 0.7), y = 800, wob = Math.sin(t * 9) * 5;
  figure(c, W / 2, y, 1.4, t, { ...DAD, droop: 0.8 });
  for (const q of [-1, 1]) { const bad = q < 0, h = lerp(1190, 760, up), hy = bad ? lerp(h, 1130, f) + wob : h, hx = W / 2 + q * (bad ? lerp(410, 330, f) : 410); line(c, [[W / 2 + q * 165, 950], [W / 2 + q * 290, (950 + hy) / 2 + 25], [hx, hy]], '#c98f27', 88); circle(c, hx, hy - 12, 50, DAD.skin); for (let i = -1; i < 2; i++) line(c, [[hx + i * 24, hy - 38], [hx + i * 28, hy - 92]], DAD.skin, 21); }
  badge(c, 2, t); if (f > 0.05) { const b = Math.sin(t * 6) * 14; c.globalAlpha = clamp(f); line(c, [[92, 720 + b], [92, 930 + b]], '#ff4b4b', 24); line(c, [[42, 875 + b], [92, 935 + b], [142, 875 + b]], '#ff4b4b', 24); c.globalAlpha = 1; }
};
const checkSpeech = (c, t, p) => {
  sky(c, '#4a2a68', '#8a4a86', '#f0a07a'); glow(c, 400, 700, 600, '255,235,215', 0.4); figure(c, 400, 900, 1.65, t, { ...DAD, droop: p > 0.68 ? 0.8 + 0.2 * Math.sin(t * 8) : 0.6 }); badge(c, 3, t);
  const k = easeBack((p - 0.68) / 0.05); if (k > 0) { c.save(); c.translate(790, 610); c.scale(k, k); rrect(c, -215, -125, 430, 250, 70, '#fff'); c.beginPath(); c.moveTo(-150, 95); c.lineTo(-215, 195); c.lineTo(-60, 120); c.fillStyle = '#fff'; c.fill(); const pts = []; for (let i = 0; i <= 60; i++) pts.push([-150 + i * 5, Math.sin(i * 0.75 + t * 7) * (20 + 28 * rnd(i >> 2))]); line(c, pts, '#d6293e', 15); c.restore(); }
};

const allGone = (c, t) => {
  sky(c, '#ffd79a', '#f2a27c', '#a55a78'); glow(c, W / 2, 620, 640, '255,250,210', 0.65); figure(c, W / 2, 810, 1.7, t, { ...DAD, talk: mod(t, 2.4) < 1.6 && t > 3 });
  const w = Math.sin(t * 5) * 45; line(c, [[765, 1130], [880, 960], [885 + w, 770]], '#c98f27', 92); circle(c, 885 + w, 735, 55, DAD.skin); for (let i = -1; i < 3; i++) line(c, [[870 + w + i * 24, 705], [866 + w + i * 32, 640]], DAD.skin, 22);
};

const ambulance = (c, t) => {
  sky(c, '#10183f', '#2a3a78', '#7a5a8a'); for (let i = 0; i < 8; i++) { const x = mod(i * 190 - t * 90, 1500) - 200, h = 260 + rnd(i) * 300; rrect(c, x, 960 - h, 165, h + 20, 8, '#1a2350'); for (let j = 0; j < 8; j++) if (rnd(i * 9 + j) > 0.45) { c.fillStyle = '#ffd98a'; c.fillRect(x + 28 + (j % 2) * 68, 985 - h + (j >> 1) * 62, 36, 34); } }
  c.fillStyle = '#252a44'; c.fillRect(0, 975, W, 950); for (let i = 0; i < 6; i++) rrect(c, mod(i * 260 - t * 900, 1560) - 250, 1115, 150, 16, 8, '#f5e6b0');
  const b = Math.sin(t * 22) * 4, on = mod(t, 0.7) < 0.35; c.save(); c.translate(W / 2, 800 + b); glow(c, 40, -250, 330, on ? '255,60,60' : '80,140,255', 0.75);
  rrect(c, -20, -262, 120, 50, 16, on ? '#ff5050' : '#5a94ff'); rrect(c, -400, -215, 560, 390, 34, '#fff'); c.beginPath(); c.moveTo(150, -130); c.lineTo(285, -130); c.quadraticCurveTo(330, -120, 370, 5); c.lineTo(420, 40); c.lineTo(420, 175); c.lineTo(150, 175); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.moveTo(190, -92); c.lineTo(278, -92); c.lineTo(325, 12); c.lineTo(190, 12); c.fillStyle = '#7cc4e8'; c.fill(); c.fillStyle = '#e8463f'; c.fillRect(-400, 65, 820, 42); rrect(c, -158, -170, 56, 180, 8, '#e8463f'); rrect(c, -220, -108, 180, 56, 8, '#e8463f'); circle(c, 408, 85, 17, '#ffe27a');
  for (const x of [-245, 270]) { circle(c, x, 180, 78, '#15182c'); circle(c, x, 180, 36, '#b9c0d8'); line(c, [[x, 180], [x + Math.cos(t * 16) * 34, 180 + Math.sin(t * 16) * 34]], '#5d6480', 9); } c.restore();
};

const doctor = (c, t) => {
  sky(c, '#bfe8ea', '#8cc9d2', '#5b8fae'); rrect(c, 90, 330, 330, 260, 16, '#f7fdff'); line(c, [[120, 470], [190, 470], [215, 400], [250, 540], [280, 470], [390, 470]], '#e8463f', 11); glow(c, W / 2, 620, 600, '255,255,255', 0.55);
  const x = 600; figure(c, x, 830, 1.62, t, { skin: '#f0bd96', hair: 'bob', hairColor: '#5a2f2a', clothes: 'coat', shirt: '#fff', trim: '#3fa7a0', glasses: true, talk: true }); line(c, [[x - 78, 895], [x - 70, 1050], [x, 1105], [x + 70, 1050], [x + 78, 895]], '#38506e', 15); circle(c, x, 1112, 34, '#b9c8d8'); circle(c, x, 1112, 20, '#7d90a8'); rrect(c, x + 95, 1055, 95, 60, 8, '#e8463f');
};

// Everyone tries the three checks together.
const together = (c, t) => {
  sky(c, '#5b3f9a', '#c0609a', '#ffb27a'); glow(c, W / 2, 640, 700, '255,240,200', 0.6); for (let i = 0; i < 16; i++) { const y = mod(rnd(i) * 1100 + t * 60, 1100) + 180; circle(c, 60 + rnd(i + 20) * 960, y, 7 + rnd(i + 5) * 8, ['#ffe27a', '#8ff0d8', '#fff'][i % 3]); }
  const up = 0.5 + 0.5 * Math.sin(t * 2.2 - 1.2);
  for (const [x, k, who] of [[215, 0.92, MUM], [865, 0.92, SON], [540, 1.05, DAD]]) {
    for (const q of [-1, 1]) { const hx = x + q * 195 * k, hy = lerp(1150, 690, up) + (k > 1 ? -20 : 0); line(c, [[x + q * 130 * k, 975], [hx, hy + 60]], who.shirt, 62 * k); circle(c, hx, hy, 37 * k, who.skin); for (let i = -1; i < 2; i++) line(c, [[hx + i * 17, hy - 22], [hx + i * 20, hy - 58]], who.skin, 14); }
    figure(c, x, 860, k, t, who);
  }
};

// The loan story: a papaya salad seller, a loan shark, a lawyer and an officer.
export const FON = { skin: '#c98a5e', hair: 'scarf', hairColor: '#2a1a1c', clothes: 'apron', shirt: '#f0ece2', trim: '#e2574c', face: 0.94, seed: 1 };
export const LENDER = { skin: '#dba277', hair: 'slick', hairColor: '#16131c', clothes: 'floral', shirt: '#3b2a5e', trim: '#e8557a', shades: true, moustache: true, face: 1.12, seed: 2 };
const LAWYER = { skin: '#efbd98', hair: 'long', hairColor: '#3a2220', clothes: 'suit', shirt: '#2f4f7f', trim: '#fff', face: 0.92, seed: 3 };
const OFFICER = { skin: '#d79b6f', hair: 'crop', hairColor: '#1f1a22', clothes: 'uniform', shirt: '#b59a62', trim: '#cdb47c', seed: 4 };
function banknote(c, x, y, k, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -95, -48, 190, 96, 10, '#9aa7b8'); rrect(c, -85, -39, 170, 78, 6, '#c9d2de'); circle(c, 38, 0, 27, '#8593a8'); label(c, '1,000', -36, 2, 38, '#46546a', 90); c.restore(); }
function stallFront(c, t) {
  c.fillStyle = '#8a5230'; c.fillRect(60, 1010, 960, 60); c.fillStyle = '#a86a3f'; c.fillRect(60, 1000, 960, 26); c.fillStyle = '#c98148'; c.fillRect(90, 1070, 900, 850); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(90,45,20,.18)'; c.fillRect(90 + i * 150, 1070, 8, 850); }
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(45 + i * 110, 330); c.lineTo(155 + i * 110, 330); c.lineTo(155 + i * 110, 430); c.arc(100 + i * 110, 430, 55, 0, Math.PI); c.fillStyle = i % 2 ? '#fff4dc' : '#e2574c'; c.fill(); }
  for (const [x, a] of [[790, 0.2], [880, -0.25], [835, 0.05]]) { c.save(); c.translate(x, x === 835 ? 925 : 970); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 66, 38, 0, 0, TAU); c.fillStyle = '#5da04c'; c.fill(); c.beginPath(); c.ellipse(-8, -10, 42, 13, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.restore(); }
  for (let i = 0; i < 6; i++) circle(c, 160 + (i % 3) * 52 + (i > 2 ? 26 : 0), i > 2 ? 940 : 980, 27, '#e5483d');
}
const stall = (c, t) => {
  sky(c, '#8fd6e8', '#ffe2a6', '#f3a66a'); glow(c, 780, 480, 520, '255,250,210', 0.7); hills(c, 900, 40, '#9cc98a', 2, 0);
  c.fillStyle = '#7a4a2c'; c.fillRect(75, 380, 26, 640); c.fillRect(979, 380, 26, 640); figure(c, W / 2, 800, 1.2, t, FON); stallFront(c, t);
  const h = Math.abs(Math.sin(t * 5)) * 75; line(c, [[600, 800 - h], [560, 960 - h]], '#7a4a2c', 34); line(c, [[680, 960], [600, 790 - h]], FON.shirt, 62); circle(c, 602, 795 - h, 36, FON.skin);
  c.beginPath(); c.moveTo(455, 905); c.lineTo(665, 905); c.lineTo(630, 1040); c.lineTo(490, 1040); c.fillStyle = '#7d5a45'; c.fill(); c.beginPath(); c.ellipse(560, 905, 105, 26, 0, 0, TAU); c.fillStyle = '#5c3f30'; c.fill(); if (h < 18) for (let i = 0; i < 5; i++) line(c, [[520 + i * 20, 890], [500 + i * 30, 850]], '#a9d977', 8);
};
const lender = (c, t) => {
  sky(c, '#2b1b4a', '#7a2f62', '#f08a5a'); glow(c, W / 2, 600, 620, '255,200,120', 0.45); figure(c, 480, 830, 1.6, t, { ...LENDER, talk: mod(t, 1.9) < 1.2 && t > 2.4 });
  const k = easeOut(t / 0.7), y = lerp(1300, 900, k); for (let i = 0; i < 5; i++) banknote(c, 800 + i * 12, y - 95 + i * 4, 1.35, -0.55 + i * 0.24); line(c, [[720, 1130], [880, 1180], [815, y + 45]], LENDER.shirt, 105); circle(c, 815, y + 25, 58, LENDER.skin); for (let i = 0; i < 4; i++) line(c, [[780 + i * 24, y], [782 + i * 24, y - 42]], LENDER.skin, 24);
};
const lenderNight = (c, t) => {
  sky(c, '#05071a', '#151a3d', '#2c2146'); stars(c, t, 40, 6, 500); moonDisc(c, 850, 380, 70, t, 2); glow(c, W / 2, 700, 560, '255,70,60', 0.3);
  figure(c, W / 2, 830, 1.75, t, { ...LENDER, mood: -2, talk: t > 3 && mod(t, 1.6) < 1.1 }); const b = Math.max(0, Math.sin(t * 9)) * (mod(t, 2.4) < 1 ? 55 : 0); line(c, [[840, 1220], [930, 1060], [900, 850 - b]], LENDER.shirt, 115); rrect(c, 832, 745 - b, 136, 118, 42, LENDER.skin); for (let i = 1; i < 4; i++) line(c, [[832 + i * 34, 752 - b], [832 + i * 34, 805 - b]], 'rgba(90,40,25,.35)', 6);
};
const fonWorried = (c, t) => {
  sky(c, '#141a3a', '#2c3566', '#5a4a78'); rrect(c, 640, 330, 340, 380, 14, '#0c1130'); circle(c, 860, 440, 40, '#f5e9b8'); line(c, [[810, 330], [810, 710]], '#59618e', 14); line(c, [[640, 520], [980, 520]], '#59618e', 14); glow(c, 400, 760, 520, '255,210,150', 0.35);
  c.save(); c.translate(440, 900); c.rotate(-0.06); figure(c, 0, 0, 1.6, t, { ...FON, mood: -1 }); c.restore(); const k = mod(t * 0.45, 1); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(372, 795 + k * 100, 11, 18, 0, 0, TAU); c.fillStyle = '#9be2ff'; c.fill(); c.globalAlpha = 1;
};
const lawyer = (c, t) => {
  sky(c, '#e9d9b8', '#d3b083', '#8a6a5a'); for (let r = 0; r < 4; r++) { c.fillStyle = '#7d5238'; c.fillRect(40, 520 + r * 190, 1000, 20); for (let i = 0; i < 17; i++) { const h = 105 + rnd(i + r * 20) * 55; c.fillStyle = ['#a8453d', '#2f6b6a', '#c99a3d', '#4a4f86', '#7a4a6a'][(i * 3 + r) % 5]; c.fillRect(56 + i * 58, 520 + r * 190 - h, 46, h); } }
  c.fillStyle = 'rgba(60,35,30,.35)'; c.fillRect(0, 0, W, H); glow(c, W / 2, 640, 560, '255,240,200', 0.6); figure(c, W / 2, 830, 1.65, t, { ...LAWYER, talk: mod(t, 2.2) < 1.6 });
};
const support = (c, t) => {
  sky(c, '#ff9f7a', '#ffc98a', '#fff0c0'); glow(c, W / 2, 560, 720, '255,255,230', 0.8); for (let i = 0; i < 12; i++) { c.save(); c.translate(W / 2, 620); c.rotate((i / 12) * TAU + t * 0.1); c.beginPath(); c.moveTo(0, 0); c.lineTo(-70, -1300); c.lineTo(70, -1300); c.fillStyle = 'rgba(255,255,255,.13)'; c.fill(); c.restore(); }
  figure(c, 345, 860, 1.3, t, FON); figure(c, 755, 860, 1.3, t, LAWYER);
};
const office = (c, t) => {
  sky(c, '#cfe6ea', '#a9cdd4', '#6d93a8'); rrect(c, 330, 300, 420, 130, 14, '#2f4f7f'); label(c, 'ศูนย์ดำรงธรรม', W / 2, 370, 62, '#fff', 380); glow(c, W / 2, 640, 600, '255,255,240', 0.5);
  figure(c, W / 2, 740, 0.92, t, { ...OFFICER, talk: mod(t, 2) < 1.4 }); figure(c, 215, 860, 1.0, t, { ...FON, mood: 0 }); figure(c, 865, 860, 1.0, t, { ...LENDER, mood: -1 });
  c.beginPath(); c.moveTo(130, 1080); c.lineTo(950, 1080); c.lineTo(1060, 1200); c.lineTo(20, 1200); c.fillStyle = '#a8703f'; c.fill(); c.fillStyle = '#7d4f2c'; c.fillRect(20, 1200, 1040, 720); for (const [x, a] of [[500, -0.1], [590, 0.12]]) { c.save(); c.translate(x, 1135); c.rotate(a); rrect(c, -62, -34, 124, 68, 5, '#fff'); for (let i = 0; i < 3; i++) rrect(c, -46, -20 + i * 16, 92 - i * 18, 6, 3, '#9aa7b8'); c.restore(); }
};
// Big text: "borrowed|paid". The paid amount counts up while daily payments are ticked off.
const ledger = (c, t, p, text) => {
  const [owed, paid] = (text || '10,000|18,000').split('|').map((s) => s.trim()), total = Number(paid.replace(/\D/g, '')) || 0, k = clamp((p - 0.12) / 0.55);
  sky(c, '#3a1430', '#7a2743', '#d9694f'); c.save(); c.translate(W / 2, 690); c.rotate(-0.025); rrect(c, -415, -440, 850, 900, 26, 'rgba(0,0,0,.3)'); rrect(c, -430, -455, 860, 900, 26, '#fffaf0'); for (let i = 0; i < 9; i++) circle(c, -380 + i * 95, -455, 15, '#5b3347');
  label(c, 'หนี้ที่ยืมมา', 0, -375, 58, '#6b5a66', 780, 400); label(c, `${owed} บาท`, 0, -285, 118, '#2b2450', 780);
  for (let i = 0; i < 30; i++) { const x = -337 + (i % 10) * 75, y = -165 + Math.floor(i / 10) * 72; rrect(c, x - 30, y - 28, 60, 56, 10, '#eee3d3'); if (i / 30 < k) line(c, [[x - 15, y], [x - 4, y + 13], [x + 17, y - 14]], '#e5384d', 9); }
  label(c, 'จ่ายไปแล้ว', 0, 100, 58, '#6b5a66', 780, 400); label(c, `${Math.round((total * k) / 200) * 200 ? (Math.round((total * k) / 200) * 200).toLocaleString('en-US') : 0} บาท`, 0, 200, 132, '#d6293e', 780);
  const s = easeBack((p - 0.74) / 0.05); if (s > 0) { c.save(); c.translate(0, 345); c.rotate(-0.05); c.scale(s, s); rrect(c, -355, -58, 710, 116, 18, '#d6293e'); label(c, `ยังเป็นหนี้ ${owed}`, 0, 4, 80, '#fff', 660); c.restore(); } c.restore();
};
// Big text: "his amount|legal amount", both per day.
const compare = (c, t, p, text) => {
  const [a, b] = (text || '200|4').split('|').map((s) => s.trim()), big = easeOut((p - 0.08) / 0.3) * 560, small = Math.max(14, big * (Number(b) / Number(a)));
  sky(c, '#123047', '#1f5a6b', '#58a08c'); label(c, 'ดอกเบี้ยต่อวัน', W / 2, 270, 96, '#ffe14a', 900); line(c, [[90, 1080], [990, 1080]], '#fff', 10);
  rrect(c, 175, 1075 - big, 290, big, 18, '#e5384d'); label(c, `${a} บาท`, 320, 1025 - big, 88, '#fff', 330); label(c, 'ที่เขาเก็บ', 320, 1140, 62, '#ffc3c3', 340);
  rrect(c, 615, 1075 - small, 290, small, 6, '#5fe0a0'); label(c, `${b} บาท`, 760, 1005 - small, 88, '#fff', 330); label(c, 'ตามกฎหมาย', 760, 1140, 62, '#bff5d8', 360);
};

// The resignation letter story: an office worker, a manager, a security guard and a labour officer.
export const KONG = { skin: '#eab58c', hair: 'mop', hairColor: '#3b2418', clothes: 'tie', shirt: '#7fb4d9', trim: '#f08a3c', glasses: true, face: 1.08, seed: 1 };
export const BOSS = { skin: '#f3c7a2', hair: 'updo', hairColor: '#6b2436', clothes: 'blazer', shirt: '#7a3f8f', trim: '#fbe3ef', face: 0.93, seed: 2 };
const GUARD = { skin: '#b97c54', hair: 'cap', hairColor: '#24305c', beard: '#eceaf0', moustache: false, clothes: 'uniform', shirt: '#3c4f86', trim: '#5a6fa8', seed: 3 };
const INSPECTOR = { skin: '#dfa57b', hair: 'hijab', hairColor: '#3fa394', clothes: 'blouse', shirt: '#f4efe4', trim: '#e8b04a', seed: 4 };
function letter2(c, x, y, k, a, signed) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -282, -372, 580, 770, 16, 'rgba(0,0,0,.28)'); rrect(c, -290, -385, 580, 770, 16, '#fffdf6'); label(c, 'ใบลาออก', 0, -300, 104, '#d6293e', 480);
  for (let i = 0; i < 6; i++) rrect(c, -220, -205 + i * 54, i % 3 === 2 ? 290 : 440, 16, 8, '#d9d3c7'); label(c, 'ลงชื่อ', -160, 262, 54, '#5b5468', 160); line(c, [[-70, 285], [220, 285]], '#5b5468', 6);
  if (signed) line(c, [[-50, 262], [-20, 215], [0, 275], [35, 230], [60, 270], [120, 235]], '#2a4bb0', 9); c.restore();
}
const signPaper = (c, t) => {
  sky(c, '#2a1236', '#6a2247', '#c8563f'); glow(c, W / 2, 740, 640, '255,210,150', 0.35); letter2(c, 500, 760, 1, -0.03);
  const y = 960 + Math.sin(t * 1.3) * 28, sh = Math.sin(t * 31) * 5; c.save(); c.translate(690 + sh, y); line(c, [[0, 0], [150, -190]], '#22315f', 34); line(c, [[0, 0], [22, -28]], '#ffd95c', 26); line(c, [[95, 60], [330, 330], [480, 620]], KONG.shirt, 150); line(c, [[80, -20], [150, 90]], KONG.skin, 100); for (let i = 0; i < 4; i++) line(c, [[52 + i * 22, -72 + i * 26], [118 + i * 18, -44 + i * 32]], KONG.skin, 32); c.restore();
};
const desk = (c, t) => {
  sky(c, '#d7eef2', '#b9d9df', '#7fa9b8'); for (let i = 0; i < 3; i++) { rrect(c, 70 + i * 330, 330, 280, 330, 12, '#fff'); rrect(c, 86 + i * 330, 346, 248, 298, 6, '#a8dcf0'); cloud(c, 210 + i * 330 + Math.sin(t * 0.4 + i) * 30, 470 + i * 25, 0.3, '#fff'); }
  figure(c, 430, 830, 1.35, t, KONG); c.fillStyle = '#b98a5c'; c.fillRect(0, 1090, W, 50); c.fillStyle = '#92683f'; c.fillRect(0, 1140, W, 780);
  rrect(c, 640, 790, 340, 230, 18, '#2a2f45'); rrect(c, 656, 806, 308, 198, 8, '#3f6fa8'); for (let i = 0; i < 5; i++) rrect(c, 680, 830 + i * 32, 90 + mod(rnd(i) * 200 + t * 60, 160), 14, 6, 'rgba(255,255,255,.75)'); rrect(c, 785, 1020, 50, 60, 4, '#2a2f45'); rrect(c, 725, 1072, 170, 20, 8, '#2a2f45');
  rrect(c, 120, 1010, 74, 82, 10, '#e8604f'); c.beginPath(); c.arc(116, 1050, 24, 0, TAU); c.strokeStyle = '#e8604f'; c.lineWidth = 11; c.stroke(); steam(c, 158, 985, t, 0.35);
};
const manager = (c, t) => {
  sky(c, '#e8dcec', '#b79ac4', '#6a4a7a'); rrect(c, 90, 340, 250, 330, 10, '#8a6a9a'); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#d8c8e0' : '#c4b0d0'; c.fillRect(100, 350 + i * 39, 230, 39); } glow(c, W / 2, 620, 560, '255,245,255', 0.5);
  figure(c, 590, 800, 1.5, t, { ...BOSS, mood: 0, talk: mod(t, 2.3) < 1.7 }); c.fillStyle = '#7d4f3c'; c.fillRect(0, 1105, W, 40); c.fillStyle = '#5f3a2c'; c.fillRect(0, 1145, W, 780); letter2(c, 250, 1010, 0.36, -0.14); line(c, [[380, 1090], [470, 1060]], '#22315f', 18);
};
const kongNervous = (c, t) => {
  sky(c, '#33285a', '#6b3f78', '#c06a6a'); glow(c, W / 2, 620, 600, '255,215,190', 0.4); figure(c, W / 2, 830, 1.65, t, { ...KONG, mood: -1 });
  for (const [x, o] of [[330, 0], [752, 0.5]]) { const k = mod(t * 0.6 + o, 1); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x, 610 + k * 150, 13, 22, 0, 0, TAU); c.fillStyle = '#9be2ff'; c.fill(); c.globalAlpha = 1; }
};
const kongAsk = (c, t) => {
  sky(c, '#4a3468', '#8a5a8e', '#e0a58a'); glow(c, 460, 620, 600, '255,225,200', 0.45); figure(c, 470, 830, 1.6, t, { ...KONG, mood: -1, talk: t > 1.6 && mod(t, 1.9) < 1.4 }); const k = easeBack((t - 1.5) / 0.4); if (k > 0) { c.save(); c.translate(860, 560); c.rotate(0.1 * Math.sin(t * 2)); c.scale(k, k); circle(c, 0, 0, 105, '#fff'); label(c, '?', 0, 8, 170, '#7a3f8f'); c.restore(); }
};
const kongFirm = (c, t) => {
  sky(c, '#124a5a', '#2a8a86', '#f2c27a'); glow(c, W / 2, 620, 620, '255,245,205', 0.55); figure(c, W / 2, 830, 1.65, t, { ...KONG, mood: 1, talk: mod(t, 2.1) < 1.5 && t > 2.2 });
};
const guard = (c, t) => {
  sky(c, '#1a2048', '#4a3f7a', '#e88a5f'); for (let i = 0; i < 5; i++) { c.fillStyle = '#141a3a'; c.fillRect(60 + i * 220, 420 + rnd(i) * 160, 180, 900); for (let j = 0; j < 12; j++) if (rnd(i * 13 + j) > 0.5) { c.fillStyle = '#ffd98a'; c.fillRect(85 + i * 220 + (j % 3) * 48, 620 + (j >> 2) * 70, 28, 34); } }
  glow(c, 470, 640, 560, '255,215,150', 0.5); figure(c, 470, 830, 1.6, t, { ...GUARD, mood: 0, talk: mod(t, 2.2) < 1.5 && t > 2.6 }); rrect(c, 830, 880, 40, 700, 8, '#c9ccd8'); c.save(); c.translate(850, 900); c.rotate(-1.05 + 0.05 * Math.sin(t)); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e5384d'; c.fillRect(i * 70, -20, 70, 40); } c.restore();
};
const inspector = (c, t) => {
  sky(c, '#cfeee6', '#8fcfc2', '#4a8f8a'); rrect(c, 150, 235, 780, 140, 18, '#2f7a70'); label(c, 'พนักงานตรวจแรงงาน', W / 2, 308, 84, '#fff', 720); glow(c, W / 2, 660, 600, '255,255,240', 0.5); figure(c, W / 2, 840, 1.55, t, { ...INSPECTOR, talk: mod(t, 2.2) < 1.6 && t > 2.5 });
};
const thanks = (c, t) => {
  sky(c, '#ffb98a', '#ffd9a0', '#fff3cf'); glow(c, W / 2, 560, 720, '255,255,230', 0.8); for (let i = 0; i < 18; i++) { const y = mod(rnd(i) * 1500 + t * 130, 1500) - 60; c.save(); c.translate(60 + rnd(i + 30) * 960, y); c.rotate(t * 2 + i); rrect(c, -11, -7, 22, 14, 3, ['#e8604f', '#3fa394', '#7a3f8f', '#f2b544'][i % 4]); c.restore(); }
  figure(c, 340, 860, 1.3, t, GUARD); figure(c, 755, 860, 1.3, t, KONG);
};
// Big text: "left title|left amount|right title|right amount".
const versus = (c, t, p, text) => {
  const [a, x, b, y] = (text || 'ลาออกเอง|0|ถูกเลิกจ้าง|120,000').split('|').map((s) => s.trim()); sky(c, '#1e2350', '#3a3f86', '#7a5a9a');
  for (const [q, title, sum, fill, tone, at] of [[-1, a, x, '#fff', '#d6293e', 0.05], [1, b, y, '#fff', '#1f9d62', 0.35]]) { const k = easeBack((p - at) / 0.07); if (k <= 0) continue; c.save(); c.translate(W / 2 + q * 245, 690); c.scale(k, k); c.rotate(q * 0.02); rrect(c, -218, -370, 436, 740, 36, fill); rrect(c, -218, -370, 436, 170, 36, tone); c.fillStyle = tone; c.fillRect(-218, -260, 436, 60); label(c, title, 0, -282, 76, '#fff', 390); label(c, sum, 0, 10, 160, tone, 385); label(c, 'บาท', 0, 135, 72, '#5b5468'); if (q < 0) { line(c, [[-45, 225], [45, 315]], tone, 24); line(c, [[45, 225], [-45, 315]], tone, 24); } else line(c, [[-55, 270], [-15, 312], [65, 225]], tone, 24); c.restore(); }
};
// Big text: "title|years=days|years=days..."; rows appear one by one.
const rates = (c, t, p, text) => {
  const [title, ...rows] = (text || 'ค่าชดเชย|ครบ 1 ปี=90 วัน').split('|').map((s) => s.trim()); sky(c, '#0f4a48', '#1f7a6e', '#e0a85a'); rrect(c, 75, 225, 930, 900, 40, '#fffaf0'); rrect(c, 75, 225, 930, 165, 40, '#1f7a6e'); c.fillStyle = '#1f7a6e'; c.fillRect(75, 330, 930, 60); label(c, title, W / 2, 310, 84, '#fff', 850); const gap = 720 / rows.length;
  rows.forEach((r, i) => { const [l, v] = r.split('='), k = clamp((p - 0.04 - i * (0.78 / rows.length)) / 0.05); if (!k) return; const y = 400 + gap * (i + 0.5); c.globalAlpha = k; if (i % 2) { c.fillStyle = '#f1e6d2'; c.fillRect(75, y - gap / 2, 930, gap); } label(c, l, 330 - 40 * (1 - k), y + 4, 68, '#2b2450', 430); label(c, v || '', 780, y + 4, 86, '#d6293e', 380); c.globalAlpha = 1; });
};

// The choking story: a little girl, her mum, a delivery rider and a noodle shop owner.
export const FANG = { skin: '#f6c9a0', hair: 'buns', hairColor: '#4a2c20', clothes: 'dungaree', shirt: '#ffe9a8', trim: '#ee6f8e', kid: true, blush: true, seed: 1 };
export const RIDER = { skin: '#c98d62', hair: 'helmet', hairColor: '#1d1a22', clothes: 'jacket', shirt: '#25608f', trim: '#f4c430', seed: 3 };
const FANGMUM = { skin: '#f0bd94', hair: 'ponytail', hairColor: '#7a4526', clothes: 'stripe', shirt: '#fdf6ec', trim: '#4f8f7b', face: 0.94, seed: 2 };
const COOK = { skin: '#e0a479', hair: 'bald', hairColor: '#8d8d95', moustache: true, clothes: 'towel', shirt: '#5c7a4a', trim: '#d6493e', face: 1.08, seed: 4 };
const PALE = { skin: '#c3b0cf', blush: false, shock: true, mood: -1 };
const ball = (c, x, y, r) => { circle(c, x, y, r, '#b98762'); circle(c, x + r * 0.1, y + r * 0.12, r * 0.84, '#c99a74'); circle(c, x - r * 0.3, y - r * 0.35, r * 0.2, 'rgba(255,255,255,.55)'); };
const hand = (c, x, y, r, skin) => { circle(c, x, y, r, skin); for (let i = 0; i < 3; i++) line(c, [[x - r * 0.5 + i * r * 0.5, y - r * 0.55], [x - r * 0.5 + i * r * 0.5, y - r * 0.05]], 'rgba(90,40,25,.35)', 5); };
const shopBack = (c, t, a = '#ffe3b0', b = '#f3a968') => {
  sky(c, a, b, '#a9573a'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff6e6' : '#d8493c'; c.beginPath(); c.moveTo(i * 120, 0); c.lineTo(i * 120 + 120, 0); c.lineTo(i * 120 + 120, 120); c.arc(i * 120 + 60, 120, 60, 0, Math.PI); c.fill(); }
  for (const x of [170, 910]) { line(c, [[x, 170], [x, 380]], '#6b3a28', 7); circle(c, x, 430, 60, '#e2503f'); glow(c, x, 430, 170, '255,220,140', 0.45 + 0.05 * Math.sin(t * 3)); }
};
const bowl = (c, x, y, k, t) => { c.save(); c.translate(x, y); c.scale(k, k); steam(c, 0, -80, t, 0.4); c.beginPath(); c.ellipse(0, -40, 150, 42, 0, 0, TAU); c.fillStyle = '#f7d9a0'; c.fill(); for (const [bx, by] of [[-70, -52], [0, -40], [68, -56]]) ball(c, bx, by, 32); c.beginPath(); c.moveTo(-156, -40); c.quadraticCurveTo(-130, 95, -55, 100); c.lineTo(55, 100); c.quadraticCurveTo(130, 95, 156, -40); c.quadraticCurveTo(0, 38, -156, -40); c.fillStyle = '#fdfdf8'; c.fill(); line(c, [[-118, 25], [-60, 50], [0, 56], [60, 50], [118, 25]], '#3d78b8', 11); c.restore(); };
const table = (c) => { c.fillStyle = '#c7553f'; c.fillRect(0, 1080, W, 44); c.fillStyle = '#8f3a2c'; c.fillRect(0, 1124, W, 800); };
const noodle = (c, t) => {
  shopBack(c, t); figure(c, 740, 770, 1.35, t, { ...FANGMUM, talk: mod(t, 2.6) < 1 }); figure(c, 340, 910, 1.2, t, FANG); table(c); bowl(c, 340, 1050, 0.8, t); bowl(c, 760, 1050, 0.8, t + 1);
};
const choke = (c, t) => {
  sky(c, '#2a1030', '#7a1f3c', '#d2553f'); const g = 0.35 + 0.2 * Math.sin(t * 6); glow(c, W / 2, 760, 700, '255,90,80', g); c.save(); c.translate(Math.sin(t * 27) * 4, 0); figure(c, W / 2, 860, 1.75, t, { ...FANG, ...PALE });
  for (const q of [-1, 1]) { line(c, [[W / 2 + q * 235, 1190], [W / 2 + q * 270, 1080], [W / 2 + q * 60, 935]], FANG.shirt, 74); line(c, [[W / 2 + q * 120, 975], [W / 2 + q * 60, 930]], PALE.skin, 62); hand(c, W / 2 + q * 42, 925, 44, PALE.skin); } c.restore();
};
const mumPanic = (c, t) => {
  shopBack(c, t, '#5a2a48', '#a8484a'); figure(c, W / 2 + Math.sin(t * 22) * 4, 820, 1.65, t, { ...FANGMUM, mood: -1, shock: t > 0.3 && mod(t, 1.8) < 1.3 });
  for (const q of [-1, 1]) { const y = 830 + Math.sin(t * 9 + q) * 14; line(c, [[W / 2 + q * 300, 1250], [W / 2 + q * 350, 1050], [W / 2 + q * 245, y + 30]], FANGMUM.skin, 72); hand(c, W / 2 + q * 235, y, 52, FANGMUM.skin); }
};
const rider = (c, t) => {
  shopBack(c, t); glow(c, W / 2, 640, 560, '255,250,220', 0.45); figure(c, 500, 820, 1.6, t, { ...RIDER, mood: 0, talk: mod(t, 2.2) < 1.5 && t > 2.8 }); rrect(c, 800, 900, 250, 270, 22, '#f4c430'); rrect(c, 800, 900, 250, 60, 22, '#25608f'); for (const q of [-1, 1]) line(c, [[925 + q * 45, 1010], [925 + q * 45, 1100]], '#25608f', 13); circle(c, 925, 1055, 20, '#25608f');
  if (t > 2.8) { const k = clamp((t - 2.8) / 0.25); c.save(); c.translate(180, 1010 - 60 * k); c.scale(1.5, 1.5); line(c, [[20, 170], [0, 60]], RIDER.shirt, 62); rrect(c, -44, -45, 88, 92, 28, RIDER.skin); for (let i = 0; i < 4; i++) line(c, [[-33 + i * 22, -30], [-37 + i * 25, -88 - (i % 3 ? 14 : 0)]], RIDER.skin, 20); line(c, [[38, 20], [68, -20]], RIDER.skin, 21); c.restore(); }
};
const riderHappy = (c, t) => { sky(c, '#ffd08a', '#ffe7b8', '#f7a87a'); glow(c, W / 2, 620, 640, '255,255,230', 0.7); figure(c, W / 2, 830, 1.65, t, { ...RIDER, talk: mod(t, 2.1) < 1.4 && t > 2.6 }); };
const cook = (c, t) => {
  shopBack(c, t); figure(c, W / 2, 800, 1.6, t, { ...COOK, mood: 0, talk: t > 4.4 && mod(t, 1.8) < 1.4 }); table(c); rrect(c, 90, 890, 330, 200, 20, '#c9ced6'); c.beginPath(); c.ellipse(255, 890, 165, 38, 0, 0, TAU); c.fillStyle = '#8d949f'; c.fill(); steam(c, 255, 850, t, 0.5);
  line(c, [[830, 1300], [880, 1120], [735, 770]], COOK.shirt, 96); line(c, [[790, 900], [738, 760]], COOK.skin, 66); c.save(); c.translate(722, 690); c.rotate(-0.12); rrect(c, -34, -95, 68, 180, 16, '#1d2333'); rrect(c, -24, -80, 26, 140, 6, '#7fd0ff'); c.restore();
};
// One blow every 0.75 s; src/sound.js plays a thump at the same moments.
const HIT = 0.75, hits = (t) => { const a = t - 0.6; return { n: a < 0 ? 0 : Math.floor(a / HIT) % 5 + 1, a: a < 0 ? HIT - 0.01 : mod(a, HIT) }; };
const counter = (c, n, a, x, y) => { if (!n) return; const k = 1 + 0.35 * Math.max(0, 1 - a / 0.2); c.save(); c.translate(x, y); c.scale(k, k); circle(c, 0, 0, 82, '#fff'); circle(c, 0, 0, 70, '#e5384d'); label(c, String(n), 0, 6, 104, '#fff'); c.restore(); };
const backBlow = (c, t) => {
  sky(c, '#123c5e', '#2f7f9a', '#f0b870'); glow(c, 560, 760, 640, '255,240,200', 0.45); const { n, a } = hits(t), push = Math.max(0, 1 - a / 0.18), up = clamp((a - 0.2) / 0.35);
  figure(c, 300, 700, 1.3, t, { ...RIDER, mood: 0 }); line(c, [[420, 1110], [560, 1120], [735, 1010]], RIDER.shirt, 84);
  c.save(); c.translate(735 + push * 16, 885 + push * 10); c.rotate(0.62); figure(c, 0, 0, 1.12, 0, { ...FANG, ...PALE }); c.restore(); hand(c, 742, 1022, 44, RIDER.skin);
  const hx = 575 - 130 * up, hy = 860 - 210 * up; line(c, [[440, 860], [430 - 50 * up, 960 - 230 * up], [hx - 20, hy]], RIDER.shirt, 84); hand(c, hx + 14, hy, 50, RIDER.skin);
  if (n && a < 0.22) for (let i = 0; i < 7; i++) { const r = i * 0.9; line(c, [[600 + Math.cos(r) * 80, 870 + Math.sin(r) * 80], [600 + Math.cos(r) * (120 + a * 260), 870 + Math.sin(r) * (120 + a * 260)]], '#ffe14a', 12); } counter(c, n, a, 930, 480);
};
const thrust = (c, t) => {
  sky(c, '#3a2468', '#7d4a92', '#f0a08a'); glow(c, W / 2, 760, 640, '255,230,210', 0.45); const { n, a } = hits(t), p = Math.max(0, 1 - a / 0.3), y = 1085 - 55 * p;
  figure(c, W / 2, 665, 1.35, t, { ...RIDER, mood: 0 }); figure(c, W / 2, 905 - 14 * p, 1.15, 0, { ...FANG, ...PALE });
  for (const q of [-1, 1]) { line(c, [[W / 2 + q * 235, 800], [W / 2 + q * 285, 1000], [W / 2 + q * 60, y]], RIDER.shirt, 86); line(c, [[W / 2 + q * 120, y - 12], [W / 2 + q * 40, y]], RIDER.skin, 66); } hand(c, W / 2, y, 60, RIDER.skin);
  const ay = 1030 - 40 * Math.abs(Math.sin(t * 4)); line(c, [[905, ay + 90], [905, ay - 70]], '#ffe14a', 26); line(c, [[850, ay - 15], [905, ay - 75], [960, ay - 15]], '#ffe14a', 26); counter(c, n, a, 930, 480);
};
const popOut = (c, t) => {
  sky(c, '#0f6a72', '#38b2a0', '#ffe08a'); c.save(); c.translate(400, 780); c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14 + t * 0.01); c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1700); c.lineTo(90, -1700); c.fill(); } c.restore();
  const cry = t > 1.9; figure(c, 390, 880, 1.6, t, { ...FANG, mood: -1, shock: true, ...(cry ? {} : { skin: '#dcbcb8', blush: false }) }); const k = clamp((t - 0.5) / 0.7); if (k > 0 && k < 1) { for (let i = 1; i < 5; i++) { c.globalAlpha = 0.25 / i; const j = Math.max(0, k - i * 0.05); ball(c, 430 + j * 560, 870 - Math.sin(j * 2.6) * 330, 50); } c.globalAlpha = 1; } if (k > 0) ball(c, 430 + k * 480, 870 - Math.sin(k * 2.6) * 330 + (k === 1 ? 90 + Math.abs(Math.sin(Math.min(t - 1.2, 0.8) * 4)) * -40 : 0), 54);
  if (cry) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const j = mod(t * 1.1 + i / 3, 1); c.globalAlpha = 1 - j; c.beginPath(); c.ellipse(390 + q * (100 + j * 130), 760 + j * j * 170 - j * 40, 13, 21, -q * 0.6, 0, TAU); c.fillStyle = '#8fdcff'; c.fill(); c.globalAlpha = 1; }
};
const hug = (c, t) => {
  sky(c, '#ff9f8a', '#ffc79a', '#fff0cf'); glow(c, W / 2, 700, 720, '255,250,225', 0.8); for (let i = 0; i < 9; i++) { const y = 1150 - mod(rnd(i) * 900 + t * 90, 900), x = 90 + rnd(i + 9) * 900; c.save(); c.translate(x, y); c.scale(0.55, 0.55); c.globalAlpha = 0.6; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-70, -20, -35, -70, 0, -32); c.bezierCurveTo(35, -70, 70, -20, 0, 30); c.fillStyle = '#ec5a72'; c.fill(); c.restore(); }
  figure(c, 610, 720, 1.5, t, { ...FANGMUM, talk: t > 4.6 && mod(t, 1.7) < 1.3 }); figure(c, 400, 930, 1.2, t, FANG); line(c, [[840, 1010], [780, 1180], [470, 1130]], FANGMUM.shirt, 92); line(c, [[560, 1146], [430, 1122]], FANGMUM.skin, 66); hand(c, 415, 1118, 46, FANGMUM.skin);
};
// A baby seen from above, with the place to press on the chest.
const baby = (c, t) => {
  sky(c, '#bfe3f2', '#e6f3f0', '#f7d6c4'); rrect(c, 150, 420, 780, 740, 90, '#fff'); rrect(c, 180, 450, 720, 680, 70, '#d5ecf6'); const s = '#f6c9a0', x = W / 2; for (const q of [-1, 1]) { const m = Math.sin(t * 4 + q) * 12; line(c, [[x + q * 95, 850], [x + q * 215, 800 + m]], '#ffd76a', 76); circle(c, x + q * 235, 794 + m, 38, s); line(c, [[x + q * 55, 1030], [x + q * 95, 1105 + m * 0.5]], '#ffd76a', 82); }
  rrect(c, x - 125, 785, 250, 290, 100, '#ffd76a'); circle(c, x, 650, 158, s); for (const q of [-1, 1]) { circle(c, x + q * 155, 660, 30, s); circle(c, x + q * 55, 650, 16, '#2a1c2e'); circle(c, x + q * 55 + 5, 644, 5, '#fff'); circle(c, x + q * 92, 696, 23, 'rgba(235,90,90,.3)'); } c.beginPath(); c.arc(x + 6, 520, 32, 0.4, 4.6); c.strokeStyle = '#7a4526'; c.lineWidth = 12; c.stroke(); c.beginPath(); c.arc(x, 706, 25, 0.2, Math.PI - 0.2); c.strokeStyle = '#8c3a34'; c.lineWidth = 9; c.stroke();
  const k = 1 + 0.08 * Math.sin(t * 7); circle(c, x, 868, 38 * k, '#1f9d62'); line(c, [[x - 17, 868], [x - 4, 882], [x + 19, 853]], '#fff', 10); circle(c, x, 1000, 38, '#e5384d'); for (const q of [-1, 1]) line(c, [[x - 15, 1000 - q * 15], [x + 15, 1000 + q * 15]], '#fff', 10); rrect(c, 690, 905, 345, 104, 30, '#1f9d62'); label(c, 'กดหน้าอก', 862, 960, 74, '#fff', 310); rrect(c, 40, 985, 365, 104, 30, '#d6293e'); label(c, 'ห้ามกดท้อง', 222, 1040, 70, '#fff', 330);
};
const cutFood = (c, t) => {
  sky(c, '#fff0d0', '#ffd9a0', '#e89a62'); rrect(c, 110, 520, 860, 560, 50, '#1f5f66'); rrect(c, 110, 500, 860, 560, 50, '#2f8488'); for (let i = 0; i < 4; i++) line(c, [[170, 600 + i * 115], [900, 585 + i * 118]], 'rgba(255,255,255,.08)', 8); const k = clamp((t - 1) / 0.5), o = 34 * k;
  for (const [x, y, r, a, b] of [[330, 720, 105, '#b98762', '#e6c3a0'], [330, 950, 74, '#7b3f8c', '#c7e08a'], [690, 720, 90, '#d2523f', '#f3a48e']]) for (let i = 0; i < 4; i++) { const n = i * TAU / 4; c.save(); c.translate(x + Math.cos(n + TAU / 8) * o, y + Math.sin(n + TAU / 8) * o); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, n, n + TAU / 4); c.closePath(); c.fillStyle = a; c.fill(); if (k) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.84, n, n + TAU / 4); c.closePath(); c.fillStyle = b; c.fill(); } c.restore(); }
  c.save(); c.translate(720, 960 - 45 * Math.abs(Math.sin(t * 5))); c.rotate(-0.25); c.beginPath(); c.moveTo(-190, -42); c.lineTo(80, -42); c.lineTo(80, 42); c.quadraticCurveTo(-120, 46, -190, -42); c.fillStyle = '#eef2f6'; c.fill(); rrect(c, 78, -36, 175, 62, 24, '#2f3a4a'); c.restore();
};

// The puppy scratch story: a student, her neighbour, a doctor and a stray puppy.
export const FERN = { skin: '#f4c6a0', hair: 'braids', hairColor: '#b5562f', clothes: 'cardigan', shirt: '#3f8f72', trim: '#fff1d2', freckles: true, face: 0.96, seed: 2 };
const TAR = { skin: '#b67a52', hair: 'topknot', hairColor: '#211a1c', goatee: true, clothes: 'flannel', shirt: '#b8433f', trim: '#5a1f28', face: 1.03, seed: 4 };
const DRDET = { skin: '#eebd96', hair: 'sidepart', hairColor: '#dfe2ea', clothes: 'scrubs', shirt: '#4a7fc0', trim: '#2d5a94', face: 1.05, seed: 1 };
export function puppy(c, x, y, k, t, { sick, collar } = {}) {
  const f = sick ? '#b89a78' : '#d9a066', d = '#8a5a34', w = '#fff4e2'; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; const wag = sick ? 0 : Math.sin(t * 13) * 0.45;
  c.save(); c.translate(112, 70); c.rotate(-0.7 + wag); line(c, [[0, 0], [60, -40], [70, -92]], f, 32); c.restore();
  c.beginPath(); c.ellipse(16, 95, 112, 112, 0, 0, TAU); c.fillStyle = f; c.fill(); c.beginPath(); c.ellipse(-8, 110, 62, 84, 0, 0, TAU); c.fillStyle = w; c.fill(); for (const q of [-54, 34]) { rrect(c, q - 26, 120, 54, 92, 25, f); c.beginPath(); c.ellipse(q + 1, 206, 37, 19, 0, 0, TAU); c.fillStyle = w; c.fill(); }
  if (collar) { rrect(c, -78, 4, 146, 24, 12, '#d6433f'); circle(c, -5, 36, 17, '#ffd34d'); }
  c.translate(-5, sick ? -62 : -78 + Math.sin(t * 3) * 4); c.rotate(sick ? 0.1 : Math.sin(t * 1.6) * 0.07); circle(c, 0, 0, 104, f); c.beginPath(); c.ellipse(46, -14, 38, 44, 0.2, 0, TAU); c.fillStyle = d; c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 58, -84); c.bezierCurveTo(q * 150, -112, q * 160, 20, q * 116, 50); c.bezierCurveTo(q * 92, 34, q * 96, -34, q * 58, -84); c.fillStyle = d; c.fill(); }
  c.beginPath(); c.ellipse(0, 42, 56, 42, 0, 0, TAU); c.fillStyle = w; c.fill(); const b = mod(t, 2.9) < 0.13 ? 0.1 : 1; for (const q of [-1, 1]) { c.save(); c.translate(q * 43, -14); c.scale(1, sick ? 0.5 : b); circle(c, 0, 0, 19, '#2a1c2e'); circle(c, 6, -6, 6, '#fff'); c.restore(); } c.beginPath(); c.ellipse(0, 22, 19, 14, 0, 0, TAU); c.fillStyle = '#2a1c2e'; c.fill();
  if (sick) { c.beginPath(); c.moveTo(-18, 58); c.quadraticCurveTo(0, 46, 18, 58); c.strokeStyle = '#6b4038'; c.lineWidth = 7; c.stroke(); } else { c.beginPath(); c.moveTo(-26, 46); c.quadraticCurveTo(0, 86, 26, 46); c.closePath(); c.fillStyle = '#7a262d'; c.fill(); c.beginPath(); c.ellipse(4, 68, 12, 19, 0, 0, TAU); c.fillStyle = '#ef7f8c'; c.fill(); } c.restore();
}
const street = (c, t, a = '#ffb27a', b = '#ffd9a0') => {
  sky(c, a, b, '#c98f6a'); rrect(c, 90, 330, 900, 780, 16, '#f3dcc0'); for (let i = 0; i < 8; i++) { const x = 150 + (i % 4) * 208, y = 390 + (i >> 2) * 230; rrect(c, x, y, 150, 150, 10, '#8fc3d4'); c.fillStyle = '#fff6e6'; c.fillRect(x + 70, y, 10, 150); rrect(c, x - 8, y + 150, 166, 20, 6, '#d7a77a'); } c.fillStyle = '#8d8a94'; c.fillRect(0, 1100, W, 820); c.fillStyle = '#b9b5bd'; c.fillRect(0, 1080, W, 34);
};
const puppyMeet = (c, t) => { street(c, t); figure(c, 340, 760, 1.4, t, { ...FERN, talk: t > 3.2 && mod(t, 1.8) < 1.3 }); puppy(c, 775, 905, 1.05, t); for (let i = 0; i < 3; i++) { const k = mod(t * 0.5 + i / 3, 1); c.globalAlpha = 1 - k; c.save(); c.translate(790 + Math.sin(i * 2.4) * 90, 700 - k * 190); c.scale(0.5, 0.5); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-70, -20, -35, -70, 0, -32); c.bezierCurveTo(35, -70, 70, -20, 0, 30); c.fillStyle = '#ec5a72'; c.fill(); c.restore(); c.globalAlpha = 1; } };
// A hand seen close, with a small scratch that shows itself.
const scratch = (c, t) => {
  sky(c, '#231a48', '#6a2f5c', '#c4574a'); glow(c, 540, 720, 620, '255,220,190', 0.45); c.save(); c.translate(540, 760); c.rotate(-0.1 + Math.sin(t * 1.4) * 0.02); line(c, [[0, 620], [0, 200]], FERN.shirt, 300); line(c, [[0, 330], [0, 100]], FERN.skin, 205); rrect(c, -165, -160, 330, 340, 105, FERN.skin);
  for (const [x, h] of [[-120, 180], [-41, 245], [40, 235], [118, 170]]) line(c, [[x, -80], [x * 1.12, -160 - h]], FERN.skin, 74); line(c, [[130, 90], [245, -20]], FERN.skin, 78); for (const [x, h] of [[-120, 180], [-41, 245], [40, 235], [118, 170]]) { c.beginPath(); c.ellipse(x * 1.12, -172 - h, 22, 26, 0, 0, TAU); c.fillStyle = '#ffe3dc'; c.fill(); }
  const k = clamp((t - 0.35) / 0.5); for (let i = 0; i < 3; i++) line(c, [[-70 + i * 46, -55], [-70 + i * 46 + 42 * k, -55 + 118 * k]], '#c8283a', 11); if (k === 1) { const d = clamp((t - 0.9) / 1.2); circle(c, 24, 66 + d * 26, 11, '#c8283a'); } const r = 150 + Math.sin(t * 5) * 9; if (t > 0.9) { c.beginPath(); c.arc(-5, 5, r, 0, TAU); c.strokeStyle = '#ffe14a'; c.lineWidth = 14; c.stroke(); } c.restore();
};
const room = (c, t, a = '#cfe3d4', b = '#a9cbb8') => { sky(c, a, b, '#6f9a86'); rrect(c, 110, 330, 270, 340, 14, '#fff'); rrect(c, 126, 346, 238, 308, 8, '#ffd9a0'); circle(c, 300, 430, 40, '#fff3cf'); rrect(c, 760, 400, 230, 20, 6, '#8a6a4e'); for (let i = 0; i < 5; i++) rrect(c, 775 + i * 40, 300 + (i % 3) * 14, 30, 100 - (i % 3) * 14, 5, ['#d6604f', '#4a7fc0', '#e8b04a', '#7a5a9a', '#3f8f72'][i]); };
const fernCalm = (c, t) => { room(c, t); figure(c, W / 2, 830, 1.6, t, { ...FERN, talk: t > 1.8 && mod(t, 2) < 1.5 }); };
const fernAsk = (c, t) => { sky(c, '#dcecf5', '#b4d3e6', '#7aa6c4'); rrect(c, 700, 330, 290, 210, 16, '#fff'); rrect(c, 825, 360, 40, 150, 8, '#d6433f'); rrect(c, 770, 415, 150, 40, 8, '#d6433f'); figure(c, W / 2 - 60, 830, 1.6, t, { ...FERN, mood: -1, talk: t > 2.6 && mod(t, 2) < 1.5 }); };
const fernScared = (c, t) => { sky(c, '#1f2348', '#4a3f78', '#a8627a'); glow(c, W / 2, 640, 560, '255,215,200', 0.35); figure(c, W / 2, 830, 1.65, t, { ...FERN, mood: -1, talk: t > 3 && mod(t, 2.2) < 1.5 }); };
const tar = (c, t) => { room(c, t, '#e4d6c4', '#cbb196'); figure(c, W / 2, 830, 1.6, t, { ...TAR, mood: 0, talk: t > 3 && mod(t, 2) < 1.5 }); };
const drDet = (c, t) => { sky(c, '#e3f1f5', '#b9dce6', '#6fa8bd'); rrect(c, 120, 320, 300, 230, 14, '#fff'); for (let i = 0; i < 4; i++) rrect(c, 150, 355 + i * 44, 240 - (i % 2) * 70, 16, 8, '#a9c9d6'); glow(c, W / 2 + 60, 640, 560, '255,255,255', 0.6); figure(c, W / 2 + 40, 830, 1.6, t, { ...DRDET, mood: 0, talk: t > 1.6 && mod(t, 2.1) < 1.5 }); };
const wash = (c, t) => {
  sky(c, '#c9ecf2', '#93d0df', '#4f9db5'); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) rrect(c, 12 + i * 180, 330 + j * 160, 166, 146, 8, 'rgba(255,255,255,.28)'); rrect(c, 130, 1010, 820, 160, 60, '#fff'); rrect(c, 170, 1010, 740, 50, 25, '#d3e4ea');
  line(c, [[540, 330], [540, 470]], '#9aa7b8', 74); line(c, [[540, 400], [650, 400], [650, 520]], '#b9c4d2', 58); rrect(c, 470, 300, 140, 40, 18, '#7f8da0'); c.fillStyle = 'rgba(170,225,250,.85)'; c.fillRect(630, 540, 40, 480); for (let i = 0; i < 5; i++) { const k = mod(t * 2 + i / 5, 1); line(c, [[650 + (i - 2) * 7, 545 + k * 420], [650 + (i - 2) * 7, 580 + k * 420]], '#fff', 5); }
  const m = Math.sin(t * 7) * 22; line(c, [[-20, 1040], [330, 900], [590 + m, 800]], FERN.shirt, 0.1); line(c, [[150, 1100], [420, 880], [610 + m, 800]], FERN.skin, 105); line(c, [[1010, 1080], [840, 900], [690 - m, 815]], FERN.skin, 105); hand(c, 625 + m, 800, 74, FERN.skin); hand(c, 692 - m, 830, 72, FERN.skin);
  for (let i = 0; i < 20; i++) { const a = rnd(i) * TAU, r = 30 + rnd(i + 40) * 120; circle(c, 655 + Math.cos(a) * r + m * 0.4, 815 + Math.sin(a) * r * 0.6, 18 + rnd(i + 80) * 24, 'rgba(255,255,255,.9)'); } rrect(c, 130, 880, 130, 135, 24, '#f08aa0'); rrect(c, 168, 820, 54, 66, 10, '#fff'); label(c, 'สบู่', 195, 950, 58, '#fff', 110);
  c.save(); c.translate(270, 600); circle(c, 0, 0, 138, '#fff'); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 118, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(t / 7) * 0.999); c.closePath(); c.fillStyle = '#9fe0c4'; c.fill(); circle(c, 0, 0, 90, '#fff'); label(c, '15', 0, -18, 108, '#1f7a55'); label(c, 'นาที', 0, 50, 46, '#1f7a55'); c.restore();
};
// The virus travels along the nerve from the hand to the brain.
const virus = (c, t) => {
  sky(c, '#0d1230', '#2a1f52', '#5a2a5a'); const s = '#3d3f78'; circle(c, 540, 520, 150, s); rrect(c, 495, 640, 90, 90, 20, s); rrect(c, 350, 705, 380, 460, 90, s); line(c, [[380, 780], [250, 950], [215, 1130]], s, 86); line(c, [[700, 780], [830, 950], [865, 1130]], s, 86);
  const path = [[865, 1130], [830, 950], [700, 790], [560, 740], [540, 640], [540, 520]]; line(c, path, 'rgba(255,220,120,.4)', 10); const len = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])), all = len.reduce((a, b) => a + b); const at = (k) => { let d = k * all; for (let i = 0; i < len.length; i++) { if (d <= len[i]) return [path[i][0] + (path[i + 1][0] - path[i][0]) * d / len[i], path[i][1] + (path[i + 1][1] - path[i][1]) * d / len[i]]; d -= len[i]; } return path[path.length - 1]; };
  const p = clamp(t / 4.6), hot = clamp((t - 4.2) / 1); glow(c, 540, 500, 260, '255,60,70', hot * (0.7 + 0.2 * Math.sin(t * 8))); for (const [x, y, r] of [[500, 480, 48], [580, 480, 48], [470, 520, 42], [610, 520, 42], [540, 460, 48], [540, 530, 52]]) circle(c, x, y, r, hot > 0.5 ? '#f0566a' : '#f2a9b8'); line(c, [[540, 425], [540, 570]], 'rgba(90,20,50,.35)', 7);
  for (let i = 0; i < 6; i++) { const [x, y] = at(Math.max(0, p - i * 0.05)); c.save(); c.translate(x, y); c.rotate(t * 2 + i); for (let j = 0; j < 8; j++) { c.rotate(TAU / 8); line(c, [[0, 0], [0, 25]], '#ff5a6a', 6); } circle(c, 0, 0, 17, '#ff5a6a'); circle(c, -5, -5, 5, '#ffd0d4'); c.restore(); }
};
const vaccine = (c, t) => {
  sky(c, '#d7f0e6', '#a5d9c4', '#5aa88e'); glow(c, 460, 640, 560, '255,255,240', 0.6); figure(c, 420, 830, 1.55, t, { ...FERN, talk: t > 4.6 && mod(t, 2) < 1.5 }); const k = clamp((t - 0.6) / 0.8), x = 860 - 112 * k; rrect(c, 640, 985, 62, 66, 14, '#ffd9b8'); c.save(); c.translate(x, 1000); rrect(c, 0, -34, 190, 68, 14, '#eaf6ff'); rrect(c, 8, -26, 120 * (1 - 0.7 * clamp((t - 1.5) / 1.2)), 52, 8, '#63c4a4'); line(c, [[-62, 0], [0, 0]], '#9aa7b8', 8); line(c, [[190, 0], [250 - 60 * clamp((t - 1.5) / 1.2), 0]], '#7f8da0', 18); rrect(c, 236 - 60 * clamp((t - 1.5) / 1.2), -36, 18, 72, 6, '#7f8da0'); hand(c, 110, 44, 58, DRDET.skin); line(c, [[150, 66], [330, 170]], DRDET.shirt, 100); c.restore();
  c.save(); c.translate(870, 520); rrect(c, -130, -130, 260, 260, 24, '#fff'); rrect(c, -130, -130, 260, 66, 24, '#d6433f'); label(c, 'นัดฉีด', 0, -94, 50, '#fff'); for (let i = 0; i < 4; i++) { const q = -62 + (i % 2) * 124, h = -14 + (i >> 1) * 84; circle(c, q, h, 33, '#e4f3ec'); if (t > 2 + i * 0.6) line(c, [[q - 14, h], [q - 3, h + 13], [q + 17, h - 13]], '#1f9d62', 11); } c.restore();
};
const labResult = (c, t) => {
  sky(c, '#2a3350', '#4d5a7c', '#77809a'); for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = mod(rnd(i + 50) * 1400 + t * 900, 1400); line(c, [[x, y], [x - 8, y + 46]], 'rgba(190,215,245,.35)', 4); } c.fillStyle = '#3a4260'; c.fillRect(0, 1080, W, 840); c.beginPath(); c.ellipse(260, 1080, 130, 32, 0, 0, TAU); c.fillStyle = '#d6604f'; c.fill(); c.beginPath(); c.ellipse(260, 1062, 112, 24, 0, 0, TAU); c.fillStyle = '#7a2f2a'; c.fill();
  const k = easeBack((t - 2.6) / 0.5); if (k > 0) { c.save(); c.translate(610, 700); c.rotate(0.04); c.scale(k, k); rrect(c, -250, -300, 500, 600, 18, '#fffdf6'); label(c, 'ผลตรวจ', 0, -225, 84, '#2b2450'); for (let i = 0; i < 4; i++) rrect(c, -190, -140 + i * 48, i % 2 ? 260 : 380, 16, 8, '#d9d3c7'); rrect(c, -195, 95, 390, 130, 20, '#d6293e'); label(c, 'พบเชื้อ', 0, 162, 94, '#fff'); c.restore(); }
};
const dogLove = (c, t) => { street(c, t, '#8fd3e8', '#d6f2ee'); figure(c, 350, 760, 1.4, t, FERN); puppy(c, 780, 905, 1.05, t, { collar: true }); const k = easeBack((t - 1.6) / 0.4); if (k > 0) { c.save(); c.translate(900, 640); c.scale(k, k); circle(c, 0, 0, 74, '#1f9d62'); line(c, [[-32, 2], [-8, 28], [36, -24]], '#fff', 18); c.restore(); } };

// The medicine story: a grandmother, her grandson and a pharmacist.
export const GRAN = { skin: '#d9a27a', hair: 'perm', hairColor: '#b9a9c9', clothes: 'lace', shirt: '#7cc4b4', trim: '#c2557a', wrinkles: true, face: 1.04, seed: 1 };
const BAS = { skin: '#cf9468', hair: 'spiky', hairColor: '#2a1d1a', clothes: 'jersey', shirt: '#f4f1e8', trim: '#2f6fb5', face: 0.97, seed: 3 };
const PHARM = { skin: '#f5cda8', hair: 'wavy', hairColor: '#5a2f1f', clothes: 'pharmacist', shirt: '#fbfdfd', trim: '#f2a65a', face: 0.94, seed: 2 };
const PILLS = ['#ef6f6c', '#fff', '#f7c948', '#6fb7e9', '#8fd19e', '#f4a6c0'];
const pill = (c, x, y, r, a, col) => { c.save(); c.translate(x, y); c.rotate(a); if (col === '#ef6f6c' || col === '#6fb7e9') { rrect(c, -r * 1.5, -r * 0.7, r * 3, r * 1.4, r * 0.7, col); rrect(c, 0, -r * 0.7, r * 1.5, r * 1.4, r * 0.7, '#fff'); c.fillStyle = '#fff'; c.fillRect(0, -r * 0.7, r * 0.6, r * 1.4); } else { circle(c, 0, 0, r, col); line(c, [[-r * 0.6, 0], [r * 0.6, 0]], 'rgba(0,0,0,.16)', r * 0.14); } c.restore(); };
export function medicineBag(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-190, -210); c.lineTo(190, -210); c.quadraticCurveTo(235, 60, 215, 230); c.quadraticCurveTo(0, 290, -215, 230); c.quadraticCurveTo(-235, 60, -190, -210); c.fillStyle = 'rgba(235,245,255,.92)'; c.fill(); c.strokeStyle = '#a9bfd8'; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 30; i++) pill(c, -160 + (i % 6) * 64 + ((i / 6 | 0) % 2) * 22 - 6, 205 - (i / 6 | 0) * 66 + rnd(i) * 18, 25, rnd(i + 9) * 3, PILLS[(i * 5 + (i / 6 | 0)) % 6]); c.beginPath(); c.moveTo(-190, -210); c.quadraticCurveTo(-60, -262, 0, -214); c.quadraticCurveTo(60, -262, 190, -210); c.strokeStyle = '#a9bfd8'; c.stroke(); line(c, [[-165, -150], [-185, 110]], 'rgba(255,255,255,.9)', 14); c.restore();
}
const home = (c, t, a = '#ffe2b8', b = '#f6c08a') => { sky(c, a, b, '#c98a5c'); for (let i = 0; i < 9; i++) line(c, [[i * 135, 320], [i * 135, 1100]], 'rgba(150,90,50,.12)', 8); rrect(c, 90, 350, 250, 290, 14, '#8a5a3a'); rrect(c, 108, 368, 214, 254, 8, '#aee0ea'); circle(c, 260, 440, 34, '#fff3cf'); line(c, [[215, 368], [215, 622]], '#8a5a3a', 12); rrect(c, 770, 380, 210, 170, 10, '#fff4df'); circle(c, 835, 455, 34, '#d9a27a'); circle(c, 835, 430, 30, '#b9a9c9'); circle(c, 910, 470, 28, '#cf9468'); circle(c, 910, 452, 22, '#2a1d1a'); c.fillStyle = '#a8683f'; c.fillRect(0, 1100, W, 820); };
const bagHook = (c, t) => { sky(c, '#2b1f4a', '#6a3560', '#c05a52'); glow(c, 540, 700, 640, '255,215,160', 0.5); figure(c, 350, 780, 1.45, t, { ...GRAN, mood: -1 }); medicineBag(c, 770, 850 + Math.sin(t * 2) * 8, 0.95); };
const granHome = (c, t) => { home(c, t); figure(c, 340, 790, 1.35, t, GRAN); figure(c, 755, 760, 1.35, t, BAS); };
const swirl = (c, x, y, t) => { for (let i = 0; i < 4; i++) { const a = t * 2.4 + i * TAU / 4; c.save(); c.translate(x + Math.cos(a) * 200, y + Math.sin(a) * 48); c.rotate(a); c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 13 : 32; c.lineTo(Math.cos(j * TAU / 10) * r, Math.sin(j * TAU / 10) * r); } c.closePath(); c.fillStyle = '#ffe14a'; c.fill(); c.restore(); } };
const granDizzy = (c, t) => { home(c, t, '#d7cbe0', '#b89ab8'); c.save(); c.translate(540, 1100); c.rotate(Math.sin(t * 1.5) * 0.05); c.translate(-540, -1100); figure(c, 540, 850, 1.55, t, { ...GRAN, mood: -1, talk: t > 2.6 && mod(t, 2) < 1.5 }); c.restore(); swirl(c, 540, 480, t); };
const granFall = (c, t) => {
  home(c, t, '#8f86ad', '#6f5f8c'); c.save(); c.beginPath(); c.rect(0, 0, W, 1030); c.clip(); c.translate(430, 1030); c.rotate(-0.1); c.translate(-430, -1030); figure(c, 430, 800, 1.15, t, { ...GRAN, mood: -1 }); c.restore();
  c.beginPath(); c.moveTo(215, 1100); c.bezierCurveTo(200, 960, 560, 950, 700, 1010); c.bezierCurveTo(830, 1030, 850, 1100, 820, 1118); c.lineTo(230, 1122); c.fillStyle = '#7a4a86'; c.fill(); for (let i = 0; i < 5; i++) line(c, [[290 + i * 100, 1010 + i * 6], [280 + i * 104, 1112]], 'rgba(255,220,140,.45)', 9); for (const h of [1062, 1098]) { c.beginPath(); c.ellipse(868, h, 46, 21, -0.1, 0, TAU); c.fillStyle = GRAN.skin; c.fill(); }
  c.save(); c.translate(900, 900); c.rotate(1.3); rrect(c, -40, -58, 80, 116, 10, 'rgba(220,240,255,.75)'); c.restore(); c.beginPath(); c.ellipse(850, 960, 90, 18, 0, 0, TAU); c.fillStyle = 'rgba(150,205,240,.6)'; c.fill(); swirl(c, 410, 560, t);
};
const basShock = (c, t) => { sky(c, '#3a2c5c', '#7a4a7c', '#d07a62'); glow(c, 540, 640, 560, '255,215,190', 0.45); figure(c, 540, 830, 1.65, t, { ...BAS, mood: -1, shock: t < 2.4 }); };
const basBag = (c, t) => { sky(c, '#23264a', '#3d3a6c', '#7a5a7c'); circle(c, 880, 430, 62, '#fff3cf'); circle(c, 906, 412, 54, '#262a4e'); glow(c, 540, 900, 480, '255,214,130', 0.55); figure(c, 330, 760, 1.35, t, { ...BAS, mood: -1 }); medicineBag(c, 760, 850, 1.05); };
const granTalk = (c, t) => { home(c, t); figure(c, 400, 830, 1.5, t, { ...GRAN, talk: t < 3 && mod(t, 2) < 1.6 }); medicineBag(c, 850, 960, 0.6); for (let i = 0; i < 2; i++) { const k = easeBack((t - 3.8 - i * 0.9) / 0.4); if (k > 0) { c.save(); c.translate(850, 470 + i * 200); c.scale(k, k); rrect(c, -165, -78, 330, 156, 20, i ? '#e8845a' : '#3c8fc4'); label(c, i ? 'คลินิก' : 'โรงพยาบาล', 0, 4, 58, '#fff', 290); c.restore(); } } };
const pharm = (c, t) => { sky(c, '#e2f5ee', '#b5e0d0', '#6fb39c'); for (let i = 0; i < 3; i++) { rrect(c, 70, 440 + i * 170, 940, 18, 6, '#8fc4b2'); for (let j = 0; j < 9; j++) rrect(c, 90 + j * 104, 360 + i * 170 + (j % 3) * 10, 70, 80 - (j % 3) * 10, 8, ['#fff', '#f2a65a', '#7cc0e0', '#f7d774', '#ef8f8c'][(i + j) % 5]); } glow(c, 540, 640, 520, '255,255,255', 0.8); figure(c, 540, 830, 1.6, t, { ...PHARM, mood: 0, talk: t > 1.4 && mod(t, 2.1) < 1.6 }); };
// Two pills that look different, then one label that says they are the same.
const twoPills = (c, t) => {
  sky(c, '#1d3a5c', '#2f6a86', '#5aa6a0'); glow(c, 540, 700, 620, '255,255,255', 0.25); const m = clamp((t - 3.4) / 0.7), e = m * m * (3 - 2 * m); for (const q of [-1, 1]) { const x = 540 + q * (235 - e * 45); rrect(c, x - 175, 420, 350, 440, 34, '#fff'); if (q < 0) { circle(c, x, 590, 92, '#f7a8b8'); line(c, [[x - 58, 590], [x + 58, 590]], 'rgba(0,0,0,.16)', 10); } else { c.save(); c.translate(x, 590); c.rotate(-0.5); rrect(c, -125, -55, 250, 110, 55, '#fff'); c.beginPath(); c.roundRect(-125, -55, 250, 110, 55); c.strokeStyle = '#c4d3de'; c.lineWidth = 7; c.stroke(); c.restore(); } label(c, q < 0 ? 'ยี่ห้อ ก' : 'ยี่ห้อ ข', x, 785, 66, '#2b2450'); }
  const k = easeBack((t - 3.9) / 0.45); if (k > 0) { c.save(); c.translate(540, 975); c.scale(k, k); rrect(c, -390, -72, 780, 144, 40, '#d6293e'); label(c, 'ตัวยาเดียวกัน', 0, 4, 96, '#fff', 720); c.restore(); }
};
const pressure = (c, t) => {
  sky(c, '#3a1f3c', '#7a3350', '#c4604e'); const lo = clamp((t - 0.8) / 2.4); c.save(); c.translate(540, 760); circle(c, 0, 0, 330, '#fff'); for (const [a, b, col] of [[Math.PI * 0.8, Math.PI * 1.2, '#4a8fe0'], [Math.PI * 1.2, Math.PI * 1.8, '#3bb273'], [Math.PI * 1.8, Math.PI * 2.2, '#e0483f']]) { c.beginPath(); c.arc(0, 0, 265, a, b); c.strokeStyle = col; c.lineWidth = 62; c.lineCap = 'butt'; c.stroke(); } label(c, 'ต่ำ', -178, 218, 66, '#2f6fc0'); label(c, 'สูง', 178, 218, 66, '#c0362e'); const a = Math.PI * (1.5 - 0.6 * lo) + Math.sin(t * 6) * 0.02; c.lineCap = 'round'; line(c, [[0, 0], [Math.cos(a) * 215, Math.sin(a) * 215]], '#2a1c2e', 20); circle(c, 0, 0, 34, '#2a1c2e'); label(c, 'ความดัน', 0, 118, 74, '#2b2450'); c.restore(); for (let i = 0; i < 2; i++) if (t > 0.3 + i * 0.6) pill(c, 170 + i * 740, 480, 58, i ? 0.4 : 0, i ? '#fff' : '#f7a8b8');
};
const pillBox = (c, t) => {
  sky(c, '#fff0cf', '#ffd79a', '#e09a5c'); c.fillStyle = '#b9764a'; c.fillRect(0, 1010, W, 910); ['เช้า', 'กลางวัน', 'เย็น'].forEach((s, i) => { const x = 215 + i * 325, col = ['#f7b733', '#ef7f5a', '#5a6fc0'][i]; rrect(c, x - 145, 640, 290, 350, 30, col); rrect(c, x - 120, 735, 240, 230, 20, '#fff'); label(c, s, x, 690, 74, '#fff', 260); for (let j = 0; j < 3; j++) { const k = clamp((t - 0.6 - i * 0.7 - j * 0.2) / 0.35); if (k > 0) pill(c, x - 62 + j * 62, 520 + 350 * k * k + (j % 2) * 24, 30, j, PILLS[(i * 2 + j) % 6]); } }); for (let i = 0; i < 3; i++) if (t > 4 + i * 0.3) { c.save(); c.translate(300 + i * 240, 470); c.rotate((i - 1) * 0.07); rrect(c, -100, -95, 200, 190, 10, '#fff'); rrect(c, -100, -95, 200, 42, 10, '#3bb273'); label(c, 'ซองยา', 0, -72, 38, '#fff'); for (let j = 0; j < 3; j++) rrect(c, -75, -25 + j * 34, j === 2 ? 90 : 150, 12, 6, '#cfd6e4'); c.restore(); }
};
const granWell = (c, t) => { sky(c, '#a8e0f0', '#e2f6e4', '#7cc07a'); circle(c, 880, 420, 74, '#ffe27a'); c.beginPath(); c.ellipse(300, 1130, 620, 210, 0, 0, TAU); c.fillStyle = '#8fd08a'; c.fill(); c.beginPath(); c.ellipse(860, 1150, 520, 190, 0, 0, TAU); c.fillStyle = '#6fbb74'; c.fill(); for (let i = 0; i < 9; i++) { const x = 70 + i * 120, y = 1000 + (i % 3) * 34; for (let j = 0; j < 5; j++) circle(c, x + Math.cos(j * 1.26) * 17, y + Math.sin(j * 1.26) * 17, 13, i % 2 ? '#ff9ab8' : '#fff'); circle(c, x, y, 10, '#ffcf4a'); } figure(c, 540, 830, 1.55, t, { ...GRAN, blush: true, talk: t > 3.6 && mod(t, 2) < 1.6 }); };
const homeWait = (c, t) => { home(c, t, '#ffcf96', '#f59a74'); glow(c, 540, 700, 600, '255,240,190', 0.5); figure(c, 345, 800, 1.4, t, { ...GRAN, blush: true }); figure(c, 750, 770, 1.4, t, { ...BAS, talk: t > 3 && mod(t, 1.8) < 1.4 }); for (let i = 0; i < 3; i++) { const k = mod(t * 0.4 + i / 3, 1); c.globalAlpha = 1 - k; c.save(); c.translate(545 + Math.sin(i * 2.4) * 60, 560 - k * 170); c.scale(0.55, 0.55); c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-70, -20, -35, -70, 0, -32); c.bezierCurveTo(35, -70, 70, -20, 0, 30); c.fillStyle = '#ec5a72'; c.fill(); c.restore(); c.globalAlpha = 1; } };

const meal = (c, t) => {
  sky(c, '#f6b26b', '#ef8a6a', '#a34f6c'); glow(c, W / 2, 520, 720, '255,245,195', 0.75);
  for (let i = 0; i < 9; i++) { const x = 70 + i * 118, y = 330 + Math.sin(i * 0.8) * 26; circle(c, x, y, 15 + 2 * Math.sin(t * 3 + i), '#fff0b5'); glow(c, x, y, 55, '255,240,170', 0.6); }
  person(c, 310, 850, 1.12, t, { shirt: '#5f7fb8', hair: '#2b2036', seed: 1 }); person(c, 770, 850, 1.12, t, { shirt: '#9a6fb0', hair: '#cfc8d6', bun: true, glasses: true, seed: 2 });
  c.beginPath(); c.ellipse(W / 2, 1130, 500, 115, 0, 0, TAU); c.fillStyle = '#7a4538'; c.fill(); c.beginPath(); c.ellipse(W / 2, 1115, 500, 110, 0, 0, TAU); c.fillStyle = '#a8654c'; c.fill();
  for (const x of [270, 810]) { c.beginPath(); c.arc(x, 1070, 84, 0, Math.PI); c.fillStyle = '#f5f0e6'; c.fill(); c.beginPath(); c.ellipse(x, 1070, 84, 42, 0, Math.PI, TAU); c.fillStyle = '#fff'; c.fill(); steam(c, x, 1010, t, 0.5); }
  c.beginPath(); c.ellipse(W / 2, 1105, 140, 40, 0, 0, TAU); c.fillStyle = '#f5f0e6'; c.fill(); for (let i = 0; i < 12; i++) circle(c, W / 2 - 88 + (i % 6) * 35, 1094 + Math.floor(i / 6) * 17, 18, ['#5dab57', '#e8604f', '#f2b544'][i % 3]);
};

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
// The pond story: a girl, her little brother, their uncle and a teacher.
export const MALI = { skin: '#dd9f74', hair: 'sidebraid', hairColor: '#33201c', clothes: 'startee', shirt: '#ff8a5c', trim: '#fff4d6', freckles: true, face: 0.95, kid: true, seed: 1 };
export const PHU = { skin: '#c98d60', hair: 'bowl', hairColor: '#1d1720', clothes: 'tank', shirt: '#3fb7c9', trim: '#f6f3ea', face: 1.06, kid: true, seed: 2 };
const UNCLE = { skin: '#b4774d', hair: 'straw', hairColor: '#6d6a70', goatee: true, clothes: 'mohom', shirt: '#2e4a7d', trim: '#d2483f', wrinkles: true, face: 1.02, seed: 3 };
const KRU = { skin: '#f0c19a', hair: 'headband', hairColor: '#472a4e', clothes: 'whistle', shirt: '#46a36c', trim: '#f7f7ef', face: 0.96, seed: 4 };
const reed = (c, x, y, h, t, i) => { const a = Math.sin(t * 1.3 + i) * 10; line(c, [[x, y], [x + a, y - h]], '#3f8a4c', 9); rrect(c, x + a - 10, y - h - 46, 20, 62, 10, '#7a4a2c'); };
const wavesOn = (c, t, y, n = 5, color = 'rgba(255,255,255,.35)') => { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const x = mod(j * 330 + i * 150 + t * (18 + i * 6), 1320) - 120, h = y + i * 62; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + 40, h - 16, x + 80, h); c.quadraticCurveTo(x + 120, h + 16, x + 160, h); c.strokeStyle = color; c.lineWidth = 7; c.stroke(); } };
// Sky, far trees and the pond. shore: the height where the near bank begins, or 0 for none.
function pond(c, t, { top = '#7fd0ea', low = '#e8f7d8', water = '#3d9fc0', deep = '#1f6f98', line: edge = 700, shore = 1090, bank = '#7cba62' } = {}) {
  sky(c, top, low, low); circle(c, 880, 400, 62, 'rgba(255,240,180,.9)'); hills(c, edge + 10, 170, 0.006, 60, '#8cc58a'); hills(c, edge + 14, 110, 0.011, 400, '#5fa56c');
  const g = c.createLinearGradient(0, edge, 0, H); g.addColorStop(0, water); g.addColorStop(0.5, deep); c.fillStyle = g; c.fillRect(0, edge, W, H); wavesOn(c, t, edge + 50, 6);
  for (const [x, y, k] of [[130, edge + 70, 0.7], [930, edge + 110, 0.9]]) { c.beginPath(); c.ellipse(x + Math.sin(t + x) * 5, y, 74 * k, 25 * k, 0, 0.3, TAU - 0.1); c.lineTo(x, y); c.fillStyle = '#58a860'; c.fill(); }
  if (shore) { c.beginPath(); c.moveTo(0, shore + 20); c.bezierCurveTo(300, shore - 26, 760, shore + 34, W, shore - 6); c.lineTo(W, H); c.lineTo(0, H); c.fillStyle = bank; c.fill(); for (let i = 0; i < 22; i++) line(c, [[20 + i * 50, shore + 46 + (i % 3) * 26], [28 + i * 50, shore + 16 + (i % 3) * 26]], 'rgba(40,100,50,.35)', 7); for (let i = 0; i < 4; i++) reed(c, i < 2 ? 40 + i * 48 : 940 + i * 30, shore + 30, 210 + (i % 2) * 60, t, i); }
}
const DUSK = { top: '#4a4a86', low: '#d38a86', water: '#3a5f96', deep: '#1c3466', bank: '#4d7a5c' };
const beachBall = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); circle(c, 0, 0, r, '#fff'); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * TAU / 3, i * TAU / 3 + TAU / 6); c.fillStyle = ['#e8463f', '#ffc83d', '#3c8fe0'][i]; c.fill(); } circle(c, 0, 0, r * 0.2, '#fff'); c.restore(); };
// Someone in the water: only what is above the surface shows. up: how far the head is out, from 0 to 1.
export function swimmer(c, x, y, k, t, look, up = 0.6, arms = true) {
  const b = Math.sin(t * 2.6) * 12 * k, h = y + (1 - up) * 150 * k + b; c.save(); c.beginPath(); c.rect(x - 400 * k, 0, 800 * k, y + 14 * k); c.clip();
  if (arms) for (const q of [-1, 1]) { const w = Math.sin(t * 6 + q) * 26 * k; line(c, [[x + q * 118 * k, y + 60 * k], [x + q * 172 * k, y - 70 * k + w], [x + q * 150 * k, y - 150 * k + w]], look.skin, 40 * k); circle(c, x + q * 150 * k, y - 162 * k + w, 29 * k, look.skin); }
  figure(c, x, h, k, t, look); c.restore();
  for (let i = 0; i < 3; i++) { const e = mod(t * 0.6 + i / 3, 1); c.beginPath(); c.ellipse(x, y + 12 * k, (130 + e * 190) * k, (24 + e * 36) * k, 0, 0, TAU); c.strokeStyle = `rgba(255,255,255,${0.65 * (1 - e)})`; c.lineWidth = 8 * k; c.stroke(); }
}
const splash = (c, x, y, k) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 16; i++) { const a = Math.PI * (1.08 + (i / 15) * 0.84), d = 90 + 260 * (0.6 + 0.4 * rnd(i)); circle(c, x + Math.cos(a) * d * k, y + Math.sin(a) * d * k * 1.3 + 330 * k * k, 20 * (1 - k * 0.7), i % 3 ? '#d9f3ff' : '#8fd4f0'); } };
const can = (c, x, y, k, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -78, -92, 156, 190, 30, '#f4f8fb'); rrect(c, -78, 40, 156, 58, 26, '#cfe0ea'); c.beginPath(); c.roundRect(-52, -132, 78, 58, 18); c.strokeStyle = '#f4f8fb'; c.lineWidth = 20; c.stroke(); rrect(c, 32, -124, 36, 40, 8, '#2f7fd0'); rrect(c, -48, -46, 96, 66, 10, '#6fb7e9'); c.restore(); };
const pondHook = (c, t) => { pond(c, t, { ...DUSK, line: 640, shore: 1120 }); glow(c, 760, 860, 380, '255,240,190', 0.3); swimmer(c, 770, 830, 0.9, t, { ...PHU, mood: -1, shock: true }, 0.62); figure(c, 300, 880, 1.45, t, { ...MALI, mood: -1, shock: t < 2.6 }); };
const pondHome = (c, t) => { pond(c, t); rrect(c, 560, 500, 330, 210, 8, '#b97a4c'); for (let i = 0; i < 5; i++) line(c, [[560 + i * 80, 505], [560 + i * 80, 706]], 'rgba(90,45,20,.3)', 6); c.beginPath(); c.moveTo(515, 510); c.lineTo(725, 370); c.lineTo(935, 510); c.closePath(); c.fillStyle = '#a34a3a'; c.fill(); rrect(c, 690, 570, 80, 140, 6, '#6d4028'); rrect(c, 595, 570, 66, 62, 6, '#bfe6f0'); for (const x of [580, 870]) line(c, [[x, 710], [x, 770]], '#7a4a2c', 18); figure(c, 340, 850, 1.4, t, { ...MALI, talk: t > 1 && mod(t, 2.2) < 0.9 }); figure(c, 715, 930, 1.3, t, PHU); const b = Math.abs(Math.sin(t * 2.4)); beachBall(c, 530, 1130 - b * 150, 62, t * 3); };
const ballFall = (c, t, p) => { const q = p < 0.42 ? 0 : (p - 0.42) / 0.58, s = clamp((q - 0.45) / 0.25); pond(c, t, { line: 640, shore: 0 }); c.beginPath(); c.moveTo(0, 800); c.bezierCurveTo(300, 780, 520, 830, 560, 960); c.bezierCurveTo(580, 1100, 520, 1300, 560, H); c.lineTo(0, H); c.fillStyle = '#7cba62'; c.fill(); for (let i = 0; i < 9; i++) line(c, [[30 + i * 54, 900 + (i % 3) * 30], [38 + i * 54, 868 + (i % 3) * 30]], 'rgba(40,100,50,.35)', 7); for (let i = 0; i < 2; i++) reed(c, 40 + i * 50, 830, 220 + i * 50, t, i);
  const e = easeOut(clamp(p / 0.3)); beachBall(c, lerp(330, 800, e), lerp(1000, 900, e) + Math.sin(t * 2.6) * 8, 62, e * 9);
  if (s < 1) { c.save(); c.translate(lerp(330, 560, q > 0 ? clamp(q / 0.45) : 0) + s * 180, 820 + s * s * 260); c.rotate(clamp(q / 0.45) * 0.42 + s * 0.8); c.beginPath(); c.rect(-500, -600, 1000, 850); c.clip(); line(c, [[96, 130], [190, 150 - clamp(q / 0.45) * 50], [270, 170 - clamp(q / 0.45) * 90]], PHU.skin, 44); figure(c, 0, 0, 1.15, t, { ...PHU, mood: q > 0.45 ? -1 : 1, shock: q > 0.45 }); c.restore(); }
  if (s >= 0.7) { c.globalAlpha = clamp((s - 0.7) / 0.3); swimmer(c, 760, 1010, 0.85, t, { ...PHU, mood: -1, shock: true }, 0.5); c.globalAlpha = 1; } splash(c, 750, 1010, (q - 0.62) / 0.3); };
// Quiet water: the mouth keeps going under, so there is no shouting.
const silent = (c, t) => { pond(c, t, { ...DUSK, line: 560, shore: 0 }); glow(c, 540, 860, 520, '190,225,255', 0.3); swimmer(c, 540, 900, 1.7, t * 0.75, { ...PHU, mood: -1, shock: true }, 0.62 + 0.2 * Math.sin(t * 1.4), false); for (const q of [-1, 1]) { const h = 905 + Math.sin(t * 3 + q) * 16; line(c, [[540 + q * 235, 925], [540 + q * 330, h]], PHU.skin, 58); circle(c, 540 + q * 345, h, 40, PHU.skin); } const k = easeBack((t - 2.4) / 0.4); if (k > 0) { c.save(); c.translate(860, 520); c.scale(k, k); circle(c, 0, 0, 105, '#fff'); c.fillStyle = '#4a5a80'; c.beginPath(); c.moveTo(-58, -20); c.lineTo(-28, -20); c.lineTo(10, -52); c.lineTo(10, 52); c.lineTo(-28, 20); c.lineTo(-58, 20); c.fill(); line(c, [[32, -24], [72, 24]], '#e8463f', 13); line(c, [[72, -24], [32, 24]], '#e8463f', 13); c.restore(); } };
const maliStop = (c, t, p) => { pond(c, t, { ...DUSK, line: 620, shore: 1100 }); swimmer(c, 885, 780, 0.5, t, { ...PHU, mood: -1, shock: true }, 0.55); const lean = p < 0.42 ? 0.12 * Math.sin(clamp(p / 0.3) * Math.PI / 2) : 0.12 * (1 - easeOut((p - 0.42) / 0.12)); c.save(); c.translate(420, 1120); c.rotate(lean); c.translate(-420, -1120); figure(c, 420, 830, 1.65, t, { ...MALI, mood: -1, shock: p < 0.4 }); c.restore(); const k = easeBack((p - 0.52) / 0.07); if (k > 0) { c.save(); c.translate(790, 470); c.scale(k, k); cloud(c, 0, 0, 1.3, '#fff'); c.translate(0, 22); c.beginPath(); c.rect(-90, -110, 180, 145); c.clip(); figure(c, 0, 18, 0.5, t, KRU); c.restore(); c.save(); c.globalAlpha = clamp(k); circle(c, 640, 585, 22, '#fff'); circle(c, 592, 632, 13, '#fff'); c.restore(); } };
const kruTeach = (c, t) => { sky(c, '#fff1cf', '#ffdca0', '#e8a765'); rrect(c, 60, 370, 960, 560, 22, '#8a5a38'); rrect(c, 84, 394, 912, 512, 10, '#2f6b57'); c.globalAlpha = 0.85; ['ตะโกน', 'โยน', 'ยื่น'].forEach((s, i) => label(c, s, 210, 500 + i * 140, 84, i === 1 ? '#ffe27a' : '#fff', 220)); c.globalAlpha = 1; c.beginPath(); c.arc(885, 560, 60, 0, TAU); c.strokeStyle = '#ff9b7a'; c.lineWidth = 30; c.stroke(); wavesOn(c, 0, 5000, 1); figure(c, 580, 840, 1.55, t, { ...KRU, mood: 0, talk: mod(t, 2.3) < 1.8 }); c.fillStyle = '#b9764a'; c.fillRect(0, 1120, W, 800); c.fillStyle = '#9a5e38'; c.fillRect(0, 1120, W, 26); };
const shout = (c, t, p) => { pond(c, t, { ...DUSK, line: 620, shore: 1100 }); swimmer(c, 905, 770, 0.45, t, { ...PHU, mood: -1, shock: true }, 0.55); const on = p > 0.3; figure(c, 440, 830, 1.65, t, { ...MALI, mood: -1, shock: on, talk: false }); if (on) { for (const q of [-1, 1]) { line(c, [[440 + q * 205, 1090], [440 + q * 230, 930], [440 + q * 108, 838]], MALI.skin, 58); circle(c, 440 + q * 98, 832, 42, MALI.skin); } for (let i = 0; i < 3; i++) { const e = mod(t * 1.1 + i / 3, 1); c.beginPath(); c.arc(440, 815, 210 + e * 330, -0.95, -0.25); c.strokeStyle = `rgba(255,225,90,${1 - e})`; c.lineWidth = 20; c.stroke(); c.beginPath(); c.arc(440, 815, 210 + e * 330, Math.PI + 0.25, Math.PI + 0.95); c.stroke(); } } };
const throwCan = (c, t, p) => { pond(c, t, { ...DUSK, line: 620, shore: 1100 }); const f = clamp((p - 0.38) / 0.2), held = p > 0.62; swimmer(c, 790, 860, 0.85, t, { ...PHU, mood: held ? 0 : -1, shock: !held }, held ? 1.05 : 0.6, !held); if (held) { const b = Math.sin(t * 2.6) * 10; can(c, 790, 925 + b, 1, 1.45); for (const q of [-1, 1]) { line(c, [[790 + q * 128, 890 + b], [790 + q * 60, 915 + b]], PHU.skin, 40); circle(c, 790 + q * 50, 918 + b, 27, PHU.skin); } } figure(c, 270, 850, 1.45, t, { ...MALI, mood: -1 }); const a = f < 1 && f > 0 ? -1 : 0; line(c, [[390, 1010], [450, 920 + a * 80], [470 + f * 40, 800 + a * 20]], MALI.skin, 50); if (!held) can(c, lerp(480, 790, f), lerp(740, 850, f) - Math.sin(f * Math.PI) * 260, 0.95, f * 5); splash(c, 790, 860, (p - 0.58) / 0.16); };
// Lying flat on the bank, so that the pull cannot drag her in.
const reach = (c, t, p) => { pond(c, t, { ...DUSK, line: 600, shore: 0 }); const g = clamp((p - 0.5) / 0.14), pull = easeOut(clamp((p - 0.7) / 0.3)), bx = 850 - pull * 90; swimmer(c, bx, 880, 0.85, t, { ...PHU, mood: g < 1 ? -1 : 0, shock: g < 0.5 }, 0.98, false); c.beginPath(); c.moveTo(0, 930); c.bezierCurveTo(200, 900, 420, 925, 500, 985); c.bezierCurveTo(540, 1080, 510, 1300, 540, H); c.lineTo(0, H); c.fillStyle = '#4d7a5c'; c.fill();
  c.beginPath(); c.moveTo(-40, 880); c.lineTo(190, 850); c.quadraticCurveTo(290, 850, 300, 915); c.quadraticCurveTo(290, 965, 190, 962); c.lineTo(-40, 990); c.fillStyle = MALI.shirt; c.fill(); const sx = lerp(420, bx - 95, g); line(c, [[250, 940], [350, 950], [420, 905]], MALI.skin, 46); line(c, [[330, 925], [sx, 850]], '#8a5a33', 24); line(c, [[330, 921], [sx, 846]], 'rgba(255,220,160,.4)', 7); circle(c, 412, 902, 32, MALI.skin); c.save(); c.translate(330, 860); c.rotate(0.12); c.beginPath(); c.rect(-300, -300, 600, 330); c.clip(); figure(c, 0, 0, 1.05, t, { ...MALI, mood: -1 }); c.restore(); if (g >= 1) for (const q of [0, 1]) circle(c, bx - 84 + q * 44, 850 - q * 6, 26, PHU.skin); };
const pullUp = (c, t, p) => { pond(c, t, { ...DUSK, line: 600, shore: 1080 }); const k = easeOut(clamp((p - 0.45) / 0.35)); const x = lerp(1250, 790, easeOut(clamp(p / 0.3))); figure(c, x, 770, 1.45, t, { ...UNCLE, mood: -1, shock: p < 0.35 }); figure(c, 250, 850, 1.35, t, { ...MALI, mood: -1 }); const y = lerp(1560, 900, k); if (p < 0.42) return; c.save(); if (p > 0.38) { line(c, [[360, 1040], [420, y + 110]], MALI.skin, 46); line(c, [[660, 1010], [610, y + 110]], UNCLE.shirt, 62); circle(c, 604, y + 112, 34, UNCLE.skin); } figure(c, 515, y, 1.05, t, { ...PHU, mood: -1 }); c.restore(); for (let i = 0; i < 7; i++) { const e = mod(t * 0.9 + i / 7, 1); circle(c, 420 + i * 32, y + 40 + e * 150, 8, `rgba(190,230,250,${1 - e})`); } };
// The boy lies on his back on a mat of grass, seen from the side.
function lying(c, x, y, k, look, chest = 0, awake) { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, 0, -26, 90, 56, 20, look.skin); rrect(c, 60, -46 + chest, 330, 100, 46, look.shirt); for (const h of [120, 200, 280]) { c.fillStyle = look.trim; c.fillRect(h, -46 + chest, 30, 100); } rrect(c, 360, -36, 190, 84, 30, '#33467a'); rrect(c, 520, -24, 190, 42, 21, look.skin); rrect(c, 520, 14, 190, 42, 21, look.skin); line(c, [[110, 30], [200, 66], [290, 64]], look.skin, 36); c.rotate(-Math.PI / 2); c.scale(0.9, 0.9);
  c.beginPath(); c.ellipse(0, -82, 104, 112, 0, 0, TAU); c.fillStyle = look.skin; c.fill(); c.beginPath(); c.moveTo(-114, -78); c.bezierCurveTo(-134, -262, 134, -262, 114, -78); c.lineTo(92, -140); c.quadraticCurveTo(0, -122, -92, -140); c.closePath(); c.fillStyle = look.hairColor; c.fill(); for (const q of [-1, 1]) { if (awake) { circle(c, q * 40, -86, 17, '#2a1c2e'); circle(c, q * 40 + 5, -91, 5, '#fff'); } else { c.beginPath(); c.arc(q * 40, -92, 20, 0.2, Math.PI - 0.2); c.strokeStyle = '#2a1c2e'; c.lineWidth = 8; c.stroke(); } } c.beginPath(); c.ellipse(0, -16, 20, 9, 0, 0, TAU); c.fillStyle = '#8c3a34'; c.fill(); c.restore(); }
const phuStill = (c, t, p) => { pond(c, t, { ...DUSK, line: 520, shore: 840 }); glow(c, 540, 900, 520, '255,220,190', 0.25); figure(c, 800, 690, 1.25, t, { ...UNCLE, mood: -1, shock: p > 0.35 }); figure(c, 240, 740, 1.1, t, { ...MALI, mood: -1 }); c.beginPath(); c.ellipse(560, 1100, 470, 70, 0, 0, TAU); c.fillStyle = '#3f6a4e'; c.fill(); lying(c, 330, 1055, 0.95, PHU); };
const maliFirm = (c, t, p) => { pond(c, t, { ...DUSK, line: 620, shore: 1100 }); figure(c, 400, 830, 1.65, t, { ...MALI, mood: -1, talk: p < 0.52 && mod(t, 1.7) < 1.4 }); line(c, [[560, 1080], [660, 960], [690, 830]], MALI.skin, 60); rrect(c, 636, 700, 108, 120, 40, MALI.skin); for (let i = 0; i < 4; i++) line(c, [[655 + i * 24, 720], [650 + i * 27, 640 + Math.abs(i - 1.5) * 12]], MALI.skin, 24); const k = easeBack((t - 0.6) / 0.4); if (k > 0) { c.save(); c.translate(860, 510); c.scale(k, k); circle(c, 0, 0, 165, '#fff'); circle(c, -10, -52, 34, '#6b4a3a'); line(c, [[-10, 0], [-10, 110]], '#2e4a7d', 62); line(c, [[-20, -8], [50, -14]], '#3fb7c9', 46); line(c, [[52, -12], [66, 72]], '#33467a', 26); line(c, [[-24, 0], [-62, 58]], '#c98d60', 20); circle(c, -72, 74, 24, '#c98d60'); c.beginPath(); c.arc(0, 0, 165, 0, TAU); c.strokeStyle = '#e8362f'; c.lineWidth = 24; c.stroke(); line(c, [[-114, -114], [114, 114]], '#e8362f', 24); c.restore(); } };
const cprPhu = (c, t, p) => { pond(c, t, { ...DUSK, line: 480, shore: 800 }); c.beginPath(); c.ellipse(560, 1105, 490, 70, 0, 0, TAU); c.fillStyle = '#3f6a4e'; c.fill(); figure(c, 170, 720, 0.95, t, { ...MALI, mood: -1, talk: mod(t, 2) < 1.2 }); const press = p > 0.45 ? Math.max(0, Math.sin((t * 110 / 60) * TAU)) : 0; figure(c, 580, 640 + press * 22, 1.2, t, { ...UNCLE, mood: -1 }); lying(c, 340, 1070, 0.95, PHU, press * 16); if (p > 0.45) { for (const q of [-1, 1]) line(c, [[580 + q * 165, 800 + press * 22], [520 + q * 20, 985 + press * 22]], UNCLE.shirt, 64); rrect(c, 470, 965 + press * 22, 96, 62, 26, UNCLE.skin); } c.save(); c.translate(890, 720); c.rotate(0.1); rrect(c, -95, -165, 190, 330, 30, '#1b1f38'); rrect(c, -80, -145, 160, 290, 18, '#1766a8'); label(c, '1669', 0, -60, 74, '#fff', 145); circle(c, 0, 60, 44, '#3bd07a'); c.restore(); for (let i = 0; i < 2; i++) { const e = mod(t * 0.9 + i / 2, 1); c.beginPath(); c.arc(890, 720, 190 + e * 110, -0.7, 0.4); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - e)})`; c.lineWidth = 12; c.stroke(); } };
const phuBack = (c, t, p) => { pond(c, t, { top: '#ffb98a', low: '#ffe9b8', water: '#5aa9c4', deep: '#2f78a0', line: 620, shore: 1080 }); glow(c, 540, 760, 640, '255,250,210', 0.55); figure(c, 330, 800, 1.45, t, { ...MALI, mood: p > 0.42 ? 1 : -1, blush: true }); figure(c, 640, 890, 1.35, t, { ...PHU, mood: -1, talk: true }); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const e = mod(t * 0.9 + i / 2 + (q > 0 ? 0.25 : 0), 1); circle(c, 640 + q * 66, 800 + e * 90, 12, `rgba(130,205,245,${1 - e})`); } line(c, [[455, 1050], [600, 1040], [745, 1065]], MALI.skin, 52); circle(c, 752, 1066, 34, MALI.skin); if (p > 0.42) for (let i = 0; i < 4; i++) { const e = mod(t * 0.4 + i / 4, 1); label(c, '♥', 480 + Math.sin(i * 2.4) * 180, 560 - e * 190, 84, `rgba(255,95,125,${1 - e})`); } };
const vestEnd = (c, t) => { pond(c, t, { line: 660, shore: 1100 }); figure(c, 760, 780, 1.4, t, { ...UNCLE, mood: 1 }); figure(c, 360, 880, 1.6, t, { ...PHU, clothes: 'lifevest', trim: '#ff7a2f', blush: true }); beachBall(c, 610, 1110 - Math.abs(Math.sin(t * 2.6)) * 120, 60, t * 3); };
// The dinner story: a father who asks the same question, his son and a doctor.
export const BOON = { skin: '#d6a07a', hair: 'flatcap', hairColor: '#c9c5cc', clothes: 'vneck', shirt: '#8c4a5e', trim: '#e2b45c', wrinkles: true, glasses: true, face: 1.05, seed: 1 };
export const OM = { skin: '#e3ab80', hair: 'comma', hairColor: '#2b2230', clothes: 'denim', shirt: '#4a6f9e', trim: '#f5f0e4', face: 0.98, seed: 2 };
const KAAN = { skin: '#bd8055', hair: 'shortcurl', hairColor: '#17131a', clothes: 'labcoat', shirt: '#f8fbfd', trim: '#2f9d94', moustache: true, face: 0.96, seed: 3 };
const omelet = (c, x, y, k, t) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.ellipse(0, 24, 170, 44, 0, 0, TAU); c.fillStyle = '#e9eef4'; c.fill(); c.beginPath(); c.ellipse(0, 16, 142, 32, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(-120, 8); c.bezierCurveTo(-130, -40, -60, -52, -20, -44); c.bezierCurveTo(40, -62, 128, -44, 122, 2); c.bezierCurveTo(116, 34, -100, 38, -120, 8); c.fillStyle = '#f6b73c'; c.fill(); for (let i = 0; i < 7; i++) c.fillStyle = '#d98a26', c.fillRect(-88 + i * 27, -28 + (i % 3) * 11, 18, 7); for (let i = 0; i < 5; i++) circle(c, -66 + i * 34, -14 + (i % 2) * 14, 5, '#4f9a4a'); c.restore(); steam(c, x, y - 60 * k, t, 0.6 * k); };
const riceBowl = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.ellipse(0, -8, 82, 52, 0, Math.PI, TAU); c.fillStyle = '#fff'; c.fill(); for (let i = 0; i < 9; i++) c.fillStyle = '#e4e1da', c.fillRect(-56 + i * 13, -30 + (i * 7) % 18, 9, 5); c.beginPath(); c.moveTo(-94, -10); c.quadraticCurveTo(-78, 74, 0, 76); c.quadraticCurveTo(78, 74, 94, -10); c.closePath(); c.fillStyle = '#3c7fb0'; c.fill(); c.fillStyle = '#fff'; c.globalAlpha = 0.6; c.fillRect(-84, 10, 168, 8); c.restore(); };
// The kitchen of an old shophouse: tiles, a lamp and a clock.
const kitchen = (c, t, warm = true) => { sky(c, warm ? '#f8dfae' : '#8d8fb0', warm ? '#eeb980' : '#6d6c92', warm ? '#c47e5a' : '#4c4a70'); c.fillStyle = warm ? '#7fb7a6' : '#52748a'; c.fillRect(0, 780, W, 340); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(i * 90, 780 + j * 85, 90, 85); } rrect(c, 70, 400, 280, 230, 10, '#8a5638'); for (let i = 0; i < 2; i++) { rrect(c, 84, 414 + i * 108, 252, 94, 6, '#5c3725'); for (let j = 0; j < 4; j++) rrect(c, 100 + j * 58, 436 + i * 108, 40, 70, 10, ['#e8604f', '#f4d58a', '#6fb7e9', '#8fd19e'][(i + j) % 4]); } circle(c, 880, 480, 86, '#8a5638'); circle(c, 880, 480, 70, '#fff8e6'); line(c, [[880, 480], [880, 432]], '#3a2a30', 9); const a = t * 0.5; line(c, [[880, 480], [880 + Math.sin(a) * 52, 480 - Math.cos(a) * 52]], '#e8463f', 6); line(c, [[560, 0], [560, 380]], '#4a3530', 9); c.beginPath(); c.moveTo(480, 440); c.lineTo(520, 370); c.lineTo(600, 370); c.lineTo(640, 440); c.fillStyle = '#d6533f'; c.fill(); glow(c, 560, 520, 420, '255,240,180', warm ? 0.55 : 0.3); };
const dinnerTable = (c) => { c.fillStyle = '#a5643e'; c.fillRect(0, 1105, W, 40); c.fillStyle = '#87492c'; c.fillRect(0, 1145, W, 775); for (let i = 0; i < 6; i++) line(c, [[60 + i * 190, 1190 + (i % 2) * 260], [190 + i * 190, 1190 + (i % 2) * 260]], 'rgba(60,25,10,.18)', 8); };
const bubble = (c, x, y, k, s, fill = '#fff') => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.roundRect(-190, -66, 380, 132, 44); c.moveTo(-60, 60); c.lineTo(-96, 112); c.lineTo(-10, 62); c.fillStyle = fill; c.fill(); label(c, s, 0, 4, 58, '#3a2a40', 340); c.restore(); };
const paper = (c, x, y, k, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -86, -108, 180, 224, 8, 'rgba(40,20,40,.25)'); rrect(c, -92, -114, 180, 224, 8, '#fff6dc'); for (let i = 0; i < 5; i++) line(c, [[-66, -74 + i * 38], [i === 4 ? -10 : 60, -74 + i * 38]], '#7b86b5', 9); c.restore(); };
const drops = (c, x, y, k, t) => { for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const e = mod(t * 0.7 + i / 2 + (q > 0 ? 0.25 : 0), 1); circle(c, x + q * 44 * k, y - 52 * k + e * 92 * k, 11 * k, `rgba(140,210,250,${1 - e})`); } };
const noteHook = (c, t) => { kitchen(c, t, false); figure(c, 720, 760, 1.3, t, { ...OM, mood: -1, shock: t > 2.6 && t < 5 }); figure(c, 330, 840, 1.55, t, { ...BOON, mood: -1 }); paper(c, 480, 1080 + Math.sin(t * 1.6) * 5, 0.95, 0.12); circle(c, 405, 1120, 46, BOON.skin); circle(c, 560, 1130, 46, BOON.skin); };
const dinnerTwo = (c, t) => { kitchen(c, t); figure(c, 310, 800, 1.35, t, BOON); figure(c, 780, 800, 1.35, t, { ...OM, talk: false }); dinnerTable(c); riceBowl(c, 270, 1110, 0.95); riceBowl(c, 830, 1110, 0.95); omelet(c, 550, 1120, 0.95, t); };
const dadAsk = (c, t, p) => { kitchen(c, t); figure(c, 420, 840, 1.6, t, { ...BOON, talk: p < 0.95 && mod(t, 1.8) < 1.3 }); bubble(c, 800, 620, easeBack((t - 0.4) / 0.4), 'กินข้าวหรือยัง'); dinnerTable(c); riceBowl(c, 830, 1100, 1.15); steam(c, 830, 1000, t, 0.8); };
const omTired = (c, t, p) => { kitchen(c, t, false); figure(c, 540, 850, 1.6, t, { ...OM, mood: -1, talk: p > 0.42 && mod(t, 1.9) < 1.5 }); const at = [[230, 520], [830, 480], [240, 760], [850, 740], [220, 1000], [860, 1010]]; at.forEach(([x, y], i) => bubble(c, x + Math.sin(t * 2 + i) * 7, y, 0.92 * easeBack((t - 0.3 - i * 0.55) / 0.35), 'กินข้าวหรือยัง', i % 2 ? '#ffe9b8' : '#fff')); };
const dadForget = (c, t) => { kitchen(c, t); figure(c, 540, 840, 1.65, t, { ...BOON, mood: t < 2 ? 0 : 1, blush: true, talk: t > 3 && mod(t, 1.7) < 1.2 }); for (let i = 0; i < 5; i++) { const e = mod(t * 0.28 + i / 5, 1); c.save(); c.globalAlpha = Math.sin(e * Math.PI) * 0.9; label(c, '?', 540 + Math.sin(i * 2.2) * 330, 760 - e * 330, 150, i % 2 ? '#7a6ac0' : '#d6533f'); c.restore(); } dinnerTable(c); };
const lostDad = (c, t) => { sky(c, '#c9d2ea', '#e8c9b4', '#b98a86'); for (let i = 0; i < 6; i++) { const h = 330 + rnd(i + 4) * 260; rrect(c, i * 190 - 30, 1000 - h, 172, h + 120, 6, ['#a77f86', '#8f8aa8', '#c29a7c'][i % 3]); for (let j = 0; j < 6; j++) rrect(c, i * 190 - 5 + (j % 2) * 72, 1030 - h + (j >> 1) * 92, 48, 56, 4, 'rgba(255,240,200,.5)'); c.fillStyle = i % 2 ? '#e8604f' : '#4a9c8a'; c.fillRect(i * 190 - 40, 900, 192, 34); } c.fillStyle = '#6b6478'; c.fillRect(0, 1060, W, 860); for (let i = 0; i < 6; i++) rrect(c, i * 220 - 40, 1230, 130, 22, 6, 'rgba(255,255,255,.55)'); const lean = Math.sin(t * 1.2) * 16; figure(c, 420 + lean, 850, 1.45, t, { ...BOON, mood: -1, shock: t > 4 && t < 6 }); line(c, [[830, 1100], [830, 440]], '#4a3b4a', 26); [['ตลาด', 1, '#3c8f5a'], ['บ้าน ?', -1, '#d6533f'], ['ตลาด', -1, '#3c6fb0']].forEach(([s, q, col], i) => { c.save(); c.translate(830, 510 + i * 130); c.rotate(Math.sin(t * 1.7 + i * 2) * 0.16); c.beginPath(); c.moveTo(-150, -46); c.lineTo(150, -46); c.lineTo(150 + (q > 0 ? 50 : 0), 0); c.lineTo(150, 46); c.lineTo(-150, 46); c.lineTo(-150 - (q < 0 ? 50 : 0), 0); c.closePath(); c.fillStyle = col; c.fill(); label(c, s, 0, 4, 66, '#fff', 270); c.restore(); }); };
const busStop = (c, t, p) => { sky(c, '#0f1435', '#28305f', '#5a4470'); stars(c, t, 50, 2, 560); for (let i = 0; i < 7; i++) { const h = 200 + rnd(i) * 230; rrect(c, i * 165 - 20, 930 - h, 146, h, 4, '#1b2148'); for (let j = 0; j < 4; j++) if (rnd(i * 5 + j) > 0.4) rrect(c, i * 165 + 8 + (j % 2) * 56, 960 - h + (j >> 1) * 72, 32, 40, 4, '#ffd98a'); } c.fillStyle = '#3a3a56'; c.fillRect(0, 1090, W, 830); glow(c, 380, 760, 520, '255,225,150', 0.5); rrect(c, 70, 470, 620, 46, 14, '#2f8f86'); for (const x of [96, 650]) rrect(c, x, 510, 20, 590, 6, '#6d7690'); rrect(c, 90, 378, 330, 92, 14, '#f4f7fa'); label(c, 'ป้ายรถเมล์', 255, 428, 62, '#2b3a6b', 300); const x = lerp(1300, 850, easeOut((p - 0.28) / 0.2)); figure(c, 390, 830, 1.35, t, { ...BOON, mood: -1 }); rrect(c, 110, 1085, 560, 38, 12, '#a5643e'); paper(c, 470, 1040, 0.62, 0.14); circle(c, 440, 1086, 40, BOON.skin); circle(c, 510, 1090, 40, BOON.skin); figure(c, x, 810, 1.4, t, { ...OM, mood: p > 0.55 ? 0 : -1, shock: p > 0.3 && p < 0.55 }); };
// The father's own handwriting. Big text: one line of the note between each |.
const dadNote = (c, t, p, text) => { sky(c, '#3b2f58', '#7a4a68', '#d38a62'); glow(c, 540, 680, 700, '255,235,180', 0.6); const k = easeBack(t / 0.6); c.save(); c.translate(540, 690); c.rotate(-0.04 + Math.sin(t) * 0.01); c.scale(k, k); rrect(c, -412, -424, 850, 880, 12, 'rgba(40,15,40,.3)'); rrect(c, -425, -440, 850, 880, 12, '#fff6dc'); for (const [a, b, d, e] of [[-425, 10, 425, -6], [-8, -440, 6, 440]]) line(c, [[a, b], [d, e]], 'rgba(150,120,80,.2)', 8); const L = (text || 'ลูกชายชื่อโอม|ชอบกินไข่เจียว|อย่าลืมถามเขาว่า|กินข้าวหรือยัง').split('|'), at = [0.26, 0.4, 0.62, 0.76]; L.slice(0, 4).forEach((s, i) => { const y = -300 + i * 185, w = clamp((p - at[i]) / 0.11); line(c, [[-370, y + 72], [370, y + 72]], '#d9c79a', 4); c.save(); c.beginPath(); c.rect(-400, y - 95, 800 * w, 180); c.clip(); c.rotate((i % 2 ? 1 : -1) * 0.012); label(c, s, 0, y, 112, i === 3 ? '#c23b3b' : '#33427c', 740, 400); c.restore(); }); c.save(); c.translate(330, 385); c.rotate(0.3); circle(c, 0, 0, 24, 'rgba(120,170,220,.35)'); c.restore(); c.restore(); };
const omCry = (c, t) => { sky(c, '#1d2348', '#454478', '#a86a7e'); glow(c, 540, 640, 620, '255,215,170', 0.45); figure(c, 540, 850, 1.75, t, { ...OM, mood: -1 }); drops(c, 540, 850, 1.75, t); paper(c, 800, 1040, 0.85, 0.16); circle(c, 740, 1100, 48, OM.skin); };
const brainDoc = (c, t) => { sky(c, '#e6f0f8', '#c3d9ea', '#86a9c6'); rrect(c, 70, 390, 380, 420, 18, '#fff'); rrect(c, 70, 390, 380, 70, 18, '#2f9d94'); label(c, 'ภาวะสมองเสื่อม', 260, 427, 46, '#fff', 340); c.save(); c.translate(260, 640); for (const [x, y, r2] of [[-70, -20, 62], [-20, -66, 66], [48, -56, 62], [86, 2, 56], [30, 26, 70], [-50, 40, 56]]) circle(c, x, y, r2, '#f29bb0'); for (const [x, y, r2, a] of [[-60, -20, 40, 0], [10, -50, 44, 1], [60, 0, 38, 2], [-10, 30, 40, 3]]) { c.beginPath(); c.arc(x, y, r2, a, a + 2.6); c.strokeStyle = '#d06a86'; c.lineWidth = 9; c.stroke(); } const q = 0.5 + 0.5 * Math.sin(t * 3); circle(c, 62, -48, 34, `rgba(90,70,120,${0.35 + 0.4 * q})`); circle(c, -56, 38, 28, `rgba(90,70,120,${0.35 + 0.4 * (1 - q)})`); c.restore(); figure(c, 690, 830, 1.55, t, { ...KAAN, mood: 0, talk: t > 1.6 && mod(t, 2.2) < 1.7 }); c.fillStyle = '#7a9cb8'; c.fillRect(0, 1120, W, 800); c.fillStyle = '#64879f'; c.fillRect(0, 1120, W, 24); rrect(c, 120, 1060, 250, 66, 10, '#fff'); for (let i = 0; i < 2; i++) rrect(c, 144, 1080 + i * 20, 190 - i * 60, 8, 4, '#a9bccb'); };
const forgetTwo = (c, t, p) => { sky(c, '#223a66', '#3f6a94', '#7fa8b4'); const card = (x, k, head, col) => { c.save(); c.translate(x, 740); c.scale(k, k); rrect(c, -222, -330, 456, 700, 34, 'rgba(10,20,50,.3)'); rrect(c, -230, -340, 460, 700, 34, '#fffaf0'); rrect(c, -230, -340, 460, 120, 34, col); c.fillStyle = col; c.fillRect(-230, -270, 460, 50); label(c, head, 0, -280, 62, '#fff', 410); c.beginPath(); c.rect(-230, -215, 460, 575); c.clip(); }; const a = easeBack(t / 0.45), b = easeBack((p - 0.44) / 0.07);
  if (a > 0) { card(285, a, 'ลืมตามวัย', '#2f9d6a'); figure(c, 0, 45, 0.85, t, { ...BOON, mood: p > 0.28 ? 1 : 0, kid: false, clothes: 'none' }); c.fillStyle = '#fffaf0'; c.fillRect(-229, 110, 458, 248); if (p > 0.26) { c.save(); c.translate(150, -140); glow(c, 0, 0, 90, '255,220,90', 0.9); circle(c, 0, 0, 40, '#ffd23f'); rrect(c, -18, 34, 36, 26, 6, '#8a8a96'); c.restore(); } label(c, 'บอกแล้ว', 0, 185, 78, '#2b2450', 400); label(c, 'นึกออก ✓', 0, 280, 86, '#1f8a55', 400); c.restore(); }
  if (b > 0) { card(795, b, 'สมองเสื่อม', '#d6433f'); figure(c, 0, 45, 0.85, t, { ...BOON, mood: -1, clothes: 'none' }); c.fillStyle = '#fffaf0'; c.fillRect(-229, 110, 458, 248); label(c, '?', 160, -130 + Math.sin(t * 3) * 10, 130, '#7a6ac0'); label(c, 'บอกแล้ว', 0, 185, 78, '#2b2450', 400); label(c, 'ก็จำไม่ได้ ✗', 0, 280, 86, '#c23030', 410); c.restore(); } };
const tagCard = (c, t, p) => { sky(c, '#ffe6b8', '#ffc98a', '#d98560'); glow(c, 540, 620, 620, '255,255,225', 0.6); figure(c, 340, 820, 1.55, t, BOON); const k = easeBack((p - 0.4) / 0.08); if (k > 0) { c.save(); c.translate(760, 760); c.rotate(0.05); c.scale(k, k); rrect(c, -248, -186, 510, 390, 28, 'rgba(90,40,20,.25)'); rrect(c, -256, -196, 510, 390, 28, '#fff'); rrect(c, -256, -196, 510, 96, 28, '#2f7fb8'); c.fillStyle = '#2f7fb8'; c.fillRect(-256, -140, 510, 40); label(c, 'บัตรติดตัว', 0, -146, 64, '#fff', 440); label(c, 'ชื่อ  พ่อบุญ', 0, -36, 72, '#2b2450', 450); label(c, 'ติดต่อลูกชาย', 0, 58, 62, '#6b5a66', 450); label(c, '08X-XXX-XXXX', 0, 138, 62, '#c23b3b', 450); c.restore(); } };
const omSmile = (c, t, p) => { kitchen(c, t); glow(c, 540, 700, 620, '255,245,200', 0.5); figure(c, 270, 820, 1.25, t, { ...BOON, blush: true }); figure(c, 700, 820, 1.55, t, { ...OM, blush: true, talk: p > 0.5 && mod(t, 1.9) < 1.5 }); dinnerTable(c); omelet(c, 520, 1115, 1.05, t); riceBowl(c, 210, 1115, 0.85); riceBowl(c, 860, 1115, 0.95); for (let i = 0; i < 3; i++) { const e = mod(t * 0.35 + i / 3, 1); label(c, '♥', 470 + Math.sin(i * 2.4) * 90, 620 - e * 170, 84, `rgba(240,85,110,${1 - e})`); } };
// The New Year drive: a mother who waits with the light on, and her son's family in the car.
export const SAI = { skin: '#c78f66', hair: 'lowbun', hairColor: '#8a8590', clothes: 'shawl', shirt: '#5a4b8a', trim: '#e0873c', wrinkles: true, face: 1, seed: 1 };
export const TAN = { skin: '#cc9166', hair: 'tousled', hairColor: '#2c1f1c', clothes: 'raglan', shirt: '#f3eddc', trim: '#2f7d5b', stubble: true, face: 1.03, seed: 2 };
const OON = { skin: '#e2ad84', hair: 'twintails', hairColor: '#3a231d', clothes: 'bearpj', shirt: '#ffd25e', trim: '#b9774a', kid: true, face: 1.08, seed: 3 };
const WIFE = { skin: '#e9b890', hair: 'pixie', hairColor: '#4b2d3a', clothes: 'blouse', shirt: '#b8566f', trim: '#fbe6d4', face: 0.95, seed: 4 };
const CAR = '#2f8fc2';
// The wooden house at night or at dawn, with one lamp over the porch.
const porch = (c, t, dawn = 0) => {
  if (dawn) sky(c, '#5a6aa8', '#f2a28c', '#ffd9a0'); else { sky(c, '#0b1030', '#1f2656', '#3c3a6e'); stars(c, t, 70, 1, 620); }
  hills(c, 1000, 260, 0.005, 200, dawn ? '#6a6a94' : '#161b40'); rrect(c, 130, 480, 640, 640, 6, dawn ? '#9c6848' : '#6b4636'); for (let i = 0; i < 9; i++) line(c, [[130, 540 + i * 66], [770, 540 + i * 66]], 'rgba(40,15,20,.28)', 6); c.beginPath(); c.moveTo(60, 500); c.lineTo(450, 330); c.lineTo(840, 500); c.closePath(); c.fillStyle = dawn ? '#8a4438' : '#54303a'; c.fill(); rrect(c, 180, 640, 170, 480, 6, '#3e2622'); rrect(c, 560, 660, 160, 170, 6, '#ffdf8f'); line(c, [[640, 660], [640, 830]], '#6b4636', 9); c.fillStyle = dawn ? '#7f9a5c' : '#2c4038'; c.fillRect(0, 1110, W, 810);
  line(c, [[450, 420], [450, 520]], '#2a1a20', 8); const f = 0.85 + 0.05 * Math.sin(t * 5); glow(c, 450, 560, 430, '255,214,110', dawn ? 0.45 : f * 0.8); c.beginPath(); c.moveTo(396, 566); c.lineTo(424, 516); c.lineTo(476, 516); c.lineTo(504, 566); c.fillStyle = '#c9493a'; c.fill(); circle(c, 450, 572, 26, '#fff3b8');
};
const lampWait = (c, t) => { porch(c, t); figure(c, 450, 880, 1.4, t, { ...SAI, mood: -1 }); c.save(); c.translate(880, 760); circle(c, 0, 0, 128, '#fff8e6'); c.beginPath(); c.arc(0, 0, 128, 0, TAU); c.strokeStyle = '#c9493a'; c.lineWidth = 20; c.stroke(); for (let i = 0; i < 12; i++) circle(c, Math.sin(i * TAU / 12) * 98, -Math.cos(i * TAU / 12) * 98, i % 3 ? 5 : 9, '#3a2a30'); const m = t * 0.9; line(c, [[0, 0], [Math.sin(m) * 86, -Math.cos(m) * 86]], '#3a2a30', 9); const h = 2.3 + m / 12; line(c, [[0, 0], [Math.sin(h) * 56, -Math.cos(h) * 56]], '#3a2a30', 13); c.restore(); };
// A small car from the side, facing left.
const carSide = (c, x, y, k, t, moving, lights) => { c.save(); c.translate(x, y + (moving ? Math.sin(t * 16) * 3 : 0)); c.scale(k, k); if (lights) { const g = c.createLinearGradient(-300, 0, -720, 0); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-296, -40); c.lineTo(-720, -120); c.lineTo(-720, 90); c.lineTo(-296, -6); c.fill(); } c.beginPath(); c.moveTo(-310, 40); c.quadraticCurveTo(-320, -60, -210, -74); c.lineTo(-120, -190); c.quadraticCurveTo(-100, -206, 0, -206); c.lineTo(120, -204); c.quadraticCurveTo(160, -200, 210, -84); c.quadraticCurveTo(310, -70, 306, 40); c.closePath(); c.fillStyle = CAR; c.fill(); c.beginPath(); c.moveTo(-168, -82); c.lineTo(-100, -176); c.lineTo(-10, -176); c.lineTo(-10, -82); c.closePath(); c.fillStyle = lights ? '#ffe6a0' : '#bfe6f5'; c.fill(); c.beginPath(); c.moveTo(14, -82); c.lineTo(14, -176); c.lineTo(108, -176); c.lineTo(162, -82); c.closePath(); c.fill(); rrect(c, -312, -34, 34, 34, 10, '#fff3b0'); rrect(c, 278, -34, 28, 34, 8, '#e8463f'); rrect(c, 30, -44, 48, 12, 6, 'rgba(0,0,0,.3)'); for (const q of [-180, 180]) { circle(c, q, 44, 62, '#20222f'); circle(c, q, 44, 32, '#c4ccd6'); c.save(); c.translate(q, 44); c.rotate(moving ? -t * 9 : 0); line(c, [[-22, 0], [22, 0]], '#7f8a99', 8); line(c, [[0, -22], [0, 22]], '#7f8a99', 8); c.restore(); } c.restore(); };
const gift = (c, x, y, s, a, b) => { rrect(c, x - s, y - s, s * 2, s * 1.7, 8, a); c.fillStyle = b; c.fillRect(x - s * 0.18, y - s, s * 0.36, s * 1.7); c.fillRect(x - s, y - s * 0.4, s * 2, s * 0.32); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(x + q * s * 0.36, y - s * 1.15, s * 0.36, s * 0.2, q * -0.5, 0, TAU); c.fill(); } };
const packCar = (c, t) => { sky(c, '#ff9d7a', '#ffcf94', '#ffe9c0'); for (let i = 0; i < 7; i++) { const h = 260 + rnd(i + 2) * 300; rrect(c, i * 165 - 30, 960 - h, 150, h + 160, 5, ['#c97f7a', '#b8707e', '#d9958a'][i % 3]); for (let j = 0; j < 6; j++) rrect(c, i * 165 - 6 + (j % 2) * 58, 990 - h + (j >> 1) * 78, 36, 44, 4, 'rgba(255,240,190,.6)'); } c.fillStyle = '#8b7a86'; c.fillRect(0, 1090, W, 830); figure(c, 250, 740, 1.15, t, { ...TAN, blush: true }); figure(c, 800, 740, 1.1, t, WIFE); figure(c, 530, 800, 0.95, t, { ...OON, blush: true, talk: mod(t, 2) < 1 }); c.fillStyle = '#8b7a86'; c.fillRect(0, 1090, W, 830); c.beginPath(); c.ellipse(540, 1226, 470, 34, 0, 0, TAU); c.fillStyle = 'rgba(40,20,40,.3)'; c.fill(); carSide(c, 540, 1085, 1.35, t); gift(c, 430, 800, 58, '#e8463f', '#ffd95c'); gift(c, 560, 812, 48, '#3fa35c', '#fff'); gift(c, 660, 818, 42, '#8a5fc0', '#ffd95c'); };
const mumCook = (c, t, p) => { sky(c, '#ffe0a6', '#f3b06e', '#a85c44'); for (let i = 0; i < 7; i++) line(c, [[0, 420 + i * 100], [W, 420 + i * 100]], 'rgba(110,50,30,.2)', 8); for (let i = 0; i < 4; i++) { line(c, [[110 + i * 90, 330], [110 + i * 90, 400]], '#6d4028', 7); circle(c, 110 + i * 90, 440, 40, ['#6d7690', '#c9803c', '#8b929f', '#b5523c'][i]); } glow(c, 480, 700, 560, '255,245,200', 0.5); figure(c, 470, 830, 1.5, t, { ...SAI, blush: true, talk: p < 0.52 && mod(t, 2) < 1.6 }); line(c, [[300, 1080], [270, 960], [322, 840]], SAI.trim, 58); c.save(); c.translate(326, 770); c.rotate(-0.15); rrect(c, -30, -72, 60, 140, 14, '#23222e'); c.restore(); circle(c, 330, 800, 36, SAI.skin); c.fillStyle = '#7d4a33'; c.fillRect(0, 1110, W, 810); c.beginPath(); c.moveTo(640, 960); c.lineTo(1000, 960); c.lineTo(970, 1130); c.quadraticCurveTo(820, 1160, 670, 1130); c.closePath(); c.fillStyle = '#8b929f'; c.fill(); c.beginPath(); c.ellipse(820, 960, 182, 38, 0, 0, TAU); c.fillStyle = '#d98a2b'; c.fill(); for (let i = 0; i < 9; i++) circle(c, 690 + i * 33, 958 + (i % 3) * 10 - 8, 14, ['#5c9e4a', '#f3d9a0', '#c93f34'][i % 3]); steam(c, 760, 900, t, 1); steam(c, 880, 900, t + 1, 1); };
// Looking in through the windscreen. In Thailand the driver sits on the viewer's left.
function cabin(c, t, { tan, wife = { sleep: 1, mood: 0 }, oon = { sleep: 1, mood: 0 }, tilt = 0, nod = 0, open }) {
  sky(c, '#070b24', '#151c46', '#28284e'); stars(c, t, 40, 1, 420); for (let i = 0; i < 6; i++) { const k = mod(t * 0.55 + i / 6, 1), q = i % 2 ? 1 : -1; glow(c, 540 + q * (120 + 640 * k * k), 560 - 260 * k * k, 40 + 150 * k, '255,210,120', 0.6 * k); }
  c.save(); c.translate(540, 900); c.rotate(tilt); c.translate(-540, -900); c.beginPath(); c.moveTo(20, 1180); c.lineTo(110, 470); c.quadraticCurveTo(130, 400, 220, 396); c.lineTo(860, 396); c.quadraticCurveTo(950, 400, 970, 470); c.lineTo(1060, 1180); c.fillStyle = CAR; c.fill(); c.save(); c.beginPath(); c.moveTo(96, 1040); c.lineTo(164, 500); c.quadraticCurveTo(172, 452, 226, 450); c.lineTo(854, 450); c.quadraticCurveTo(908, 452, 916, 500); c.lineTo(984, 1040); c.closePath(); c.fillStyle = '#2a2c4a'; c.fill(); c.clip(); for (const x of [320, 770]) rrect(c, x - 130, 600, 260, 520, 60, '#3d3f63'); glow(c, 540, 900, 520, '255,215,150', 0.28);
  figure(c, 545, 775, 0.78, t, { ...OON, ...oon }); c.save(); c.translate(770, 1100); c.rotate(0.09); c.translate(-770, -1100); figure(c, 770, 830, 1.1, t, { ...WIFE, ...wife }); c.restore(); c.save(); c.translate(315, 1100); c.rotate(nod); c.translate(-315, -1100); figure(c, 315, 820, 1.2, t, { ...TAN, ...tan }); c.restore(); c.fillStyle = '#1b1d35'; c.fillRect(60, 1000, 960, 60); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(620, 440); c.lineTo(760, 440); c.lineTo(560, 1060); c.lineTo(380, 1060); c.fill(); c.restore();
  c.save(); c.translate(315, 1050); c.scale(1, 0.62); c.beginPath(); c.arc(0, 0, 150, Math.PI, TAU); c.strokeStyle = '#14152a'; c.lineWidth = 34; c.stroke(); c.restore(); for (const q of [-1, 1]) circle(c, 315 + q * 118, 990, 34, TAN.skin); c.beginPath(); c.moveTo(20, 1060); c.quadraticCurveTo(540, 1010, 1060, 1060); c.lineTo(1080, H); c.lineTo(0, H); c.fillStyle = CAR; c.fill(); c.beginPath(); c.moveTo(60, 1090); c.quadraticCurveTo(540, 1044, 1020, 1090); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 8; c.stroke(); for (const q of [-1, 1]) { glow(c, 540 + q * 400, 1240, 220, '255,240,170', 0.6); c.beginPath(); c.ellipse(540 + q * 400, 1240, 96, 62, 0, 0, TAU); c.fillStyle = '#fff6cf'; c.fill(); } rrect(c, 360, 1530, 360, 110, 14, '#fff'); label(c, 'กลับบ้าน', 540, 1588, 76, '#2b2450'); c.restore();
}
const zzz = (c, x, y, t, k = 1) => { for (let i = 0; i < 3; i++) { const e = mod(t * 0.45 + i / 3, 1); c.globalAlpha = Math.sin(e * Math.PI); label(c, 'Z', x + e * 90 * k, y - e * 170 * k, (50 + e * 50) * k, '#fff'); c.globalAlpha = 1; } };
const nightDrive = (c, t, p) => { const y = mod(t, 3) > 1.6 && p > 0.4; cabin(c, t, { tan: { mood: 0, shock: y, sleep: p > 0.4 ? (y ? 0.85 : 0.5) : 0 } }); zzz(c, 800, 600, t, 0.8); zzz(c, 560, 640, t + 1, 0.6); };
const windowDrive = (c, t) => { cabin(c, t, { tan: { mood: 1, sleep: 0.35 } }); for (let i = 0; i < 5; i++) { const e = mod(t * 0.8 + i / 5, 1), y = 560 + i * 88; c.globalAlpha = Math.sin(e * Math.PI) * 0.8; c.beginPath(); c.moveTo(-60 + e * 300, y); c.bezierCurveTo(20 + e * 300, y - 40, 80 + e * 300, y + 40, 150 + e * 300, y - 6); c.strokeStyle = '#d9f1ff'; c.lineWidth = 11; c.stroke(); c.globalAlpha = 1; } for (let i = 0; i < 5; i++) { const e = mod(t * 0.55 + i / 5, 1); c.globalAlpha = Math.sin(e * Math.PI); label(c, i % 2 ? '♫' : '♪', 560 + Math.sin(i * 2.3) * 270, 960 - e * 470, 120, ['#ffd95f', '#ff8da0', '#8fe0c0'][i % 3]); c.globalAlpha = 1; } };
// Four seconds asleep: the car drifts while the metres count up.
const nodOff = (c, t, p) => {
  if (p < 0.4) { const k = clamp(p / 0.3); cabin(c, t, { tan: { mood: 0, sleep: 0.4 + 0.6 * k }, nod: 0.1 * k }); return; }
  const e = clamp((p - 0.42) / 0.5), v = 340; sky(c, '#0a0f2c', '#1b2250', '#2c2e58'); stars(c, t, 40, 1, 480); c.fillStyle = '#22382f'; c.fillRect(0, v + 210, W, H); c.beginPath(); c.moveTo(500, v + 210); c.lineTo(580, v + 210); c.lineTo(1060, H); c.lineTo(20, H); c.fillStyle = '#3b3c55'; c.fill(); for (const q of [-1, 1]) line(c, [[540 + q * 36, v + 210], [540 + q * 500, H]], '#f5f0dc', 10);
  for (let i = 0; i < 7; i++) { const k = mod(t * 0.9 + i / 7, 1), y = v + 210 + 1400 * k * k; c.fillStyle = '#ffd95c'; c.fillRect(540 - 13 * k, y, 4 + 26 * k, 16 + 130 * k); } for (let i = 0; i < 5; i++) { const k = mod(t * 0.9 + i / 5, 1), y = v + 230 + 1000 * k * k; for (const q of [-1, 1]) { const x = 540 + q * (60 + 560 * k * k); line(c, [[x, y], [x, y - 260 * k]], '#8b8fae', 3 + 12 * k); circle(c, x, y - 262 * k, 16 * k, '#ffe9a0'); } }
  const x = 480 + e * e * 330; c.save(); c.translate(x, 1010); c.rotate(e * 0.16); c.scale(1.05, 1.05); c.beginPath(); c.moveTo(-170, -40); c.lineTo(-116, -196); c.quadraticCurveTo(0, -222, 116, -196); c.lineTo(170, -40); c.closePath(); c.fillStyle = CAR; c.fill(); c.beginPath(); c.moveTo(-126, -56); c.lineTo(-92, -170); c.quadraticCurveTo(0, -188, 92, -170); c.lineTo(126, -56); c.closePath(); c.fillStyle = '#1d2340'; c.fill(); rrect(c, -190, -56, 380, 130, 34, CAR); for (const q of [-1, 1]) { rrect(c, q * 140 - 36, -30, 72, 44, 14, '#ff4d43'); rrect(c, q * 136 - 30, 60, 60, 62, 12, '#171927'); } rrect(c, -66, -14, 132, 46, 8, '#fff'); c.restore();
  rrect(c, 90, 430, 420, 190, 36, 'rgba(10,8,30,.78)'); label(c, `${(4 * e).toFixed(1)} วินาที`, 300, 528, 92, '#fff', 380); rrect(c, 570, 430, 420, 190, 36, 'rgba(214,51,63,.92)'); label(c, `${Math.round(100 * e)} เมตร`, 780, 528, 100, '#fff', 380);
};
const kidShout = (c, t, p) => { const w = clamp((p - 0.42) / 0.05); cabin(c, t, { tan: { mood: -1, shock: w >= 1, sleep: w >= 1 ? 0 : 1 }, nod: 0.1 * (1 - w), tilt: 0.05 * (1 - w) + (w >= 1 && p < 0.6 ? Math.sin(t * 22) * 0.012 : 0), oon: { mood: -1, shock: true }, wife: w >= 1 ? { mood: -1, shock: true } : undefined }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2, b = 150 + Math.sin(t * 12) * 12; if (p < 0.5) line(c, [[545 + Math.cos(a) * b, 700 + Math.sin(a) * b], [545 + Math.cos(a) * (b + 46), 700 + Math.sin(a) * (b + 46)]], '#ffe14a', 15); } };
const tanShaken = (c, t) => { sky(c, '#1a1c48', '#44366c', '#99586a'); glow(c, 540, 640, 600, '255,205,170', 0.45); figure(c, 540, 830, 1.7, t, { ...TAN, mood: -1, shock: t < 1.8 }); for (const q of [-1, 1]) { const j = Math.sin(t * 38 + q) * 6; line(c, [[540 + q * 250, 1180], [540 + q * 180, 1070 + j]], TAN.trim, 74); circle(c, 540 + q * 172 + j, 1040 + j, 56, TAN.skin); for (let i = 0; i < 4; i++) line(c, [[540 + q * 172 - 36 + i * 24 + j, 1020 + j], [540 + q * 172 - 42 + i * 28 + j, 962 + j]], TAN.skin, 21); } for (let i = 0; i < 4; i++) { const e = mod(t * 0.7 + i / 4, 1); circle(c, 540 + [-150, 160, -130, 140][i], 640 + e * 150, 11, `rgba(150,215,250,${1 - e})`); } };
const restStop = (c, t, p) => { sky(c, '#0d1236', '#28305e', '#55507e'); stars(c, t, 60, 1, 600); moonDisc(c, 250, 500, 74, t, 2); c.fillStyle = '#434560'; c.fillRect(0, 1040, W, 880); for (let i = 0; i < 5; i++) line(c, [[40 + i * 250, 1080], [-30 + i * 250, 1300]], 'rgba(255,255,255,.5)', 12); line(c, [[850, 1060], [850, 520]], '#8b929f', 24); rrect(c, 680, 400, 340, 270, 26, '#1f6fc0'); label(c, 'P', 850, 490, 150, '#fff'); label(c, 'จุดพักรถ', 850, 612, 74, '#fff', 310); glow(c, 850, 560, 330, '160,205,255', 0.3); const x = lerp(1500, 470, easeOut(p / 0.34)); carSide(c, x, 1050, 1.25, t, p < 0.34, p < 0.42); if (p > 0.5) { zzz(c, 440, 800, t, 1.2); const k = easeBack((p - 0.55) / 0.08); c.save(); c.translate(250, 730); c.scale(k, k); circle(c, 0, 0, 118, '#fff'); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 98, -Math.PI / 2, -Math.PI / 2 + TAU / 3 * clamp((p - 0.6) / 0.35)); c.fillStyle = '#5fc79a'; c.fill(); label(c, '20', 0, -14, 98, '#2b2450'); label(c, 'นาที', 0, 54, 46, '#2b2450'); c.restore(); } };
const dawnWait = (c, t, p) => { porch(c, t, p > 0.42 ? 1 : 0); figure(c, 430, 880, 1.4, t, { ...SAI, mood: p > 0.8 ? 1 : p > 0.42 ? 0 : -1, sleep: p < 0.36 ? 0.45 : 0 }); if (p > 0.62) carSide(c, lerp(1500, 960, easeOut((p - 0.62) / 0.24)), 1130, 0.95, t, p < 0.86, true); };
const arms = (c, x1, y1, x2, y2, col, skin) => { line(c, [[x1, y1], [(x1 + x2) / 2, Math.max(y1, y2) + 14], [x2, y2]], col, 58); circle(c, x2, y2, 36, skin); };
const tanHome = (c, t, p) => { porch(c, t, 1); const k = easeOut((p - 0.55) / 0.2); figure(c, lerp(760, 690, k), 790, 1.45, t, { ...TAN, mood: -1, talk: p < 0.5 && mod(t, 1.9) < 1.5 }); figure(c, lerp(240, 400, k), 860, 1.35, t, { ...SAI, mood: p > 0.6 ? 1 : 0, sleep: k > 0.9 ? 1 : 0 }); if (k > 0.6) arms(c, 520, 1050, 770, 1040, SAI.trim, SAI.skin); };
const hugMum = (c, t) => { porch(c, t, 1); glow(c, 540, 760, 640, '255,245,200', 0.5); figure(c, 845, 800, 1.1, t, { ...WIFE, blush: true }); figure(c, 590, 770, 1.4, t, { ...TAN, blush: true }); figure(c, 300, 840, 1.4, t, { ...SAI, blush: true, talk: mod(t, 1.9) < 1.4 }); figure(c, 770, 1000, 0.95, t, { ...OON, blush: true }); arms(c, 440, 1060, 640, 1030, SAI.trim, SAI.skin); for (let i = 0; i < 4; i++) { const e = mod(t * 0.35 + i / 4, 1); label(c, '♥', [90, 990, 180, 930][i], 720 - e * 260, 84, `rgba(240,80,105,${1 - e})`); } };
const wakeMyth = (c, t, p) => { sky(c, '#1c2a5a', '#38508c', '#7d8fc0'); [['เปิดกระจก', 290], ['เปิดเพลงดังๆ', 790]].forEach(([s, x], i) => { const k = easeBack((p - 0.05 - i * 0.16) / 0.07); if (k <= 0) return; c.save(); c.translate(x, 600); c.scale(k, k); rrect(c, -220, -190, 440, 390, 34, '#fffaf0'); if (i) { label(c, '♫', -60, -50, 190, '#8a5fc0'); label(c, '♪', 80, -20, 150, '#e8604f'); } else for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-140, -110 + j * 58); c.bezierCurveTo(-50, -150 + j * 58, 40, -70 + j * 58, 140, -110 + j * 58); c.strokeStyle = '#4aa8d8'; c.lineWidth = 18; c.stroke(); } label(c, s, 0, 130, 66, '#2b2450', 400); if (p > 0.36) { line(c, [[-130, -130], [130, 70]], '#e8362f', 26); line(c, [[130, -130], [-130, 70]], '#e8362f', 26); } c.restore(); }); const k = easeBack((p - 0.58) / 0.08); if (k > 0) { c.save(); c.translate(540, 975); c.scale(k, k); rrect(c, -430, -120, 860, 240, 50, '#1f9d62'); rrect(c, -396, -86, 172, 172, 28, '#1f6fc0'); label(c, 'P', -310, 6, 150, '#fff'); label(c, 'ง่วง = จอดพัก', 105, 6, 108, '#fff', 590); c.restore(); } };
const homeLamp = (c, t, p) => { porch(c, t); figure(c, 450, 880, 1.4, t, { ...SAI, mood: 1, blush: true }); for (let i = 0; i < 3; i++) { const k = mod(t * 0.42 + i * 0.37, 1.3), x = [900, 110, 960][i], y = [620, 560, 820][i]; if (k < 0.9) for (let j = 0; j < 14; j++) { const a = j * TAU / 14; circle(c, x + Math.cos(a) * 190 * easeOut(k), y - 120 + Math.sin(a) * 190 * easeOut(k) + 60 * k * k, 10 * (1 - k), ['#ffd95f', '#ff8da0', '#8fe0f0'][i]); } } carSide(c, lerp(1500, 940, easeOut((p - 0.45) / 0.35)), 1130, 0.95, t, p > 0.45 && p < 0.8, true); };
// The drinks stall: a woman who refuses to sell sweet tea to a motorbike-taxi rider.
export const PORN = { skin: '#dca077', hair: 'clawclip', hairColor: '#5b2333', clothes: 'halter', shirt: '#d4547c', trim: '#2f8f86', wrinkles: true, face: 1.1, seed: 1 };
export const CHAI = { skin: '#b67b50', hair: 'undercut', hairColor: '#1c161c', clothes: 'winvest', shirt: '#46536b', trim: '#f27a21', face: 1.0, seed: 2 };
const NURSE = { skin: '#f3c8a4', hair: 'nursecap', hairColor: '#40262a', clothes: 'nurse', shirt: '#f7fbff', trim: '#8fc7e8', face: 0.93, seed: 3 };
const HUSBAND = { skin: '#c48a60', hair: 'afro', hairColor: '#2b1e1e', clothes: 'workshirt', shirt: '#7d9b58', trim: '#e9e2bd', moustache: true, face: 1.05, seed: 4 };
// A tall plastic cup of iced tea, and a bottle of water. x, y is the middle of each.
export const teaCup = (c, x, y, k, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); line(c, [[14, -60], [44, -178]], '#e8463f', 13); c.beginPath(); c.moveTo(-62, -88); c.lineTo(62, -88); c.lineTo(46, 100); c.lineTo(-46, 100); c.closePath(); c.fillStyle = '#e88a3c'; c.fill(); c.beginPath(); c.moveTo(-62, -88); c.lineTo(62, -88); c.lineTo(58, -44); c.quadraticCurveTo(0, -20, -58, -44); c.closePath(); c.fillStyle = '#ffe9cf'; c.fill(); for (const [u, v, q] of [[-26, -20, 0.3], [20, -4, -0.3], [-8, 34, 0.7]]) { c.save(); c.translate(u, v); c.rotate(q); rrect(c, -17, -17, 34, 34, 7, 'rgba(255,255,255,.4)'); c.restore(); } line(c, [[-70, -90], [70, -90]], '#fff', 13); c.restore(); };
export const bottle = (c, x, y, k, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -20, -132, 40, 30, 7, '#2f7fd0'); c.beginPath(); c.moveTo(-17, -104); c.lineTo(17, -104); c.quadraticCurveTo(48, -76, 48, -44); c.lineTo(48, 92); c.quadraticCurveTo(48, 106, 34, 106); c.lineTo(-34, 106); c.quadraticCurveTo(-48, 106, -48, 92); c.lineTo(-48, -44); c.quadraticCurveTo(-48, -76, -17, -104); c.fillStyle = '#bfe8fb'; c.fill(); rrect(c, -48, -22, 96, 62, 0, '#4aa8e0'); label(c, 'น้ำ', 0, 10, 46, '#fff'); line(c, [[-32, -48], [-32, -30]], '#fff', 9); line(c, [[-32, 52], [-32, 84]], '#fff', 9); c.restore(); };
const stallStreet = (c, t, dusk) => { if (dusk) sky(c, '#53497f', '#d8787a', '#ffc58a'); else sky(c, '#8fd3ee', '#d6eedd', '#ffeec2'); for (let i = 0; i < 6; i++) { const h = 380 + rnd(i + 4) * 260; rrect(c, i * 190 - 30, 1020 - h, 176, h + 90, 4, (dusk ? ['#6b4c78', '#7d5278', '#5c4a7c'] : ['#e8b98f', '#9cc4b8', '#e3c79a'])[i % 3]); for (let j = 0; j < 6; j++) rrect(c, i * 190 - 4 + (j % 2) * 72, 1050 - h + (j >> 1) * 96, 48, 60, 4, dusk ? 'rgba(255,222,140,.75)' : 'rgba(255,255,255,.5)'); } c.fillStyle = dusk ? '#4d4560' : '#a9a3a6'; c.fillRect(0, 1080, W, 840); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 1080, W, 12); };
const parasol = (c, x) => { line(c, [[x, 480], [x, 1120]], '#d7dbe2', 18); for (let i = 0; i < 6; i++) { const a = x - 420 + i * 140; c.beginPath(); c.moveTo(x, 356); c.lineTo(a, 520); c.quadraticCurveTo(a + 70, 566, a + 140, 520); c.closePath(); c.fillStyle = i % 2 ? '#fff4dd' : '#e4574a'; c.fill(); } };
const cart = (c, y = 1060) => { rrect(c, -20, y, W + 40, 34, 6, '#f6f1e6'); c.fillStyle = '#2f8f86'; c.fillRect(0, y + 34, W, H); for (let i = 0; i < 9; i++) line(c, [[i * 135, y + 40], [i * 135, H]], 'rgba(0,0,0,.12)', 8); rrect(c, 250, y + 500, 580, 170, 24, '#fff4dd'); label(c, 'น้ำชงป้าพร', 540, y + 588, 110, '#c2417a', 520); };
const jars = (c, x, y) => [['#e88a3c', 'ชา'], ['#6b3e2a', 'กาแฟ'], ['#7fae52', 'ชาเขียว']].forEach(([f, s], i) => { rrect(c, x + i * 112, y - 130, 96, 130, 16, f); rrect(c, x + i * 112 + 6, y - 152, 84, 28, 8, '#fff'); label(c, s, x + i * 112 + 48, y - 62, 36, '#fff', 84); });
const holdOut = (c, x1, y1, x2, y2, col, skin) => { line(c, [[x1, y1], [(x1 + x2) / 2, Math.max(y1, y2) + 8], [x2, y2]], col, 54); circle(c, x2, y2, 35, skin); };
const noSale = (c, t) => { stallStreet(c, t); parasol(c, 300); figure(c, 300, 790, 1.35, t, { ...PORN, mood: -1 }); figure(c, 810, 790, 1.4, t, { ...CHAI, mood: -1, shock: mod(t, 4) > 1.4 }); cart(c); teaCup(c, 548, 930, 1.15, Math.sin(t * 5) * 0.03); holdOut(c, 440, 1012, 480, 960, PORN.shirt, PORN.skin); const k = easeBack((t - 0.7) / 0.35); if (k > 0) { c.save(); c.translate(548, 910); c.scale(k, k); c.beginPath(); c.arc(0, 0, 165, 0, TAU); c.strokeStyle = '#e8262f'; c.lineWidth = 28; c.stroke(); line(c, [[-116, -116], [116, 116]], '#e8262f', 28); c.restore(); } };
// A small motorbike from the side, facing right.
const motorbike = (c, x, y, k, t, moving) => { c.save(); c.translate(x, y + (moving ? Math.sin(t * 20) * 3 : 0)); c.scale(k, k); for (const q of [-190, 200]) { circle(c, q, 60, 86, '#22222e'); circle(c, q, 60, 56, '#a9b1bd'); c.save(); c.translate(q, 60); c.rotate(moving ? t * 10 : 0.3); for (let i = 0; i < 4; i++) { c.rotate(TAU / 8); line(c, [[-54, 0], [54, 0]], '#6d7685', 6); } c.restore(); circle(c, q, 60, 13, '#22222e'); } line(c, [[200, 60], [128, -170]], '#c5ccd6', 20); line(c, [[-190, 60], [20, 40]], '#5b6270', 22); c.beginPath(); c.moveTo(-250, -60); c.quadraticCurveTo(-150, -96, -40, -60); c.lineTo(90, -70); c.lineTo(130, -160); c.lineTo(168, -120); c.lineTo(110, 50); c.lineTo(-90, 56); c.closePath(); c.fillStyle = '#d23a45'; c.fill(); rrect(c, -258, -104, 250, 46, 22, '#262230'); line(c, [[128, -170], [82, -204]], '#262230', 18); circle(c, 156, -140, 28, '#fff3b8'); line(c, [[-250, -30], [-90, 72]], '#c5ccd6', 14); c.restore(); };
const winDrink = (c, t, p) => { stallStreet(c, t); figure(c, 420, 750, 1.45, t, { ...CHAI, blush: true, talk: false }); c.fillStyle = '#a9a3a6'; c.fillRect(0, 1092, W, 828); c.beginPath(); c.ellipse(520, 1248, 440, 30, 0, 0, TAU); c.fillStyle = 'rgba(50,40,60,.3)'; c.fill(); motorbike(c, 520, 1050, 1.35, t); teaCup(c, 610, 870, 1, -0.2); holdOut(c, 590, 1010, 612, 900, CHAI.shirt, CHAI.skin); for (let i = 0; i < 3; i++) { const k = easeBack((p - 0.42 - i * 0.11) / 0.06); if (k > 0) teaCup(c, 890, 500 + i * 220, 0.86 * k, 0.05); } };
const waterInstead = (c, t, p) => { stallStreet(c, t); parasol(c, 300); figure(c, 300, 790, 1.35, t, { ...PORN, mood: 0, talk: p > 0.42 && mod(t, 2.4) < 2 }); figure(c, 820, 790, 1.4, t, { ...CHAI, mood: -1, shock: p < 0.42 }); cart(c); const k = easeOut(p / 0.22), b = easeOut((p - 0.62) / 0.14); teaCup(c, lerp(640, 120, k), 965, 1.05); if (p < 0.4) holdOut(c, 210, 1012, lerp(570, 140, k), 1000, PORN.shirt, PORN.skin); if (b > 0) { bottle(c, lerp(300, 580, b), 950, 1.1); holdOut(c, 420, 1012, lerp(270, 540, b), 990, PORN.shirt, PORN.skin); } };
const winAngry = (c, t, p) => { stallStreet(c, t); parasol(c, 170); figure(c, 170, 820, 1.05, t, { ...PORN, mood: -1 }); rrect(c, 0, 1040, 400, 900, 8, '#2f8f86'); rrect(c, 0, 1020, 410, 30, 8, '#f6f1e6'); const k = easeInOutLike((p - 0.7) / 0.28); figure(c, lerp(700, 1260, k), 790, 1.6, t, { ...CHAI, mood: -1, talk: p > 0.2 && p < 0.68 && mod(t, 2) < 1.6 }); if (p < 0.7) { for (let i = 0; i < 3; i++) { const e = mod(t * 0.8 + i / 3, 1); circle(c, 480 + i * 200, 470 - e * 60, 34 * (1 - e) + 10, `rgba(255,255,255,${0.75 * (1 - e)})`); } banknote(c, 440, 930, 1.05, -0.2 + Math.sin(t * 7) * 0.05); banknote(c, 470, 965, 1.05, 0.1); holdOut(c, 560, 1110, 520, 985, CHAI.shirt, CHAI.skin); } };
const easeInOutLike = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const hangBottle = (c, t, p) => { stallStreet(c, t); glow(c, 760, 760, 420, '255,250,200', 0.75); motorbike(c, 500, 1010, 1.75, t); const a = Math.sin(t * 2.4) * 0.09; c.save(); c.translate(650, 660); c.rotate(a); line(c, [[0, 0], [-46, 90]], '#f2f6fa', 9); line(c, [[0, 0], [46, 90]], '#f2f6fa', 9); c.beginPath(); c.moveTo(-62, 84); c.lineTo(62, 84); c.quadraticCurveTo(100, 330, 66, 352); c.lineTo(-66, 352); c.quadraticCurveTo(-100, 330, -62, 84); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); bottle(c, 0, 226, 1.02); c.restore(); [[890, 520], [330, 600], [940, 780]].forEach(([x, y], i) => { const k = easeBack((p - 0.45 - i * 0.1) / 0.06); if (k > 0) label(c, '?', x, y + Math.sin(t * 3 + i) * 12, 190 * k, ['#8a4fc0', '#e4574a', '#2f7fd0'][i]); }); };
const winFaint = (c, t, p) => { stallStreet(c, t); if (p < 0.4) { const k = clamp((p - 0.2) / 0.18); motorbike(c, 780, 1050, 1.1, t); c.save(); c.translate(430, 1180); c.rotate(-0.5 * k * k); c.translate(-430, -1180); figure(c, 430, 790, 1.4, t, { ...CHAI, mood: -1, sleep: 0.3 + 0.7 * k }); c.restore(); for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5; label(c, '★', 430 - 250 * k + Math.cos(a) * 210, 530 + 60 * k + Math.sin(a) * 44, 64, '#ffd93b'); } return; } motorbike(c, 860, 1040, 1, t); const x = lerp(-250, 300, easeOut((p - 0.4) / 0.2)); figure(c, x, 740, 1.3, t, { ...PORN, mood: -1, shock: true }); c.save(); c.translate(660, 1000); c.rotate(-0.95); c.scale(1.12, 1.12); figure(c, 0, 0, 1, t, { ...CHAI, mood: -1, sleep: 1 }); c.restore(); if (p > 0.58) holdOut(c, 420, 1010, 520, 990, PORN.shirt, PORN.skin); };
const ward = (c) => { sky(c, '#e6f6f8', '#cfe8ee', '#a9cfdc'); rrect(c, 640, 380, 330, 330, 14, '#fff'); rrect(c, 660, 400, 290, 290, 6, '#9fd6ef'); line(c, [[805, 400], [805, 690]], '#fff', 14); line(c, [[660, 545], [950, 545]], '#fff', 14); c.fillStyle = '#8fb9c9'; c.fillRect(0, 1100, W, 820); };
const nurseSugar = (c, t, p) => { ward(c); figure(c, 270, 780, 1.35, t, { ...NURSE, mood: 0, talk: p < 0.45 && mod(t, 2) < 1.6 }); figure(c, 800, 830, 1.3, t, { ...CHAI, clothes: 'none', shirt: '#a8d5c8', mood: -1, shock: p > 0.3 && p < 0.65 }); c.save(); c.translate(545, 930); c.rotate(-0.06); rrect(c, -135, -170, 270, 350, 40, '#2c3a52'); rrect(c, -105, -135, 210, 160, 16, '#d8f3d0'); const n = Math.round(320 * easeOut(p / 0.25)); label(c, String(n), 0, -62, 116, n > 200 ? '#d3202c' : '#23402c', 200); label(c, 'น้ำตาลในเลือด', 0, 4, 30, '#23402c', 190); circle(c, 0, 100, 36, '#f27a21'); c.restore(); if (mod(t, 0.9) < 0.5) { c.beginPath(); c.arc(545, 920, 232, 0, TAU); c.strokeStyle = '#e8262f'; c.lineWidth = 14; c.stroke(); } };
const photoCard = (c, x, y, k, a, t, extra) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); rrect(c, -250, -300, 500, 610, 8, '#fffaf0'); c.save(); c.beginPath(); c.rect(-222, -272, 444, 470); c.clip(); c.fillStyle = '#d9c08f'; c.fillRect(-222, -272, 444, 470); c.fillStyle = '#b99a68'; c.fillRect(-222, 90, 444, 120); if (extra) { figure(c, 118, 30, 0.8, 1, { ...PORN, wrinkles: false, blush: true }); figure(c, -92, 12, 0.85, 1, { ...HUSBAND, blush: true }); } else figure(c, 0, 20, 1.12, 1, { ...HUSBAND, blush: true }); c.fillStyle = 'rgba(170,110,40,.2)'; c.fillRect(-222, -272, 444, 470); c.restore(); c.restore(); };
const oldPhoto = (c, t, p) => { ward(c); figure(c, 810, 820, 1.35, t, { ...CHAI, mood: -1, talk: p < 0.32 && mod(t, 1.8) < 1.4 }); figure(c, 290, 800, 1.4, t, { ...PORN, mood: -1, sleep: p > 0.42 && p < 0.62 ? 0.8 : 0 }); const k = easeOut((p - 0.62) / 0.16); if (k > 0) { photoCard(c, 560, lerp(1400, 960, k), 0.5, -0.07, t, true); holdOut(c, 420, 1130, 455, lerp(1450, 1060, k), PORN.shirt, PORN.skin); } };
const husband = (c, t, p) => { sky(c, '#4a3550', '#8a5a5e', '#d69a72'); glow(c, 540, 700, 620, '255,220,160', 0.5); photoCard(c, 540, 680, p < 0.3 ? 1.1 : 0.98, -0.03 + Math.sin(t) * 0.008, t, p < 0.3); if (p < 0.3) return; [['หิวน้ำทั้งวัน', 0.34, 230, 480, '#2f7fd0'], ['เข้าห้องน้ำบ่อย', 0.52, 820, 700, '#8a4fc0'], ['แผลไม่ยอมหาย', 0.72, 290, 980, '#d3202c']].forEach(([s, at, x, y, f]) => { const k = easeBack((p - at) / 0.06); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -205, -60, 410, 120, 32, f); label(c, s, 0, 6, 66, '#fff', 370); c.restore(); }); };
const auntieRegret = (c, t, p) => { sky(c, '#2a2348', '#5c3d64', '#a8606a'); glow(c, 480, 640, 600, '255,205,160', 0.42); figure(c, 420, 800, 1.65, t, { ...PORN, mood: -1, talk: p < 0.62 && mod(t, 2.2) < 1.8 }); photoCard(c, 850, 900, 0.62, 0.08, t); holdOut(c, 660, 1130, 735, 1060, PORN.shirt, PORN.skin); if (p < 0.62) teaCup(c, 880, 520, 0.95, 0.06); for (let i = 0; i < 4; i++) { const e = mod(t * 0.55 + i / 4, 1); c.beginPath(); c.ellipse(420 + (i % 2 ? 78 : -78), 760 + e * 150, 13, 19, 0, 0, TAU); c.fillStyle = `rgba(150,215,250,${1 - e})`; c.fill(); } };
const auntieCare = (c, t, p) => { stallStreet(c, t, true); motorbike(c, 720, 1050, 1.45, t); figure(c, 270, 790, 1.4, t, { ...PORN, mood: p > 0.4 ? 1 : 0, blush: true }); const k = easeOut((p - 0.1) / 0.3); bottle(c, lerp(420, 700, k), lerp(980, 860, k), 1); holdOut(c, 400, 1060, lerp(390, 662, k), lerp(1010, 890, k), PORN.shirt, PORN.skin); for (let i = 0; i < 4; i++) { const e = mod(t * 0.35 + i / 4, 1); label(c, '♥', 600 + i * 110, 720 - e * 250, 90, `rgba(255,120,140,${1 - e})`); } };
const spoon = (c, x, y, k, on) => { c.save(); c.translate(x, y); c.scale(k, k); line(c, [[22, 0], [92, 0]], '#aeb7c4', 13); c.beginPath(); c.ellipse(-8, 0, 40, 27, 0, 0, TAU); c.fillStyle = '#aeb7c4'; c.fill(); c.beginPath(); c.ellipse(-8, -9, 31, 21, 0, 0, TAU); c.fillStyle = on ? '#fff' : '#ffb3b3'; c.fill(); c.restore(); };
const sugarSpoons = (c, t, p) => { sky(c, '#3a2350', '#7a3f6a', '#d9806a'); rrect(c, 60, 390, 960, 420, 36, '#fffaf0'); teaCup(c, 185, 620, 1.35); const n = Math.floor(clamp((p - 0.06) / 0.36) * 11.01); for (let i = 0; i < n; i++) spoon(c, 375 + (i % 4) * 140, 475 + (i >> 2) * 82, 0.9, i < 6); label(c, `${n} ช้อนชา`, 660, 745, 104, '#d3202c', 600); const k = easeBack((p - 0.55) / 0.07); if (k > 0) { c.save(); c.translate(540, 1000); c.scale(k, k); rrect(c, -480, -140, 960, 290, 36, '#1f9d62'); label(c, 'วันละไม่เกิน', -230, -40, 76, '#fff', 400); label(c, '6 ช้อนชา', -230, 64, 104, '#ffe14a', 420); for (let i = 0; i < 6; i++) spoon(c, 80 + (i % 3) * 140, -38 + (i > 2 ? 90 : 0), 0.9, true); c.restore(); } };
const winReturn = (c, t, p) => { stallStreet(c, t); parasol(c, 300); figure(c, 300, 790, 1.35, t, { ...PORN, blush: true }); figure(c, lerp(1250, 800, easeOut(p / 0.2)), 790, 1.4, t, { ...CHAI, blush: true, talk: p > 0.48 && mod(t, 2) < 1.6 }); cart(c); jars(c, 40, 1062); bottle(c, 500, 950, 0.95); };
const freeWater = (c, t, p) => { stallStreet(c, t); glow(c, 540, 720, 620, '255,250,200', 0.6); parasol(c, 300); figure(c, 300, 790, 1.35, t, { ...PORN, blush: true, talk: t < 2.6 }); figure(c, 800, 790, 1.4, t, { ...CHAI, blush: true }); cart(c); const k = easeOut(p / 0.25); bottle(c, lerp(440, 556, k), 940, 1.1); holdOut(c, 400, 1012, lerp(400, 512, k), 985, PORN.shirt, PORN.skin); if (k > 0.8) holdOut(c, 690, 1012, 602, 960, CHAI.shirt, CHAI.skin); for (let i = 0; i < 4; i++) { const e = mod(t * 0.35 + i / 4, 1); label(c, '♥', 556 + [-60, 60, -20, 30][i], 760 - e * 250, 88, `rgba(240,80,105,${1 - e})`); } };
// The gas leak at two in the morning: a young tenant and the grumpy neighbour who sniffs at every door.
export const MIN = { skin: '#f2c7a2', hair: 'hime', hairColor: '#2a2140', clothes: 'pajama', shirt: '#7f74d6', trim: '#ffe28a', face: 0.93, seed: 1 };
export const KHEM = { skin: '#c08257', hair: 'buzz', hairColor: '#9d9aa3', clothes: 'singlet', shirt: '#f4f5f8', trim: '#c23b44', moustache: '#ebe9ee', wrinkles: true, face: 1.13, seed: 2 };
const PHAI = { skin: '#d39a6e', hair: 'firehelmet', hairColor: '#e5b01f', clothes: 'firecoat', shirt: '#5a4a34', trim: '#e8d23a', face: 0.99, seed: 3 };
const PHAIKID = { skin: '#d39a6e', hair: 'cowlick', hairColor: '#33231c', clothes: 'none', shirt: '#69b7a8', kid: true, face: 1.04, seed: 4 };
const YOUNGKHEM = { ...KHEM, moustache: '#3a2a26', hair: 'firehelmet', hairColor: '#d3382f', clothes: 'firecoat', shirt: '#3b4257', trim: '#e8d23a', wrinkles: false, face: 1.08 };
const flatDoor = (c, x, y, k, no, open) => { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -170, -20, 340, 720, 8, '#5d4a52'); rrect(c, -148, 0, 296, 700, 4, open ? '#14122a' : '#8f6a55'); if (!open) { rrect(c, -112, 50, 224, 250, 6, 'rgba(0,0,0,.13)'); rrect(c, -112, 350, 224, 290, 6, 'rgba(0,0,0,.13)'); circle(c, 110, 350, 18, '#e3c35a'); rrect(c, -52, 90, 104, 66, 8, '#fff4dc'); label(c, no, 0, 126, 54, '#4a3540'); } c.restore(); };
const corridor = (c, lit = true) => { if (lit) sky(c, '#6f7a99', '#9aa3b8', '#8a8f9f'); else sky(c, '#262a48', '#3d4266', '#30334f'); c.fillStyle = lit ? '#5f6478' : '#23253f'; c.fillRect(0, 1130, W, 800); for (let i = 0; i < 5; i++) line(c, [[540 + (i - 2) * 120, 1130], [540 + (i - 2) * 380, H]], 'rgba(255,255,255,.08)', 8); if (lit) glow(c, 540, 362, 420, '255,250,210', 0.5); };
const gasFog = (c, t, a = 0.3, y = 1000) => { for (let i = 0; i < 9; i++) { const x = mod(i * 150 + t * (26 + i * 5), 1350) - 130; c.save(); c.translate(x, y + (i % 3) * 66 + Math.sin(t + i) * 20); c.scale(1, 0.42); glow(c, 0, 0, 290, '200,236,96', a * (1.25 + 0.4 * Math.sin(t * 0.9 + i * 2))); c.restore(); } };
const nightRoom = (c, dim = true) => { if (dim) sky(c, '#0d0f26', '#1b1d3e', '#15162f'); else sky(c, '#4d4a78', '#6d6390', '#5a5078'); rrect(c, 690, 400, 300, 330, 10, dim ? '#2c3466' : '#40508e'); circle(c, 890, 480, 40, '#f3eecb'); line(c, [[840, 400], [840, 730]], '#10122a', 12); line(c, [[690, 565], [990, 565]], '#10122a', 12); };
const bangs = (c, x, y, t) => { for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i * 0.5, b = 110 + Math.abs(Math.sin(t * 11)) * 34; line(c, [[x + Math.cos(a) * b, y + Math.sin(a) * b], [x + Math.cos(a) * (b + 64), y + Math.sin(a) * (b + 64)]], '#ffd93b', 18); } };
const knockDoor = (c, t, p) => { corridor(c, false); const hit = Math.abs(Math.sin(t * 9)); c.save(); c.translate(hit > 0.9 ? 6 : 0, 0); flatDoor(c, 760, 430, 1.12, '204'); c.restore(); glow(c, 300, 760, 460, '255,190,120', 0.35); figure(c, 300, 800, 1.55, t, { ...KHEM, mood: -1, shock: p > 0.3 && p < 0.55 }); line(c, [[520, 1080], [610, 960], [650 - hit * 34, 830]], KHEM.skin, 58); circle(c, 656 - hit * 34, 806, 48, KHEM.skin); bangs(c, 690, 790, t); if (p > 0.3) { const k = easeBack((p - 0.3) / 0.06); c.save(); c.translate(780, 540); c.rotate(0.06); c.scale(k, k); rrect(c, -250, -88, 500, 176, 40, '#e8262f'); label(c, 'อย่าเปิดไฟ!', 0, 8, 112, '#fff', 450); c.restore(); } };
const grumpyUncle = (c, t, p) => { corridor(c); flatDoor(c, 220, 470, 0.95, '203'); flatDoor(c, 880, 470, 0.95, '204'); figure(c, 340, 790, 1.55, t, { ...KHEM, mood: -1, talk: mod(t, 2.6) < 1.9 }); figure(c, 850, 850, 1.25, t, { ...MIN, mood: -1 }); for (let i = 0; i < 3; i++) { const e = mod(t * 0.7 + i / 3, 1); label(c, ['#', '!', '*'][i], 560 + i * 50 + e * 50, 700 - i * 60 - e * 80, 96, `rgba(214,51,63,${1 - e})`); } };
const uncleSniff = (c, t, p) => { corridor(c); flatDoor(c, 800, 440, 1.1, '205'); if (p < 0.5) { figure(c, 440 + Math.sin(t * 1.3) * 26, 800, 1.5, t, { ...KHEM, mood: 0, sleep: 0.55 }); for (let i = 0; i < 3; i++) { const e = mod(t * 0.7 + i / 3, 1), x = 740 - e * 230; c.beginPath(); c.moveTo(x, 700 + i * 44); c.bezierCurveTo(x + 30, 670 + i * 44, x + 60, 730 + i * 44, x + 96, 698 + i * 44); c.strokeStyle = `rgba(214,240,120,${Math.sin(e * Math.PI)})`; c.lineWidth = 14; c.stroke(); } return; } figure(c, 330, 790, 1.5, t, { ...KHEM, mood: -1, talk: mod(t, 2) < 1.6 }); figure(c, 860, 850, 1.25, t, { ...MIN, mood: -1 }); const k = easeBack((p - 0.55) / 0.08); c.save(); c.translate(620, 520); c.scale(k, k); rrect(c, -180, -80, 360, 160, 50, '#fff'); c.beginPath(); c.moveTo(-110, 60); c.lineTo(-150, 140); c.lineTo(-40, 74); c.fill(); label(c, 'ปิดเตาหรือยัง!', 0, 6, 72, '#c22f38', 320); c.restore(); };
const gasRing = (c, x, y, lit, t) => { rrect(c, x - 250, y, 500, 130, 18, '#3b3f52'); rrect(c, x - 170, y - 26, 340, 30, 8, '#1f2130'); circle(c, x, y + 72, 34, '#d9dde4'); line(c, [[x, y + 72], [x, y + 46]], '#e8262f', 9); if (lit) for (let i = 0; i < 9; i++) { const h = 40 + Math.sin(t * 14 + i * 2) * 12; c.beginPath(); c.moveTo(x - 146 + i * 34, y - 24); c.quadraticCurveTo(x - 132 + i * 34, y - 24 - h * 1.6, x - 116 + i * 34, y - 24); c.fillStyle = i % 2 ? '#4aa8ff' : '#8fd0ff'; c.fill(); } };
const pot = (c, x, y, t, spill) => { rrect(c, x - 190, y - 210, 380, 200, 26, '#c8ced8'); rrect(c, x - 206, y - 224, 412, 28, 12, '#a7aebb'); for (const q of [-1, 1]) rrect(c, x + q * 220 - 32, y - 170, 64, 34, 12, '#4a4e60'); if (spill) { for (let i = 0; i < 9; i++) circle(c, x - 170 + i * 42, y - 236 - Math.abs(Math.sin(t * 5 + i)) * 22, 32, '#fff4d8'); for (const q of [-150, -40, 90, 160]) { const h = 120 + Math.sin(t * 3 + q) * 24; rrect(c, x + q - 18, y - 214, 36, h + 60, 18, '#ffe9b8'); } } };
const potBoil = (c, t, p) => { nightRoom(c, false); const out = p > 0.62; rrect(c, -20, 1010, W + 40, 40, 6, '#e8dfd2'); c.fillStyle = '#7a5a66'; c.fillRect(0, 1050, W, 900); if (p < 0.42) { figure(c, 790, 830, 1.25, t, { ...MIN, sleep: clamp((p - 0.16) / 0.14), mood: 0 }); rrect(c, 560, 1010, 540, 40, 6, '#e8dfd2'); c.fillStyle = '#7a5a66'; c.fillRect(560, 1050, 540, 900); if (p > 0.26) zzz(c, 850, 600, t, 0.9); } gasRing(c, 330, 880, !out, t); pot(c, 330, 866, t, p > 0.46); steam(c, 260, 610, t, 1.3); steam(c, 400, 610, t + 1, 1.3); if (out) { gasFog(c, t, 0.7, 900); const k = easeBack((p - 0.68) / 0.07); if (k > 0) { c.save(); c.translate(800, 620); c.scale(k, k); rrect(c, -200, -120, 400, 240, 34, '#e8262f'); label(c, 'ไฟดับแล้ว', 0, -40, 78, '#fff', 350); label(c, 'แต่แก๊สยังรั่ว', 0, 50, 74, '#ffe14a', 360); c.restore(); } } };
export const wallSwitch = (c, x, y, k, on) => { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -90, -120, 180, 240, 22, '#eef0f5'); rrect(c, -48, -76, 96, 152, 12, '#cfd4de'); rrect(c, -40, on ? -68 : 0, 80, 68, 10, '#fff'); c.restore(); };
const handPoint = (c, x, y, k, skin, sleeve) => { c.save(); c.translate(x, y); c.scale(k, k); line(c, [[-330, 170], [-90, 46]], sleeve, 96); line(c, [[-110, 56], [-60, 30]], skin, 84); circle(c, -40, 22, 58, skin); line(c, [[-20, 6], [82, -26]], skin, 36); for (let i = 0; i < 3; i++) line(c, [[-14, 34 + i * 20], [18, 36 + i * 18]], 'rgba(120,60,40,.35)', 8); c.restore(); };
const darkRoom = (c, t, p) => { nightRoom(c); gasFog(c, t, 0.5, 980); if (p < 0.52) { figure(c, 480, 820, 1.6, t, { ...MIN, mood: -1, shock: p > 0.08 && p < 0.3 }); for (let i = 0; i < 3; i++) { const e = mod(t * 0.6 + i / 3, 1); c.beginPath(); c.moveTo(620 + i * 70, 960 - e * 200); c.bezierCurveTo(660 + i * 70, 920 - e * 200, 590 + i * 70, 880 - e * 200, 640 + i * 70, 830 - e * 200); c.strokeStyle = `rgba(205,240,110,${Math.sin(e * Math.PI)})`; c.lineWidth = 15; c.stroke(); } gasFog(c, t + 9, 0.35, 1080); return; } const k = clamp((p - 0.56) / 0.34); glow(c, 740, 700, 380, '255,120,90', 0.25 + 0.2 * Math.sin(t * 8)); wallSwitch(c, 740, 700, 1.5, false); handPoint(c, lerp(300, 610, k) + Math.sin(t * 24) * 4, 760, 1.25, MIN.skin, MIN.shirt); };
const switchSpark = (c, t, p) => { nightRoom(c); gasFog(c, t, 0.55, 960); if (p < 0.55) { wallSwitch(c, 540, 690, 1.8, p > 0.16); if (p > 0.16) { glow(c, 540, 690, 330, '140,200,255', 0.55 + 0.35 * Math.sin(t * 30)); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + Math.floor(t * 12), r = 170; line(c, [[540 + Math.cos(a) * r, 690 + Math.sin(a) * r], [540 + Math.cos(a + 0.12) * (r + 50), 690 + Math.sin(a + 0.12) * (r + 50)], [540 + Math.cos(a - 0.05) * (r + 110), 690 + Math.sin(a - 0.05) * (r + 110)]], i % 2 ? '#bfe6ff' : '#ffe14a', 12); } } return; } const e = clamp((p - 0.62) / 0.2), g = easeOut(e); for (const [r0, f] of [[560, '#c92c1c'], [430, '#f06a22'], [300, '#ffb42e'], [170, '#fff0b0']]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * TAU / 40, r = r0 * g * (1 + 0.13 * Math.sin(i * 5 + t * 10)) * (i % 2 ? 0.84 : 1); c.lineTo(540 + Math.cos(a) * r, 740 + Math.sin(a) * r * 0.86); } c.fillStyle = f; c.fill(); } if (g > 0.5) label(c, 'ตู้ม!', 540, 750, 230, '#c92c1c', 640); };
const shutValve = (c, t, p) => { if (p < 0.5) { sky(c, '#1a1d3f', '#2c2f5a', '#22244a'); [['ปิดวาล์ว', 0.03, 200], ['เปิดหน้าต่าง', 0.11, 540], ['รีบออกมา', 0.19, 880]].forEach(([s, at, x], i) => { const k = easeBack((p - at) / 0.05); if (k <= 0) return; c.save(); c.translate(x, 690); c.scale(k, k); rrect(c, -158, -260, 316, 520, 34, '#fffaf0'); circle(c, 0, -250, 48, '#ffce3a'); label(c, String(i + 1), 0, -244, 62, '#2b2450'); if (i === 0) { rrect(c, -80, -40, 160, 200, 44, '#3f8f5a'); rrect(c, -34, -84, 68, 50, 8, '#8f97a6'); c.save(); c.translate(0, -104); c.rotate(Math.sin(t * 3) * 0.7); rrect(c, -62, -16, 124, 32, 14, '#e8262f'); c.restore(); } if (i === 1) { rrect(c, -104, -150, 208, 270, 8, '#7a5a48'); rrect(c, -88, -134, 176, 238, 4, '#8fd3ee'); const o = 30 + Math.sin(t * 2) * 14; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 88, -134); c.lineTo(q * (88 - o), -112); c.lineTo(q * (88 - o), 126); c.lineTo(q * 88, 104); c.closePath(); c.fillStyle = '#d7f0fa'; c.fill(); } } if (i === 2) { rrect(c, -84, -150, 168, 280, 6, '#5d4a52'); rrect(c, -66, -132, 132, 262, 4, '#ffeaa0'); line(c, [[-10, 0], [64, 0]], '#1f9d62', 24); line(c, [[34, -36], [74, 0], [34, 36]], '#1f9d62', 24); } label(c, s, 0, 206, 62, '#2b2450', 286); c.restore(); }); return; } corridor(c); flatDoor(c, 860, 430, 1.1, '204', true); gasFog(c, t, 0.3, 1000); const q = (p - 0.5) / 0.5; figure(c, lerp(760, 640, q), 840, 1.25, t, { ...MIN, mood: -1, shock: q < 0.3 }); figure(c, lerp(470, 300, q), 800, 1.45, t, { ...KHEM, mood: 0 }); holdOut(c, lerp(640, 470, q), 1080, lerp(700, 560, q), 1040, KHEM.skin, KHEM.skin); };
const outsideNight = (c, t) => { sky(c, '#0f1230', '#252a56', '#4a3f6a'); stars(c, t, 60, 1, 560); rrect(c, 40, 420, 460, 720, 6, '#5a5678'); for (let i = 0; i < 12; i++) rrect(c, 80 + (i % 3) * 135, 470 + (i / 3 | 0) * 150, 100, 96, 6, i === 4 ? '#c9e27a' : i % 2 ? '#ffdf8f' : '#34375a'); c.fillStyle = '#34344e'; c.fillRect(0, 1100, W, 820); };
const redBlue = (c, t) => { glow(c, 820, 480, 480, mod(t, 0.8) < 0.4 ? '255,60,50' : '70,120,255', 0.55); };
const engine = (c, x, y, k, t) => { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -330, -200, 660, 250, 22, '#d3302a'); rrect(c, -330, -300, 210, 130, 22, '#d3302a'); rrect(c, -306, -276, 150, 104, 12, '#bfe6f5'); rrect(c, -330, -60, 660, 32, 0, '#fff'); label(c, 'ดับเพลิง 199', 110, -124, 78, '#fff', 380); rrect(c, -270, -334, 100, 38, 12, mod(t, 0.6) < 0.3 ? '#4a7dff' : '#ff5a4a'); line(c, [[-90, -232], [310, -232]], '#cfd4de', 14); for (let i = 0; i < 7; i++) line(c, [[-80 + i * 62, -250], [-80 + i * 62, -214]], '#cfd4de', 10); for (const q of [-200, 190]) { circle(c, q, 56, 66, '#1d1e2c'); circle(c, q, 56, 30, '#b9c0cc'); } c.restore(); };
const fireTruck = (c, t, p) => { outsideNight(c, t); redBlue(c, t); engine(c, lerp(1600, 640, easeOut(p / 0.3)), 1000, 1.15, t); if (p > 0.36) { figure(c, 290, 850, 1.3, t, { ...KHEM, mood: 0 }); figure(c, lerp(1300, 780, easeOut((p - 0.36) / 0.26)), 800, 1.4, t, { ...PHAI, mood: 0, shock: p > 0.68 }); } };
const salute = (c, t, p) => { outsideNight(c, t); redBlue(c, t); figure(c, 250, 860, 1.3, t, { ...KHEM, mood: p > 0.55 ? 1 : 0, shock: p > 0.35 && p < 0.55 }); figure(c, 740, 790, 1.55, t, { ...PHAI, mood: 1, blush: true, talk: mod(t, 2.4) < 2 }); line(c, [[1000, 1130], [1030, 900], [915, 690]], PHAI.shirt, 74); c.save(); c.translate(892, 660); c.rotate(-0.55); rrect(c, -62, -22, 124, 44, 20, PHAI.skin); c.restore(); };
const rescueKid = (c, t) => { sky(c, '#4a2f35', '#8a5140', '#c9824e'); glow(c, 540, 640, 640, '255,200,120', 0.55); for (let i = 0; i < 8; i++) { const e = mod(t * 0.16 + i / 8, 1); circle(c, 120 + rnd(i) * 840, 1000 - e * 640, 110 + e * 90, `rgba(90,70,74,${0.36 * Math.sin(e * Math.PI)})`); } flatDoor(c, 850, 430, 1.1, '', true); figure(c, 440, 770, 1.65, t, { ...YOUNGKHEM, mood: 0 }); figure(c, 700, 860, 0.95, t, { ...PHAIKID, mood: -1 }); line(c, [[250, 1130], [400, 1230], [690, 1170]], YOUNGKHEM.shirt, 92); circle(c, 720, 1160, 50, KHEM.skin); c.fillStyle = 'rgba(180,120,60,.16)'; c.fillRect(0, 0, W, H); };
const nightPatrol = (c, t, p) => { corridor(c, false); ['201', '202', '203'].forEach((n, i) => { const x = 190 + i * 350; flatDoor(c, x, 520, 0.82, n); if (p > 0.22 + i * 0.2) { const k = easeBack((p - 0.22 - i * 0.2) / 0.05); circle(c, x, 462, 46 * k, '#1fa565'); line(c, [[x - 20 * k, 462], [x - 4 * k, 480 * 1 - 2], [x + 22 * k, 442]], '#fff', 12); } }); const x = lerp(120, 770, easeInOutLike(p / 0.95)); glow(c, x + 60, 860, 420, '255,225,140', 0.45); figure(c, x, 880, 1.3, t, { ...KHEM, mood: 1, sleep: mod(t, 2.2) < 1 ? 0.6 : 0 }); rrect(c, x + 150, 1090, 60, 130, 14, '#e8b13a'); circle(c, x + 180, 1076, 36, '#fff6c8'); circle(c, x + 176, 1180, 36, KHEM.skin); };
const fanNo = (c, t, p) => { sky(c, '#1c2a5a', '#38508c', '#7d8fc0'); [['พัดลม', 290, 0.04], ['พัดลมดูดอากาศ', 790, 0.18]].forEach(([s, x, at], i) => { const k = easeBack((p - at) / 0.06); if (k <= 0) return; c.save(); c.translate(x, 640); c.scale(k, k); rrect(c, -225, -240, 450, 500, 34, '#fffaf0'); if (i) rrect(c, -150, -200, 300, 300, 18, '#c4ccd8'); else { rrect(c, -14, 60, 28, 90, 6, '#8f97a6'); rrect(c, -80, 138, 160, 26, 12, '#8f97a6'); } c.save(); c.translate(0, -50); c.rotate(t * (p > 0.4 ? 0.4 : 5)); for (let j = 0; j < 4; j++) { c.rotate(TAU / 4); c.beginPath(); c.ellipse(0, -56, 30, 56, 0.3, 0, TAU); c.fillStyle = i ? '#6d7893' : '#5fb7e0'; c.fill(); } c.restore(); circle(c, 0, -50, 20, '#2b2450'); c.beginPath(); c.arc(0, -50, 126, 0, TAU); c.strokeStyle = '#2b2450'; c.lineWidth = 9; c.stroke(); label(c, s, 0, 212, 62, '#2b2450', 400); if (p > 0.4) { line(c, [[-140, -190], [140, 90]], '#e8262f', 30); line(c, [[140, -190], [-140, 90]], '#e8262f', 30); } c.restore(); }); const k = easeBack((p - 0.62) / 0.08); if (k > 0) { c.save(); c.translate(540, 1010); c.scale(k, k); rrect(c, -430, -86, 860, 172, 44, '#e8262f'); label(c, 'เกิดประกายไฟได้!', 0, 8, 112, '#fff', 780); c.restore(); } };
const riceSoup = (c, x, y, t) => { steam(c, x - 40, y - 60, t, 1); steam(c, x + 50, y - 60, t + 1, 1); c.beginPath(); c.moveTo(x - 130, y - 30); c.quadraticCurveTo(x - 110, y + 90, x, y + 90); c.quadraticCurveTo(x + 110, y + 90, x + 130, y - 30); c.closePath(); c.fillStyle = '#4a86c9'; c.fill(); c.beginPath(); c.ellipse(x, y - 30, 130, 34, 0, 0, TAU); c.fillStyle = '#fff7e2'; c.fill(); for (let i = 0; i < 7; i++) circle(c, x - 80 + i * 27, y - 32 + (i % 2) * 14 - 6, 9, ['#4fa04a', '#e88a3c', '#c9803c'][i % 3]); };
const bringFood = (c, t, p) => { corridor(c); glow(c, 540, 700, 640, '255,245,200', 0.45); flatDoor(c, 270, 430, 1.1, '203', true); figure(c, 290, 800, 1.45, t, { ...KHEM, mood: p > 0.5 ? 1 : 0, shock: p > 0.12 && p < 0.42 }); figure(c, 800, 830, 1.4, t, { ...MIN, blush: true, talk: p > 0.46 && mod(t, 2.4) < 2 }); riceSoup(c, 560, 1010, t); holdOut(c, 760, 1130, 672, 1040, MIN.shirt, MIN.skin); };
const uncleLaugh = (c, t, p) => { corridor(c); glow(c, 540, 700, 700, '255,245,200', 0.6); figure(c, 300, 790 + (t > 2.6 ? Math.abs(Math.sin(t * 7)) * 8 : 0), 1.5, t, { ...KHEM, blush: true, talk: t < 2.4 }); figure(c, 790, 820 + (t > 2.6 ? Math.abs(Math.sin(t * 7 + 1)) * 8 : 0), 1.4, t, { ...MIN, blush: true, sleep: t > 2.8 && mod(t, 2.4) < 1.5 ? 0.9 : 0 }); riceSoup(c, 545, 1040, t); for (let i = 0; i < 4; i++) { const e = mod(t * 0.35 + i / 4, 1); label(c, '♥', 545 + [-60, 60, -20, 30][i], 760 - e * 260, 88, `rgba(240,80,105,${1 - e})`); } };
// The school van: the driver who lets children play with the horn, and the girl left on the back seat.
export const PHON = { skin: '#cb9064', hair: 'bucket', hairColor: '#77747e', clothes: 'varsity', shirt: '#2f8a5f', trim: '#f4e6c0', goatee: true, face: 1.08, seed: 1 };
export const PAN = { skin: '#f0bf95', hair: 'puffs', hairColor: '#3a2430', clothes: 'kinder', shirt: '#fdfdfd', trim: '#3f7fd0', kid: true, face: 1.1, seed: 2 };
const PANMUM = { skin: '#e8b48b', hair: 'longwave', hairColor: '#7b4a2e', clothes: 'turtleneck', shirt: '#8b5fb0', trim: '#a077c4', face: 0.95, seed: 3 };
const KRUTON = { skin: '#d8a077', hair: 'curtain', hairColor: '#2c2026', clothes: 'sweatervest', shirt: '#dfe9f5', trim: '#3f7f8a', glasses: true, face: 1, seed: 4 };
const NEWMAN = { skin: '#bd865c', hair: 'beanie', hairColor: '#4a5a78', clothes: 'raglan', shirt: '#c9ccd6', trim: '#55607a', stubble: true, face: 1.02, seed: 5 };
const PAL = [{ ...PAN, skin: '#cf9569', hair: 'cowlick', hairColor: '#2a1c20', clothes: 'none', shirt: '#ff9a4a', seed: 6 }, { ...PAN, skin: '#e6b389', hair: 'bowl', hairColor: '#4b2f22', clothes: 'none', shirt: '#5fbf8a', seed: 7 }];
const schoolYard = (c, t, hot) => { if (hot) sky(c, '#ffb648', '#ffd98a', '#fff0c4'); else sky(c, '#66c3ee', '#bfe8f2', '#f4f6d8'); circle(c, 930, 470, hot ? 110 : 70, '#fff6c9'); glow(c, 930, 470, hot ? 560 : 300, '255,240,160', hot ? 0.8 : 0.5); if (!hot) for (let i = 0; i < 3; i++) cloud(c, mod(i * 420 + t * 14, 1300) - 100, 430 + i * 70, 0.6, 'rgba(255,255,255,.85)'); rrect(c, 60, 590, 700, 420, 6, hot ? '#f2c08a' : '#ffd79a'); c.beginPath(); c.moveTo(20, 600); c.lineTo(410, 440); c.lineTo(800, 600); c.closePath(); c.fillStyle = '#d9584a'; c.fill(); for (let i = 0; i < 8; i++) rrect(c, 100 + (i % 4) * 165, 650 + (i >> 2) * 150, 110, 100, 8, '#7fc4dd'); rrect(c, 250, 530, 320, 62, 10, '#fff'); label(c, 'โรงเรียน', 410, 564, 58, '#2f4fa0', 300); c.fillStyle = hot ? '#d7b98c' : '#9ecb7a'; c.fillRect(0, 1000, W, 920); c.fillStyle = hot ? '#b9a48e' : '#a7adb5'; c.fillRect(0, 1090, W, 830); };
// The van from the side, facing left. dark = nobody can see inside.
const schoolVan = (c, x, y, k, t, { shake = 0, flash, kid } = {}) => { c.save(); c.translate(x + Math.sin(t * 40) * shake, y); c.scale(k, k); c.beginPath(); c.ellipse(0, 128, 440, 28, 0, 0, TAU); c.fillStyle = 'rgba(60,40,30,.28)'; c.fill(); c.beginPath(); c.moveTo(-420, 80); c.lineTo(-420, -40); c.quadraticCurveTo(-410, -80, -350, -100); c.lineTo(-270, -262); c.quadraticCurveTo(-256, -290, -220, -290); c.lineTo(390, -290); c.quadraticCurveTo(424, -290, 424, -250); c.lineTo(424, 80); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.fillStyle = '#fff'; c.fillRect(-420, -44, 844, 40); label(c, 'รถรับส่งนักเรียน', 5, 40, 60, '#2b2450', 340); c.beginPath(); c.moveTo(-318, -106); c.lineTo(-248, -250); c.lineTo(-150, -250); c.lineTo(-150, -106); c.closePath(); c.fillStyle = '#39465e'; c.fill(); for (const wx of [-120, 64, 248]) rrect(c, wx, -250, 160, 144, 12, '#39465e'); if (kid) { c.save(); c.beginPath(); c.rect(248, -250, 160, 144); c.clip(); figure(c, 328, -130, 0.52, t, { ...PAN, ...kid }); c.fillStyle = 'rgba(57,70,94,.4)'; c.fillRect(248, -250, 160, 144); c.restore(); } for (const wx of [-120, 64, 248]) line(c, [[wx + 30, -130], [wx + 80, -230]], 'rgba(255,255,255,.22)', 13); rrect(c, -424, -30, 40, 44, 10, flash && mod(t, 0.7) < 0.35 ? '#ff8a1f' : '#fff6cf'); rrect(c, 392, -30, 32, 60, 8, flash && mod(t, 0.7) < 0.35 ? '#ff8a1f' : '#e8463f'); for (const q of [-250, 260]) { circle(c, q, 84, 72, '#22222e'); circle(c, q, 84, 38, '#c4ccd6'); circle(c, q, 84, 14, '#22222e'); } c.restore(); };
const honk = (c, x, y, t, n = 3, dir = -1) => { for (let i = 0; i < n; i++) { const e = mod(t * 1.3 + i / n, 1); c.beginPath(); c.arc(x, y, 60 + e * 260, dir < 0 ? Math.PI * 0.78 : -Math.PI * 0.22, dir < 0 ? Math.PI * 1.22 : Math.PI * 0.22); c.strokeStyle = `rgba(232,70,60,${1 - e})`; c.lineWidth = 26; c.stroke(); } };
const beep = (c, x, y, size, a, t) => { c.save(); c.translate(x, y); c.rotate(a); const k = 1 + 0.08 * Math.sin(t * 16); c.scale(k, k); label(c, 'ปี๊น!', 7, 9, size, 'rgba(90,20,20,.35)', 500); label(c, 'ปี๊น!', 0, 0, size, '#e8363a', 500); c.restore(); };
const hornMystery = (c, t, p) => { schoolYard(c, t, true); schoolVan(c, 590, 990, 1.05, t, { shake: 3 }); honk(c, 180, 930, t); beep(c, 210, 700, 170, -0.16, t); c.save(); c.translate(640, 560); circle(c, 0, 0, 76, '#fff'); rrect(c, -34, -8, 68, 54, 8, '#e8363a'); c.beginPath(); c.arc(0, -10, 24, Math.PI, TAU); c.strokeStyle = '#e8363a'; c.lineWidth = 12; c.stroke(); c.restore(); if (p > 0.5) { const k = easeBack((p - 0.5) / 0.07); label(c, '?', 850, 560, 240 * k, '#2b2450'); } };
const vanUncle = (c, t) => { schoolYard(c, t); schoolVan(c, 640, 1010, 0.95, t); figure(c, 300, 780, 1.45, t, { ...PHON, blush: true }); figure(c, 620, 1010, 1.0, t, { ...PAN, blush: true }); figure(c, 850, 1030, 0.95, t, { ...PAL[0], blush: true }); };
const wheel = (c, x, y, k, press) => { c.save(); c.translate(x, y); c.scale(k, k * 0.86); c.beginPath(); c.arc(0, 0, 210, 0, TAU); c.strokeStyle = '#1c1d2e'; c.lineWidth = 44; c.stroke(); for (const a of [0, Math.PI, Math.PI / 2]) line(c, [[Math.cos(a) * 70, Math.sin(a) * 70], [Math.cos(a) * 200, Math.sin(a) * 200]], '#1c1d2e', 40); circle(c, 0, 0, press ? 82 : 90, press ? '#e8363a' : '#3a3c55'); c.beginPath(); c.moveTo(-40, -12); c.lineTo(-14, -12); c.lineTo(30, -34); c.lineTo(30, 34); c.lineTo(-14, 12); c.lineTo(-40, 12); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); };
// Seen from the front, through the windscreen.
const cockpit = (c, t, hot) => { if (hot) sky(c, '#f0963a', '#ffc46a', '#ffdf9a'); else sky(c, '#7fd0f0', '#cdeef6', '#ffeec0'); c.beginPath(); c.moveTo(-20, 1130); c.lineTo(80, 420); c.quadraticCurveTo(90, 360, 160, 356); c.lineTo(920, 356); c.quadraticCurveTo(990, 360, 1000, 420); c.lineTo(1100, 1130); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.beginPath(); c.moveTo(60, 1100); c.lineTo(136, 460); c.quadraticCurveTo(142, 416, 190, 414); c.lineTo(890, 414); c.quadraticCurveTo(938, 416, 944, 460); c.lineTo(1020, 1100); c.closePath(); c.fillStyle = hot ? '#7a4a3a' : '#4a5a7a'; c.fill(); for (const x of [320, 760]) rrect(c, x - 140, 560, 280, 560, 60, hot ? '#94604a' : '#61739a'); };
const dash = (c) => { c.fillStyle = '#2a2c44'; c.beginPath(); c.moveTo(-20, 1120); c.quadraticCurveTo(540, 1060, 1100, 1120); c.lineTo(1100, H); c.lineTo(-20, H); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(0, 1390, W, 600); };
const hornGame = (c, t, p) => { cockpit(c, t); const on = mod(t, 1.1) < 0.6; figure(c, 780, 830, 1.35, t, { ...PHON, blush: true, talk: p > 0.5 && mod(t, 2) < 1.6 }); figure(c, 330, 840, 1.15, t, { ...PAN, blush: true, talk: on }); dash(c); wheel(c, 330, 1090, 0.9, on); holdOut(c, 430, 1210, 350, 1090 + (on ? 6 : -46), PAN.shirt, PAN.skin); if (on) { beep(c, 560, 500, 130, 0.08, t); beep(c, 200, 560, 100, -0.2, t + 1); } };
const mumAngry = (c, t, p) => { schoolYard(c, t); schoolVan(c, 820, 1000, 0.85, t); figure(c, 800, 800, 1.35, t, { ...PHON, mood: p > 0.4 ? -1 : 0 }); figure(c, 300, 780, 1.45, t, { ...PANMUM, mood: -2, talk: p > 0.34 && mod(t, 2.2) < 1.8 }); for (const q of [-1, 1]) { line(c, [[300 + q * 230, 1130], [300 + q * 250, 960], [300 + q * 160, 760]], PANMUM.shirt, 62); circle(c, 300 + q * 154, 736, 42, PANMUM.skin); } };
const newDriver = (c, t, p) => { schoolYard(c, t); schoolVan(c, 620, 1000, 1.02, t, { flash: p > 0.6 && p < 0.72 }); const x = lerp(420, -260, easeInOutLike((p - 0.7) / 0.28)); figure(c, x, 800, 1.4, t, { ...NEWMAN, mood: 0 }); if (p < 0.72) { c.save(); c.translate(640, 880); c.rotate(Math.sin(t * 5) * 0.15); circle(c, 0, 0, 34, '#d9a83a'); circle(c, 0, 0, 15, '#fff3c0'); line(c, [[0, 34], [0, 120]], '#d9a83a', 16); line(c, [[0, 96], [28, 96]], '#d9a83a', 14); c.restore(); holdOut(c, 590, 1110, 636, 880, NEWMAN.trim, NEWMAN.skin); } if (p > 0.6) { const k = easeBack((p - 0.6) / 0.06); c.save(); c.translate(790, 560); c.scale(k, k); rrect(c, -170, -66, 340, 132, 36, '#e8363a'); label(c, 'ล็อกแล้ว', 0, 6, 92, '#fff', 300); c.restore(); } };
const backSeat = (c, hot) => { sky(c, hot ? '#c9703a' : '#5a6a8c', hot ? '#e89a55' : '#7686a6', hot ? '#f2b26a' : '#5a6a8c'); for (const x of [180, 640]) { rrect(c, x, 400, 320, 270, 26, hot ? '#ffe2a0' : '#bfe6f5'); line(c, [[x + 60, 620], [x + 190, 440]], 'rgba(255,255,255,.55)', 22); } rrect(c, 40, 700, 1000, 480, 56, hot ? '#7a4638' : '#3b4a6b'); for (const x of [370, 710]) line(c, [[x, 720], [x, 1160]], 'rgba(0,0,0,.22)', 12); rrect(c, 0, 1090, W, 180, 40, hot ? '#6a3a30' : '#30405e'); c.fillStyle = hot ? '#4e2a26' : '#26334c'; c.fillRect(0, 1240, W, 700); };
const sleepSeat = (c, t) => { backSeat(c); c.save(); c.translate(330, 960); c.rotate(-1.15); c.scale(1.05, 1.05); c.beginPath(); c.rect(-300, -420, 600, 900); c.clip(); figure(c, 0, 0, 1, t, { ...PAN, sleep: 1, mood: 1, blush: true }); c.restore(); rrect(c, 700, 1000, 240, 200, 40, '#ff6f91'); rrect(c, 740, 960, 160, 60, 28, '#e8557a'); circle(c, 820, 1100, 34, '#fff'); zzz(c, 380, 680, t, 1.2); };
const hotVan = (c, t, p) => { schoolYard(c, t, true); schoolVan(c, 420, 1020, 0.86, t); for (let i = 0; i < 5; i++) { c.beginPath(); for (let j = 0; j < 8; j++) { const y = 700 - j * 26 - mod(t * 40 + i * 20, 60), x = 180 + i * 120 + Math.sin(j * 0.9 + t * 3) * 14; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.strokeStyle = 'rgba(232,90,40,.5)'; c.lineWidth = 13; c.stroke(); } const e = clamp((p - 0.36) / 0.4), n = Math.round(35 + 10 * e); rrect(c, 830, 560, 110, 480, 55, '#fff'); rrect(c, 862, 940 - 300 * e, 46, 60 + 300 * e, 23, '#e8262f'); circle(c, 885, 1010, 66, '#e8262f'); label(c, `${n}°`, 885, 1016, 62, '#fff'); if (p > 0.36) { const k = easeBack((p - 0.36) / 0.06); c.save(); c.translate(400, 560); c.scale(k, k); rrect(c, -270, -96, 540, 192, 44, '#2b2450'); label(c, `${Math.round(10 * e)} นาที`, 0, 8, 140, '#ffe14a', 480); c.restore(); } };
// A child's open hand, as if pressed on glass.
export const palm = (c, x, y, k, a, fill, side = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k * side, k); for (const [q, u, v, w] of [[-52, -66, -150, 34], [-18, -24, -186, 36], [20, 24, -182, 36], [54, 68, -140, 32]]) line(c, [[q, -20], [u, v]], fill, w); line(c, [[56, 34], [124, -26]], fill, 38); rrect(c, -76, -46, 150, 146, 52, fill); c.restore(); };
const knockGlass = (c, t, p) => { sky(c, '#ffd23f', '#ffd23f', '#f2b92c'); rrect(c, 70, 390, 940, 760, 70, '#2a2c44'); c.save(); c.beginPath(); c.roundRect(100, 420, 880, 700, 50); c.clip(); c.fillStyle = '#7a5546'; c.fillRect(100, 420, 880, 700); figure(c, 540, 860, 1.6, t, { ...PAN, mood: -1, shock: mod(t, 1.8) < 1.1 }); const h = Math.abs(Math.sin(t * 7)); for (const q of [-1, 1]) { const u = (q > 0 ? h : 1 - h) * 12; line(c, [[540 + q * 250, 1180], [540 + q * 300, 980]], PAN.shirt, 80); palm(c, 540 + q * 300, 880 - u, 0.95 + u * 0.005, q * 0.12, PAN.skin, -q); } c.fillStyle = 'rgba(255,240,220,.2)'; c.fillRect(100, 420, 880, 700); for (let i = 0; i < 3; i++) line(c, [[180 + i * 90, 1100], [420 + i * 90, 430]], 'rgba(255,255,255,.16)', 30); for (let i = 0; i < 4; i++) { const e = mod(t * 0.5 + i / 4, 1); c.beginPath(); c.ellipse(540 + [-90, 96, -70, 74][i], 800 + e * 190, 12, 18, 0, 0, TAU); c.fillStyle = `rgba(160,220,250,${1 - e})`; c.fill(); } c.restore(); };
const climbSeat = (c, t, p) => { cockpit(c, t, true); const on = p > 0.62 && mod(t, 0.9) < 0.55, k = easeOut((p - 0.32) / 0.22); figure(c, lerp(700, 400, k), lerp(900, 800, k), lerp(0.8, 1.35, k), t, { ...PAN, mood: p > 0.6 ? 0 : -1, shock: on }); if (p > 0.08 && p < 0.34) { c.save(); c.translate(400, 580); circle(c, 0, 0, 160, '#fff'); circle(c, 170, 140, 26, '#fff'); wheel(c, 0, 0, 0.52, true); c.restore(); } dash(c); wheel(c, 400, 1090, 0.95, on); if (k > 0.8) for (const q of [-1, 1]) holdOut(c, 400 + q * 210, 1220, 400 + q * 34, on ? 1096 : 1040, PAN.shirt, PAN.skin); if (on) { beep(c, 780, 560, 190, 0.12, t); beep(c, 830, 800, 130, -0.1, t + 1); } };
const hornLoud = (c, t, p) => { schoolYard(c, t, true); schoolVan(c, 640, 1000, 1, t, { shake: p < 0.5 ? 4 : 0, flash: true }); if (p < 0.5) { honk(c, 230, 930, t); [[210, 660, -0.18], [540, 610, 0.05], [880, 680, 0.18]].forEach(([x, y, a], i) => { if (p > 0.06 + i * 0.11) beep(c, x, y, 150 + i * 14, a, t + i); }); return; } const x = lerp(-240, 330, easeOut((p - 0.5) / 0.2)); figure(c, x, 790, 1.45, t, { ...KRUTON, mood: p > 0.8 ? 1 : -1, shock: p < 0.74 }); if (p > 0.76) { figure(c, 610, 960, 1.05, t, { ...PAN, mood: 1 }); holdOut(c, 520, 1160, 560, 1150, KRUTON.shirt, KRUTON.skin); } };
const kidSafe = (c, t) => { schoolYard(c, t); glow(c, 600, 760, 560, '255,250,200', 0.6); figure(c, 270, 800, 1.35, t, { ...KRUTON, blush: true }); figure(c, 690, 830, 1.65, t, { ...PAN, blush: true, talk: mod(t, 2.2) < 1.8 }); palm(c, 960, 860 + Math.sin(t * 5) * 12, 0.62, 0.15 + Math.sin(t * 5) * 0.1, PAN.skin); line(c, [[900, 1130], [956, 930]], PAN.shirt, 66); palm(c, 960, 860 + Math.sin(t * 5) * 12, 0.62, 0.15 + Math.sin(t * 5) * 0.1, PAN.skin); };
const mumCry = (c, t, p) => { schoolYard(c, t); figure(c, 820, 790, 1.4, t, { ...PHON, blush: true, talk: p > 0.42 && mod(t, 2.4) < 2 }); figure(c, 270, 790, 1.4, t, { ...PANMUM, mood: p > 0.6 ? 1 : -1, blush: true, sleep: p < 0.2 ? 1 : 0 }); figure(c, 500, 960, 1.05, t, { ...PAN, blush: true }); holdOut(c, 400, 1130, 600, 1140, PANMUM.shirt, PANMUM.skin); for (let i = 0; i < 4; i++) { const e = mod(t * 0.55 + i / 4, 1); if (p < 0.6) { c.beginPath(); c.ellipse(270 + (i % 2 ? 62 : -62), 750 + e * 130, 11, 17, 0, 0, TAU); c.fillStyle = `rgba(120,200,245,${1 - e})`; c.fill(); } } };
const backCheck = (c, t, p) => { backSeat(c); const n = Math.floor(clamp((p - 0.4) / 0.4) * 3.01); [PAL[0], PAN, PAL[1]].forEach((k, i) => { figure(c, 230 + i * 310, 900, 1.05, t, { ...k, blush: true }); if (n > i) { circle(c, 230 + i * 310, 560, 70, '#1fa565'); label(c, String(i + 1), 230 + i * 310, 568, 100, '#fff'); } }); rrect(c, 0, 1100, W, 170, 40, '#30405e'); c.fillStyle = '#26334c'; c.fillRect(0, 1240, W, 700); };
const allHonk = (c, t) => { schoolYard(c, t); schoolVan(c, 640, 960, 0.95, t, { flash: true }); figure(c, 250, 760, 1.35, t, { ...PHON, blush: true, talk: mod(t, 2) < 1 }); [[500, PAL[1]], [700, PAN], [900, PAL[0]]].forEach(([x, k], i) => figure(c, x, 980 - Math.abs(Math.sin(t * 5 + i)) * 40, 0.98, t, { ...k, blush: true, talk: mod(t + i * 0.3, 0.9) < 0.5 })); beep(c, 620, 500, 140, -0.08, t); beep(c, 900, 600, 110, 0.14, t + 1); };
// A kidney tells the story of the man it lives in: SAMAN drinks all his soup, FAI is his daughter, PHRAE the doctor.
const SAMAN = { skin: '#cf9468', hair: 'sidepart', hairColor: '#6d6a74', clothes: 'leafshirt', shirt: '#f2a65a', trim: '#2f7f73', stubble: true, wrinkles: true, face: 1.08, seed: 1 };
const FAI = { skin: '#e9b48a', hair: 'lowbun', hairColor: '#40282e', clothes: 'dungaree', shirt: '#ffe08a', trim: '#4a72b0', face: 0.95, seed: 2 };
const PHRAE = { skin: '#f0c39c', hair: 'bob', hairColor: '#5a3226', clothes: 'labcoat', shirt: '#7fc6b8', trim: '#fff', glasses: true, face: 0.96, seed: 3 };
const faceOn = (c, t, { mood = 1, talk, seed = 0, w = 40, cheek }) => { const shut = mod(t + seed * 1.7, 3.6) < 0.13; for (const q of [-1, 1]) { if (shut) line(c, [[q * w - 14, 0], [q * w + 14, 0]], '#2a1622', 8); else { circle(c, q * w, 0, 25, '#fff'); circle(c, q * w + 3, 2, 14, '#2a1622'); circle(c, q * w + 8, -4, 5, '#fff'); } if (mood < 0) line(c, [[q * (w - 22), -46], [q * (w + 20), -32]], '#2a1622', 8); if (cheek) { c.beginPath(); c.ellipse(q * (w + 26), 32, 17, 10, 0, 0, TAU); c.fillStyle = 'rgba(255,90,110,.4)'; c.fill(); } } if (talk && mod(t, 0.34) < 0.2) { c.beginPath(); c.ellipse(0, 48, 18, 16, 0, 0, TAU); c.fillStyle = '#6b1626'; c.fill(); } else { c.beginPath(); if (mood > 0) c.arc(0, 32, 23, 0.25, Math.PI - 0.25); else if (mood < 0) c.arc(0, 68, 20, Math.PI + 0.35, -0.35); else { c.moveTo(-16, 46); c.lineTo(16, 46); } c.strokeStyle = '#2a1622'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); } };
const saltGrain = (c, x, y, k, t, o = {}) => { c.save(); c.translate(x, y + Math.sin(t * 4 + x) * 6); c.rotate(Math.sin(t * 2 + x) * 0.09 + (o.tilt || 0)); c.scale(k, k); if (o.arms) for (const q of [-1, 1]) { line(c, [[q * 84, 20], [q * 150, -20 - Math.sin(t * 8) * 26]], '#dfe8f5', 20); circle(c, q * 154, -24 - Math.sin(t * 8) * 26, 17, '#fff'); } rrect(c, -92, -86, 192, 192, 36, '#a9bfdc'); rrect(c, -96, -96, 192, 192, 36, '#fff'); c.beginPath(); c.moveTo(-70, -72); c.lineTo(10, -72); c.lineTo(-70, 0); c.closePath(); c.fillStyle = '#e6eefa'; c.fill(); if (!o.plain) { c.translate(0, -8); faceOn(c, t, { cheek: true, ...o }); } c.restore(); };
const dropOf = (c, x, y, k, fill = '#4fb4ee') => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(18, -24, 46, 0, 46, 30); c.arc(0, 30, 46, 0, Math.PI); c.bezierCurveTo(-46, 0, -18, -24, 0, -62); c.closePath(); c.fillStyle = fill; c.fill(); circle(c, -15, 26, 10, 'rgba(255,255,255,.75)'); c.restore(); };
const kidneyPath = (c) => { c.beginPath(); c.moveTo(20, -205); c.bezierCurveTo(230, -225, 240, 225, 20, 205); c.bezierCurveTo(-100, 200, -124, 100, -58, 58); c.bezierCurveTo(-14, 28, -14, -28, -58, -58); c.bezierCurveTo(-124, -100, -100, -200, 20, -205); c.closePath(); };
export const kidneyMan = (c, x, y, k, t, { flip, tired, arms, ...o } = {}) => { c.save(); c.translate(x, y); c.scale(k, k); if (arms) for (const q of [-1, 1]) { const w = arms === 'up' ? -90 - Math.sin(t * 6) * 16 : 90; line(c, [[q * 105 + 34, 60], [q * 200 + 34, 90], [q * 215 + 34, 60 + w]], '#a8354c', 34); circle(c, q * 215 + 34, 54 + w, 30, '#d9566c'); } c.save(); if (flip) c.scale(-1, 1); line(c, [[-40, 10], [-120, 50], [-126, 250]], '#e8b64c', 26); kidneyPath(c); c.fillStyle = tired ? '#a9737c' : '#c9485f'; c.fill(); c.save(); c.clip(); c.translate(-12, 14); kidneyPath(c); c.strokeStyle = 'rgba(80,10,30,.2)'; c.lineWidth = 30; c.stroke(); c.restore(); c.beginPath(); c.ellipse(96, -118, 24, 46, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore(); c.translate(flip ? -52 : 52, -12); faceOn(c, t, { cheek: !tired, ...o }); if (o.tears) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const e = mod(t * 0.7 + i / 2 + q * 0.2, 1); c.globalAlpha = 1 - e; dropOf(c, q * 46, 40 + e * 110, 0.32, '#7fd0ff'); c.globalAlpha = 1; } if (tired) for (let i = 0; i < 2; i++) { const e = mod(t * 0.6 + i / 2, 1); c.globalAlpha = 1 - e; dropOf(c, 100, -90 + e * 130, 0.4, '#8fd6ff'); } c.restore(); };
const noodleBowl = (c, x, y, k, t, { level = 1, noodles = true, cut } = {}) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-270, -20); c.bezierCurveTo(-250, 150, -130, 210, -90, 215); c.lineTo(90, 215); c.bezierCurveTo(130, 210, 250, 150, 270, -20); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(40,60,110,.1)'; c.fillRect(120, -40, 200, 300); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-260 + i * 62, 74); c.lineTo(-229 + i * 62, 40); c.lineTo(-198 + i * 62, 74); c.lineTo(-229 + i * 62, 108); c.closePath(); c.fillStyle = i % 2 ? '#e2574c' : '#2b7f8f'; c.fill(); } c.restore(); c.beginPath(); c.ellipse(0, -20, 270, 78, 0, 0, TAU); c.fillStyle = '#e2574c'; c.fill(); c.beginPath(); c.ellipse(0, -20, 252, 68, 0, 0, TAU); c.fillStyle = '#f3ece0'; c.fill(); if (level > 0.03) { c.save(); c.beginPath(); c.ellipse(0, -20, 252, 68, 0, 0, TAU); c.clip(); c.beginPath(); c.ellipse(0, -20 + (1 - level) * 40, 246 * (0.62 + 0.38 * level), 63 * (0.62 + 0.38 * level), 0, 0, TAU); c.fillStyle = '#c9732f'; c.fill(); for (let i = 0; i < 9; i++) circle(c, Math.cos(i * 2.4 + t * 0.2) * 190 * level, -20 + (1 - level) * 40 + Math.sin(i * 2.4 + t * 0.2) * 44 * level, 8 + (i % 3) * 4, 'rgba(255,205,110,.65)'); c.restore(); } if (noodles) { for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-56 + i * 15, -36 + (i % 2) * 9, 80, 24, 0.12 * i - 0.2, 0, TAU); c.strokeStyle = i % 2 ? '#fff3cf' : '#f3dfa8'; c.lineWidth = 9; c.stroke(); } for (const [q, v] of [[98, -40], [138, -20], [70, -8]]) { circle(c, q, v, 30, '#a9705a'); circle(c, q - 8, v - 9, 9, 'rgba(255,255,255,.35)'); } for (let i = 0; i < 9; i++) rrect(c, -110 + rnd(i, 5) * 190, -62 + rnd(i, 6) * 50, 20, 10, 5, '#57ad4d'); } c.restore(); };
const noodleShop = (c) => { sky(c, '#bfe5dc', '#d9efe2', '#d9efe2'); for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) rrect(c, i * 160 - 20, 350 + j * 120, 150, 110, 8, (i + j) % 2 ? '#cdeadf' : '#e4f5ea'); rrect(c, 120, 380, 330, 190, 16, '#fff'); label(c, 'ก๋วยเตี๋ยว', 285, 450, 78, '#d2453c', 290); label(c, 'หมู เนื้อ ลูกชิ้น', 285, 525, 46, '#46525e', 290); };
const shopTable = (c, y = 1080) => { rrect(c, -20, y, W + 40, 40, 0, '#f08a4b'); c.fillStyle = '#d8703a'; c.fillRect(0, y + 40, W, H - y); };
const bloodTube = (c, t, { y = 480, h = 560, speed = 120, press = 0, cells = 9 } = {}) => { const b = press * (10 + 10 * Math.sin(t * 7)); sky(c, '#5b1230', '#7d1c3b', '#5b1230'); c.fillStyle = '#e88a86'; c.fillRect(0, y - 70 - b, W, h + 140 + 2 * b); for (let i = 0; i < 9; i++) { const x = mod(i * 140 - t * 10, 1260) - 90; rrect(c, x, y - 58 - b, 120, 46, 22, '#f2aaa2'); rrect(c, x, y + h + 12 + b, 120, 46, 22, '#f2aaa2'); } c.fillStyle = '#c22b40'; c.fillRect(0, y - b, W, h + 2 * b); for (let i = 0; i < 6; i++) line(c, [[mod(i * 260 + t * speed * 1.5, 1500) - 300, y + 50 + i * (h / 6)], [mod(i * 260 + t * speed * 1.5, 1500) - 120, y + 50 + i * (h / 6)]], 'rgba(255,255,255,.12)', 12); for (let i = 0; i < cells; i++) { const x = mod(i * 171 + t * speed, 1300) - 110, v = y + 60 + rnd(i, 8) * (h - 120); c.save(); c.translate(x, v); c.rotate(i + t * 0.5); c.beginPath(); c.ellipse(0, 0, 58, 40, 0, 0, TAU); c.fillStyle = '#e5495a'; c.fill(); c.beginPath(); c.ellipse(0, 0, 28, 17, 0, 0, TAU); c.fillStyle = '#b52a3f'; c.fill(); c.restore(); } };
const tag = (c, s, x, y, k = 1, fill = '#1f2a4d', ink = '#fff', size = 64) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 ${size}px Kanit`; const w = c.measureText(s).width + 60; rrect(c, -w / 2, -size * 0.72, w, size * 1.44, size * 0.5, fill); label(c, s, 0, 4, size, ink, 900); c.restore(); };
const heartShape = (c, x, y, k, fill) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(0, 150); c.bezierCurveTo(-210, 10, -170, -150, -70, -140); c.bezierCurveTo(-20, -136, 0, -100, 0, -76); c.bezierCurveTo(0, -100, 20, -136, 70, -140); c.bezierCurveTo(170, -150, 210, 10, 0, 150); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); };
const bodyMap = (c, t) => { sky(c, '#23365e', '#31507f', '#23365e'); glow(c, 540, 760, 620, '120,190,255', 0.3); c.fillStyle = '#4c74a8'; circle(c, 540, 450, 100, '#4c74a8'); c.beginPath(); c.moveTo(480, 530); c.lineTo(600, 530); c.lineTo(610, 590); c.bezierCurveTo(800, 610, 830, 680, 850, 1250); c.lineTo(230, 1250); c.bezierCurveTo(250, 680, 280, 610, 470, 590); c.closePath(); c.fill(); line(c, [[520, 620], [520, 1230]], '#e0485a', 26); line(c, [[560, 620], [560, 1230]], '#5d8fe0', 26); };
const nephron = (c, x, y, k, t, broken) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(0, 0, 100, -0.35 * Math.PI, 1.25 * Math.PI); c.strokeStyle = broken ? '#8d8490' : '#f0b95c'; c.lineWidth = 24; c.lineCap = 'round'; c.stroke(); line(c, [[70, 76], [120, 150]], broken ? '#8d8490' : '#f0b95c', 24); for (let i = 0; i < 7; i++) { const a = i * 0.9; c.beginPath(); c.ellipse(Math.cos(a) * 26, Math.sin(a) * 26, 44, 22, a, 0, TAU); c.strokeStyle = broken ? '#6f6673' : i % 2 ? '#e0485a' : '#c22b40'; c.lineWidth = 13; c.stroke(); } if (broken) { line(c, [[-60, -60], [60, 60]], '#fff', 16); line(c, [[60, -60], [-60, 60]], '#fff', 16); } c.restore(); };
// The warm place inside the body where the kidney lives.
const inside = (c, t, sad) => { if (sad) sky(c, '#2c1b3a', '#4a2747', '#2c1b3a'); else sky(c, '#ff9f86', '#ffc3a0', '#ff9f86'); for (let i = 0; i < 7; i++) { c.beginPath(); const y = 300 + i * 270; c.moveTo(-40, y); for (let x = -40; x <= 1140; x += 60) c.lineTo(x, y + Math.sin(x * 0.006 + i * 1.3 + t * 0.5) * 46); c.strokeStyle = sad ? 'rgba(255,160,190,.07)' : 'rgba(255,255,255,.2)'; c.lineWidth = 60; c.stroke(); } glow(c, 540, 760, 620, sad ? '200,110,160' : '255,245,210', sad ? 0.28 : 0.5); };
// Two pipes that bring blood to the kidney and take it away.
const pipes = (c, t, fast = 1) => { for (const [y, col, d] of [[700, '#d23a52', 1], [860, '#4f7fd6', -1]]) { line(c, [[-40, y], [420, y + 10]], col, 92); for (let i = 0; i < 5; i++) { const e = mod(t * 0.25 * fast * d + i / 5, 1); circle(c, -40 + e * 440, y + 4, 24, 'rgba(255,255,255,.34)'); } } };
const kdMeet = (c, t, p) => { if (p < 0.5) { const z = 1 + 0.9 * easeInOutLike(p / 0.42); c.save(); c.translate(540, 910); c.scale(z, z); c.translate(-540, -910); bodyMap(c, t); for (const q of [-1, 1]) { glow(c, 540 + q * 150, 910, 170, '255,210,120', 0.55); if (q < 0) { c.save(); c.translate(390, 910); c.scale(-0.42, 0.42); kidneyPath(c); c.fillStyle = '#d9506a'; c.fill(); c.restore(); } else kidneyMan(c, 690, 910, 0.44, t, { mood: 1, talk: mod(t, 2.4) < 1.9 }); } c.restore(); return; } inside(c, t, true); pipes(c, t); kidneyMan(c, 560, 780, 1.6, t, { mood: -1, tired: true, talk: mod(t, 2.4) < 1.8 }); };
const kdLunch = (c, t, p) => { noodleShop(c); const said = p > 0.7, e = easeInOutLike((p - 0.5) / 0.07) - easeInOutLike((p - 0.68) / 0.05); figure(c, 540, 750, 1.5, t, { ...SAMAN, blush: true, sleep: e > 0.5 ? 1 : 0, talk: said && mod(t, 2.4) < 2 }); shopTable(c); steam(c, 540, 900, t, 0.7); c.save(); c.translate(540, lerp(1010, 850, e)); c.rotate(-0.1 * e); noodleBowl(c, 0, 0, 0.95, t, { level: p < 0.6 ? 1 : 0, noodles: p < 0.45 }); if (e > 0.1) for (const q of [-1, 1]) circle(c, q * 236, 40, 46, SAMAN.skin); c.restore(); if (e > 0.1) for (const q of [-1, 1]) line(c, [[540 + q * 245, 1210], [540 + q * 300, 1130], [540 + q * 244, lerp(1070, 910, e)]], SAMAN.shirt, 66); if (p > 0.3 && p < 0.48) { const k = easeBack((p - 0.3) / 0.05); c.save(); c.translate(800, 760); c.scale(k, k); c.rotate(-2.2); rrect(c, -48, -60, 96, 210, 22, '#7a2f14'); rrect(c, -22, -140, 44, 90, 12, '#7a2f14'); rrect(c, -26, -168, 52, 40, 8, '#e2473d'); rrect(c, -48, 0, 96, 90, 0, '#ffe9b0'); c.restore(); for (let i = 0; i < 4; i++) { const u = mod(t * 1.6 + i / 4, 1); dropOf(c, 690, 850 + u * 130, 0.24, '#8a3a18'); } } if (said) tag(c, 'หมดเกลี้ยง!', 830, 500, easeBack((p - 0.7) / 0.05), '#d2453c'); };
const kdPull = (c, t, p) => { const g = clamp((p - 0.55) / 0.35); bloodTube(c, t, { speed: 60 + 160 * g, press: g, cells: 7 }); for (let i = 0; i < 18; i++) { const e = easeInOutLike(clamp((p - 0.12 - (i % 9) * 0.045) / 0.22)), a = i * 0.7, r = lerp(760, 200 + (i % 3) * 66, e); if (e > 0) dropOf(c, 540 + Math.cos(a + t * 0.25) * r, 760 + Math.sin(a + t * 0.25) * r * 0.72, 0.62); } for (const [x, y, k] of [[540, 760, 1.35], [250, 900, 0.62], [840, 620, 0.62]]) saltGrain(c, x, y, k, t, { arms: k > 1, mood: 1, plain: k < 1 }); if (p > 0.6) { const r = easeBack((p - 0.6) / 0.06), a = lerp(-2.5, -0.5, clamp((p - 0.62) / 0.2)) + Math.sin(t * 14) * 0.04; c.save(); c.translate(840, 480); c.scale(r, r); circle(c, 0, 0, 142, '#fff'); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 112, -Math.PI + i * Math.PI / 3, -Math.PI + (i + 1) * Math.PI / 3); c.strokeStyle = ['#46b06a', '#f3c13a', '#e2473d'][i]; c.lineWidth = 32; c.stroke(); } line(c, [[0, 0], [Math.cos(a) * 96, Math.sin(a) * 96]], '#2a2440', 14); circle(c, 0, 0, 18, '#2a2440'); label(c, 'แรงดัน', 0, 72, 54, '#2a2440', 200); c.restore(); } };
const kdRush = (c, t, p) => { inside(c, t); const hit = p < 0.42; c.save(); if (hit) c.translate(Math.sin(t * 38) * 7, 0); line(c, [[-60, 700], [430, 760]], '#a8243d', 330); line(c, [[-60, 700], [430, 760]], '#d23a52', 280); for (let i = 0; i < 20; i++) { const e = mod(t * (hit ? 1.5 : 0.7) + i / 20, 1), x = -60 + e * 500, y = 700 + e * 60 + (rnd(i, 4) - 0.5) * 220; if (i % 4 === 0) saltGrain(c, x, y, 0.3, t, { plain: true }); else if (i % 2) dropOf(c, x, y, 0.5); else { c.beginPath(); c.ellipse(x, y, 40, 27, i, 0, TAU); c.fillStyle = '#f0707e'; c.fill(); } } kidneyMan(c, 650, 770, 1.45, t, { arms: hit ? 'up' : 'down', mood: hit ? -1 : 0, talk: mod(t, 2.4) < 1.8 }); c.restore(); if (!hit) { line(c, [[600, 1080], [600, 1230]], '#f0b95c', 50); for (let i = 0; i < 4; i++) saltGrain(c, 600, 1080 + mod(t * 130 + i * 40, 170), 0.2, t, { plain: true }); const n = mod(t, 2.4) < 1.2; c.save(); c.translate(870, 460); circle(c, 0, 0, 96, n ? '#fff3c9' : '#28305e'); if (n) { circle(c, 0, 0, 46, '#ffb52e'); for (let i = 0; i < 8; i++) line(c, [[Math.cos(i * TAU / 8) * 60, Math.sin(i * TAU / 8) * 60], [Math.cos(i * TAU / 8) * 78, Math.sin(i * TAU / 8) * 78]], '#ffb52e', 12); } else { circle(c, 0, 0, 48, '#ffe9a8'); circle(c, 22, -14, 42, '#28305e'); } c.restore(); } };
const kdMillion = (c, t, p) => { if (p < 0.5) { inside(c, t); c.save(); c.translate(500, 770); c.scale(1.95, 1.95); kidneyPath(c); c.fillStyle = '#c9485f'; c.fill(); c.clip(); for (let i = 0; i < 150; i++) if (p * 3.6 > rnd(i, 7)) nephron(c, -110 + (i % 13) * 27 + (Math.floor(i / 13) % 2) * 12, -205 + Math.floor(i / 13) * 36, 0.115, t); c.restore(); tag(c, '1,000,000', 540, 480, easeBack((p - 0.28) / 0.05), '#ffd54a', '#5a2410', 100); return; } inside(c, t, true); const b = p > 0.84, s = b ? 0 : clamp((p - 0.55) / 0.28) * 9; for (const [x, y] of [[190, 520], [890, 520], [190, 1010], [890, 1010]]) nephron(c, x, y, 0.8, t); nephron(c, 540 + Math.sin(t * 46) * s, 760, 1.9, t, b); if (!b) { c.save(); c.translate(540 + Math.sin(t * 46) * s, 740); c.scale(1.35, 1.35); circle(c, 0, 14, 72, '#e0485a'); faceOn(c, t, { mood: -1, w: 32 }); c.restore(); } else for (let i = 0; i < 10; i++) { const a = i * TAU / 10, r = 230 + 70 * easeOut((p - 0.84) / 0.06); line(c, [[540 + Math.cos(a) * r, 760 + Math.sin(a) * r], [540 + Math.cos(a) * (r + 60), 760 + Math.sin(a) * (r + 60)]], '#ffd54a', 16); } };
const kdBreak = (c, t, p) => { inside(c, t, true); const n = 1 + clamp((p - 0.1) / 0.6) * 9; for (let i = 0; i < 20; i++) { const o = [9, 6, 13, 2, 16, 11, 4, 19, 8, 14].indexOf(i), b = o >= 0 && o < n, w = !b && p > 0.62; nephron(c, 165 + (i % 4) * 245 + (w ? Math.sin(t * 40 + i) * 4 : 0), 450 + Math.floor(i / 4) * 165, 0.62, t * (w ? 2 : 1) + i, b); if (w) { const e = mod(t * 0.8 + i * 0.37, 1); c.globalAlpha = 1 - e; dropOf(c, 230 + (i % 4) * 245, 400 + Math.floor(i / 4) * 165 + e * 70, 0.34, '#bfe8ff'); c.globalAlpha = 1; } } tag(c, 'สร้างใหม่ไม่ได้', 540, 780, easeBack((p - 0.5) / 0.05) * (p < 0.72 ? 1 : 0), '#e2473d', '#fff', 110); };
const livingRoom = (c, t, night) => { if (night) sky(c, '#2a2f5c', '#3d4377', '#2a2f5c'); else sky(c, '#ffe2ae', '#fff0cf', '#ffe2ae'); rrect(c, 90, 360, 300, 330, 18, night ? '#141a40' : '#a9dcef'); if (night) circle(c, 300, 450, 38, '#ffe9a8'); else cloud(c, 240, 500, 0.45, '#fff'); line(c, [[240, 360], [240, 690]], '#fff', 14); line(c, [[90, 525], [390, 525]], '#fff', 14); rrect(c, 90, 360, 300, 330, 18, 'rgba(0,0,0,0)'); rrect(c, -20, 860, W + 40, 420, 80, night ? '#6a4a78' : '#e2806a'); rrect(c, -20, 1060, W + 40, 900, 40, night ? '#573c66' : '#cf6a56'); };
const kdShout = (c, t, p) => { if (p < 0.46) { inside(c, t, true); kidneyMan(c, 540, 800, 1.6, t, { arms: 'up', mood: -1, tired: true, talk: true }); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const e = mod(t * 1.1 + i / 3, 1); c.beginPath(); c.arc(590, 830, 360 + e * 230, q < 0 ? Math.PI * 0.86 : -Math.PI * 0.14, q < 0 ? Math.PI * 1.14 : Math.PI * 0.14); c.strokeStyle = `rgba(255,213,74,${1 - e})`; c.lineWidth = 20; c.stroke(); } tag(c, 'ช่วยผมด้วย!', 540, 450, easeBack((p - 0.24) / 0.05), '#ffd54a', '#5a2410', 100); return; } livingRoom(c, t); figure(c, 340, 800, 1.45, t, { ...SAMAN, blush: true }); tag(c, 'สบายดี', 340, 440, easeBack((p - 0.72) / 0.05), '#46a568', '#fff', 80); c.save(); c.beginPath(); c.arc(800, 880, 250, 0, TAU); c.fillStyle = '#4a2747'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 18; c.stroke(); c.clip(); kidneyMan(c, 770, 900, 0.82, t, { arms: 'up', mood: -1, tired: true, talk: true }); c.restore(); };
const kdMeter = (c, x, y, k, on, t) => { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -190, -140, 380, 290, 40, '#c9d3e2'); rrect(c, -190, -150, 380, 290, 40, '#fff'); rrect(c, -156, -118, 220, 220, 18, '#22324a'); label(c, on ? '178' : '- -', -46, -50, 104, on ? '#ff7a6a' : '#7f93b0', 200); label(c, on ? '102' : '- -', -46, 48, 88, on ? '#ff7a6a' : '#7f93b0', 200); circle(c, 128, -10, 42, on && mod(t, 0.7) < 0.35 ? '#ff5a4d' : '#3f86d8'); c.restore(); };
const kdGift = (c, t, p) => { livingRoom(c, t); const on = p > 0.46; figure(c, 310, 770, 1.4, t, { ...SAMAN, mood: on ? 0 : 1, blush: !on, shock: on && p < 0.62 }); figure(c, 790, 780, 1.35, t, { ...FAI, mood: on ? -1 : 1, blush: !on, talk: on && mod(t, 2.6) < 2.2 }); c.fillStyle = '#b9764a'; c.fillRect(-20, 1100, W + 40, 900); c.fillStyle = '#d18a58'; c.fillRect(-20, 1080, W + 40, 44); if (!on) { const o = easeBack((p - 0.2) / 0.07); c.save(); c.translate(540, 1000); rrect(c, -170, -90, 340, 190, 16, '#e8557a'); rrect(c, -26, -90, 52, 190, 0, '#ffd54a'); if (o > 0) { c.translate(0, -250 * o * 0.6); kdMeter(c, 0, 0, 0.75 * o, false, t); } else { rrect(c, -186, -130, 372, 60, 14, '#f0708f'); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 46, -156, 50, 28, q * 0.35, 0, TAU); c.fillStyle = '#ffd54a'; c.fill(); } } c.restore(); } else kdMeter(c, 550, 1000, 1.05, true, t); };
const kdDoctor = (c, t, p) => { sky(c, '#c9ecec', '#e3f6f2', '#c9ecec'); rrect(c, 395, 380, 220, 250, 18, '#fff'); kidneyMan(c, 500, 505, 0.42, 0.5, { mood: 0 }); const talk = p > 0.44; figure(c, 760, 760, 1.5, t, { ...PHRAE, mood: talk ? 1 : 0, talk: talk && mod(t, 2.6) < 2.2 }); figure(c, 270, 830, 1.25, t, { ...SAMAN, mood: p > 0.8 ? 1 : -1, shock: p > 0.5 && p < 0.66 }); c.fillStyle = '#7fbfb8'; c.fillRect(-20, 1090, W + 40, 900); c.fillStyle = '#9ed4cd'; c.fillRect(-20, 1070, W + 40, 40); for (const [x, col, k] of [[500, '#c2263c', 0.05], [600, '#f0c04a', 0.2]]) { const e = easeBack((p - k) / 0.06); if (e > 0) { c.save(); c.translate(x, 1060); c.scale(e, e); rrect(c, -34, -190, 68, 190, 26, 'rgba(255,255,255,.85)'); rrect(c, -26, -110, 52, 102, 20, col); rrect(c, -40, -206, 80, 40, 10, '#4a72b0'); c.restore(); } } };
const kdHeard = (c, t, p) => { inside(c, t); pipes(c, t, 0.7); for (let i = 0; i < 12; i++) { const e = mod(t * 0.22 + i / 12, 1); c.globalAlpha = Math.sin(e * Math.PI); heartShape(c, 90 + rnd(i, 3) * 900, 1180 - e * 860, 0.16 + rnd(i, 5) * 0.16, '#ff6f86'); c.globalAlpha = 1; } kidneyMan(c, 550, 790, 1.65, t, { arms: p > 0.45 ? 'up' : 'down', mood: 1, tears: true, talk: mod(t, 2.6) < 1.9 }); };
const kdLeave = (c, t, p) => { noodleShop(c); const sip = p > 0.34 && p < 0.56, done = p > 0.72; figure(c, 540, 750, 1.5, t, { ...SAMAN, blush: true, sleep: sip && mod(t, 2) < 1 ? 1 : 0 }); shopTable(c); steam(c, 540, 900, t, 0.7); noodleBowl(c, 540, 1010, 0.95, t, { level: done ? 0.86 : 1, noodles: !done }); const y = sip ? 790 : lerp(790, 1100, easeOut((p - 0.62) / 0.1)), x = sip ? 600 : lerp(600, 900, easeOut((p - 0.62) / 0.1)); if (p > 0.34) { line(c, [[x + 40, y + 10], [x + 160, y + 70]], '#e9eef6', 24); c.beginPath(); c.ellipse(x + 10, y, 50, 28, 0.3, 0, TAU); c.fillStyle = '#f7f9fd'; c.fill(); if (sip) { circle(c, x + 160, y + 80, 42, SAMAN.skin); line(c, [[850, 1210], [900, 1050], [x + 176, y + 110]], SAMAN.shirt, 62); circle(c, x + 160, y + 80, 42, SAMAN.skin); } } if (p > 0.48) { c.save(); c.translate(180, 960); rrect(c, -44, -60, 88, 170, 22, '#7a2f14'); rrect(c, -20, -130, 40, 80, 12, '#7a2f14'); rrect(c, -44, 0, 88, 70, 0, '#ffe9b0'); const k = easeBack((p - 0.48) / 0.05); c.scale(k, k); for (const q of [-1, 1]) line(c, [[-80 * q, -90], [80 * q, 90]], '#e2473d', 26); c.restore(); } if (done) tag(c, 'เหลือไว้!', 830, 500, easeBack((p - 0.72) / 0.05), '#46a568', '#fff', 84); };
const kdPromise = (c, t, p) => { inside(c, t, p < 0.44); if (p < 0.44) { for (let i = 0; i < 12; i++) nephron(c, 165 + (i % 4) * 245, 520 + Math.floor(i / 4) * 230, 0.7, t + i, [1, 3, 4, 6, 9].includes(i)); return; } pipes(c, t, 0.6); kidneyMan(c, 550, 790, 1.55, t, { arms: 'up', mood: 1, talk: mod(t, 2.5) < 1.9 }); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 0.25; nephron(c, 590 + Math.cos(a) * 440, 790 + Math.sin(a) * 440, 0.34, t + i); } };
const kdThanks = (c, t, p) => { livingRoom(c, t, true); glow(c, 330, 760, 480, '255,220,150', 0.35); line(c, [[170, 970], [30, 1090], [200, 1180]], '#d98a45', 74); figure(c, 340, 790, 1.5, t, { ...SAMAN, blush: true, sleep: p < 0.36 ? 0 : 0.35, talk: p > 0.46 && mod(t, 2.6) < 2.1 });  c.save(); c.beginPath(); c.arc(790, 850, 270, 0, TAU); c.fillStyle = '#ffb99a'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 18; c.stroke(); c.clip(); glow(c, 790, 850, 300, '255,245,210', 0.7); kidneyMan(c, 755, 860, 0.9, t, { mood: 1, tears: p > 0.6, arms: p > 0.6 ? 'up' : undefined }); c.restore();  if (p > 0.55) for (let i = 0; i < 5; i++) { const e = mod(t * 0.35 + i / 5, 1); c.globalAlpha = Math.sin(e * Math.PI); heartShape(c, 600 + i * 90, 640 - e * 240, 0.2, '#ff6f86'); c.globalAlpha = 1; } };
// The case of the grandfather who will not bathe: KHAOHOM, the detective of the house, PUTHONG, her suspect, and her father TON.
export const KHAOHOM = { skin: '#eebb92', hair: 'deerstalker', hairColor: '#3a2520', clothes: 'capelet', shirt: '#a9774a', trim: '#6b3f2a', kid: true, blush: true, face: 1.04, seed: 1 };
export const PUTHONG = { skin: '#cf9a72', hair: 'tufts', hairColor: '#f1eef0', clothes: 'khaoma', shirt: '#fbf7ee', trim: '#c8433f', moustache: true, wrinkles: true, face: 1.08, seed: 2 };
const TON = { skin: '#d9a076', hair: 'curtain', hairColor: '#2a2024', clothes: 'flannel', shirt: '#4a8f7a', trim: '#2c5b50', glasses: true, seed: 3 };
const KTDOC = { skin: '#f3c8a4', hair: 'bob', hairColor: '#7a3b2c', clothes: 'scrubs', shirt: '#e58aa0', trim: '#b85c76', face: 0.95, seed: 4 };
const lens = (c, x, y, k, a, inside) => { c.save(); c.translate(x, y); c.rotate(a); line(c, [[0, 150], [0, 330]], '#5a3826', 44); line(c, [[0, 160], [0, 200]], '#d9a83a', 46); c.rotate(-a); circle(c, 0, 0, 168 * k, '#d9a83a'); c.save(); c.beginPath(); c.arc(0, 0, 146 * k, 0, TAU); c.clip(); c.fillStyle = '#e8f6f8'; c.fillRect(-200, -200, 400, 400); inside?.(); c.restore(); c.beginPath(); c.arc(0, 0, 118 * k, Math.PI * 1.08, Math.PI * 1.42); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 16; c.lineCap = 'round'; c.stroke(); c.restore(); };
const pdHall = (c, t, night) => { const a = night ? '#2b2d56' : '#f7d9a8', b = night ? '#34376a' : '#f2c98c'; c.fillStyle = a; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = b; c.fillRect(i * 96, 0, 48, 1060); } c.fillStyle = night ? '#4a3658' : '#b7683f'; c.fillRect(0, 1030, W, H); c.fillStyle = night ? '#5c456c' : '#cf8152'; c.fillRect(0, 1030, W, 34); };
const pdDoor = (c, x, y, open, night) => { const h = 1044 - y; rrect(c, x - 24, y - 24, 368, h + 24, 14, night ? '#53608f' : '#fff6e2'); c.save(); c.beginPath(); c.rect(x, y, 320, h); c.clip(); c.fillStyle = night ? '#1c2348' : '#7cc6cf'; c.fillRect(x, y, 320, h); if (open) { for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) rrect(c, x + i * 84 - 4, y + j * 84, 76, 76, 6, night ? '#2b3564' : '#a5dde2'); circle(c, x + 160, y + 120, 34, '#dfe9ee'); line(c, [[x + 160, y], [x + 160, y + 110]], '#dfe9ee', 14); } else { c.fillStyle = night ? '#36508a' : '#3f9fae'; c.fillRect(x, y, 320, h); rrect(c, x + 36, y + 50, 248, 260, 14, night ? '#41609e' : '#59b5c2'); rrect(c, x + 36, y + 360, 248, h - 400, 14, night ? '#41609e' : '#59b5c2'); circle(c, x + 284, y + 380, 20, '#ffd45a'); } c.restore(); };
const pdSign = (c, x, y) => { rrect(c, x - 110, y - 44, 220, 88, 16, '#fff'); rrect(c, x - 100, y - 34, 200, 68, 10, '#22707e'); label(c, 'ห้องน้ำ', x, y + 3, 46, '#fff', 190); };
const pdSmell = (c, x, y, t) => { for (let i = 0; i < 4; i++) { const e = mod(t * 0.35 + i / 4, 1), q = x + (i - 1.5) * 120; c.globalAlpha = (1 - e) * 0.85; c.beginPath(); for (let j = 0; j <= 14; j++) { const v = y - e * 200 - j * 11, u = q + Math.sin(j * 0.7 + t * 3 + i) * 20; if (j) c.lineTo(u, v); else c.moveTo(u, v); } c.strokeStyle = '#86a63a'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke(); } c.globalAlpha = 1; for (let i = 0; i < 2; i++) { const a = t * 3.4 + i * 3, u = x + Math.cos(a) * 230, v = y - 60 + Math.sin(a * 1.7) * 70; c.beginPath(); c.ellipse(u - 10, v - 13, 15, 8, -0.6, 0, TAU); c.ellipse(u + 10, v - 13, 15, 8, 0.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); circle(c, u, v, 13, '#2a2433'); } };
// Bathroom floor seen from the door. fixed shows the mat, the rail and the light.
const pdBath = (c, t, { wet = true, mat = 0, rail = 0, light = 0 } = {}) => { sky(c, light ? '#d9f4f3' : '#7fa9b8', light ? '#b9e6e6' : '#6b97a8', light ? '#9ed4d8' : '#5b8596'); for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) rrect(c, i * 140 - 10, 330 + j * 92, 130, 82, 8, light ? ((i + j) % 2 ? '#e9fbfa' : '#cdeeee') : ((i + j) % 2 ? '#8db7c4' : '#7ea9b8')); const f = c.createLinearGradient(0, 960, 0, 1500); f.addColorStop(0, light ? '#6fb3c0' : '#4d7888'); f.addColorStop(1, light ? '#4f95a6' : '#36596a'); c.fillStyle = f; c.fillRect(0, 960, W, H); for (let i = -6; i < 7; i++) line(c, [[540 + i * 130, 960], [540 + i * 330, 1920]], 'rgba(255,255,255,.2)', 7); for (const y of [1010, 1080, 1180, 1320, 1520]) line(c, [[0, y], [W, y]], 'rgba(255,255,255,.2)', 7); line(c, [[850, 330], [850, 470]], '#eef4f6', 20); c.beginPath(); c.ellipse(850, 485, 82, 34, 0, 0, TAU); c.fillStyle = '#eef4f6'; c.fill(); rrect(c, 60, 820, 210, 210, 26, '#e86f5b'); rrect(c, 40, 800, 250, 46, 22, '#f58d78'); if (light) { circle(c, 540, 350, 62 * light, '#fffbe0'); glow(c, 540, 380, 640 * light, '255,250,205', 0.55); } if (wet) for (const [x, y, w] of [[420, 1080, 180], [760, 1150, 210], [560, 1250, 150]]) { c.beginPath(); c.ellipse(x, y, w, w * 0.24, 0, 0, TAU); c.fillStyle = 'rgba(205,240,255,.55)'; c.fill(); c.beginPath(); c.ellipse(x - w * 0.3, y - 8, w * 0.32, w * 0.05, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); } if (mat > 0) { const m = easeOut(mat); c.save(); c.beginPath(); c.moveTo(330, 1040); c.lineTo(330 + 420 * m, 1040); c.lineTo(250 + 610 * m, 1270); c.lineTo(240, 1270); c.closePath(); c.fillStyle = '#ffb347'; c.fill(); c.clip(); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(270 + i * 54 + (j % 2) * 26, 1064 + j * 46, 13, 8, 0, 0, TAU); c.fillStyle = '#ffd796'; c.fill(); } c.restore(); if (m < 1) rrect(c, 300 + 480 * m, 1026, 70, 250, 34, '#e8952c'); } if (rail > 0) { const k = easeBack(rail); c.save(); c.translate(560, 720); c.scale(k, k); for (const q of [-1, 1]) circle(c, q * 170, 0, 40, '#cfd9df'); line(c, [[-170, 0], [-170, 46], [170, 46], [170, 0]], '#fff', 36); line(c, [[-160, 40], [160, 40]], '#dbe4ea', 10); c.restore(); } };
const pdFoot = (c, x, y, k, a, skin) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); line(c, [[-70, -330], [-50, -20]], skin, 96); c.beginPath(); c.ellipse(10, 24, 128, 54, 0, 0, TAU); c.fillStyle = skin; c.fill(); for (let i = 0; i < 4; i++) circle(c, 108 + i * 10, -4 + i * 15, 18 - i * 2, skin); c.restore(); };
const pdHook = (c, t, p) => { pdHall(c, t); pdDoor(c, 40, 440, false); pdSign(c, 200, 570); figure(c, 690, 790, 1.5, t, { ...PUTHONG, mood: 0 }); pdSmell(c, 690, 560, t); const e = easeOut((p - 0.42) / 0.1); if (e > 0) { figure(c, lerp(-260, 270, e), 960, 1.2, t, { ...KHAOHOM, mood: 1, talk: p > 0.55 && mod(t, 2) < 1.6 }); lens(c, lerp(-60, 500, e), 1040 + Math.sin(t * 2) * 12, 0.75, -0.5); } };
const pdDeny = (c, t, p) => { sky(c, '#26304f', '#3a4770', '#26304f'); const s = Math.sin(t * 1.4) * 0.05; c.save(); c.translate(540, 330); c.rotate(s); line(c, [[0, -400], [0, 40]], '#141a30', 12); c.beginPath(); c.moveTo(-60, 40); c.lineTo(60, 40); c.lineTo(520, 900); c.lineTo(-520, 900); c.closePath(); c.fillStyle = 'rgba(255,236,160,.24)'; c.fill(); c.beginPath(); c.moveTo(-104, 62); c.lineTo(-36, 0); c.lineTo(36, 0); c.lineTo(104, 62); c.closePath(); c.fillStyle = '#e0564c'; c.fill(); circle(c, 0, 66, 30, '#fff4c0'); c.restore(); const hot = p > 0.66; figure(c, 700, 800, 1.45, t, { ...PUTHONG, mood: hot ? -1 : 0, talk: p > 0.27 && p < 0.6 && mod(t, 2) < 1.7 }); if (hot) drops(c, 700, 690, 1.4, t); figure(c, 230, 900, 1.15, t, { ...KHAOHOM, mood: hot ? 1 : 0 }); rrect(c, -20, 1110, W + 40, 40, 0, '#a86f44'); c.fillStyle = '#7d4d30'; c.fillRect(0, 1150, W, 800); if (hot) { const k = easeBack((p - 0.68) / 0.06); c.save(); c.translate(436, 600); c.scale(k * 0.72, k * 0.72); rrect(c, -90, -150, 180, 320, 40, '#fff'); rrect(c, -20, -120, 40, 190, 20, '#e6e9ef'); rrect(c, -13, -70, 26, 170, 13, '#e8433a'); circle(c, 0, 100, 38, '#e8433a'); c.restore(); tag(c, '36 องศา', 436, 770, k * 0.8, '#e8433a', '#fff', 60); } };
const pdTowel = (c, t, p) => { sky(c, '#bfe3d2', '#d8f0e2', '#bfe3d2'); line(c, [[60, 400], [1020, 400]], '#8a5a38', 26); const sw = Math.sin(t * 1.5) * 8; c.beginPath(); c.moveTo(110, 400); c.lineTo(490, 400); c.lineTo(490 + sw, 1000); c.lineTo(110 + sw, 1000); c.closePath(); c.fillStyle = '#5f8fd6'; c.fill(); for (const y of [520, 880]) line(c, [[114, y], [488 + sw, y]], '#fff', 26); for (let i = 0; i < 10; i++) line(c, [[124 + i * 39 + sw, 1000], [124 + i * 39 + sw, 1034]], '#dfe9fb', 9); lens(c, 330, 730, 1, -0.45, () => { c.fillStyle = '#7fabe6'; c.fillRect(-200, -200, 400, 400); for (let i = 0; i < 9; i++) line(c, [[-170, -160 + i * 42], [170, -160 + i * 42]], 'rgba(255,255,255,.35)', 8); label(c, 'แห้ง!', 0, 6, 104, '#1f3f77', 240); }); rrect(c, 540, 960, 540, 34, 8, '#a86f44'); for (let i = 0; i < 3; i++) { const k = easeBack((p - 0.52 - i * 0.09) / 0.06); if (k <= 0) continue; c.save(); c.translate(620 + i * 135, 960); c.scale(k, k); if (i === 2) { c.translate(6, -58); c.rotate(1.57); c.translate(0, 58); } rrect(c, -58, -240, 116, 240, 18, ['#ff8fb0', '#7fd0c8', '#ffd15e'][i]); rrect(c, -46, -286, 92, 52, 14, '#fff'); rrect(c, -58, -170, 116, 92, 0, '#fff'); label(c, 'แป้งเย็น', 0, -122, 34, '#2b4a72', 104); c.restore(); } if (p > 0.6) for (let i = 0; i < 10; i++) { const e = mod(t * 0.4 + i / 10, 1); circle(c, 640 + rnd(i) * 380, 760 - e * 200, 16 + e * 30, `rgba(255,255,255,${0.7 * (1 - e)})`); } };
const pdWall = (c, t, p) => { pdHall(c, t); pdDoor(c, 640, 480, true); pdSign(c, 800, 420); const f = p < 0.46, x = f ? lerp(-220, 330, clamp(p / 0.42)) : lerp(330, 560, easeInOutLike((p - 0.5) / 0.45)), step = f ? Math.abs(Math.sin(t * 9)) * 26 : Math.abs(Math.sin(t * 2.4)) * 8; if (f) for (let i = 0; i < 4; i++) line(c, [[x - 230, 720 + i * 90], [x - 340 - rnd(i) * 80, 720 + i * 90]], 'rgba(255,255,255,.8)', 13); figure(c, x, 800 - step, 1.35, t, { ...PUTHONG, mood: f ? 1 : -1 }); if (!f) { holdOut(c, x + 170, 1040, x + 260, 760, PUTHONG.skin, PUTHONG.skin); for (let i = 0; i < 2; i++) dropOf(c, x - 160 + i * 20, 620 + mod(t * 90 + i * 80, 160), 0.42, '#8fd4ff'); } const e = easeOut((p - 0.66) / 0.08); if (e > 0) figure(c, 150, lerp(1500, 1080, e), 0.95, t, { ...KHAOHOM, mood: 0 }); };
const pdBruise = (c, t, p) => { nightRoom(c, false); rrect(c, -20, 1040, W + 40, 900, 40, '#3c3a66'); glow(c, 420, 780, 560, '255,215,140', 0.4); figure(c, 420, 790, 1.5, t, { ...PUTHONG, mood: -1 }); const rub = Math.sin(t * 5) * 26; line(c, [[200, 1110], [330, 1170], [560, 1090]], PUTHONG.skin, 92); c.save(); c.translate(420, 1130); c.rotate(-0.3); for (const [r, col] of [[58, 'rgba(120,70,150,.55)'], [40, 'rgba(95,40,125,.7)'], [20, 'rgba(60,20,90,.7)']]) { c.beginPath(); c.ellipse(0, 0, r * 1.5, r * 0.72, 0, 0, TAU); c.fillStyle = col; c.fill(); } c.restore(); circle(c, 585, 1082, 50, PUTHONG.skin); if (p < 0.55) circle(c, 440 + rub, 1090, 44, '#d9a57d'); if (p > 0.52) lens(c, lerp(900, 640, easeOut((p - 0.52) / 0.1)), 880, 1.05 * easeOut((p - 0.52) / 0.06), -0.5, () => { c.fillStyle = PUTHONG.skin; c.fillRect(-200, -200, 400, 400); for (const [r, col] of [[96, 'rgba(120,70,150,.55)'], [68, 'rgba(95,40,125,.7)'], [34, 'rgba(60,20,90,.75)']]) { c.beginPath(); c.ellipse(0, 0, r * 1.25, r, -0.3, 0, TAU); c.fillStyle = col; c.fill(); } }); if (p < 0.5) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); figure(c, 950, 1010, 0.9, t, { ...KHAOHOM, mood: 0, shock: p > 0.3 }); rrect(c, 960, 330, 160, 1700, 0, '#23254a'); c.restore(); } };
const pdFloor = (c, t, p) => { pdBath(c, t); for (const [i, x] of [[0, 640], [1, 850]]) { c.save(); c.translate(x, 930 - i * 10); rrect(c, -44, -86, 88, 86, 10, '#ffd23f'); label(c, String(i + 1), 0, -42, 62, '#2a2433'); c.restore(); } if (p < 0.55) { figure(c, 350, 870, 1.25, t, { ...KHAOHOM, mood: 0 }); lens(c, 590, 1010 + Math.sin(t * 2) * 16, 0.8, -0.5); return; } const e = clamp((p - 0.62) / 0.12); if (e <= 0) { pdFoot(c, 470, 1120, 1.15, 0, KHAOHOM.skin); return; } const j = e < 1 ? Math.sin(t * 40) * 7 : 0; c.save(); c.translate(470 + j, 860); c.rotate(-0.42 * easeOut(e) + Math.sin(t * 9) * 0.04); figure(c, 0, 0, 1.2, t, { ...KHAOHOM, shock: true }); for (const q of [-1, 1]) line(c, [[q * 120, 200], [q * 300, 60 + Math.sin(t * 14 + q) * 70]], KHAOHOM.shirt, 60); c.restore(); pdFoot(c, lerp(560, 930, easeOut(e)), lerp(1140, 1150, e), 0.95, -1.35 * e, KHAOHOM.skin); splash(c, 640, 1150, clamp((p - 0.62) / 0.2)); };
const pdSolve = (c, t, p) => { if (p < 0.72) { sky(c, '#ffcf5c', '#ffe08f', '#ffb347'); c.save(); c.translate(540, 760); c.rotate(t * 0.12); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-120, -1500); c.lineTo(120, -1500); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); } c.restore(); figure(c, 540, 860, 1.7, t, { ...KHAOHOM, mood: p > 0.42 ? 0 : 1, shock: p < 0.2 }); const it = [['towel', 190, 620, 0.12], ['wall', 890, 620, 0.2], ['bruise', 890, 950, 0.28]]; for (const [n, x, y, at] of it) { const k = easeBack((p - at) / 0.06); if (k <= 0) continue; c.save(); c.translate(x, y); c.rotate(x < 500 ? -0.09 : 0.08); c.scale(k, k); rrect(c, -110, -120, 220, 256, 10, '#fff'); rrect(c, -94, -104, 188, 176, 4, '#dcebf2'); if (n === 'towel') { rrect(c, -56, -84, 112, 140, 6, '#5f8fd6'); rrect(c, -56, -50, 112, 14, 0, '#fff'); } if (n === 'wall') { rrect(c, 10, -90, 76, 160, 4, '#3f9fae'); circle(c, -22, -30, 32, PUTHONG.skin); circle(c, 6, 4, 14, PUTHONG.skin); } if (n === 'bruise') { line(c, [[-70, 20], [70, -40]], PUTHONG.skin, 62); circle(c, 0, -10, 24, 'rgba(95,40,125,.75)'); } label(c, { towel: 'ผ้าแห้ง', wall: 'เกาะผนัง', bruise: 'รอยช้ำ' }[n], 0, 104, 46, '#7b2f2a', 200); c.restore(); } return; } pdHall(c, t, true); pdDoor(c, 640, 380, true, true); figure(c, 340, 830, 1.5, t, { ...PUTHONG, mood: -1 }); };
const pdBench = (c) => { sky(c, '#ffc98f', '#ffe3b4', '#f7a97a'); circle(c, 830, 520, 110, '#fff1c4'); hills(c, 940, 50, 0.006, 1, '#d98a5a'); hills(c, 1010, 34, 0.008, 3, '#b96c48'); rrect(c, -20, 1090, W + 40, 60, 0, '#8a5234'); c.fillStyle = '#6d3f28'; c.fillRect(0, 1150, W, 800); };
const pdAsk = (c, t, p) => { pdBench(c); const ask = p > 0.33 && p < 0.72; figure(c, 720, 790, 1.4, t, { ...PUTHONG, mood: p > 0.62 ? -1 : 0, seed: 2 }); figure(c, 300, 900, 1.15, t, { ...KHAOHOM, mood: 0, talk: ask && mod(t, 2.4) < 2 }); if (p > 0.76) for (let i = 0; i < 3; i++) { const k = easeBack((p - 0.78 - i * 0.05) / 0.05); circle(c, 390 + i * 76, 560, 24 * Math.max(0, k), '#fff'); } };
const pdConfess = (c, t, p) => { pdBench(c); const hugged = p > 0.56; if (!hugged) { figure(c, 540, 820, 1.7, t, { ...PUTHONG, mood: -1, talk: p > 0.03 && mod(t, 2.2) < 1.8 }); return; } figure(c, 600, 780, 1.5, t, { ...PUTHONG, mood: 1, sleep: p < 0.75 ? 1 : 0 }); figure(c, 320, 1010, 1.1, t, { ...KHAOHOM, mood: 1, talk: p > 0.74 && mod(t, 2) < 1.7 }); line(c, [[800, 1080], [690, 1170], [480, 1160]], PUTHONG.skin, 74); for (let i = 0; i < 4; i++) { const e = mod(t * 0.4 + i / 4, 1); c.globalAlpha = 1 - e; heartShape(c, 250 + i * 190, 640 - e * 180, 0.22, '#ff5f7e'); c.globalAlpha = 1; } };
const pdDoctor = (c, t, p) => { sky(c, '#e6f3ff', '#cfe6fa', '#e6f3ff'); if (p < 0.42) { figure(c, 220, 850, 1.2, t, { ...TON, mood: p > 0.24 ? 1 : -1 }); figure(c, 850, 850, 1.2, t, { ...PUTHONG, mood: p > 0.24 ? 1 : 0 }); c.fillStyle = '#9fc6e6'; c.fillRect(-20, 1100, W + 40, 900); const k = easeBack((p - 0.22) / 0.05); if (k > 0) { c.save(); c.translate(540, 570); c.scale(k * 0.8, k * 0.8); rrect(c, -130, -170, 260, 340, 18, '#16233f'); line(c, [[-30, 130], [0, -110]], '#dcecff', 44); line(c, [[30, 130], [44, -90]], '#bfd6f2', 26); circle(c, 0, -118, 34, '#dcecff'); c.restore(); tag(c, 'ไม่หัก', 540, 790, k, '#2f9d66', '#fff', 62); } return; } figure(c, 300, 850, 1.4, t, { ...KTDOC, mood: 0, talk: mod(t, 2.4) < 2 }); c.fillStyle = '#9fc6e6'; c.fillRect(-20, 1110, W + 40, 900); const k = easeBack((p - 0.5) / 0.05); c.save(); c.translate(770, 760); c.scale(k, k); rrect(c, -230, -270, 460, 540, 30, '#fff'); const w = easeOut((p - 0.7) / 0.08); if (w < 0.5) { c.save(); c.translate(0, 30); const f = easeInOutLike((p - 0.56) / 0.08); c.rotate(f * 1.35); circle(c, 0, -170, 46, '#3b5c8f'); line(c, [[0, -100], [0, 40]], '#3b5c8f', 60); line(c, [[0, 40], [-46, 170]], '#3b5c8f', 38); line(c, [[0, 40], [56, 160]], '#3b5c8f', 38); line(c, [[0, -80], [90, -20 - f * 80]], '#3b5c8f', 30); c.restore(); } else { circle(c, -30, 120, 104, '#3b5c8f'); circle(c, -30, 120, 78, '#fff'); circle(c, -30, 120, 20, '#3b5c8f'); circle(c, -36, -150, 46, '#3b5c8f'); line(c, [[-40, -80], [-40, 30], [70, 40], [84, 170], [130, 170]], '#3b5c8f', 44); line(c, [[-130, -70], [-100, -30]], '#3b5c8f', 24); circle(c, 116, 206, 26, '#3b5c8f'); } c.restore(); };
const pdFix = (c, t, p) => { pdBath(c, t, { wet: p < 0.4, mat: (p - 0.42) / 0.12, rail: (p - 0.6) / 0.06, light: easeOut((p - 0.8) / 0.05) }); if (p < 0.4) { figure(c, 270, 820, 1.2, t, { ...TON, mood: 1 }); figure(c, 810, 820, 1.2, t, { ...PUTHONG, mood: 1 }); figure(c, 540, 980, 1.05, t, { ...KHAOHOM, mood: 1, talk: p > 0.18 }); return; } [['แผ่นกันลื่น', 0.46, 550, 1155, '#d9562f'], ['ราวจับ', 0.62, 560, 610, '#22707e'], ['ไฟสว่าง', 0.83, 540, 480, '#b8860b']].forEach(([s, at, x, y, col]) => tag(c, s, x, y, easeBack((p - at) / 0.05), col, '#fff', 66)); };
const pdSing = (c, t, p) => { pdHall(c, t); pdDoor(c, 380, 400, false); pdSign(c, 540, 530); glow(c, 540, 1040, 300, '190,240,255', 0.5); for (let i = 0; i < 9; i++) { const e = mod(t * 0.3 + i / 9, 1), x = 400 + rnd(i) * 290 + Math.sin(t + i) * 30; c.beginPath(); c.arc(x, 1030 - e * 760, 18 + rnd(i, 2) * 26, 0, TAU); c.strokeStyle = `rgba(255,255,255,${1 - e})`; c.lineWidth = 7; c.stroke(); } if (p > 0.5) for (let i = 0; i < 4; i++) { const e = mod(t * 0.45 + i / 4, 1), x = i % 2 ? 760 + e * 170 : 320 - e * 170, y = 660 - e * 230; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 5 + i) * 0.4); c.globalAlpha = 1 - e * 0.8; c.beginPath(); c.ellipse(0, 0, 30, 22, -0.3, 0, TAU); c.fillStyle = ['#e0564c', '#22707e', '#d98a1f', '#7a4f9c'][i]; c.fill(); line(c, [[26, -6], [26, -100], [62, -84]], ['#e0564c', '#22707e', '#d98a1f', '#7a4f9c'][i], 12); c.restore(); } figure(c, 200, 960, 1.15, t, { ...KHAOHOM, mood: 1 }); figure(c, 890, 900, 1.15, t, { ...TON, mood: 1 }); };
const pdThanks = (c, t, p) => { pdHall(c, t); pdDoor(c, 700, 420, true); figure(c, 640, 760, 1.5, t, { ...PUTHONG, mood: 1, blush: true, talk: p > 0.52 && mod(t, 2) < 1.6 }); for (let i = 0; i < 8; i++) { const a = i * 0.8 + t * 0.5, k = 0.6 + 0.4 * Math.sin(t * 3 + i); c.save(); c.translate(640 + Math.cos(a) * 330, 700 + Math.sin(a) * 260); c.scale(k, k); c.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 10 : 34; c.lineTo(Math.cos(j * TAU / 8) * r, Math.sin(j * TAU / 8) * r); } c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); } figure(c, 300, 990, 1.2, t, { ...KHAOHOM, mood: 1 }); const pat = p > 0.36 ? Math.sin(t * 5) * 16 : -60; line(c, [[480, 1080], [470, 860], [330 + pat, 712]], PUTHONG.skin, 66); circle(c, 320 + pat, 706, 46, PUTHONG.skin); };
const pdClose = (c, t, p) => { if (p > 0.66) { pdBath(c, t, { wet: true }); lens(c, 540 + Math.sin(t * 1.4) * 150, 930, 1.25, -0.4, () => { c.fillStyle = '#6fa3b3'; c.fillRect(-250, -250, 500, 500); c.beginPath(); c.ellipse(0, 20, 150, 60, 0, 0, TAU); c.fillStyle = '#d8f3ff'; c.fill(); c.beginPath(); c.ellipse(-40, 4, 54, 11, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); }); return; } sky(c, '#8c5a3a', '#a56d47', '#8c5a3a'); rrect(c, 60, 370, 960, 700, 20, '#d9a26a'); for (let i = 0; i < 90; i++) circle(c, 80 + rnd(i) * 920, 390 + rnd(i, 1) * 660, 5, 'rgba(120,70,30,.25)'); figure(c, 540, 850, 1.6, t, { ...KHAOHOM, mood: p > 0.34 ? 0 : 1, talk: p > 0.03 && mod(t, 2.4) < 2 }); const k = easeBack((p - 0.14) / 0.05); if (k > 0) { c.save(); c.translate(790, 560); c.rotate(0.16); c.scale(k, k); c.strokeStyle = '#d2303f'; c.lineWidth = 14; c.beginPath(); c.roundRect(-190, -72, 380, 144, 18); c.fillStyle = 'rgba(255,250,240,.92)'; c.fill(); c.stroke(); label(c, 'ปิดคดี', 0, 6, 104, '#d2303f', 340); c.restore(); } };

// The camping story (tn*), told by the family's dog.
export const WIT = { skin: '#d29a70', hair: 'crop', hairColor: '#2a2126', clothes: 'puffer', shirt: '#2f6db0', trim: '#f2b33d', stubble: true, face: 1.06, seed: 1 };
export const NAEN = { skin: '#efc09a', hair: 'longwave', hairColor: '#5a3328', clothes: 'puffer', shirt: '#b9578a', trim: '#ffe3ee', blush: true, face: 0.96, seed: 3 };
export const PIM = { skin: '#f3c7a2', hair: 'pompom', hairColor: '#f26d5b', clothes: 'puffer', shirt: '#57b7a8', trim: '#fff3cf', kid: true, blush: true, face: 1.02, seed: 2 };
const NAT = { skin: '#bd865c', hair: 'tousled', hairColor: '#8a4b2c', clothes: 'turtleneck', shirt: '#6a7f3c', trim: '#e9dfc4', glasses: true, goatee: true, seed: 4 };
const WIW = { skin: '#f0c49e', hair: 'topknot', hairColor: '#1f1a26', clothes: 'labcoat', shirt: '#fbfdff', trim: '#4aa3a8', face: 0.94, seed: 5 };
// Khanun, a caramel dog with a red scarf. y is the middle of his head.
export const khanun = (c, x, y, k, t, { mood = 1, bark, alert, sleep, wag = 6, head = 0, ears = 0, talk, lick, bust, notail } = {}) => {
  const fur = '#dc9247', dk = '#9c5a2b', cream = '#fff1da', ink = '#2a1c22'; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  if (!bust) {
    const w = Math.sin(t * wag) * 0.35; if (!notail) { c.save(); c.translate(120, 380); c.rotate(w); line(c, [[0, 0], [90, -40], [120, -140]], fur, 50); line(c, [[112, -100], [120, -146]], cream, 44); c.restore(); }
    c.beginPath(); c.moveTo(-90, 60); c.bezierCurveTo(-170, 220, -190, 460, -120, 470); c.lineTo(120, 470); c.bezierCurveTo(190, 460, 170, 220, 90, 60); c.closePath(); c.fillStyle = fur; c.fill();
    for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 130, 420, 62, 58, 0, 0, TAU); c.fillStyle = fur; c.fill(); }
    c.beginPath(); c.ellipse(0, 250, 76, 140, 0, 0, TAU); c.fillStyle = cream; c.fill();
    for (const q of [-1, 1]) { line(c, [[q * 52, 260], [q * 56, 440]], fur, 62); c.beginPath(); c.ellipse(q * 60, 462, 50, 30, 0, 0, TAU); c.fillStyle = cream; c.fill(); for (const z of [-14, 10]) line(c, [[q * 60 + z, 456], [q * 60 + z, 474]], 'rgba(120,70,40,.4)', 5); }
  }
  c.beginPath(); c.moveTo(-104, 76); c.quadraticCurveTo(0, 150, 104, 76); c.lineTo(112, 116); c.quadraticCurveTo(30, 170, 0, 232); c.quadraticCurveTo(-30, 170, -112, 116); c.closePath(); c.fillStyle = '#d93a45'; c.fill(); for (const [u, v] of [[-60, 118], [0, 142], [58, 118], [0, 186]]) circle(c, u, v, 9, '#fff');
  const nod = bark ? Math.abs(Math.sin(t * 9)) : 0; c.rotate(head - nod * 0.06); c.translate(0, -nod * 14);
  const lift = alert || bark ? 1 : ears;
  for (const q of [-1, 1]) { c.save(); c.translate(q * 92, -92); c.rotate(q * (-0.75 * lift + Math.sin(t * 2.3 + q) * 0.03)); c.beginPath(); c.moveTo(-26 * q, -26); c.bezierCurveTo(q * 60, -50, q * 96, 50, q * 62, 150); c.bezierCurveTo(q * 30, 176, q * -6, 110, q * -26, 40); c.closePath(); c.fillStyle = dk; c.fill(); c.restore(); }
  c.beginPath(); c.ellipse(0, -10, 136, 126, 0, 0, TAU); c.fillStyle = fur; c.fill();
  c.beginPath(); c.moveTo(-24, -134); c.quadraticCurveTo(0, -30, -64, 30); c.lineTo(64, 30); c.quadraticCurveTo(0, -30, 24, -134); c.closePath(); c.fillStyle = cream; c.fill();
  c.beginPath(); c.ellipse(0, 52, 82, 62, 0, 0, TAU); c.fillStyle = cream; c.fill();
  const open = bark ? 0.4 + 0.6 * nod : talk ? 0.25 + 0.5 * Math.abs(Math.sin(t * 8)) : 0;
  if (open) { c.beginPath(); c.moveTo(-44, 66); c.quadraticCurveTo(0, 78, 44, 66); c.quadraticCurveTo(44, 72 + 66 * open, 0, 76 + 66 * open); c.quadraticCurveTo(-44, 72 + 66 * open, -44, 66); c.fillStyle = '#6e1f2b'; c.fill(); c.beginPath(); c.ellipse(0, 70 + 44 * open, 24, 20 * open, 0, 0, TAU); c.fillStyle = '#ff8a94'; c.fill(); }
  else { for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 48); c.quadraticCurveTo(q * 4, mood > 0 ? 84 : 66, q * 42, mood > 0 ? 70 : 84); c.strokeStyle = ink; c.lineWidth = 8; c.stroke(); } if (lick || mood > 0) { c.beginPath(); c.ellipse(lick ? 14 : 0, 86, 19, lick ? 20 + 12 * Math.sin(t * 9) : 19, 0, 0, TAU); c.fillStyle = '#ff8a94'; c.fill(); } }
  c.beginPath(); c.ellipse(0, 20, 34, 25, 0, 0, TAU); c.fillStyle = ink; c.fill(); c.beginPath(); c.ellipse(-9, 11, 11, 6, -0.3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
  const blink = sleep || mod(t + 1, 3.7) < 0.13;
  for (const q of [-1, 1]) { if (blink) { c.beginPath(); c.arc(q * 62, -34, 20, 0.2, Math.PI - 0.2); c.strokeStyle = ink; c.lineWidth = 9; c.stroke(); } else { c.beginPath(); c.ellipse(q * 62, -36, 23, 27, 0, 0, TAU); c.fillStyle = ink; c.fill(); circle(c, q * 62 + 8, -46, 9, '#fff'); circle(c, q * 62 - 7, -26, 4.5, '#fff'); }
    c.beginPath(); c.moveTo(q * 40, mood < 0 || bark ? -92 : -84); c.lineTo(q * 80, mood < 0 ? -74 : bark ? -100 : -88); c.strokeStyle = dk; c.lineWidth = 10; c.stroke(); circle(c, q * 96, 12, 17, 'rgba(255,120,100,.3)'); }
  c.restore();
};
const pine = (c, x, y, k, fill) => { c.fillStyle = fill; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y - (430 - i * 84) * k); c.lineTo(x + (62 + i * 32) * k, y - (270 - i * 84) * k); c.lineTo(x - (62 + i * 32) * k, y - (270 - i * 84) * k); c.fill(); } c.fillRect(x - 13 * k, y - 40 * k, 26 * k, 46 * k); };
const camp = (c, t, dusk) => {
  if (dusk) { sky(c, '#5a4b9b', '#f08a7c', '#ffd08a'); circle(c, 850, 640, 92, '#fff0b8'); glow(c, 850, 640, 300, '255,235,170', 0.6); } else { sky(c, '#0a1238', '#1a2a60', '#2f4a80'); stars(c, t, 110, 1, 760); circle(c, 880, 400, 62, '#fbf3cf'); circle(c, 906, 384, 52, '#101b48'); }
  hills(c, 860, 210, 0.006, 40, dusk ? '#8c5f9a' : '#1c2f63'); hills(c, 960, 150, 0.0085, 500, dusk ? '#5e4a86' : '#16264f');
  for (const [x, k] of [[60, 1], [190, 0.75], [1010, 1.05], [900, 0.7]]) pine(c, x, 1050, k, dusk ? '#3a4a6a' : '#0f1c3c');
  c.fillStyle = dusk ? '#4d6b4a' : '#1c3440'; c.fillRect(0, 1030, W, H); c.fillStyle = dusk ? '#5d7d55' : '#24414c'; c.beginPath(); c.ellipse(540, 1040, 760, 44, 0, 0, TAU); c.fill();
  if (!dusk) for (let i = 0; i < 3; i++) { const x = mod(t * 40 + i * 420, 1500) - 220; c.beginPath(); c.ellipse(x, 1000 + i * 22, 260, 26, 0, 0, TAU); c.fillStyle = 'rgba(210,225,250,.09)'; c.fill(); }
};
// A dome tent seen from the front; (x, y) is the middle of its floor. rip opens a hole, open folds the door back.
const tent = (c, x, y, k, t, { lit = 0, open = 0, rip = 0, shake = 0, inside } = {}) => {
  c.save(); c.translate(x + Math.sin(t * 38) * shake * 7, y); c.scale(k, k);
  const dome = () => { c.beginPath(); c.moveTo(-430, 0); c.bezierCurveTo(-390, -330, -190, -500, 0, -510); c.bezierCurveTo(190, -500, 390, -330, 430, 0); c.closePath(); };
  for (const q of [-1, 1]) line(c, [[q * 300, -330], [q * 520, 10]], 'rgba(255,255,255,.35)', 5);
  if (lit) glow(c, 0, -210, 700, '255,170,70', 0.4 * lit);
  dome(); const g = c.createLinearGradient(0, -510, 0, 0); g.addColorStop(0, '#f47a2c'); g.addColorStop(1, lit ? '#ffb14d' : '#d95f1e'); c.fillStyle = g; c.fill();
  c.save(); dome(); c.clip(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, -510); c.bezierCurveTo(q * 200, -400, q * 300, -200, q * 320, 0); c.lineTo(q * 440, 0); c.lineTo(q * 440, -510); c.fillStyle = 'rgba(120,40,10,.22)'; c.fill(); } c.restore();
  const door = () => { c.beginPath(); c.moveTo(-190, 0); c.bezierCurveTo(-180, -240, -90, -370, 0, -378); c.bezierCurveTo(90, -370, 180, -240, 190, 0); c.closePath(); };
  door(); c.fillStyle = open ? '#4b2718' : lit ? '#ffc875' : '#e8772d'; c.fill();
  if (open) { c.save(); door(); c.clip(); glow(c, 0, -80, 260, '255,150,60', 0.7 * lit); inside?.(); c.restore(); c.beginPath(); c.moveTo(0, -378); c.bezierCurveTo(-90, -370, -180, -240, -190, 0); c.lineTo(-250, 0); c.quadraticCurveTo(-150, -190, 0, -378); c.fillStyle = '#ffd9a0'; c.fill(); }
  else { door(); c.strokeStyle = '#7a3412'; c.lineWidth = 9; c.stroke(); line(c, [[0, -376], [0, -6]], '#7a3412', 9); for (let i = 0; i < 11; i++) line(c, [[-9, -360 + i * 33], [9, -360 + i * 33]], '#ffe3bb', 6); rrect(c, -9, -40, 18, 40, 6, '#ffe07a'); }
  if (rip > 0) { c.save(); c.translate(110, -140); c.scale(rip, rip); c.beginPath(); [[-70, -150], [-20, -110], [10, -160], [50, -80], [110, -60], [80, 0], [120, 70], [40, 80], [10, 140], [-40, 90], [-110, 100], [-80, 20], [-120, -40], [-60, -70]].forEach(([u, v], i) => i ? c.lineTo(u, v) : c.moveTo(u, v)); c.closePath(); c.fillStyle = '#3c1d14'; c.fill(); c.strokeStyle = '#ffe0b0'; c.lineWidth = 11; c.stroke(); glow(c, 0, 20, 110, '255,150,60', 0.7); c.restore(); }
  c.restore();
};
// A clay charcoal stove; (x, y) is its base. meat puts a grill with pork on top.
const stove = (c, x, y, k, t, { meat } = {}) => {
  c.save(); c.translate(x, y); c.scale(k, k); glow(c, 0, -190, 330, '255,120,40', 0.5 + 0.1 * Math.sin(t * 6)); c.beginPath(); c.moveTo(-140, -190); c.lineTo(140, -190); c.lineTo(100, 0); c.lineTo(-100, 0); c.closePath(); c.fillStyle = '#b8623c'; c.fill(); rrect(c, -156, -216, 312, 46, 20, '#d47e52'); c.beginPath(); c.ellipse(0, -204, 128, 24, 0, 0, TAU); c.fillStyle = '#3a1712'; c.fill();
  for (let i = 0; i < 9; i++) { const u = -96 + i * 24, f = 0.6 + 0.4 * Math.sin(t * 5 + i * 1.9); circle(c, u, -206 - (i % 2) * 12, 24, '#33201f'); circle(c, u, -208 - (i % 2) * 12, 16, `rgba(255,${90 + 70 * f | 0},40,${f})`); }
  rrect(c, -46, -92, 92, 54, 16, '#3a1712'); circle(c, 0, -64, 18, '#ff8a3c');
  if (meat) { line(c, [[-170, -246], [170, -246]], '#c9ced6', 12); for (let i = 0; i < 4; i++) { rrect(c, -140 + i * 74, -282, 62, 34, 14, i % 2 ? '#c4693f' : '#d98257'); line(c, [[-126 + i * 74, -272], [-96 + i * 74, -260]], '#8a3f22', 7); } for (let i = 0; i < 4; i++) { const e = mod(t * 0.4 + i / 4, 1); circle(c, -90 + i * 60 + Math.sin(t * 2 + i) * 16, -300 - e * 220, 18 + e * 34, `rgba(255,255,255,${0.32 * (1 - e)})`); } }
  c.restore();
};
// The inside of the tent from above: three people in sleeping bags.
const sleepers = (c, t, { still, dim, pim } = {}) => {
  sky(c, '#c8642a', '#e58a42', '#b95523'); for (let i = 0; i < 6; i++) line(c, [[540, -200], [-200 + i * 300, 1920]], 'rgba(110,45,15,.18)', 10);
  for (const [who, x, col, col2, y, k] of [[NAEN, 205, '#b9578a', '#d98ab0', 680, 1.05], [PIM, 540, '#2f9d8c', '#63c5b4', 730, 0.98], [WIT, 875, '#2f6db0', '#6a9fd6', 680, 1.05]]) {
    rrect(c, x - 150, y - 270, 300, 330, 50, '#fff4e0'); figure(c, x, y, k, still ? 0.4 : t, { ...who, sleep: 1, mood: still ? 0 : 1, blush: false });
    const b = still ? 0 : Math.sin(t * 2 + x) * 8; c.beginPath(); c.moveTo(x - 160, y + 100 - b); c.quadraticCurveTo(x, y + 40 - b, x + 160, y + 100 - b); c.lineTo(x + 160, 1960); c.lineTo(x - 160, 1960); c.closePath(); c.fillStyle = col; c.fill(); for (let i = 0; i < 12; i++) line(c, [[x - 148, y + 190 + i * 96], [x + 148, y + 190 + i * 96]], col2, 12); line(c, [[x + 118, y + 90], [x + 118, 1960]], '#fff3cf', 8); if (pim && x === 540) circle(c, x + 95, y + 170, 36, PIM.skin);
  }
  if (dim) { c.fillStyle = `rgba(20,14,50,${dim})`; c.fillRect(0, 0, W, H); }
};
// The gas nobody can see, drawn so that the viewer can.
const gas = (c, t, x, y, w, h, n, a = 0.8) => { for (let i = 0; i < n; i++) { const e = mod(t * 0.16 + rnd(i), 1), u = x + rnd(i, 1) * w + Math.sin(t + i) * 22, v = y + h - e * h, o = Math.sin(e * Math.PI) * a; circle(c, u - 17, v, 25, `rgba(120,70,190,${o})`); circle(c, u + 19, v + 4, 20, `rgba(200,120,235,${o})`); } };
const snore = (c, t, x, y, k = 1, side = 1) => { for (let i = 0; i < 3; i++) { const e = mod(t * 0.42 + i / 3, 1); c.save(); c.translate(x + side * e * 190 * k, y - e * 260 * k); c.rotate(side * 0.2 + Math.sin(t * 2 + i) * 0.12); c.globalAlpha = Math.min(1, (1 - e) * 1.8); label(c, 'คร่อก', 0, 0, (54 + e * 50) * k, '#fff', 400); c.restore(); } };
const bang = (c, x, y, r, t, side = 1) => { for (let i = 0; i < 5; i++) { const a = side > 0 ? -0.7 + i * 0.35 : Math.PI - 0.7 + i * 0.35, q = 1 + 0.12 * Math.sin(t * 18); line(c, [[x + Math.cos(a) * r * q, y + Math.sin(a) * r * q], [x + Math.cos(a) * r * 1.55 * q, y + Math.sin(a) * r * 1.55 * q]], '#ffe14a', 20); } };
const tnHook = (c, t, p) => { camp(c, t); const quiet = p > 0.34; tent(c, 600, 1060, 1.08, t, { lit: quiet ? 0.55 : 1 }); if (!quiet) snore(c, t, 640, 640); else if (p < 0.68) for (let i = 0; i < 3; i++) { const k = easeBack((p - 0.4 - i * 0.05) / 0.05); circle(c, 640 + i * 90, 470, 28 * Math.max(0, k), '#fff'); } khanun(c, 225, 830, 0.84, t, { alert: quiet, mood: quiet ? -1 : 1, head: quiet ? 0.16 : 0, wag: quiet ? 0 : 6, talk: p > 0.68 && mod(t, 2) < 1.6 }); };
const tnCamp = (c, t, p) => { camp(c, t, true); tent(c, 640, 1040, 0.8, t); figure(c, 860, 830, 0.95, t, { ...WIT, mood: 1 }); figure(c, 610, 850, 0.9, t, { ...NAEN, mood: 1 }); c.fillStyle = '#5d7d55'; c.fillRect(0, 1110, W, H); khanun(c, 280, 750, 1.12, t, { mood: 1, talk: p < 0.3, ears: p > 0.55 ? 0.6 + 0.4 * Math.sin(t * 7) : 0, wag: 10 }); figure(c, 880, 1150, 0.8, t, { ...PIM, mood: 1 }); if (p > 0.5) for (let i = 0; i < 7; i++) { const e = mod(t * 0.7 + i / 7, 1), x = 1200 - e * 1500, y = 420 + i * 105; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 90, y - 36, x + 170, y + 36, x + 270, y); c.strokeStyle = `rgba(255,255,255,${0.75 * Math.sin(e * Math.PI)})`; c.lineWidth = 10; c.stroke(); } };
const tnGrill = (c, t, p) => { camp(c, t, true); tent(c, 210, 1000, 0.6, t); figure(c, 160, 850, 1.05, t, { ...NAEN, mood: 1 }); figure(c, 900, 830, 1.15, t, { ...WIT, mood: 1 }); c.fillStyle = '#4d6b4a'; c.fillRect(0, 1130, W, H); stove(c, 900, 1210, 0.95, t, { meat: true }); const feed = p > 0.34; figure(c, 500, 930, 1, t, { ...PIM, mood: 1 }); khanun(c, 250, 915, 0.72, t, { mood: 1, wag: 14, talk: feed && p < 0.72 && mod(t, 0.9) < 0.5, sleep: p > 0.74, lick: p > 0.74 }); if (feed && p < 0.74) { const e = mod((p - 0.34) / 0.13, 1); line(c, [[450, 1090], [390, 1070]], PIM.shirt, 50); circle(c, 380, 1046, 28, PIM.skin); c.save(); c.translate(lerp(370, 270, e), lerp(1016, 966, e)); c.rotate(-0.3); rrect(c, -40, -20, 80, 40, 14, '#c4693f'); c.restore(); } if (p > 0.7) for (let i = 0; i < 4; i++) { const e = mod(t * 0.45 + i / 4, 1); c.globalAlpha = 1 - e; heartShape(c, 130 + i * 90, 760 - e * 200, 0.2, '#ff5f7e'); c.globalAlpha = 1; } };
const tnInside = (c, t, p) => {
  if (p > 0.72) { camp(c, t); tent(c, 540, 1080, 1.3, t, { lit: 1 }); const z = clamp((p - 0.74) / 0.16), y = lerp(610, 1050, z); c.save(); rrect(c, 526, y - 26, 28, 56, 10, '#ffe07a'); circle(c, 540, y + 48, 44, WIT.skin); c.restore(); if (p > 0.9) tag(c, 'ปิดสนิท', 540, 470, easeBack((p - 0.9) / 0.05), '#c8322f', '#fff', 84); return; }
  camp(c, t); const e = easeInOutLike((p - 0.3) / 0.36); tent(c, 640, 1080, 1.25, t, { lit: 0.3 + 0.7 * e, open: 1, inside: () => { if (e > 0.95) return; } }); figure(c, 760, 990, 0.72, t, { ...PIM, mood: p > 0.4 ? 1 : 0 }); c.fillStyle = '#1c3440'; c.fillRect(0, 1130, W, H);
  if (p < 0.28) for (let i = 0; i < 26; i++) { const f = mod(t * 0.2 + rnd(i), 1); circle(c, rnd(i, 1) * W + Math.sin(t + i) * 30, 330 + f * 800, 7, 'rgba(235,245,255,.75)'); }
  const x = lerp(170, 330, e); figure(c, x, 800, 1.3, t, { ...WIT, mood: p < 0.28 ? -1 : 1, talk: p > 0.27 && mod(t, 2.2) < 1.8 }); if (p < 0.28) for (let i = 0; i < 2; i++) { const f = mod(t * 0.8 + i / 2, 1); circle(c, x + 90 + f * 90, 800 - f * 30, 16 + f * 24, `rgba(255,255,255,${0.5 * (1 - f)})`); }
  stove(c, x + 40, 1190, 0.9, t); for (const q of [-1, 1]) { line(c, [[x + q * 190, 960], [x + 40 + q * 165, 1040]], WIT.shirt, 60); circle(c, x + 40 + q * 158, 1046, 36, WIT.skin); } };
const tnOut = (c, t, p) => { camp(c, t); tent(c, 640, 1060, 1.05, t, { lit: 1 }); khanun(c, 250, p > 0.5 ? 845 : 830, 0.9, t, { mood: p < 0.44 ? -1 : 1, sleep: p > 0.78, wag: p < 0.44 ? 1 : 4, head: p > 0.5 ? 0.14 : 0 }); if (p < 0.46) { const k = Math.max(0, easeBack((p - 0.08) / 0.06)); for (const [x, y] of [[178, 1246], [322, 1246]]) { c.beginPath(); c.ellipse(x, y, 60 * k, 32 * k, 0, 0, TAU); c.fillStyle = '#6b4327'; c.fill(); } for (let i = 0; i < 4; i++) { c.save(); c.translate(430 + i * 130, 1180 + (i % 2) * 44); circle(c, 0, 0, 24, '#5a3a24'); for (let j = -1; j < 2; j++) circle(c, j * 22, -30, 11, '#5a3a24'); c.restore(); } } if (p > 0.5) snore(c, t, 660, 620); };
const tnQuiet = (c, t, part) => { const p = 0.3 + part * 0.7; camp(c, t); tent(c, 560, 1070, 1.25, t, { lit: 0.6 }); const e = clamp((p - 0.3) / 0.4), x = 540 + Math.sin(e * 5.2 - 1.2) * 330; if (p < 0.68) { khanun(c, x, 850 + Math.abs(Math.sin(t * 7)) * 12, 0.86, t, { mood: 0, head: Math.sin(t * 5) * 0.12, wag: 0 }); for (let i = 0; i < 4; i++) { const f = mod(t * 1.2 + i / 4, 1); line(c, [[x - 60 + i * 40, 900 - f * 50], [x - 60 + i * 40, 878 - f * 50]], `rgba(255,255,255,${1 - f})`, 9); } return; }
  khanun(c, 540, 830, 1.35, t, { alert: true, mood: -1, wag: 0 }); [['ควัน', 190, 560], ['กลิ่นไหม้', 880, 560]].forEach(([s, x2, y], i) => { const k = easeBack((p - 0.74 - i * 0.05) / 0.05); if (k <= 0) return; tag(c, s, x2, y, k, '#3b4a78', '#fff', 60); line(c, [[x2 - 120 * k, y + 40], [x2 + 120 * k, y - 40]], '#ff4f4f', 17); }); };
const tnBark = (c, t, p) => { if (p > 0.72) { sleepers(c, t, { still: true, dim: 0.34 }); glow(c, 540, 640, 330, '255,240,190', 0.35); return; } camp(c, t); const dig = p > 0.32; tent(c, 660, 1070, 1.12, t, { lit: 0.6, shake: dig ? 1 : 0 }); if (!dig) { khanun(c, 260, 820, 0.95, t, { bark: true, mood: -1 }); bang(c, 270, 830, 190, t); return; } khanun(c, 350, 812, 0.95, t, { mood: -1, alert: true, wag: 0 }); for (let i = 0; i < 2; i++) { const m = Math.sin(t * 16 + i * Math.PI); line(c, [[420, 1040], [520 + i * 30, 940 + m * 90]], '#dc9247', 56); circle(c, 530 + i * 30, 936 + m * 90, 34, '#fff1da'); } for (let i = 0; i < 3; i++) line(c, [[540 + i * 34, 850], [560 + i * 34, 1010]], '#7a3412', 9); };
const tnRip = (c, t, p) => { camp(c, t); if (p < 0.62) { const r = easeOut((p - 0.36) / 0.14), pull = Math.sin(t * 13) * 14 * (1 - r); tent(c, 680, 1070, 1.15, t, { lit: 0.6, rip: r, shake: r < 1 ? 1 : 0 }); const x = 300 - r * 60 + pull; c.beginPath(); c.moveTo(x + 10, 838); c.quadraticCurveTo(560, 800, 760, 850); c.lineTo(790, 960); c.quadraticCurveTo(560, 880, x + 10, 872); c.fillStyle = r < 1 ? '#ffb765' : 'rgba(0,0,0,0)'; c.fill(); khanun(c, x, 800, 0.98, t, { mood: -1, head: -0.16, alert: true, wag: 0 }); if (r >= 1) { c.save(); c.translate(x, 852); c.rotate(0.35); rrect(c, -10, -20, 170, 84, 8, '#f58a35'); c.restore(); } if (r > 0 && r < 1) bang(c, 760, 900, 170, t); return; }
  const g = 1.35 + (p - 0.62) * 0.7; tent(c, 700, 1070, 1.15, t, { lit: 0.6, rip: 1 }); khanun(c, 470, 830, g, t, { bark: true, mood: -1 }); bang(c, 470, 840, 270, t); bang(c, 470, 840, 270, t, -1); for (let i = 0; i < 3; i++) { const e = mod(t * 1.1 + i / 3, 1); c.beginPath(); c.arc(470, 860, 260 + e * 520, 0, TAU); c.strokeStyle = `rgba(255,225,74,${0.5 * (1 - e)})`; c.lineWidth = 16; c.stroke(); } };
const tnHelp = (c, t, p) => { camp(c, t); tent(c, 720, 1070, 1.12, t, { lit: 0.6, rip: 1 }); const e = easeOut(p / 0.28), x = lerp(-250, 280, e); if (e > 0.6) { c.beginPath(); c.moveTo(x + 210, 960); c.lineTo(960, 780); c.lineTo(960, 1080); c.closePath(); c.fillStyle = 'rgba(255,250,200,.32)'; c.fill(); } if (p > 0.42) { stove(c, 850, 960, 0.42, t); c.beginPath(); c.arc(850, 905, 118 + Math.sin(t * 7) * 8, 0, TAU); c.strokeStyle = '#ff3b3b'; c.lineWidth = 16; c.stroke(); } figure(c, x, 790 - (e < 1 ? Math.abs(Math.sin(t * 11)) * 24 : 0), 1.35, t, { ...NAT, mood: -1, shock: p > 0.36, talk: p > 0.42 && mod(t, 1.8) < 1.5 }); holdOut(c, x + 150, 1040, x + 190, 960, NAT.shirt, NAT.skin); rrect(c, x + 170, 930, 96, 44, 12, '#2a2d3e'); circle(c, x + 268, 952, 26, '#fffbe0'); khanun(c, 610, 1050, 0.45, t, { bark: p < 0.36, alert: true, mood: -1 }); };
const tnAir = (c, t, p) => { camp(c, t); if (p < 0.46) { redBlue(c, t); const e = easeOut(p / 0.2); tent(c, 860, 1040, 0.8, t, { lit: 0.4, open: 1 }); figure(c, 880, 800, 1.05, t, { ...NAT, mood: -1 }); c.fillStyle = '#1c3440'; c.fillRect(0, 1030, W, H); [[NAEN, 250, 850, 0.66], [WIT, 200, 1010, 0.7], [PIM, 270, 1160, 0.62]].forEach(([w, x, y, k], i) => { c.save(); c.translate(lerp(1300, x, easeOut((p - i * 0.03) / 0.2)), y); rrect(c, -150, -66, 700, 140, 40, '#31505e'); c.rotate(-Math.PI / 2); c.beginPath(); c.rect(-260, -260, 520, 700); c.clip(); figure(c, 0, 0, k, 0.4, { ...w, sleep: 1, mood: 0, blush: false }); rrect(c, -82, 82, 164, 420, 26, '#d5dde8'); for (let j = 0; j < 4; j++) line(c, [[-70, 130 + j * 76], [70, 160 + j * 76]], '#fff', 9); c.restore(); }); for (let i = 0; i < 6; i++) { const f = mod(t * 0.5 + i / 6, 1), x = f * 1400 - 200, y = 560 + i * 60; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 70, y - 28, x + 130, y + 28, x + 210, y); c.strokeStyle = `rgba(170,225,255,${0.8 * Math.sin(f * Math.PI)})`; c.lineWidth = 9; c.stroke(); } const k = easeBack((p - 0.26) / 0.05); if (k > 0) tag(c, 'ฉุกเฉิน 1669', 540, 430, k, '#d6303a', '#fff', 84); return; }
  redBlue(c, t); glow(c, 540, 820, 560, '255,225,170', 0.28); c.save(); c.translate(700, 1100); c.rotate(0.2); figure(c, 0, -290, 1.5, t, { ...PIM, sleep: 1, mood: 0, blush: false }); c.restore(); khanun(c, 250, 790, 1, t, { mood: -1, lick: true, wag: 0, head: 0.2 + Math.sin(t * 5) * 0.05 }); line(c, [[640, 1060], [520, 1050], [420, 980]], PIM.shirt, 62); circle(c, 400, 968, 40, PIM.skin); for (let i = 0; i < 4; i++) line(c, [[382 + i * 12, 948], [350 + i * 20, 908]], PIM.skin, 17); };
const coTent = (c, t, n, asleep = true) => { sky(c, '#16204a', '#24356e', '#16204a'); c.beginPath(); c.moveTo(60, 1130); c.bezierCurveTo(110, 660, 340, 440, 540, 430); c.bezierCurveTo(740, 440, 970, 660, 1020, 1130); c.closePath(); c.fillStyle = '#f7b468'; c.fill(); c.strokeStyle = '#e8702a'; c.lineWidth = 26; c.stroke(); c.save(); c.clip(); gas(c, t, 130, 480, 820, 620, n); c.restore(); stove(c, 800, 1120, 0.72, t); if (asleep) { for (const [x, col, sk, hr] of [[330, '#2f6db0', WIT.skin, WIT.hairColor], [330, '#2f9d8c', PIM.skin, PIM.hairColor]].slice(0, 1)) { rrect(c, 150, 1030, 150, 74, 30, '#fff4e0'); c.beginPath(); c.ellipse(450, 1068, 230, 62, 0, 0, TAU); c.fillStyle = col; c.fill(); circle(c, 235, 1000, 62, sk); c.beginPath(); c.arc(235, 1000, 64, Math.PI * 0.75, Math.PI * 1.6); c.lineTo(235, 975); c.fillStyle = hr; c.fill(); c.beginPath(); c.arc(258, 1004, 13, 0.2, 2.9); c.strokeStyle = '#2a1c2e'; c.lineWidth = 7; c.stroke(); } } c.fillStyle = '#1c3440'; c.fillRect(0, 1130, W, H); };
const tnDoc = (c, t, part) => { const p = part < 0.4 ? part * 0.6 : lerp(0.24, 1, (part - 0.4) / 0.6); if (part < 0.4) { sky(c, '#e3f4f3', '#c9e6e6', '#e3f4f3'); rrect(c, 640, 380, 330, 300, 14, '#a9d8ef'); line(c, [[805, 380], [805, 680]], '#fff', 14); figure(c, 270, 830, 1.35, t, { ...WIW, mood: 0, talk: part > 0.26 }); figure(c, 800, 850, 1.25, t, { ...WIT, clothes: 'vneck', shirt: '#9ed0c5', trim: '#6aa99c', mood: -1 }); c.fillStyle = '#8fc4c4'; c.fillRect(0, 1130, W, H); return; } coTent(c, t, Math.floor(6 + 46 * clamp((p - 0.26) / 0.4)), true); tag(c, 'แก๊สพิษจากถ่าน', 540, 590, easeBack((p - 0.34) / 0.04), '#6a35a8', '#fff', 70); tag(c, 'ไม่มีสี', 300, 1194, easeBack((p - 0.67) / 0.04), '#fff', '#3a2260', 66); tag(c, 'ไม่มีกลิ่น', 760, 1194, easeBack((p - 0.79) / 0.04), '#fff', '#3a2260', 66); };
const tnWhy = (c, t, p) => { sleepers(c, t, { still: p > 0.4, dim: 0.15 + 0.4 * clamp(p / 0.7) }); gas(c, t, 0, 330, 1080, 850, 60, 0.75); };
const tnBack = (c, t, p) => { const hug = p > 0.7, e = easeOut((p - 0.7) / 0.08); sky(c, '#8fd3f5', '#d8f1fb', '#fff3d6'); glow(c, 860, 480, 300, '255,240,170', 0.8); circle(c, 880, 470, 74, '#ffe27a');
  rrect(c, 60, 560, 520, 580, 20, '#f6d9b4'); c.beginPath(); c.moveTo(10, 590); c.lineTo(320, 400); c.lineTo(630, 590); c.closePath(); c.fillStyle = '#c8553d'; c.fill(); rrect(c, 210, 740, 220, 400, 14, '#8a5a3a'); circle(c, 392, 950, 13, '#ffd76a'); c.fillStyle = '#79b86b'; c.fillRect(0, 1130, W, H);
  if (hug) { figure(c, lerp(1250, 690, e), 785 + Math.abs(Math.sin(t * 9)) * (1 - e) * -30, 1.5, t, { ...PIM, mood: 1, blush: true, sleep: e >= 1 && mod(t, 3) > 1.4 }); c.fillStyle = '#79b86b'; c.fillRect(0, 1240, W, H); }
  khanun(c, hug ? 400 : 480, 790, 0.98, t, { mood: hug ? 1 : -1, wag: hug ? 14 : 0, head: hug ? 0.14 : Math.sin(t * 1.4) * 0.12, ears: hug ? 0.6 : 0, lick: hug, alert: !hug, notail: hug });
  if (hug && e > 0.9) { line(c, [[800, 990], [690, 1080], [420, 1050]], PIM.shirt, 84); circle(c, 400, 1050, 44, PIM.skin); }
  if (hug) for (let i = 0; i < 5; i++) { const f = mod(t * 0.45 + i / 5, 1); c.globalAlpha = 1 - f; heartShape(c, 110 + i * 215, 640 - f * 200, 0.24, '#ff5f7e'); c.globalAlpha = 1; } };
const tnSorry = (c, t, p) => { sky(c, '#ffd9b0', '#ffeccd', '#f9bf95'); rrect(c, 90, 360, 340, 380, 16, '#ffe9a8'); line(c, [[260, 360], [260, 740]], '#fff', 16); line(c, [[90, 550], [430, 550]], '#fff', 16); glow(c, 260, 550, 420, '255,240,180', 0.6); figure(c, 640, 760, 1.6, t, { ...WIT, mood: p > 0.72 ? 1 : -1, sleep: p < 0.3 ? 1 : 0, talk: p > 0.3 && mod(t, 2.2) < 1.8 }); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const e = mod(t * 0.55 + i / 2, 1); dropOf(c, 640 + q * 74, 690 + e * 150, 0.24 * (1 - e * 0.4), '#8fd4ff'); } khanun(c, 400, 880, 0.86, t, { mood: 1, wag: 12, sleep: p > 0.6 && p < 0.8, notail: true, lick: p > 0.8 }); line(c, [[880, 960], [780, 1110], [480, 1100]], WIT.shirt, 100); circle(c, 455, 1096, 52, WIT.skin); if (p > 0.6) for (let i = 0; i < 4; i++) { const e = mod(t * 0.4 + i / 4, 1); c.globalAlpha = 1 - e; heartShape(c, [130, 260, 930, 1010][i], 760 - e * 240, 0.22, '#ff5f7e'); c.globalAlpha = 1; } };
const tnAgain = (c, t, p) => { if (p > 0.55) { sleepers(c, t); khanun(c, 360, 900, 0.72, t, { mood: 1, wag: 6, sleep: p > 0.86, bust: true }); rrect(c, 210, 1000, 300, 200, 60, '#2f9d8c'); tag(c, 'ถุงนอนหนาๆ', 740, 1120, easeBack((p - 0.62) / 0.05), '#fff', '#a2481c', 76); return; } camp(c, t); tent(c, 720, 1050, 0.92, t, { lit: 0.8 }); stove(c, 210, 1180, 0.9, t); const k = easeBack((p - 0.28) / 0.06); if (k > 0) { line(c, [[390, 1190], [1000, 1190]], '#ffe14a', 13); tag(c, 'ข้างนอกเท่านั้น', 300, 820, k, '#2f9d66', '#fff', 66); tag(c, 'แม้ไฟใกล้มอดแล้ว', 760, 440, easeBack((p - 0.4) / 0.05), '#c8322f', '#fff', 60); } };
const tnEnd = (c, t, p) => { if (p < 0.44) { sleepers(c, t); khanun(c, 700, 960, 0.8, t, { mood: 0, ears: Math.sin(t * 5) > 0 ? 0.7 : 0, bust: true }); rrect(c, 560, 1080, 280, 200, 60, '#2f6db0'); snore(c, t, 760, 620, 0.85, -1); return; } camp(c, t); tent(c, 540, 1080, 1.45, t, { lit: 1 }); snore(c, t, 620, 680, 0.95); if (p > 0.72) for (let i = 0; i < 5; i++) { const e = mod(t * 0.3 + i / 5, 1); c.globalAlpha = 1 - e; heartShape(c, 140 + i * 200, 660 - e * 260, 0.24, '#ff7d92'); c.globalAlpha = 1; } const o = easeOut((p - 0.46) / 0.08); c.save(); c.beginPath(); c.rect(0, 0, W, 1086); c.clip(); khanun(c, 540, 1300 - 360 * o, 0.95, t, { mood: 1, talk: p > 0.5 && mod(t, 2.2) < 1.6, bust: true }); c.restore(); };

// --- Story 21: the last 3 kilometres, told by the car ---
export const BALL = { skin: '#dba274', hair: 'quiff', hairColor: '#17141d', clothes: 'polo', shirt: '#ef6a4c', trim: '#fff0d8', face: 1.02, seed: 1 };
const JOY = { skin: '#f4cba8', hair: 'bob', hairColor: '#7a3b2e', clothes: 'stripe', shirt: '#fff6e6', trim: '#4b78c9', blush: true, face: 0.95, seed: 3 };
export const KAEW = { skin: '#e6b086', hair: 'perm', hairColor: '#4a2a55', clothes: 'floral', shirt: '#8d4fb0', trim: '#ffd1e6', shades: false, face: 1.08, seed: 2 };
export const BUA = { skin: '#d9a47c', hair: 'lowbun', hairColor: '#b9b4bd', clothes: 'blouse', shirt: '#3fa37b', trim: '#d9f5e4', wrinkles: true, face: 0.98, seed: 4 };
const MINT = '#28b9b5', MINT2 = '#1a8f90';
// The car, seen from the front. Its windscreen holds the eyes and its grille is the mouth.
export const auto = (c, x, y, k, t, { mood = 1, talk, sweat, look = 0, shut, tilt = 0 } = {}) => {
  c.save(); c.translate(x, y + Math.sin(t * 5) * 3); c.rotate(tilt); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.ellipse(0, 226, 330, 34, 0, 0, TAU); c.fillStyle = 'rgba(20,30,40,.28)'; c.fill();
  for (const q of [-1, 1]) { rrect(c, q * 214 - 48, 120, 96, 112, 24, '#22232f'); c.beginPath(); c.ellipse(q * 306, -62, 44, 30, q * 0.2, 0, TAU); c.fillStyle = MINT2; c.fill(); }
  c.beginPath(); c.moveTo(-236, -40); c.lineTo(-186, -218); c.quadraticCurveTo(-170, -262, -112, -266); c.lineTo(112, -266); c.quadraticCurveTo(170, -262, 186, -218); c.lineTo(236, -40); c.closePath(); c.fillStyle = '#fff3d9'; c.fill();
  c.beginPath(); c.moveTo(-206, -46); c.lineTo(-162, -200); c.quadraticCurveTo(-154, -228, -116, -230); c.lineTo(116, -230); c.quadraticCurveTo(154, -228, 162, -200); c.lineTo(206, -46); c.closePath(); c.fillStyle = '#bfeaf7'; c.fill();
  rrect(c, -282, -54, 564, 232, 74, MINT); rrect(c, -282, 100, 564, 78, 36, MINT2); c.beginPath(); c.ellipse(0, -30, 190, 26, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
  for (const q of [-1, 1]) { circle(c, q * 206, 36, 48, '#fff3d9'); circle(c, q * 206, 36, 35, '#ffe27a'); circle(c, q * 196, 24, 11, '#fff'); const blink = shut || mod(t, 3.4) < 0.12;
    if (blink) line(c, [[q * 76 - 44, -130], [q * 76 + 44, -130]], '#21303f', 13); else { c.beginPath(); c.ellipse(q * 76, -134, 58, 66, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); circle(c, q * 76 + look * 20, -126, 31, '#21303f'); circle(c, q * 76 + look * 20 + 11, -138, 11, '#fff'); }
    if (mood < 0) line(c, [[q * 34, -226], [q * 126, -200]], '#21303f', 15); }
  if (talk && mod(t, 0.32) < 0.2) { c.beginPath(); c.ellipse(0, 66, 58, 40, 0, 0, TAU); c.fillStyle = '#123c42'; c.fill(); c.beginPath(); c.ellipse(0, 90, 32, 16, 0, 0, TAU); c.fillStyle = '#ff7a86'; c.fill(); } else { c.beginPath(); if (mood > 0) c.arc(0, 28, 68, 0.35, Math.PI - 0.35); else c.arc(0, 124, 62, Math.PI + 0.5, -0.5); c.strokeStyle = '#123c42'; c.lineWidth = 15; c.stroke(); }
  rrect(c, -62, 122, 124, 38, 8, '#fff'); label(c, 'บล 303', 0, 142, 30, '#21303f', 112);
  if (sweat) for (let i = 0; i < 2; i++) { const e = mod(t * 0.8 + i / 2, 1); dropOf(c, (i ? 1 : -1) * 214, -190 + e * 120, 0.42 * (1 - e * 0.4), '#8fd4ff'); }
  c.restore(); };
// A morning road between rice fields, running towards us.
const lane = (c, t, speed = 1) => { sky(c, '#7ecbf0', '#d2eff8', '#fff0cf'); glow(c, 850, 470, 300, '255,240,170', 0.8); circle(c, 850, 470, 62, '#ffe27a'); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(80 + i * 240, 850, 210, 120 + (i % 2) * 50, 0, 0, TAU); c.fillStyle = i % 2 ? '#7fc4a4' : '#93d0ad'; c.fill(); }
  c.fillStyle = '#a5cf57'; c.fillRect(0, 850, W, H); for (let i = 0; i < 9; i++) { const e = mod(i / 9 + t * 0.25 * speed, 1), y = 850 + e * e * 1100; c.fillStyle = 'rgba(80,140,40,.22)'; c.fillRect(0, y, W, 8 + e * 26); }
  c.beginPath(); c.moveTo(490, 850); c.lineTo(590, 850); c.lineTo(1190, H); c.lineTo(-110, H); c.closePath(); c.fillStyle = '#5b6170'; c.fill(); for (let i = 0; i < 6; i++) { const e = mod(i / 6 + t * 0.5 * speed, 1), y = 850 + e * e * 1070; c.fillStyle = '#ffe9a0'; c.fillRect(540 - 4 - e * 14, y, 8 + e * 28, 14 + e * 110); } };
const cross = (c, x, y, r, k) => { if (k <= 0) return; line(c, [[x - r * k, y - r * k], [x + r * k, y + r * k]], '#ff3d4a', 24); line(c, [[x + r * k, y - r * k], [x - r * k, y + r * k]], '#ff3d4a', 24); };
const crBadge = (c, n, x, y, k) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); circle(c, 0, 0, 78, '#fff'); circle(c, 0, 0, 64, '#ff3d4a'); label(c, String(n), 0, 4, 92, '#fff'); c.restore(); };
// The family inside the cut-away car: aunt behind, driver in front.
const riders = (c, t, back = 0) => { c.save(); c.beginPath(); c.rect(-370, -308, 640, 362); c.clip(); figure(c, -200 + back, -120, 0.62, t, { ...KAEW, mood: -1, shock: true }); figure(c, 40, -120, 0.62, t, { ...BALL, mood: -1, shock: true }); line(c, [[92, -80], [2, 40]], '#39404f', 26); c.restore(); };
const crHook = (c, t, p) => { lane(c, t); const e = easeOut(p / 0.2); rrect(c, 146, 640, 20, 330, 6, '#8b95a3'); rrect(c, 36, 470, 250, 190, 20, '#fff'); rrect(c, 46, 480, 230, 170, 16, '#1f8a5a'); label(c, 'บ้าน', 161, 530, 70, '#fff'); label(c, '3 กม.', 161, 604, 72, '#ffe27a');
  auto(c, 600, lerp(880, 1000, e), lerp(0.7, 1.22, e), t, { mood: p > 0.26 ? -1 : 1, talk: true, sweat: p > 0.26, look: p > 0.6 ? 0 : -0.6 }); for (let i = 0; i < 3; i++) crBadge(c, i + 1, 430 + i * 185, 500, easeBack((p - 0.72 - i * 0.06) / 0.06)); };
const crCabin = (c, t) => { sky(c, '#8fd3f2', '#d8f1f8', '#fff0cf'); c.fillStyle = '#a5cf57'; c.fillRect(0, 800, W, 400); for (let i = 0; i < 4; i++) { const x = mod(i * 340 - t * 300, 1360) - 140; rrect(c, x + 34, 690, 22, 130, 6, '#8a6a4a'); circle(c, x + 45, 660, 74, '#6fb488'); } rrect(c, -40, 330, W + 80, 60, 20, '#fff3d9'); c.fillStyle = MINT; c.fillRect(0, 330, 44, 800); c.fillRect(W - 44, 330, 44, 800); };
const strap = (c, x, y, k, on = 1) => { if (on <= 0) return; c.save(); c.globalAlpha = Math.min(1, on); line(c, [[x + 150 * k, y + 70 * k], [x - 120 * k, y + 420 * k]], '#39404f', 44 * k); c.restore(); };
const crDrunk = (c, t, p) => { crCabin(c, t); const sway = Math.sin(t * 2) * 0.05; rrect(c, 330, 420, 420, 760, 90, '#465266'); c.save(); c.translate(540, 1000); c.rotate(sway); figure(c, 0, -210, 1.75, t, { ...BALL, talk: p > 0.52 && mod(t, 1.8) < 1.6, droop: 0.3, blush: true, sleep: mod(t, 2.6) > 2.2 ? 1 : 0 }); strap(c, 0, -210, 1.75); c.restore();
  for (let i = 0; i < 5; i++) { const e = mod(t * 0.45 + i / 5, 1); c.beginPath(); c.arc(760 + Math.sin(i * 3 + t * 2) * 60 + e * 60, 700 - e * 260, 12 + (i % 3) * 9, 0, TAU); c.strokeStyle = `rgba(255,190,60,${1 - e})`; c.lineWidth = 9; c.stroke(); } c.fillStyle = MINT2; c.beginPath(); c.moveTo(0, 1190); c.quadraticCurveTo(540, 1130, W, 1190); c.lineTo(W, H); c.lineTo(0, H); c.fill(); wheel(c, 540, 1200, 0.95); crBadge(c, 1, 180, 520, easeBack((p - 0.05) / 0.08)); };
// One glass of beer. full goes from 1 to 0.
const beer = (c, x, y, k, full = 1) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(62, 6, 34, -1.4, 1.4); c.strokeStyle = '#e8f3f8'; c.lineWidth = 15; c.stroke(); rrect(c, -58, -74, 116, 150, 16, 'rgba(255,255,255,.55)'); if (full > 0) { rrect(c, -48, 66 - 124 * full, 96, 124 * full, 10, '#ffb52e'); for (let i = 0; i < 4; i++) circle(c, -36 + i * 24, 66 - 124 * full, 18, '#fffaf0'); } c.restore(); };
const crLiver = (c, t, p) => { sky(c, '#3a1f4f', '#5b2f6b', '#3a1f4f'); glow(c, 540, 700, 620, '255,170,120', 0.28); const eat = clamp((p - 0.27) / 0.3) * 5, done = Math.floor(eat + 0.001);
  if (p < 0.855) { for (let i = 0; i < 8; i++) { const x = 180 + (i % 4) * 240, y = 480 + (i >> 2) * 210, k = easeBack((p - 0.03 - i * 0.018) / 0.05); if (k > 0) beer(c, x, y, k, i < 5 ? 1 - clamp(eat - i) : 1); if (i >= 5 && p > 0.6) { c.beginPath(); c.arc(x + 8, y, 100 + Math.sin(t * 8) * 5, 0, TAU); c.strokeStyle = '#ff4757'; c.lineWidth = 14; c.stroke(); } }
    c.save(); c.translate(400, 1010); const chew = p > 0.27 && p < 0.58 ? Math.sin(t * 20) * 0.04 : 0; c.scale(1.45 + chew, 1.45 - chew); c.beginPath(); c.moveTo(-170, -50); c.bezierCurveTo(-150, -130, 40, -130, 170, -70); c.bezierCurveTo(200, -40, 90, -6, 40, 44); c.bezierCurveTo(-10, 110, -150, 120, -176, 30); c.closePath(); c.fillStyle = '#c8543f'; c.fill(); c.beginPath(); c.ellipse(-70, -72, 60, 14, -0.1, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.translate(-50, -24); faceOn(c, t, { mood: p > 0.58 ? -1 : 0, talk: p > 0.27 && p < 0.58, cheek: true }); c.restore(); label(c, 'ตับ', 130, 1130, 66, '#ffd9c8');
    c.save(); c.translate(830, 1010); circle(c, 0, 0, 142, '#fff'); circle(c, 0, 0, 122, '#f1f5fb'); for (let i = 0; i < 12; i++) line(c, [[Math.sin(i * TAU / 12) * 98, -Math.cos(i * TAU / 12) * 98], [Math.sin(i * TAU / 12) * 112, -Math.cos(i * TAU / 12) * 112]], '#7a86a0', 8); line(c, [[0, 0], [Math.sin(eat * TAU) * 88, -Math.cos(eat * TAU) * 88]], '#ff4757', 12); line(c, [[0, 0], [Math.sin(eat * TAU / 12) * 60, -Math.cos(eat * TAU / 12) * 60]], '#2b3350', 16); c.restore(); if (p > 0.27) tag(c, `${Math.max(1, done)} ชั่วโมง`, 830, 1200, 1, '#fff', '#3a1f4f', 62); }
  else { const k = easeBack((p - 0.845) / 0.05); c.save(); c.translate(540, 800); c.scale(k * 1.7, k * 1.7); c.beginPath(); c.arc(140, 10, 56, -1.5, 1.5); c.strokeStyle = '#fff'; c.lineWidth = 28; c.stroke(); rrect(c, -140, -110, 280, 250, 50, '#fff'); c.beginPath(); c.ellipse(0, -104, 128, 30, 0, 0, TAU); c.fillStyle = '#5a3322'; c.fill(); for (let i = 0; i < 3; i++) { c.beginPath(); const sx = -60 + i * 60, f = Math.sin(t * 4 + i) * 14; c.moveTo(sx, -150); c.bezierCurveTo(sx + 24 + f, -180, sx - 24 + f, -210, sx + f, -240); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 10; c.stroke(); } c.restore(); cross(c, 540, 810, 250, easeBack((p - 0.905) / 0.05)); } };
const crBelt = (c, t, p) => { crCabin(c, t); rrect(c, 250, 400, 580, 800, 100, '#5a6a80'); rrect(c, 410, 360, 260, 200, 60, '#6d7e96'); const off = clamp((p - 0.24) / 0.16); figure(c, 540, 800, 1.8, t, { ...KAEW, mood: 1, talk: p > 0.6 && mod(t, 1.8) < 1.6 }); c.save(); c.lineCap = 'round'; const hx = lerp(330, 860, off), hy = lerp(1230, 780, off); line(c, [[830, 880], [hx, hy]], '#39404f', 66); line(c, [[830, 880], [hx, hy]], '#535c6e', 14); rrect(c, hx - 40, hy - 30, 80, 60, 12, '#dfe6ee'); c.restore(); if (off > 0 && off < 1) bang(c, 380, 1150, 70, t, -1); crBadge(c, 2, 170, 520, easeBack((p - 0.05) / 0.08)); if (off >= 1) { tag(c, 'ไม่คาด', 850, 560, easeBack((p - 0.42) / 0.06), '#ff3d4a', '#fff', 72); } };
// The car from the side with its wall cut away. It faces right. seats: [back, front]
const cutCar = (c, x, y, k, t, draw) => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-430, 90); c.lineTo(-430, -60); c.quadraticCurveTo(-420, -110, -370, -120); c.lineTo(-290, -300); c.quadraticCurveTo(-270, -340, -210, -340); c.lineTo(90, -340); c.quadraticCurveTo(150, -336, 190, -290); c.lineTo(290, -120); c.quadraticCurveTo(440, -100, 450, -20); c.lineTo(450, 90); c.closePath(); c.fillStyle = MINT; c.fill();
  c.beginPath(); c.moveTo(-370, 60); c.lineTo(-360, -100); c.lineTo(-262, -296); c.quadraticCurveTo(-250, -310, -210, -310); c.lineTo(90, -310); c.quadraticCurveTo(130, -308, 160, -270); c.lineTo(262, -90); c.lineTo(270, 60); c.closePath(); c.fillStyle = '#e9f7fa'; c.fill(); for (const q of [-250, 0]) { c.save(); c.translate(q, 40); c.rotate(-0.14); rrect(c, -46, -210, 56, 220, 24, '#51607a'); c.restore(); rrect(c, q - 40, 6, 150, 50, 20, '#51607a'); } line(c, [[196, 0], [150, -80]], '#2a3040', 16); line(c, [[118, -52], [178, -112]], '#2a3040', 20); draw?.(); for (const q of [-270, 280]) { circle(c, q, 94, 82, '#22232f'); circle(c, q, 94, 44, '#d5dce6'); } circle(c, 436, -26, 24, '#ffe27a'); c.restore(); };
// A crash test dummy, seated and facing right.
const dummy = (c, x, y, a, belt, fill = '#ffc933') => { c.save(); c.translate(x, y); c.rotate(a); line(c, [[0, 0], [0, -110]], fill, 66); line(c, [[0, 6], [84, 14], [104, 84]], fill, 38); line(c, [[6, -92], [84, -58]], fill, 28); circle(c, 8, -178, 50, fill); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(8, -178); c.arc(8, -178, 24, i * Math.PI / 2, (i + 1) * Math.PI / 2); c.closePath(); c.fillStyle = i % 2 ? '#fff' : '#22232f'; c.fill(); } if (belt) line(c, [[-28, -112], [36, -6]], '#39404f', 17); c.restore(); };
const crFly = (c, t, p) => { if (p < 0.34) { sky(c, '#ffb65c', '#ffd691', '#ffecc8'); c.fillStyle = '#5b6170'; c.fillRect(0, 1130, W, H); const e = clamp(p / 0.3); c.save(); c.translate(540, 640); c.beginPath(); c.arc(0, 0, 210, Math.PI * 0.85, Math.PI * 2.15); c.strokeStyle = '#fff'; c.lineWidth = 40; c.stroke(); const v = Math.PI * (0.85 + 0.75 * easeOut(e)); c.beginPath(); c.arc(0, 0, 210, Math.PI * 0.85, v); c.strokeStyle = '#ff3d4a'; c.stroke(); line(c, [[0, 0], [Math.cos(v) * 150, Math.sin(v) * 150]], '#21303f', 18); label(c, String(Math.round(60 * easeOut(e))), 0, 116, 150, '#21303f'); c.restore(); cutCar(c, lerp(-200, 540, easeOut(p / 0.25)), 1070, 0.62, t, () => { dummy(c, -210, 10, -0.08, false, '#ff7a5c'); dummy(c, 40, 10, -0.08, true); }); return; }
  if (p < 0.64) { sky(c, '#8fd3f2', '#d8f1f8', '#fff0cf'); c.fillStyle = '#7a8291'; c.fillRect(0, 1180, W, H); rrect(c, 70, 430, 440, 750, 10, '#f3d3a4'); for (let f = 0; f < 5; f++) { for (let i = 0; i < 3; i++) rrect(c, 105 + i * 132, 455 + f * 148, 104, 92, 8, '#6fb1cf'); c.fillStyle = '#c99f69'; c.fillRect(70, 566 + f * 148, 440, 12); label(c, String(5 - f), 556, 505 + f * 148, 64, '#21303f'); } const e = clamp((p - 0.4) / 0.12), y = lerp(480, 1010, e * e); c.save(); c.translate(800, y); c.rotate(Math.PI / 2 * clamp(e * 1.6)); cutCar(c, 0, 0, 0.4, t); c.restore(); if (e >= 1) for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; line(c, [[800 + Math.cos(a) * 150, 1180 + Math.sin(a) * 60], [800 + Math.cos(a) * 270, 1180 + Math.sin(a) * 190]], '#ffe14a', 18); } return; }
  sky(c, '#28315c', '#46508a', '#28315c'); c.fillStyle = '#1d2342'; c.fillRect(0, 1130, W, H); const q = clamp((p - 0.72) / 0.09), hit = p > 0.72; rrect(c, 946, 560, 160, 570, 10, '#c9574a'); for (let i = 0; i < 7; i++) line(c, [[946, 620 + i * 80], [1080, 620 + i * 80]], '#8f342c', 9); cutCar(c, 545 + (hit ? Math.sin(t * 60) * 8 * (1 - q) : 0), 1020, 0.93, t, () => { dummy(c, lerp(-210, -70, easeOut(q)), lerp(10, -46, easeOut(q)), lerp(-0.08, 0.75, easeOut(q)), false, '#ff7a5c'); dummy(c, 40 + (q > 0.8 ? 36 : 0), 10, q > 0.8 ? 0.28 : -0.08, true); }); if (q > 0.7) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, [[590 + Math.cos(a) * 80, 700 + Math.sin(a) * 80], [590 + Math.cos(a) * 140, 700 + Math.sin(a) * 140]], '#ffe14a', 17); } tag(c, 'ไม่คาดเข็มขัด', 300, 520, easeBack((p - 0.66) / 0.05), '#ff3d4a', '#fff', 62); };
const crPerson = (c, x, y, k, fill) => { circle(c, x, y - 34 * k, 19 * k, fill); c.beginPath(); c.moveTo(x - 28 * k, y + 40 * k); c.quadraticCurveTo(x - 30 * k, y - 10 * k, x, y - 10 * k); c.quadraticCurveTo(x + 30 * k, y - 10 * k, x + 28 * k, y + 40 * k); c.closePath(); c.fillStyle = fill; c.fill(); };
const homeIcon = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); rrect(c, -62, -20, 124, 96, 8, '#fff3d9'); c.beginPath(); c.moveTo(-90, -12); c.lineTo(0, -92); c.lineTo(90, -12); c.closePath(); c.fillStyle = '#e8503f'; c.fill(); rrect(c, -18, 16, 36, 60, 6, '#8a5a3a'); c.restore(); };
const crMap = (c, t, p) => { if (p > 0.785) { lane(c, t, 1.4); homeIcon(c, 170, 690, 1.1); auto(c, 540, 960, 1.4, t, { mood: 1, shut: mod(t, 2) > 0.7, tilt: Math.sin(t * 1.6) * 0.05 }); tag(c, 'ทางนี้คุ้นแล้ว...', 540, 500, 1, '#fff', '#21303f', 74); return; }
  sky(c, '#cfe9c2', '#bfe0b0', '#cfe9c2'); for (const [a, b] of [[-0.3, 1], [0.9, 1], [2.2, 1], [3.6, 1], [4.9, 1]]) line(c, [[540, 800], [540 + Math.cos(a) * 900, 800 + Math.sin(a) * 900]], '#fff', 34); const k = easeOut((p - 0.46) / 0.12); if (k > 0) { c.beginPath(); c.arc(540, 800, 270 * k, 0, TAU); c.fillStyle = 'rgba(255,61,74,.2)'; c.fill(); c.setLineDash([26, 18]); c.strokeStyle = '#ff3d4a'; c.lineWidth = 11; c.stroke(); c.setLineDash([]); } homeIcon(c, 540, 790, 1.35);
  for (let i = 0; i < 20; i++) { const near = i < 10, a = (i % 10) * TAU / 10 + (near ? 0.2 : 0.5), r = near ? 205 : 400, e = easeBack((p - 0.22 - i * 0.008) / 0.05); if (e > 0) crPerson(c, 540 + Math.cos(a) * r, 800 + Math.sin(a) * r * (near ? 1 : 0.94), 1.05 * e, near && k > 0 ? '#e0242f' : '#5b6b80'); }
  crBadge(c, 3, 130, 500, easeBack((p - 0.03) / 0.06)); tag(c, '5–10 กม. จากบ้าน', 540, 1106, easeBack((p - 0.61) / 0.05), '#ff3d4a', '#fff', 68); if (k > 0) label(c, 'ที่มา: สสส.', 900, 1215, 44, '#3d5a3a', 340); };
const crBike = (c, t, p) => { if (p < 0.42) { lane(c, t, p < 0.3 ? 1.4 : 0.5); c.fillStyle = '#d8b98a'; c.beginPath(); c.moveTo(W, 1010); c.lineTo(660, 1010); c.lineTo(700, 1130); c.lineTo(W, 1190); c.fill(); rrect(c, 850, 620, 300, 420, 10, '#e9a36f'); const e = easeOut((p - 0.06) / 0.2), x = lerp(1300, 620, e); c.save(); c.translate(x, 990); c.scale(-1, 1); motorbike(c, 0, 0, 0.92, t, true); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, W, 940); c.clip(); figure(c, x + 40, 760, 0.86, t, { ...BUA, mood: 0, shock: p > 0.24 }); c.restore(); for (let i = 0; i < 3; i++) line(c, [[x + 260 + i * 20, 860 + i * 60], [x + 380 + i * 30, 860 + i * 60]], '#fff', 12); if (p > 0.26) { c.save(); c.translate(180, 560); const z = easeBack((p - 0.26) / 0.06); c.scale(z, z); label(c, '!', 0, 0, 330, '#ff3d4a'); c.restore(); } return; }
  if (p < 0.62) { const late = p > 0.52; crCabin(c, t * 0.4); rrect(c, 330, 420, 420, 760, 90, '#465266'); figure(c, 540, 790, 1.75, t, { ...BALL, mood: late ? -1 : 0, shock: late, sleep: late ? 0 : 0.6, droop: 0.3, blush: true }); strap(c, 540, 790, 1.75); c.fillStyle = MINT2; c.beginPath(); c.moveTo(0, 1190); c.quadraticCurveTo(540, 1130, W, 1190); c.lineTo(W, H); c.lineTo(0, H); c.fill(); wheel(c, 540, 1200, 0.95); if (!late) tag(c, 'ยังมึนอยู่...', 800, 540, easeBack((p - 0.44) / 0.04), '#fff', '#21303f', 66); return; }
  sky(c, '#28315c', '#3b4680', '#28315c'); c.fillStyle = '#4a5063'; c.fillRect(0, 840, W, 330); for (let i = 0; i < 7; i++) c.fillRect(0, 0, 0, 0); c.fillStyle = '#ffe9a0'; for (let i = 0; i < 6; i++) c.fillRect(i * 200 + 20, 1130, 110, 14); const e = easeOut((p - 0.77) / 0.12); c.save(); c.globalAlpha = 0.35; cutCar(c, 250, 990, 0.5, t); c.restore(); cutCar(c, lerp(250, 800, e), 990, 0.5, t, () => riders(c, t)); const k = easeBack((p - 0.64) / 0.05); tag(c, 'เบรกช้า ครึ่งวินาที', 540, 520, k, '#ffcf3a', '#21303f', 80); if (e > 0.02) { const x1 = 475, x2 = lerp(475, 1025, e); line(c, [[x1, 740], [x2, 740]], '#ff3d4a', 16); for (const x of [x1, x2]) line(c, [[x, 700], [x, 780]], '#ff3d4a', 16); } tag(c, '+8 เมตร', 750, 670, easeBack((p - 0.88) / 0.05), '#ff3d4a', '#fff', 84); };
const crStop = (c, t, p) => { if (p > 0.68) { sky(c, '#28315c', '#46508a', '#28315c'); const q = easeOut((p - 0.7) / 0.07); rrect(c, 600, 430, 330, 800, 70, '#51607a'); rrect(c, 660, 360, 210, 190, 50, '#5f7090'); c.save(); c.translate(lerp(200, 470, q), 1160); c.rotate(lerp(0, 0.16, q)); figure(c, 0, -360, 1.45, t, { ...KAEW, mood: -1, shock: q < 1, sleep: q >= 1 ? 1 : 0 }); c.restore(); c.fillStyle = '#1d2342'; c.fillRect(0, 1190, W, H); if (q > 0.6) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 1 + 0.1 * Math.sin(t * 20); line(c, [[640 + Math.cos(a) * 80 * r, 660 + Math.sin(a) * 80 * r], [640 + Math.cos(a) * 150 * r, 660 + Math.sin(a) * 150 * r]], '#ffe14a', 19); } return; }
  sky(c, '#7ecbf0', '#d2eff8', '#fff0cf'); c.fillStyle = '#a5cf57'; c.fillRect(0, 850, W, 300); c.fillStyle = '#5b6170'; c.fillRect(0, 960, W, H); const e = easeOut(p / 0.26); for (let i = 0; i < 2; i++) { c.fillStyle = '#33363f'; c.fillRect(0, 1130 + i * 30, lerp(0, 520, e), 13); } for (let i = 0; i < 7; i++) circle(c, lerp(-100, 130, e) - i * 34 + Math.sin(t * 3 + i) * 12, 1110 - i * 18, 54 + (i % 3) * 20, `rgba(255,255,255,${0.62 - i * 0.07})`); cutCar(c, lerp(-300, 330, e) + (e < 1 ? Math.sin(t * 50) * 5 : 0), 1040, 0.62, t, () => riders(c, t, e >= 1 ? 40 : 0)); c.save(); c.translate(842, 1075); c.scale(-1, 1); motorbike(c, 0, 0, 0.78, t); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, W, 1034); c.clip(); figure(c, 870, 860, 0.8, t, { ...BUA, mood: -1, shock: true }); c.restore(); const k = easeBack((p - 0.4) / 0.06); if (k > 0) { line(c, [[618, 960], [618, 880]], '#ff3d4a', 11); line(c, [[660, 960], [660, 880]], '#ff3d4a', 11); tag(c, 'คืบเดียว!', 560, 660, k, '#ff3d4a', '#fff', 92); line(c, [[600, 740], [638, 850]], '#ff3d4a', 13); } };
const helmet = (c, x, y, k, fill = '#ff5b4d') => { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-142, -88); c.bezierCurveTo(-156, -300, 156, -300, 142, -88); c.quadraticCurveTo(0, -140, -142, -88); c.closePath(); c.fillStyle = fill; c.fill(); c.beginPath(); c.moveTo(-60, -236); c.quadraticCurveTo(-110, -200, -116, -140); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 16; c.stroke(); for (const q of [-1, 1]) line(c, [[q * 126, -90], [q * 60, 30]], '#39404f', 14); rrect(c, -62, 16, 124, 24, 12, '#39404f'); c.restore(); };
const crMum = (c, t, p) => { lane(c, t, 0); auto(c, 215, 900, 0.62, t, { mood: -1, sweat: true, look: 1 }); c.save(); c.translate(690, 1120); c.scale(-1, 1); motorbike(c, 0, 0, 1.35, t); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, W, 1050); c.clip(); const z = 1 + 0.12 * easeOut(p / 0.2); figure(c, 690, 780, 1.4 * z, t, { ...BUA, mood: p > 0.4 ? 1 : 0, shock: p < 0.12, blush: true, talk: p > 0.42 && mod(t, 2) < 1.75 }); c.restore(); c.save(); c.translate(690, 1120); c.scale(-1, 1); line(c, [[176, -275], [236, -300]], '#262230', 22); c.restore(); if (p > 0.72) { const k = easeBack((p - 0.74) / 0.06); c.save(); c.globalAlpha = 0.95; helmet(c, 250, 640, 0.72 * k, '#c3cad4'); c.restore(); cross(c, 250, 540, 90, k); } };
const crSorry = (c, t, p) => { sky(c, '#5a6fa8', '#93a6cf', '#d9cfd8'); c.fillStyle = '#6a7080'; c.fillRect(0, 1060, W, H); auto(c, 800, 960, 0.8, t, { mood: -1, look: -1 }); const e = easeOut(p / 0.22); figure(c, 360, lerp(700, 850, e), 1.6, t, { ...BALL, mood: -1, sleep: p < 0.36 ? 1 : 0, talk: p > 0.48 && mod(t, 2) < 1.75 }); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const f = mod(t * 0.6 + i / 2, 1); dropOf(c, 360 + q * 72, lerp(700, 850, e) - 60 + f * 150, 0.24 * (1 - f * 0.4), '#a8e0ff'); } };
const crKeys = (c, t, p) => { if (p < 0.39) { lane(c, t, 0); figure(c, 270, 800, 1.35, t, { ...BALL, mood: -1 }); figure(c, 810, 810, 1.3, t, { ...JOY, mood: 1 }); const e = easeOut((p - 0.08) / 0.16); arms(c, 420, 1080, lerp(440, 545, e), lerp(1080, 950, e), BALL.shirt, BALL.skin); arms(c, 670, 1090, 610, 970, JOY.trim, JOY.skin); c.save(); c.translate(lerp(470, 580, e), lerp(1040, 890, e)); c.rotate(Math.sin(t * 6) * 0.15); circle(c, 0, 0, 34, '#ffcf3a'); circle(c, 0, 0, 15, '#7ecbf0'); line(c, [[0, 34], [0, 104], [24, 104]], '#ffcf3a', 15); line(c, [[0, 78], [22, 78]], '#ffcf3a', 13); c.restore(); tag(c, 'ไม่ได้ดื่ม', 810, 500, easeBack((p - 0.2) / 0.06), '#2f9d66', '#fff', 64); return; }
  if (p < 0.72) { crCabin(c, t * 0.01); rrect(c, 250, 400, 580, 800, 100, '#5a6a80'); figure(c, 540, 800, 1.8, t, { ...KAEW, mood: p > 0.56 ? 1 : 0 }); const o = easeOut((p - 0.47) / 0.1), hx = lerp(860, 330, o), hy = lerp(780, 1230, o); line(c, [[830, 880], [hx, hy]], '#39404f', 66); line(c, [[830, 880], [hx, hy]], '#535c6e', 14); rrect(c, hx - 40, hy - 30, 80, 60, 12, '#dfe6ee'); if (o >= 1) tag(c, 'คลิก!', 230, 1010, easeBack((p - 0.57) / 0.05), '#2f9d66', '#fff', 80); return; }
  lane(c, t, 0); figure(c, 540, 850, 1.8, t, { ...BUA, mood: 1, blush: true }); const e = easeOut((p - 0.74) / 0.1); helmet(c, 540, lerp(560, 850 + Math.sin(t * 1.8 + 4) * 5, e), 1.8); };
const crHome = (c, t, p) => { if (p < 0.57) { lane(c, t, 0.45); homeIcon(c, 215, 740, 0.9 + p); auto(c, 560, 1010, 1.05, t, { mood: 1 }); tag(c, '40 กม./ชม.', 810, 640, easeBack((p - 0.1) / 0.08), '#fff', '#21303f', 66); return; }
  sky(c, '#8fd3f2', '#d8f1f8', '#fff0cf'); rrect(c, 130, 560, 820, 560, 16, '#ffe6bd'); c.beginPath(); c.moveTo(50, 590); c.lineTo(540, 360); c.lineTo(1030, 590); c.closePath(); c.fillStyle = '#e8503f'; c.fill(); c.fillStyle = '#a5cf57'; c.fillRect(0, 1090, W, H); figure(c, 190, 850, 0.98, t, { ...KAEW, blush: true }); figure(c, 420, 830, 1, t, { ...BALL, blush: true }); figure(c, 650, 860, 0.95, t, { ...BUA, blush: true, sleep: mod(t, 3) > 2 ? 1 : 0 }); figure(c, 880, 840, 0.98, t, JOY); c.fillStyle = '#a5cf57'; c.fillRect(0, 1130, W, H); auto(c, 540, 1130, 0.62, t, { mood: 1, talk: mod(t, 2) < 1 }); for (let i = 0; i < 6; i++) { const e = mod(t * 0.45 + i / 6, 1); c.globalAlpha = 1 - e; heartShape(c, 90 + i * 180, 640 - e * 200, 0.24, '#ff5f7e'); c.globalAlpha = 1; } };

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
  door: { name: 'Lunch on the door', draw: door, words: ['ประตู', 'หน้าห้อง', 'แขวน', 'ข้าวกล่อง'] },
  noodles: { name: 'Eating alone', draw: noodles, words: ['บะหมี่', 'หิว', 'ท้องร้อง', 'อดข้าว'] },
  phone: { name: 'Mum calling', draw: phone, words: ['โทรศัพท์', 'โทร', 'แม่'] },
  note: { name: 'Paper note (shows the big text)', draw: paperNote, ownText: true, words: ['กระดาษ', 'โน้ต', 'เขียนว่า'] },
  hallway: { name: 'Dark hallway', draw: hallway, words: ['ฝีเท้า', 'ทางเดิน', 'เงียบ', 'แอบ'] },
  auntie: { name: 'Kind auntie', draw: auntie, words: ['ป้า', 'ยาย', 'คุณยาย'] },
  crying: { name: 'Young man in tears', draw: crying, words: ['น้ำตา', 'ร้องไห้', 'เสียใจ'] },
  memory: { name: 'Memory of someone', draw: memory, words: ['คิดถึง', 'จากไป', 'ความทรงจำ', 'ลูกชาย'] },
  pondHook: { name: 'Brother in the pond, sister on the bank', draw: pondHook, words: ['จมน้ำ'] },
  pondHome: { name: 'Sister and brother by the pond', draw: pondHome, words: ['ริมบึง', 'พี่น้อง'] },
  ballFall: { name: 'Boy reaches for a ball and falls in', draw: ballFall, words: ['ตกน้ำ', 'ลูกบอล'] },
  silent: { name: 'Drowning is quiet', draw: silent, words: [] },
  maliStop: { name: 'Girl stops before she jumps', draw: maliStop, words: [] },
  kruTeach: { name: 'Teacher explains water safety', draw: kruTeach, words: ['ครูฝน'] },
  shout: { name: 'Shout for help', draw: shout, words: ['ตะโกน'] },
  throwCan: { name: 'Throw something that floats', draw: throwCan, words: ['โยน'] },
  reach: { name: 'Reach with a stick', draw: reach, words: ['ยื่น'] },
  pullUp: { name: 'Pulled out of the water', draw: pullUp, words: [] },
  phuStill: { name: 'Boy lies still', draw: phuStill, words: [] },
  maliFirm: { name: 'Do not carry over the shoulder', draw: maliFirm, words: ['พาดบ่า'] },
  cprPhu: { name: 'Rescue breaths and chest presses', draw: cprPhu, words: ['เป่าปาก', 'กดหน้าอก'] },
  phuBack: { name: 'Boy wakes up', draw: phuBack, words: [] },
  vestEnd: { name: 'Boy in a life jacket', draw: vestEnd, words: ['เสื้อชูชีพ'] },
  noteHook: { name: 'Father hides a note', draw: noteHook, words: ['กระดาษที่พ่อ'] },
  dinnerTwo: { name: 'Father and son at dinner', draw: dinnerTwo, words: ['กินข้าวกับพ่อ'] },
  dadAsk: { name: 'Father asks if you have eaten', draw: dadAsk, words: ['กินข้าวหรือยัง'] },
  omTired: { name: 'Son hears it again and again', draw: omTired, words: ['ถามซ้ำ'] },
  dadForget: { name: 'Father forgot he asked', draw: dadForget, words: ['ขี้ลืม'] },
  lostDad: { name: 'Father cannot find the way home', draw: lostDad, words: ['หลงทาง'] },
  busStop: { name: 'Father found at the bus stop', draw: busStop, words: ['ป้ายรถเมล์'] },
  dadNote: { name: 'Father\u2019s note (big text: lines between |)', draw: dadNote, ownText: true, words: ['ลายมือ'] },
  omCry: { name: 'Son in tears', draw: omCry, words: [] },
  brainDoc: { name: 'Doctor explains dementia', draw: brainDoc, words: ['สมองเสื่อม'] },
  forgetTwo: { name: 'Normal forgetting and dementia', draw: forgetTwo, words: ['ตามวัย'] },
  tagCard: { name: 'Name card in the pocket', draw: tagCard, words: ['บัตรชื่อ'] },
  omSmile: { name: 'Son answers with a smile', draw: omSmile, words: [] },
  lampWait: { name: 'Mother waits under the lamp', draw: lampWait, words: ['เปิดไฟรอ'] },
  packCar: { name: 'Family sets off for New Year', draw: packCar, words: ['กลับบ้าน', 'ปีใหม่'] },
  mumCook: { name: 'Mother cooks and calls', draw: mumCook, words: ['แกง'] },
  nightDrive: { name: 'Driver yawns at night', draw: nightDrive, words: ['หาว'] },
  windowDrive: { name: 'Window open, loud music', draw: windowDrive, words: ['เปิดกระจก'] },
  nodOff: { name: 'Four seconds asleep at the wheel', draw: nodOff, words: ['หลับใน'] },
  kidShout: { name: 'Daughter wakes her father', draw: kidShout, words: [] },
  tanShaken: { name: 'Driver, shaken', draw: tanShaken, words: [] },
  restStop: { name: 'Nap at the rest stop', draw: restStop, words: ['จุดพักรถ', 'งีบ'] },
  dawnWait: { name: 'Mother still waits at dawn', draw: dawnWait, words: ['ฟ้าเริ่มสว่าง'] },
  tanHome: { name: 'Son comes home late', draw: tanHome, words: [] },
  hugMum: { name: 'Mother hugs her son', draw: hugMum, words: [] },
  wakeMyth: { name: 'What does not keep you awake', draw: wakeMyth, words: ['ง่วง'] },
  homeLamp: { name: 'Someone is waiting at home', draw: homeLamp, words: [] },
  noSale: { name: 'Stall owner refuses to sell tea', draw: noSale, words: ['ไม่ยอมขาย'] },
  winDrink: { name: 'Rider drinks iced tea', draw: winDrink, words: ['ชาเย็น'] },
  waterInstead: { name: 'Water instead of tea', draw: waterInstead, words: ['น้ำเปล่า'] },
  winAngry: { name: 'Rider walks off angry', draw: winAngry, words: [] },
  hangBottle: { name: 'A bottle left on the motorbike', draw: hangBottle, words: ['แขวนไว้'] },
  winFaint: { name: 'Rider faints', draw: winFaint, words: ['หน้ามืด'] },
  nurseSugar: { name: 'High blood sugar', draw: nurseSugar, words: ['น้ำตาลในเลือด'] },
  oldPhoto: { name: 'An old photo', draw: oldPhoto, words: ['รูปเก่า'] },
  husband: { name: 'Her husband and his symptoms', draw: husband, words: ['สามี'] },
  auntieRegret: { name: 'Stall owner, sad', draw: auntieRegret, words: [] },
  auntieCare: { name: 'She leaves the water herself', draw: auntieCare, words: [] },
  sugarSpoons: { name: 'Spoons of sugar in tea', draw: sugarSpoons, words: ['ช้อนชา'] },
  winReturn: { name: 'Rider orders water', draw: winReturn, words: [] },
  freeWater: { name: 'Water for free', draw: freeWater, words: [] },
  knockDoor: { name: 'Banging on the door at night', draw: knockDoor, words: ['ทุบประตู'] },
  grumpyUncle: { name: 'The grumpy neighbour', draw: grumpyUncle, words: ['ข้างห้อง'] },
  uncleSniff: { name: 'Neighbour sniffs at doors', draw: uncleSniff, words: ['ดมกลิ่น'] },
  potBoil: { name: 'Pot boils over, flame goes out', draw: potBoil, words: ['น้ำเดือด', 'ต้มบะหมี่'] },
  darkRoom: { name: 'Hand reaches for the switch', draw: darkRoom, words: ['มืดสนิท'] },
  switchSpark: { name: 'A switch makes a spark', draw: switchSpark, words: ['ประกายไฟ', 'สวิตช์'] },
  shutValve: { name: 'Valve, window, get out', draw: shutValve, words: ['วาล์ว'] },
  fireTruck: { name: 'Fire engine arrives', draw: fireTruck, words: ['รถดับเพลิง'] },
  salute: { name: 'Firefighter salutes', draw: salute, words: [] },
  rescueKid: { name: 'A child carried from a leak', draw: rescueKid, words: ['นักดับเพลิง'] },
  nightPatrol: { name: 'Neighbour checks every door', draw: nightPatrol, words: [] },
  fanNo: { name: 'Fans make sparks too', draw: fanNo, words: ['พัดลม'] },
  bringFood: { name: 'Rice soup for the neighbour', draw: bringFood, words: ['ข้าวต้ม'] },
  uncleLaugh: { name: 'Neighbours laugh together', draw: uncleLaugh, words: [] },
  hornMystery: { name: 'A horn sounds from a locked van', draw: hornMystery, words: ['เสียงแตร'] },
  vanUncle: { name: 'School van driver and children', draw: vanUncle, words: ['รถตู้'] },
  hornGame: { name: 'Children take turns on the horn', draw: hornGame, words: ['บีบแตร'] },
  mumAngry: { name: 'Mother complains about the noise', draw: mumAngry, words: ['หนวกหู'] },
  newDriver: { name: 'A new driver locks the van', draw: newDriver, words: ['ล็อกรถ'] },
  sleepSeat: { name: 'Girl asleep on the back seat', draw: sleepSeat, words: ['เบาะหลัง'] },
  hotVan: { name: 'A parked van gets hot', draw: hotVan, words: ['ตากแดด'] },
  knockGlass: { name: 'Girl knocks on the glass', draw: knockGlass, words: ['ทุบกระจก'] },
  climbSeat: { name: 'Girl reaches the horn', draw: climbSeat, words: ['กดแตร'] },
  hornLoud: { name: 'Teacher runs to the horn', draw: hornLoud, words: [] },
  kidSafe: { name: 'Girl is safe', draw: kidSafe, words: [] },
  mumCry: { name: 'Mother says sorry', draw: mumCry, words: [] },
  backCheck: { name: 'Count the children on the seats', draw: backCheck, words: ['นับเด็ก'] },
  allHonk: { name: 'Everyone plays the horn game', draw: allHonk, words: [] },
  kdMeet: { name: 'A kidney introduces itself', draw: kdMeet, words: [] },
  kdLunch: { name: 'Saman drinks all the soup', draw: kdLunch, words: [] },
  kdPull: { name: 'Salt pulls water into the blood', draw: kdPull, words: [] },
  kdRush: { name: 'Blood rushes at the kidney', draw: kdRush, words: [] },
  kdMillion: { name: 'A million filters and the first to fail', draw: kdMillion, words: [] },
  kdBreak: { name: 'Filters fail one by one', draw: kdBreak, words: [] },
  kdShout: { name: 'The kidney calls and nobody hears', draw: kdShout, words: [] },
  kdGift: { name: 'A daughter brings a blood pressure meter', draw: kdGift, words: [] },
  kdDoctor: { name: 'The doctor explains the tests', draw: kdDoctor, words: [] },
  kdHeard: { name: 'The kidney is heard', draw: kdHeard, words: [] },
  kdLeave: { name: 'Saman leaves the soup', draw: kdLeave, words: [] },
  kdPromise: { name: 'The kidney makes a promise', draw: kdPromise, words: [] },
  kdThanks: { name: 'Saman thanks his kidney', draw: kdThanks, words: [] },
  pdHook: { name: 'A detective meets a grandfather who will not bathe', draw: pdHook, words: [] },
  pdDeny: { name: 'The suspect is questioned', draw: pdDeny, words: [] },
  pdTowel: { name: 'Clue one: a dry towel', draw: pdTowel, words: [] },
  pdWall: { name: 'Clue two: he holds the wall', draw: pdWall, words: [] },
  pdBruise: { name: 'A bruise seen at night', draw: pdBruise, words: [] },
  pdFloor: { name: 'The detective slips in the bathroom', draw: pdFloor, words: [] },
  pdSolve: { name: 'The clues come together', draw: pdSolve, words: [] },
  pdAsk: { name: 'She asks him softly', draw: pdAsk, words: [] },
  pdConfess: { name: 'He tells her and they hug', draw: pdConfess, words: [] },
  pdDoctor: { name: 'The hospital and the warning', draw: pdDoctor, words: [] },
  pdFix: { name: 'The bathroom is made safe', draw: pdFix, words: [] },
  pdSing: { name: 'He sings in the shower', draw: pdSing, words: [] },
  pdThanks: { name: 'He thanks the detective', draw: pdThanks, words: [] },
  tnHook: { name: 'A dog notices the tent is quiet', draw: tnHook, words: [] },
  tnCamp: { name: 'A family camps on the mountain', draw: tnCamp, words: [] },
  tnGrill: { name: 'The girl feeds the dog', draw: tnGrill, words: [] },
  tnInside: { name: 'The stove is carried into the tent', draw: tnInside, words: [] },
  tnOut: { name: 'The dog sleeps outside', draw: tnOut, words: [] },
  tnQuiet: { name: 'The snoring stops', draw: tnQuiet, words: [] },
  tnBark: { name: 'Nobody answers', draw: tnBark, words: [] },
  tnRip: { name: 'The dog tears the tent', draw: tnRip, words: [] },
  tnHelp: { name: 'A neighbour finds the stove', draw: tnHelp, words: [] },
  tnAir: { name: 'Out in the fresh air', draw: tnAir, words: [] },
  tnDoc: { name: 'The doctor explains the gas', draw: tnDoc, words: [] },
  tnWhy: { name: 'Even a dog cannot smell it', draw: tnWhy, words: [] },
  tnBack: { name: 'The girl comes home to the dog', draw: tnBack, words: [] },
  tnSorry: { name: 'The father thanks the dog', draw: tnSorry, words: [] },
  tnAgain: { name: 'The stove stays outside', draw: tnAgain, words: [] },
  tnEnd: { name: 'Everybody is still here', draw: tnEnd, words: [] },
  crHook: { name: 'The car is worried', draw: crHook, words: [] },
  crDrunk: { name: 'Driver the morning after', draw: crDrunk, words: [] },
  crLiver: { name: 'The liver and eight glasses', draw: crLiver, words: [] },
  crBelt: { name: 'Seat belt comes off', draw: crBelt, words: [] },
  crFly: { name: 'Crash at 60 without a belt', draw: crFly, words: [] },
  crMap: { name: 'Half of deaths are near home', draw: crMap, words: [] },
  crBike: { name: 'Motorbike and late braking', draw: crBike, words: [] },
  crStop: { name: 'Stops just in time', draw: crStop, words: [] },
  crMum: { name: 'The rider is his mother', draw: crMum, words: [] },
  crSorry: { name: 'The driver is shaken', draw: crSorry, words: [] },
  crKeys: { name: 'Keys, belt and helmet', draw: crKeys, words: [] },
  crHome: { name: 'Everyone gets home', draw: crHome, words: [] },
  pdClose: { name: 'Case closed', draw: pdClose, words: [] },
  bagHook: { name: 'Grandmother and mixed medicines', draw: bagHook, words: ['ถุงยา'] },
  granHome: { name: 'Grandmother and grandson at home', draw: granHome, words: ['ยาย', 'หลาน'] },
  granDizzy: { name: 'Grandmother feels dizzy', draw: granDizzy, words: ['หน้ามืด', 'เวียนหัว'] },
  granFall: { name: 'Grandmother on the floor', draw: granFall, words: ['หกล้ม'] },
  basShock: { name: 'Grandson, shocked', draw: basShock, words: [] },
  basBag: { name: 'Grandson checks the medicines', draw: basBag, words: [] },
  granTalk: { name: 'Grandmother, medicines from two places', draw: granTalk, words: ['คลินิก'] },
  pharm: { name: 'Pharmacist explains', draw: pharm, words: ['เภสัชกร', 'ร้านยา'] },
  twoPills: { name: 'Two pills, same medicine', draw: twoPills, words: ['ตัวยา'] },
  pressure: { name: 'Blood pressure too low', draw: pressure, words: ['ความดัน'] },
  pillBox: { name: 'Pill box for morning, noon, evening', draw: pillBox, words: ['จัดยา', 'กล่องยา'] },
  granWell: { name: 'Grandmother well again', draw: granWell, words: [] },
  homeWait: { name: 'Grandson comes home', draw: homeWait, words: [] },
  scratch: { name: 'Small scratch on a hand', draw: scratch, words: ['ข่วน', 'แผล'] },
  puppyMeet: { name: 'Student meets a puppy', draw: puppyMeet, words: ['ลูกหมา'] },
  fernCalm: { name: 'Student, calm', draw: fernCalm, words: [] },
  fernAsk: { name: 'Student asks at the hospital', draw: fernAsk, words: ['ลังเล'] },
  fernScared: { name: 'Student, frightened', draw: fernScared, words: [] },
  tar: { name: 'Neighbour gives advice', draw: tar, words: ['เพื่อนข้างห้อง'] },
  drDet: { name: 'Older doctor explains', draw: drDet, words: [] },
  wash: { name: 'Wash the wound for 15 minutes', draw: wash, words: ['ล้างแผล', 'สบู่'] },
  virus: { name: 'Virus travels to the brain', draw: virus, words: ['เชื้อ', 'ไวรัส'] },
  vaccine: { name: 'Vaccine injection', draw: vaccine, words: ['วัคซีน'] },
  labResult: { name: 'Lab result in the rain', draw: labResult, words: ['ผลตรวจ'] },
  dogLove: { name: 'Student with a vaccinated dog', draw: dogLove, words: [] },
  noodle: { name: 'Mum and girl at a noodle shop', draw: noodle, words: ['ก๋วยเตี๋ยว', 'ลูกชิ้น'] },
  choke: { name: 'Child choking', draw: choke, words: ['สำลัก', 'หายใจไม่ออก'] },
  mumPanic: { name: 'Mum panics', draw: mumPanic, words: ['ตกใจ'] },
  rider: { name: 'Delivery rider helps', draw: rider, words: ['ไรเดอร์'] },
  riderHappy: { name: 'Delivery rider, happy', draw: riderHappy, words: [] },
  cook: { name: 'Shop owner on the phone', draw: cook, words: ['เจ้าของร้าน'] },
  backBlow: { name: 'Five back blows', draw: backBlow, words: ['ตบหลัง'] },
  thrust: { name: 'Five abdominal thrusts', draw: thrust, words: ['กดท้อง'] },
  popOut: { name: 'The meatball flies out', draw: popOut, words: ['กระเด็น'] },
  hug: { name: 'Mum hugs her girl', draw: hug, words: ['กอด'] },
  baby: { name: 'Baby under one: chest, not belly', draw: baby, words: ['ทารก', 'ขวบ'] },
  cutFood: { name: 'Cut round food small', draw: cutFood, words: ['ตัดเป็นชิ้น'] },
  signPaper: { name: 'Resignation letter', draw: signPaper, words: ['ใบลาออก', 'เซ็น'] },
  desk: { name: 'Office worker at a desk', draw: desk, words: ['ทำงาน', 'บริษัท'] },
  manager: { name: 'Manager with a letter', draw: manager, words: ['ฝ่ายบุคคล', 'ผู้จัดการ'] },
  kongNervous: { name: 'Office worker, nervous', draw: kongNervous, words: ['เครียด'] },
  kongAsk: { name: 'Office worker asks', draw: kongAsk, words: ['ถามว่า'] },
  kongFirm: { name: 'Office worker speaks up', draw: kongFirm, words: ['สุภาพ', 'มั่นใจ'] },
  guard: { name: 'Security guard', draw: guard, words: ['ยาม'] },
  inspector: { name: 'Labour officer', draw: inspector, words: ['ตรวจแรงงาน'] },
  thanks: { name: 'Worker and guard celebrate', draw: thanks, words: ['ขอบคุณ', 'งานใหม่'] },
  versus: { name: 'Two amounts (big text: left|0|right|120,000)', draw: versus, ownText: true, words: ['ต่างกัน'] },
  rates: { name: 'Table (big text: title|years=days|...)', draw: rates, ownText: true, words: ['อายุงาน', 'ค่าชดเชย'] },
  stall: { name: 'Papaya salad stall', draw: stall, words: ['ส้มตำ', 'แม่ค้า', 'ขายของ'] },
  lender: { name: 'Loan shark offers cash', draw: lender, words: ['เงินกู้', 'ยื่นเงิน'] },
  lenderNight: { name: 'Loan shark at night', draw: lenderNight, words: ['ทวงหนี้', 'มาทวง'] },
  fonWorried: { name: 'Seller, worried at home', draw: fonWorried, words: ['ไม่กล้า'] },
  lawyer: { name: 'Lawyer', draw: lawyer, words: ['ทนาย', 'กฎหมาย'] },
  support: { name: 'Seller and lawyer smile', draw: support, words: ['ไม่ต้องทน'] },
  office: { name: 'Talks at the government office', draw: office, words: ['เจ้าหน้าที่', 'ไกล่เกลี่ย'] },
  ledger: { name: 'Debt book (big text: borrowed|paid)', draw: ledger, ownText: true, words: ['หนี้', 'เงินต้น'] },
  compare: { name: 'Daily interest compared (big text: 200|4)', draw: compare, ownText: true, words: ['ดอกเบี้ย'] },
  breakfast: { name: 'Father and son at breakfast', draw: breakfast, words: ['ข้าวเช้า', 'พ่อ'] },
  dropGlass: { name: 'Glass falls and breaks', draw: dropGlass, words: ['แก้ว', 'แตก'] },
  dadTired: { name: 'Father feels unwell', draw: dadTired, words: ['ปากเบี้ยว', 'เหนื่อย'] },
  sonWorried: { name: 'Worried son', draw: sonWorried, words: ['ใจหาย', 'กังวล'] },
  checkSmile: { name: 'Stroke check 1: smile', draw: checkSmile, words: ['ยิ้ม'] },
  checkArms: { name: 'Stroke check 2: raise arms', draw: checkArms, words: ['ยกแขน'] },
  checkSpeech: { name: 'Stroke check 3: speak', draw: checkSpeech, words: ['พูดไม่ชัด', 'พูดตาม'] },
  allGone: { name: 'Father waves it off', draw: allGone, words: ['หายดี'] },
  ambulance: { name: 'Ambulance', draw: ambulance, words: ['รถพยาบาล', 'โรงพยาบาล', 'ฉุกเฉิน'] },
  together: { name: 'Family does the checks together', draw: together, words: ['ด้วยกัน'] },
  doctor: { name: 'Doctor', draw: doctor, words: ['หมอ', 'แพทย์'] },
  scamCall: { name: 'Unknown caller', draw: scamCall, words: ['สายแปลก', 'เบอร์แปลก', 'คอลเซ็นเตอร์'] },
  scammer: { name: 'Scammer', draw: scammer, words: ['มิจฉาชีพ', 'โกง', 'หลอก'] },
  teacher: { name: 'Older woman', draw: teacher, words: ['ครู', 'เกษียณ'] },
  afraid: { name: 'Older woman, afraid', draw: afraid, words: ['มือสั่น', 'ตกใจ'] },
  transfer: { name: 'Money transfer (shows the big text)', draw: transfer, ownText: true, words: ['โอนเงิน'] },
  family: { name: 'Granddaughter and grandma', draw: family, words: ['หลาน', 'คนในบ้าน'] },
  hangup: { name: 'Hang up', draw: hangup, words: ['วางสาย'] },
  checklist: { name: 'Checklist (big text: title|one|two)', draw: checklist, ownText: true, words: ['ข้อ', 'วิธี', 'สรุป'] },
  hotline: { name: 'Phone number (shows the big text)', draw: hotline, ownText: true, words: ['สายด่วน'] },
  meal: { name: 'Sharing a meal', draw: meal, words: ['กินข้าว', 'อาหาร', 'อิ่ม', 'มื้อ'] },
  walkBlue: { name: 'Person walking (blue)', draw: walkBlue, words: [] },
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
