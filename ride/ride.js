// "Ride" videos: one unbroken 3D shot that follows a thing on its way. This one follows a mouthful of rice through the body.
// Not part of the app: it is only opened from the dev server by the render script, frame by frame.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const smooth = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- the way: [x, y, z, radius] ----
const ROWS = []; for (let i = 0; i < 5; i++) { const y = 1.95 - i * 0.235, d = i % 2 ? -1 : 1; for (const x of [-0.62, -0.3, 0, 0.3, 0.62]) ROWS.push([x * d, y - 0.05 * Math.sin(x * 5 + i), 0.33 + 0.13 * Math.sin(x * 6 + i * 2), 0.115]); ROWS.push([0.74 * d, y - 0.117, 0.3, 0.115]); }
const PARTS = {
  mouth: [[0, 6.3, 2.3, 0.1], [0, 6.31, 1.3, 0.1], [0, 6.33, 0.62, 0.16], [0, 6.33, 0.3, 0.2], [0, 6.2, 0, 0.15], [0, 5.95, -0.14, 0.13]],
  throat: [[0, 5.95, -0.14, 0.13], [0, 5.5, -0.16, 0.125], [0.01, 5, -0.15, 0.125], [0.04, 4.5, -0.12, 0.125], [0.12, 4.15, -0.06, 0.125]],
  stomach: [[0.12, 4.15, -0.06, 0.125], [0.3, 3.98, 0, 0.2], [0.58, 3.78, 0.06, 0.38], [0.74, 3.42, 0.1, 0.46], [0.62, 3.05, 0.14, 0.4], [0.3, 2.82, 0.16, 0.29], [0, 2.76, 0.17, 0.2], [-0.22, 2.74, 0.17, 0.12]],
  small: [[-0.22, 2.74, 0.17, 0.12], [-0.46, 2.66, 0.16, 0.125], [-0.58, 2.42, 0.16, 0.125], [-0.62, 2.16, 0.2, 0.12], ...ROWS, [-0.6, 0.72, 0.28, 0.115], [-0.82, 0.72, 0.2, 0.115]],
  colon: [[-0.82, 0.72, 0.2, 0.13], [-1, 0.86, 0.12, 0.2], [-1.03, 1.3, 0.08, 0.205], [-1.04, 1.8, 0.08, 0.2], [-0.98, 2.2, 0.16, 0.2], [-0.72, 2.32, 0.36, 0.19], [-0.3, 2.26, 0.5, 0.19], [0.2, 2.24, 0.52, 0.19], [0.68, 2.34, 0.38, 0.19], [0.99, 2.28, 0.16, 0.19], [1.06, 1.85, 0.06, 0.185], [1.04, 1.3, 0.05, 0.18], [0.94, 0.8, 0.08, 0.175], [0.62, 0.56, 0.14, 0.17], [0.24, 0.6, 0.06, 0.17], [0.03, 0.42, -0.1, 0.17], [0, 0.02, -0.14, 0.16]],
};
const NAMES = Object.keys(PARTS);
class Way {
  constructor(p) {
    this.curve = new THREE.CatmullRomCurve3(p.map(([x, y, z]) => V(x, y, z)), false, 'centripetal'); this.curve.arcLengthDivisions = 800; this.length = this.curve.getLength();
    const n = p.length - 1; this.rad = [];
    for (let i = 0; i <= 200; i++) { const t = this.curve.getUtoTmapping(i / 200) * n, a = Math.min(n - 1, Math.floor(t)), k = t - a; this.rad.push(mix(p[a][3], p[a + 1][3], k * k * (3 - 2 * k))); }
  }
  at(u) { return this.curve.getPointAt(clamp(u)); }
  radius(u) { const t = clamp(u) * 200, a = Math.min(199, Math.floor(t)); return mix(this.rad[a], this.rad[a + 1], t - a); }
}
const WAYS = NAMES.map((n) => new Way(PARTS[n]));
export const PATH = NAMES.map((n, i) => ({ name: n, points: Array.from({ length: 41 }, (_, k) => { const p = WAYS[i].at(k / 40); return [p.x, p.y]; }) }));
// f: 0 to 5, one unit for each part of the way.
const where = (f) => { const i = Math.min(4, Math.floor(clamp(f, 0, 4.9999))); return WAYS[i].at(f - i); };

function tube(way, seg, ring, shape) {
  const pos = [], nor = [], aS = [], idx = [];
  let N = V(1, 0, 0), last = null;
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, P = way.at(u), T = way.curve.getTangentAt(u);
    if (!last) { N = V(0, 0, 1).cross(T); if (N.length() < 0.2) N = V(1, 0, 0); } N.sub(T.clone().multiplyScalar(N.dot(T))).normalize(); last = T; const B = T.clone().cross(N);
    for (let j = 0; j <= ring; j++) { const a = (j / ring) * Math.PI * 2, d = N.clone().multiplyScalar(Math.cos(a)).add(B.clone().multiplyScalar(Math.sin(a))), r = way.radius(u) * shape(u * way.length, a); pos.push(P.x + d.x * r, P.y + d.y * r, P.z + d.z * r); nor.push(d.x, d.y, d.z); aS.push(u * way.length); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * (ring + 1) + j, b = a + ring + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('outward', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
async function mesh(name) { const b = await (await fetch(`/ride/${name}.bin`)).arrayBuffer(), [n, f] = new Uint32Array(b, 0, 2), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, 8, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b, 8 + n * 12, n * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + n * 24, f * 3), 1)); return g; }
// Glass: clear when seen straight on, bright along the edges.
const glass = (color, power, edge, base) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 1 }, near: { value: 0.35 } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: `uniform vec3 c;uniform float k,near;varying vec3 n,v;void main(){float d=length(v),f=pow(1.-abs(dot(normalize(n),normalize(v))),${power.toFixed(1)});gl_FragColor=vec4(c*(f*${edge.toFixed(2)}+${base.toFixed(2)})*k*smoothstep(near,near+1.1,d),1.);}` });
// The inside wall of a tube. Only the far half is drawn, so the camera always looks into it. It narrows behind the food.
function wall(color, deep, U, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0, side: THREE.BackSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, { deep: { value: new THREE.Color(deep) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS;attribute vec3 outward;uniform float food,squeeze,time;varying float vS;varying vec3 vW;').replace('#include <begin_vertex>', `vS=aS;float q=aS-food;float sq=squeeze*(-.42*exp(-pow((q+.24)/.13,2.))+.12*exp(-pow(q/.12,2.)));sq+=${(opt.wave || 0).toFixed(3)}*sin(aS*9.-time*3.);vec3 transformed=position+outward*sq*${(opt.r || 0.12).toFixed(3)};vW=transformed;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float food,lit;uniform vec3 deep;varying float vS;varying vec3 vW;').replace('#include <emissivemap_fragment>', `float q=vS-food;totalEmissiveRadiance+=diffuseColor.rgb*(.1+lit*.16*exp(-q*q*3.));diffuseColor.rgb=mix(diffuseColor.rgb,deep,smoothstep(.2,1.,.5+.5*sin(vS*${(opt.fold || 60).toFixed(1)}))*.55);${opt.acid ? 'float w=smoothstep(.02,-.04,vW.y-3.24);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.85,.1),w*.7);totalEmissiveRadiance+=vec3(.35,.55,.03)*w;' : ''}`); };
  return m;
}
const sprite = (() => { let tex; return (color, size) => { if (!tex) { const c = new OffscreenCanvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); tex = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; }; })();

// The mouthful of rice: a ball of grains with a face that always looks at the camera.
function riceBall() {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.55, emissive: '#fff4dd', emissiveIntensity: 0.25 }), dark = new THREE.MeshStandardMaterial({ color: '#2a1a24', roughness: 0.2 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.86, 40, 28), white); g.add(core);
  const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), white, 230), o = new THREE.Object3D();
  for (let i = 0; i < 230; i++) { const y = 1 - (2 * i + 1) / 230, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V(Math.cos(a) * r, y, Math.sin(a) * r); o.position.copy(d).multiplyScalar(d.z > 0.72 ? 0.8 : 0.88 + 0.05 * rnd(i)); o.rotation.set(rnd(i) * 6, rnd(i + 9) * 6, rnd(i + 5) * 6); o.scale.set(0.07, 0.07, 0.2); o.updateMatrix(); grains.setMatrixAt(i, o.matrix); } g.add(grains);
  const face = new THREE.Group(), eyes = [];
  for (const q of [-1, 1]) { const e = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), dark); b.scale.set(1, 1.25, 0.6); const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff' })); h.position.set(0.05, 0.08, 0.1); e.add(b, h); e.position.set(q * 0.31, 0.12, 0.83); face.add(e); eyes.push(e); const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff9a9a' })); c.scale.set(1.2, 0.7, 0.3); c.position.set(q * 0.52, -0.12, 0.76); face.add(c); }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 20, Math.PI), dark); smile.rotation.z = Math.PI; smile.position.set(0, -0.08, 0.9); const shout = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: '#8a1f30' })); shout.scale.set(1, 1.2, 0.4); shout.position.set(0, -0.14, 0.88); face.add(smile, shout); g.add(face);
  return { g, white, eyes, smile, shout, grains, core };
}

export async function makeRide(canvas, w, h) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setSize(w, h, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
  const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(42, w / h, 0.03, 80);
  { const c = new OffscreenCanvas(16, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a1744'); g.addColorStop(0.45, '#14407a'); g.addColorStop(1, '#0a1338'); x.fillStyle = g; x.fillRect(0, 0, 16, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; S.background = t; }
  S.add(new THREE.HemisphereLight('#dfe9ff', '#7a3a4a', 1.15)); const sun = new THREE.DirectionalLight('#fff', 1.7); sun.position.set(3, 7, 8); S.add(sun); const lamp = new THREE.PointLight('#fff2d0', 0.32, 2.2, 1.2); S.add(lamp);
  const [body, lungs, heart, liver] = await Promise.all(['body', 'lungs', 'heart', 'liver'].map(mesh));
  const skin = glass('#4fc3ff', 2.2, 0.95, 0.025); S.add(new THREE.Mesh(body, skin));
  const lung = glass('#ff8fb8', 1.8, 0.4, 0.05), hrt = glass('#ff3d5a', 1.3, 0.6, 0.18), liv = glass('#d9602a', 1.6, 0.35, 0.08);
  const L = new THREE.Mesh(lungs, lung), Hm = new THREE.Mesh(heart, hrt); S.add(L, Hm, new THREE.Mesh(liver, liv));
  // spine and ribs, behind everything
  const bone = new THREE.MeshStandardMaterial({ color: '#cfe0f5', roughness: 0.6, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 22; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.13 + i * 0.002, 0.14 + i * 0.002, 0.17, 16), bone); v.position.set(0, 5.75 - i * 0.245, -0.46 - 0.08 * Math.sin(i * 0.3)); S.add(v); }
  const rib = glass('#cfe6ff', 1.2, 0.22, 0.03); for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 50, Math.PI * 1.75), rib); r.rotation.set(Math.PI / 2 + 0.18, 0, Math.PI * 0.62); r.scale.set(0.8 + 0.32 * Math.sin((i + 2) * 0.33), 0.62, 1); r.position.set(0, 5.05 - i * 0.24, -0.02); S.add(r); }
  rib.uniforms.near.value = 0.9;

  // the way itself
  const time = { value: 0 }, tubes = WAYS.map((way, i) => {
    const U = { food: { value: -9 }, squeeze: { value: 0 }, lit: { value: 1 }, time };
    const [col, deep, opt, shape, seg, ring] = [
      ['#e86a7c', '#a8324a', { fold: 30 }, () => 1, 60, 24],
      ['#f08a94', '#b03a52', { fold: 85, wave: 0.03 }, (s) => 1 + 0.05 * Math.sin(s * 85), 260, 32],
      ['#f0828c', '#a62c48', { fold: 1, acid: true, r: 0.05 }, (s, a) => 1 + 0.045 * Math.sin(a * 13 + s * 3) + 0.02 * Math.sin(a * 5 - s * 9), 200, 96],
      ['#ff7f78', '#c2384f', { fold: 70, wave: 0.05 }, (s) => 1 + 0.06 * Math.sin(s * 70), 1700, 28],
      ['#e59a78', '#a65a48', { fold: 21, wave: 0.03, r: 0.2 }, (s, a) => 0.86 + 0.2 * Math.pow(Math.abs(Math.sin(s * 10.5)), 0.6) + 0.03 * Math.cos(a * 3), 700, 32],
    ][i];
    const g = tube(way, seg, ring, shape);
    if (i) S.add(new THREE.Mesh(g, wall(col, deep, U, opt)));
    // the near half, as thin glass
    const rim = glass(['#ff8fa0', '#ff9fb0', '#ffa0a8', '#ffb09a', '#ffc09a'][i], 1.7, i === 2 ? 0.22 : 0.5, i === 2 ? 0 : 0.02); rim.side = THREE.FrontSide; rim.uniforms.near.value = 0.1; if (i) S.add(new THREE.Mesh(g, rim));
    return { way, U, rim };
  });
  // tiny hairs on the wall of the small intestine
  { const way = WAYS[3], n = 9000, geo = new THREE.CapsuleGeometry(0.0085, 0.03, 3, 6); geo.translate(0, 0.015, 0); const mat = new THREE.MeshStandardMaterial({ color: '#ffa99c', roughness: 0.5, emissive: '#ff8f7a', emissiveIntensity: 0.1 });
    mat.onBeforeCompile = (s) => { s.uniforms.time = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', 'vec3 transformed=position;vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);vec3 inw=normalize((instanceMatrix*vec4(0.,1.,0.,0.)).xyz);transformed.x+=sin(time*3.+o.x*22.+o.y*17.)*.012*smoothstep(0.,.04,position.y);transformed*=smoothstep(.02,.3,dot(inw,normalize(cameraPosition-o.xyz)));'); };
    const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(), up = V(0, 1, 0);
    for (let i = 0; i < n; i++) { const u = 0.03 + 0.965 * (i / n), T = way.curve.getTangentAt(u), P = way.at(u), A = V(rnd(i) - 0.5, rnd(i + 0.3) - 0.5, rnd(i + 0.7) - 0.5); A.sub(T.clone().multiplyScalar(A.dot(T))).normalize(); o.position.copy(P).add(A.clone().multiplyScalar(way.radius(u) * 0.97)); o.quaternion.setFromUnitVectors(up, A.clone().negate()); o.scale.setScalar(0.8 + 0.6 * rnd(i + 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; S.add(m); }
  // acid: a surface and rising bubbles
  const acid = new THREE.Mesh(new THREE.CircleGeometry(1, 60), new THREE.MeshStandardMaterial({ color: '#b9e02a', emissive: '#7fae10', emissiveIntensity: 0.8, roughness: 0.1, transparent: true, opacity: 0.62, side: THREE.DoubleSide })); acid.rotation.x = -Math.PI / 2; acid.position.set(0.69, 3.24, 0.12); acid.scale.set(0.47, 0.42, 1); S.add(acid);
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshStandardMaterial({ color: '#eaff9a', emissive: '#c8f03a', emissiveIntensity: 0.6, transparent: true, opacity: 0.75 }), 60); bub.frustumCulled = false; S.add(bub);
  // bacteria in the large intestine
  const germs = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: '#335', emissiveIntensity: 0.3 }), 420); germs.frustumCulled = false; for (let i = 0; i < 420; i++) germs.setColorAt(i, new THREE.Color(['#7ee06a', '#ffd23f', '#5fc8ff', '#ff7ab0'][i % 4])); S.add(germs);
  // teeth and tongue
  const tooth = new THREE.MeshStandardMaterial({ color: '#fffdf5', roughness: 0.25, emissive: '#cfe0ff', emissiveIntensity: 0.15 }), upper = new THREE.Group(), lower = new THREE.Group(), box = new THREE.CapsuleGeometry(0.042, 0.05, 6, 12);
  for (const [grp, d] of [[upper, 1], [lower, -1]]) for (let i = -6; i <= 6; i++) { const a = i * 0.205, m = new THREE.Mesh(box, tooth); m.position.set(Math.sin(a) * 0.33, d * 0.055, 0.36 + Math.cos(a) * 0.36 - Math.max(0, Math.abs(a) - 0.8) * 0.18); m.rotation.y = a; m.scale.set(1.05, 1, 0.75 + 0.25 * Math.abs(a)); grp.add(m); }
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), new THREE.MeshStandardMaterial({ color: '#ff6f86', roughness: 0.35 })); tongue.scale.set(0.24, 0.07, 0.36); tongue.position.set(0, -0.1, 0.32); lower.add(tongue); upper.position.y = 6.42; S.add(upper, lower);
  // spoon
  const steel = new THREE.MeshStandardMaterial({ color: '#dfe8f5', metalness: 0.35, roughness: 0.22, side: THREE.DoubleSide }), spoon = new THREE.Group(), bowl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel); bowl.scale.set(0.85, 0.5, 1.15); const stick = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.5, 6, 12), steel); stick.rotation.x = Math.PI / 2 - 0.22; stick.position.set(0, 0.14, 1.08); spoon.add(bowl, stick); S.add(spoon);
  // dust that gives a sense of speed
  const dust = new THREE.BufferGeometry(); { const p = []; for (let i = 0; i < 700; i++) p.push((rnd(i) - 0.5) * 9, rnd(i + 0.2) * 12 - 2, (rnd(i + 0.5) - 0.5) * 9); dust.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); } S.add(new THREE.Points(dust, new THREE.PointsMaterial({ color: '#9fd4ff', size: 2.5, sizeAttenuation: false, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })));
  const rice = riceBall(), glow = sprite('#ffd98a', 1); S.add(rice.g, glow);
  // the way lit up, for the views of the whole body, and the other meals
  const line = new THREE.Group(), lineMat = new THREE.MeshBasicMaterial({ color: '#ffcf5a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }); WAYS.forEach((way, i) => { if (i) line.add(new THREE.Mesh(tube(way, i === 3 ? 700 : 160, 8, () => 0.022 / 0.12 * (0.12 / 0.12)), lineMat)); }); S.add(line);
  const meals = ['#fff0c0', '#ffd23f', '#ff9a3d', '#ff6a5a'].map((c) => { const s = sprite(c, 0.8); s.material.depthTest = false; const b = sprite('#ffffff', 0.3); b.material.depthTest = false; S.add(s, b); return [s, b]; });

  const o = new THREE.Object3D(), up = V(0, 1, 0), stage = [['#fffaf0', 1], ['#fffaf0', 1], ['#fff3cf', 1], ['#f2dc8a', 0.95], ['#d9a85a', 0.95], ['#8a5a34', 1]];
  // q: { t, f, cam: {to, at}, chew, fear, joy, whole, meals, spoon, size }
  return { camera: C, where, project: (p) => { const v = V(...p).project(C); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920, v.z]; }, draw(q) {
    const { t, f } = q; time.value = t; const i = Math.min(4, Math.floor(clamp(f, 0, 4.9999))), u = f - i, way = WAYS[i], P = way.at(u);
    if (i === 2) { P.y = Math.max(P.y, mix(P.y, 3.27, q.float || 0)); P.x += Math.sin(t * 2.3) * 0.12 * (q.float || 0); P.z += Math.cos(t * 1.9) * 0.08 * (q.float || 0); }
    if (q.chew) P.y += 0.02 * Math.sin(t * 12) * q.chew;
    tubes.forEach((x, k) => { x.U.food.value = k === i ? u * x.way.length : k < i ? x.way.length + 9 : -9; x.U.squeeze.value = k === i && i !== 2 ? 1 : 0; x.rim.uniforms.k.value = 1 - 0.5 * (q.whole || 0); });
    skin.uniforms.k.value = mix(0.6, 1.1, q.whole || 0) + (i === 0 ? 0.25 : 0); L.scale.setScalar(1 + 0.012 * Math.sin(t * 1.6)); L.position.y = -4 * 0.012 * Math.sin(t * 1.6); const beat = Math.pow(Math.max(0, Math.sin(t * 7)), 6) * 0.06; Hm.scale.setScalar(1 + beat); Hm.position.set(-0.2 * beat, -3.85 * beat, -0.35 * beat);
    { const k = mix(0.12, 1, smooth((q.whole || 0) * 1.5)); hrt.uniforms.k.value = k; lung.uniforms.k.value = Math.max(k, 0.4); liv.uniforms.k.value = k; }
    // food
    const rad = [0.145, 0.095, 0.15, 0.088, 0.13][i], next = [0.095, 0.15, 0.088, 0.13, 0.13][i], sz = mix(rad, next, smooth((u - 0.85) / 0.15)) * (q.size || 1) * (i === 2 && u < 0.2 ? mix(0.095 / 0.15, 1, u / 0.2) : 1), squash = 1 + (q.chew || 0) * 0.16 * Math.sin(t * 12);
    rice.g.position.copy(P); rice.g.scale.set(sz * squash, sz / squash, sz * squash); rice.g.quaternion.copy(C.quaternion); rice.g.rotateZ(Math.sin(t * 3) * 0.1 + (q.roll || 0)); const c0 = stage[i], c1 = stage[i + 1]; rice.white.color.set(c0[0]).lerp(new THREE.Color(c1[0]), smooth(u)); rice.white.emissive.copy(rice.white.color); rice.white.emissiveIntensity = 0.12;
    rib.uniforms.k.value = i === 2 ? 1 - smooth((q.float || 0) * 3) : 1; const mush = 1 - 0.75 * smooth((f - 2.3) / 1.2); rice.grains.scale.setScalar(mix(0.93, 1, mush)); rice.core.scale.setScalar(mix(1.08, 1, mush));
    const blink = (t + 0.7) % 3.2 < 0.12 ? 0.1 : 1; rice.eyes.forEach((e) => e.scale.set(1 + 0.25 * (q.fear || 0), blink * (1 + 0.25 * (q.fear || 0)), 1)); rice.smile.visible = !(q.fear > 0.5); rice.shout.visible = q.fear > 0.5; rice.shout.scale.y = 1 + 0.4 * Math.sin(t * 9);
    glow.position.copy(P); glow.material.opacity = mix(0.35, 0.95, q.whole || 0); glow.scale.setScalar(mix(sz * 5, 1.1, q.whole || 0)); lamp.position.copy(P).add(C.position.clone().sub(P).normalize().multiplyScalar(0.25));
    // whole body view
    line.visible = q.whole > 0.02; lineMat.opacity = (q.whole || 0) * 0.55; meals.forEach(([s, b], k) => { const m = q.meals?.[k]; s.visible = b.visible = !!m; if (m) { s.position.copy(where(m[0])); b.position.copy(s.position); s.scale.setScalar(m[1] * (0.85 + 0.12 * Math.sin(t * 6 + k))); b.scale.setScalar(m[1] * 0.3); } });
    // mouth
    const open = q.open ?? 0; lower.position.y = 6.36 - 0.02 - open * 0.17 - (q.chew || 0) * (0.05 + 0.05 * Math.sin(t * 12)); lower.rotation.x = open * 0.2;
    spoon.visible = !!q.spoon; if (q.spoon) spoon.position.set(q.spoon[0], q.spoon[1], q.spoon[2]);
    // acid
    acid.position.y = 3.24 + 0.012 * Math.sin(t * 3); acid.rotation.y = 0.05 * Math.sin(t * 2.4); for (let k = 0; k < 60; k++) { const v = (t * (0.25 + 0.2 * rnd(k)) + rnd(k + 0.5)) % 1, a = rnd(k + 3) * 6.28, r = Math.sqrt(rnd(k + 7)) * 0.36; o.position.set(0.67 + Math.cos(a) * r, mix(2.85, 3.26, v), 0.13 + Math.sin(a) * r * 0.8); o.scale.setScalar(0.008 + 0.022 * rnd(k + 1) * v); o.rotation.set(0, 0, 0); o.updateMatrix(); bub.setMatrixAt(k, o.matrix); } bub.instanceMatrix.needsUpdate = true;
    // germs crowd around the food
    for (let k = 0; k < 420; k++) { const s = k < 150 ? clamp((f - 4) + (rnd(k) - 0.5) * 0.16, 0.01, 0.99) : rnd(k), w = WAYS[4], p = w.at(s), a = rnd(k + 4) * 6.28 + t * (rnd(k + 8) - 0.5) * 1.5, r = w.radius(s) * (0.7 + 0.2 * rnd(k + 6)); const T = w.curve.getTangentAt(s), N = up.clone().cross(T); if (N.length() < 0.1) N.set(1, 0, 0); N.normalize(); const B = T.clone().cross(N); o.position.copy(p).addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); o.rotation.set(t * 2 * rnd(k), k, t * rnd(k + 1)); o.scale.setScalar(o.position.clone().sub(p).normalize().dot(C.position.clone().sub(p).normalize()) > 0.45 ? 0 : k < 150 ? 1 : 0.8); o.updateMatrix(); germs.setMatrixAt(k, o.matrix); } germs.instanceMatrix.needsUpdate = true; germs.visible = f > 3.6 || q.whole > 0;
    // look past a neighbouring loop that comes between the camera and the food
    C.near = i > 2 ? Math.max(0.03, (C.position.distanceTo(P) - way.radius(u) * (i === 3 ? 0.95 : 1.5)) * (1 - smooth((q.whole || 0) * 5))) : 0.03; C.updateProjectionMatrix(); R.render(S, C);
  } };
}
