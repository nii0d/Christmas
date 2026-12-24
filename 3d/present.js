// The chosen present as a real 3D model, so it can turn, shake and burst open.
// The models are the ones the pictures were rendered from (art/render.js). If a phone can't do 3D, app.js keeps using the pictures.
import * as T from './three.js';
import { RoundedBoxGeometry } from './rounded.js';

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const col = c => new T.Color(c);

/* ---------- the models ---------- */
const tile = (bg, draw) => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 512, 512); draw?.(x); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const at = (x, pts, fn) => { for (const [a, b, s = 1, r = 0] of pts) for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { x.save(); x.translate(a + dx, b + dy); x.rotate(r); x.scale(s, s); fn(x); x.restore(); } };
const GRID = [[64, 64], [320, 64, .7, .4], [192, 192, .8, .2], [448, 192, 1, .5], [64, 320, .7, .3], [320, 320, 1, .1], [192, 448, 1, .6], [448, 448, .7, .2]];
const star = c => x => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 32, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); };
const flake = c => x => { x.strokeStyle = c; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.moveTo(-11, -34); x.lineTo(0, -23); x.lineTo(11, -34); x.moveTo(-9, -20); x.lineTo(0, -11); x.lineTo(9, -20); x.stroke(); } };
const dot = (c, r) => x => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
const firs = c => x => { x.fillStyle = c; x.beginPath(); for (const [y, w] of [[-34, 15], [-16, 22], [4, 29]]) { x.moveTo(0, y - 14); x.lineTo(w, y + 18); x.lineTo(-w, y + 18); } x.fill(); x.fillRect(-4, 20, 8, 12); };
const stripes = (c, w, n) => x => { x.fillStyle = c; for (let i = 0; i < n; i++) x.fillRect(i * 512 / n, 0, w, 512); };
const plaid = x => { for (const [c, p, w] of [['#0d3b2a', 0, 120], ['#0d3b2a', 256, 120], ['#071a14', 170, 40], ['#071a14', 426, 40]]) { x.globalAlpha = .62; x.fillStyle = c; x.fillRect(p, 0, w, 512); x.fillRect(0, p, 512, w); } x.globalAlpha = .9; x.fillStyle = '#e8c25a'; for (const p of [58, 314]) { x.fillRect(p, 0, 7, 512); x.fillRect(0, p, 512, 7); } x.fillStyle = '#f3ead8'; for (const p of [205, 461]) { x.fillRect(p, 0, 5, 512); x.fillRect(0, p, 512, 5); } };
const bauble = c => x => { x.fillStyle = c; x.beginPath(); x.arc(0, 6, 34, 0, 7); x.fill(); x.fillRect(-8, -40, 16, 14); x.globalCompositeOperation = 'destination-out'; x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 7; x.beginPath(); x.moveTo(-31, 0); x.quadraticCurveTo(0, 14, 31, 0); x.moveTo(-28, 18); x.quadraticCurveTo(0, 32, 28, 18); x.stroke(); };
const cane = c => x => { x.strokeStyle = c; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(-12, 38); x.lineTo(-12, -14); x.arc(6, -14, 18, Math.PI, .2); x.stroke(); };
// ribbons: [colour, sheen colour]
const GOLD = ['#f2a21e', '#ffe08a'], RED = ['#d01c2c', '#ff8a7a'], SILVER = ['#d9d3dc', '#ffffff'], LIME = ['#58b82e', '#d2ff8a'];
const BIG = [[90, 90, 1.25, .2], [346, 60, .8, -.3], [230, 230, 1.2, -.25], [460, 250, .9, .4], [70, 330, .85, .3], [350, 400, 1.25, .15], [170, 450, .75, -.4]];
// size w,h,d, yaw, paper, ribbon
const GIFTS = [
  [1.95, 1.45, 1.7, .5, () => tile('#b3101f', x => at(x, BIG, star('#f0505a'))), GOLD],
  [1.55, 1.95, 1.5, -.45, () => tile('#1f9d3a', x => at(x, BIG, bauble('#c9cf3a'))), SILVER],
  [2.05, 1.2, 1.7, .4, () => tile('#f0e6da', stripes('#cf1f2e', 74, 4)), RED],
  [1.75, 1.6, 1.75, -.55, () => tile('#f08a1c', x => at(x, BIG, flake('#ffc65a'))), SILVER],
  [1.95, 1.3, 1.6, .55, () => tile('#0f7f86', x => at(x, BIG, firs('#35b3ae'))), RED],
  [1.7, 1.65, 1.65, -.4, () => tile('#6b2bb0', x => at(x, BIG, bauble('#9a5ae0'))), GOLD],
  [1.7, 1.85, 1.65, .45, () => tile('#0f6b52', x => at(x, BIG, cane('#d3b13c'))), GOLD],
  [1.7, 1.7, 1.6, -.5, () => tile('#c51525', x => at(x, BIG, flake('#f0525a'))), SILVER],
  [2.0, 1.3, 1.7, .5, () => tile('#2358c9', x => at(x, BIG, star('#5b93f2'))), LIME],
];
const noise = (() => { // soft wrinkles in the paper
  const s = document.createElement('canvas'), c = document.createElement('canvas'); s.width = s.height = 64; c.width = c.height = 512; const x = s.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 64, 64); x.scale(.125, .125);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},.13)`; x.beginPath(); x.ellipse(rr(0, 512), rr(0, 512), rr(5, 60), rr(3, 16), rr(0, 3), 0, 7); x.fill(); }
  const y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(s, 0, 0, 512, 512);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
})();
function boxUV(g, off = [0, 0, 0]) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) { const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), ny = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), nz = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
    for (let k = i; k < i + 3; k++) { const X = p.getX(k) + off[0], Y = p.getY(k) + off[1], Z = p.getZ(k) + off[2], [a, b] = ny > nx && ny > nz ? [X, Z] : nx > nz ? [Z, Y] : [X, Y]; uv[k * 2] = a * .95; uv[k * 2 + 1] = b * .95; } }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g; }
// a fat, puffy toy bow: each loop is a thick band with rounded edges
function fatBow(mat) {
  const G = new T.Group(), sp = (v, e = .55) => Math.sign(v) * Math.abs(v) ** e;
  const band = (path, W, th, closed, nu = 72, nv = 28) => { const pos = [], idx = [], c = Math.cos(th), s = Math.sin(th); for (let i = 0; i <= nu; i++) { const u = i / nu, [o, y] = path(u), [o1, y1] = path(Math.min(1, u + .004)), [o0, y0] = path(Math.max(0, u - .004)), l = Math.hypot(o1 - o0, y1 - y0) || 1, no = -(y1 - y0) / l, ny = (o1 - o0) / l, w = W(u), k = .092 * (closed ? 1 : Math.min(1, (1 - u) * 14 + .02)); for (let j = 0; j <= nv; j++) { const f = j / nv * 6.2832, A = sp(Math.cos(f)) * w, B = sp(Math.sin(f)) * k, O = o + no * B, Y = y + ny * B; pos.push(O * c - A * s, Y, O * s + A * c); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); };
  const loop = (th, L, H, tilt) => band(u => { const p = u * 6.2832, s = Math.sin(p / 2), out = L * (1 - Math.cos(p)) / 2; return [out, .17 + H * Math.sin(p) * (.4 + .6 * s) + out * tilt]; }, u => .17 + .15 * Math.sin(u * Math.PI), th, true);
  loop(.1, .9, .3, .3); loop(Math.PI - .1, .9, .3, .3);
  for (const [th, L] of [[1.0, .78], [2.2, .74]]) band(u => [u * L, .1 + .1 * Math.sin(u * 4.2)], u => .15 + .07 * u, th, false);
  const kn = new T.Mesh(new RoundedBoxGeometry(.42, .4, .5, 6, .16), mat); kn.position.y = .22; kn.castShadow = kn.receiveShadow = true; G.add(kn); return G;
}
function gift([w, h, d, yaw, paper, [rc, rs]]) {
  const tex = paper(); tex.repeat.set(.8, .8);
  const P = new T.MeshPhysicalMaterial({ map: tex, vertexColors: true, roughness: .5, clearcoat: .25, clearcoatRoughness: .45, bumpMap: noise, bumpScale: .8, envMapIntensity: .4 });
  const E = new T.MeshPhysicalMaterial({ color: new T.Color(tex.image.getContext('2d').getImageData(256, 8, 1, 1).data.slice(0, 3).reduce((a, v) => a + v.toString(16).padStart(2, '0'), '#')).lerp(col('#fff'), .06), vertexColors: true, roughness: .45, envMapIntensity: .4 });
  const S = new T.MeshPhysicalMaterial({ color: rc, vertexColors: true, roughness: .42, sheen: .7, sheenRoughness: .4, sheenColor: col(rs), clearcoat: .3, clearcoatRoughness: .4, side: 2, envMapIntensity: .6 });
  const I = new T.MeshStandardMaterial({ color: '#d8b98f', roughness: .9, envMapIntensity: .2 });
  const root = new T.Group(), lid = new T.Group(), back = new T.Group(), front = new T.Group(); root.add(lid, back, front); root.rotation.y = yaw;
  const put = (g, parent, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const t = .07, side = yaw > 0 ? -1 : 1, rw = .38; // the side wall that faces the camera
  const wall = (ww, dd, x, z, parent) => put(boxUV(new T.BoxGeometry(ww, h, dd, 1, 12, 1), [x, h / 2, z]), parent, P, x, h / 2, z);
  wall(w, t, 0, d / 2 - t / 2, front); wall(t, d - t * 2, side * (w / 2 - t / 2), 0, front);
  wall(w, t, 0, -d / 2 + t / 2, back); wall(t, d - t * 2, -side * (w / 2 - t / 2), 0, back); put(new T.BoxGeometry(w - .14, .05, d - .14), back, I, 0, .05, 0);
  put(new T.BoxGeometry(w - .15, h - .02, .01), back, I, 0, h / 2, -d / 2 + t + .006); put(new T.BoxGeometry(.01, h - .02, d - .15), back, I, -side * (w / 2 - t - .006), h / 2, 0);
  for (const [x, z] of [[side, 1], [-side, 1], [side, -1]]) put(new T.CapsuleGeometry(.045, h - .12, 8, 16, 12), front, E, x * (w / 2 - .02), h / 2, z * (d / 2 - .02)); // soft, lighter corners
  put(new RoundedBoxGeometry(rw, h, .12, 8, .04), front, S, 0, h / 2, d / 2 + .005); put(new RoundedBoxGeometry(.12, h, rw, 8, .04), front, S, side * (w / 2 + .005), h / 2, 0);
  // the far side needs its ribbon and corner too, now that it turns
  put(new T.CapsuleGeometry(.045, h - .12, 8, 16, 12), back, E, -side * (w / 2 - .02), h / 2, -(d / 2 - .02));
  put(new RoundedBoxGeometry(rw, h, .12, 8, .04), back, S, 0, h / 2, -d / 2 - .005); put(new RoundedBoxGeometry(.12, h, rw, 8, .04), back, S, -side * (w / 2 + .005), h / 2, 0);
  const lw = w + .24, ld = d + .24, lh = .46, ly = h - lh / 2 + .12;
  put(boxUV(new RoundedBoxGeometry(lw, lh, ld, 7, .075), [.3, .2, .1]), lid, P, 0, ly, 0);
  put(new RoundedBoxGeometry(rw + .02, lh + .05, ld + .09, 7, .06), lid, S, 0, ly + .015, 0); put(new RoundedBoxGeometry(lw + .09, lh + .05, rw + .02, 7, .06), lid, S, 0, ly + .014, 0);
  const b = fatBow(S); b.position.y = h + .13; b.rotation.y = -yaw * .85; b.scale.setScalar(.98); lid.add(b);
  // toy shape: narrower at the foot, and painted darker and cooler towards the floor
  root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, p = g.attributes.position, body = o.parent === front || o.parent === back; if (body) { g.translate(o.position.x, o.position.y, o.position.z); o.position.set(0, 0, 0); }
    const c = new Float32Array(p.count * 3).fill(1); if (body) for (let i = 0; i < p.count; i++) { const k = Math.min(1, Math.max(0, p.getY(i) / h)), s = .88 + .12 * k, q = k ** .8; p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); c[i * 3] = .5 + .5 * q; c[i * 3 + 1] = .42 + .58 * q; c[i * 3 + 2] = .62 + .38 * q; } g.setAttribute('color', new T.BufferAttribute(c, 3)); });
  return { root, lid, back, front, w, h, d, yaw };
}

/* ---------- the stage ---------- */
// The same tone curve the pictures were developed with, so swapping one for the other doesn't show.
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/, 'vec3 CustomToneMapping( vec3 color ) { return clamp( ( color * ( 2.51 * color + .03 ) ) / ( color * ( 2.43 * color + .59 ) + .14 ), 0., 1. ); }');
const canvas = document.createElement('canvas'), over = document.createElement('canvas'), overCtx = over.getContext('2d');
canvas.className = 'gl'; over.className = 'gl gl-front'; canvas.ariaHidden = over.ariaHidden = 'true';
const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
R.setClearColor(0, 0); R.toneMapping = T.CustomToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; host?.classList.remove('real'); });

function envMap() {
  const s = new T.Scene(), add = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(30, 32, 16), new T.MeshBasicMaterial({ color: col('#27365f').multiplyScalar(.7), side: 1 })));
  const fl = new T.Mesh(new T.CircleGeometry(29, 32), new T.MeshBasicMaterial({ color: col('#a9b8dd').multiplyScalar(.45) })); fl.rotation.x = -Math.PI / 2; fl.position.y = -6; s.add(fl);
  add(-9, 9, 11, 8, 6, '#ffe2b8', 9); add(12, 5, 8, 3, 8, '#a9c4ff', 3); add(0, 16, 0, 9, 9, '#dfe8ff', 2.2); add(3, 1, 16, 7, 1.5, '#ffd9a0', 2);
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, b = new T.Mesh(new T.SphereGeometry(rr(.12, .3)), new T.MeshBasicMaterial({ color: col(['#ffc46b', '#ffc46b', '#ff6a4d', '#7fb2ff'][i % 4]).multiplyScalar(14) })); b.position.set(Math.cos(a) * 12, rr(-3, 9), Math.sin(a) * 12); s.add(b); }
  return new T.PMREMGenerator(R).fromScene(s, .01).texture;
}
const scene = new T.Scene(); scene.environment = envMap();
const key = new T.DirectionalLight('#ffc98a', 4.2); key.position.set(-6, 9.3, 9); key.target.position.set(0, 1.3, 0); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: .1, far: 30 }); key.shadow.bias = -.0008; key.shadow.normalBias = .02; key.shadow.radius = 5;
const inner = new T.PointLight('#ffd27a', 0, 6, 1.4);
scene.add(key, key.target, new T.HemisphereLight('#b7a4ff', '#000', 1.1), inner);
// The pictures' camera, but seeing further around, and most of all upwards, so a flying lid has room.
const cam = new T.PerspectiveCamera(17, 1, .1, 60), tilt = .23;
cam.position.set(0, 1.3 + Math.sin(tilt) * 12.4, Math.cos(tilt) * 12.4); cam.lookAt(0, 1.3, 0); cam.setViewOffset(2, 2, -1, -2.2, 4, 5.2);

const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const GLOW = { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }; // only ever adds light, never covers the page behind
const light = o => new T.MeshBasicMaterial({ ...GLOW, depthWrite: false, toneMapped: false, side: 2, opacity: 0, ...o });
const beam = new T.Mesh(new T.PlaneGeometry(6, 4.8), light({ color: '#ffe0a0', map: paint(256, 256, x => { // a soft shaft of light, widening upwards
  const im = x.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let k = 0; k < 256; k++) { const up = 1 - y / 255, half = .15 + .3 * up, d = Math.abs(k / 255 - .5) / half, v = Math.max(0, 1 - d * d) ** 1.4 * (1 - up) ** 1.1 * (.82 + .18 * Math.cos(d * 14 * Math.sign(k - 128) + up * 2)) * Math.min(1, up * 14), n = (y * 256 + k) * 4; im.data[n] = 255 * v; im.data[n + 1] = 235 * v; im.data[n + 2] = 190 * v; im.data[n + 3] = 255; } x.putImageData(im, 0, 0); }) }));
const core = new T.Mesh(new T.PlaneGeometry(1, 1), light({ color: '#ffd98a', map: paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 84); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#c08a3c'); g.addColorStop(1, '#2a1404'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); core.rotation.x = -Math.PI / 2;
const shade = new T.Mesh(new T.PlaneGeometry(4.4, 4.4), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(12,2,4,.85)'); g.addColorStop(.5, 'rgba(12,2,4,.5)'); g.addColorStop(1, 'rgba(12,2,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); shade.rotation.x = -Math.PI / 2; shade.position.y = -.03;
const N = 70, sparkPos = new Float32Array(N * 3), sparkVel = new Float32Array(N * 3), sparks = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: .34, ...GLOW, depthWrite: false, toneMapped: false, vertexColors: true, opacity: 0,
  map: paint(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,230,170,.7)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 30, a = i * Math.PI / 4; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); }) }));
sparks.geometry.setAttribute('position', new T.BufferAttribute(sparkPos, 3)); sparks.frustumCulled = false;
sparks.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => [[1, .85, .5], [1, 1, 1], [1, .6, .4], [.6, .85, 1]][i % 4]).flat()), 3));

// squash > (turn > box, light) + (lid's place and lean > turn > lid)
const squash = new T.Group(), turn = new T.Group(), lean = new T.Group(), lidTurn = new T.Group();
squash.add(turn, lean, beam); lean.add(lidTurn); scene.add(squash, shade, sparks); turn.add(core);
let host = null, G = null, shown = -1, pose;
const rest = () => ({ spin: 0, y: 0, x: 0, roll: 0, pitch: 0, sq: 1, lx: 0, ly: 0, lz: 0, lr: 0, lp: 0, ls: 0, glow: 0, beam: 0, shade: 0, spark: 0, split: false, lid: true });
function clear() { if (!G) return; for (const g of [G.front, G.back, G.lid]) { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); } G = null; shown = -1; }
function build(i) {
  if (shown === i) return; clear(); G = gift(GIFTS[i]); shown = i;
  turn.add(G.back, G.front); lidTurn.add(G.lid); G.lid.position.y = -G.h;
  core.scale.set(G.w - .16, G.d - .16, 1); core.position.y = G.h - .42; beam.position.y = G.h + 2.15;
}

let scale = Math.min(devicePixelRatio || 1, 1.6), px = 0;
function size() { const n = Math.round(host.offsetWidth * 2 * scale); if (!n || n === px) return; px = n; R.setSize(n, Math.round(n * 1.3), false); over.width = canvas.width; over.height = canvas.height; }
function draw() {
  if (!G || lost) return;
  const p = pose, yaw = G.yaw + p.spin, wide = 1 + (1 - p.sq) * .55;
  squash.position.set(p.x, p.y, 0); squash.scale.set(wide, p.sq, wide); squash.rotation.set(p.pitch, 0, p.roll);
  turn.rotation.y = yaw; lean.position.set(p.lx, G.h + p.ly, p.lz); lean.rotation.set(p.lp, 0, p.lr); lidTurn.rotation.y = yaw + p.ls; lean.visible = p.lid;
  core.material.opacity = Math.min(1, p.glow); inner.intensity = p.glow * 9; inner.position.set(p.x, p.y + G.h + .3, 0); beam.material.opacity = p.beam; beam.visible = p.beam > .003;
  shade.material.opacity = p.shade / (1 + Math.max(0, p.y) * 1.6); shade.scale.setScalar(1 + Math.max(0, p.y) * .25); sparks.material.opacity = p.spark; sparks.visible = p.spark > .003;
  if (p.split) { // the question's window stands inside the box: draw its near walls again, in front of the window
    G.back.visible = lean.visible = core.visible = beam.visible = shade.visible = false; R.render(scene, cam);
    overCtx.clearRect(0, 0, over.width, over.height); overCtx.drawImage(canvas, 0, 0); G.back.visible = core.visible = shade.visible = true; lean.visible = p.lid; beam.visible = p.beam > .003;
  }
  over.style.visibility = p.split ? 'visible' : 'hidden';
  R.render(scene, cam);
}

/* ---------- movement ---------- */
const jobs = new Set(); let running = false, last = 0, slow = 0, idle = null;
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  slow = dt > .024 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14 && scale > .9) { scale *= .8; slow = 0; size(); } // a struggling phone gets a slightly softer picture instead of a jerky one
  for (const j of [...jobs]) { j.t = Math.min(1, j.t + dt * 1000 / j.ms); j.fn(j.ease(j.t), j.t, dt); if (j.t === 1) { jobs.delete(j); j.done(); } }
  idle?.(dt, t); draw();
  if (jobs.size || idle) requestAnimationFrame(loop); else running = false;
}
function go() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
const lin = x => x, out3 = x => 1 - (1 - x) ** 3, in3 = x => x ** 3, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const tween = (ms, fn, ease = lin) => new Promise(done => { jobs.add({ t: 0, ms, fn, ease, done }); go(); });
const to = (ms, goal, ease = out3) => { let from; return tween(ms, k => { from ??= Object.fromEntries(Object.keys(goal).map(n => [n, pose[n]])); for (const n in goal) pose[n] = from[n] + (goal[n] - from[n]) * k; }, ease); };
const pause = ms => tween(ms, () => {});
export const cue = { on: null }; // app.js listens here and plays the matching sound
const thud = (deep = .16) => (deep > .08 && cue.on?.('thud', deep), tween)(620, k => { pose.sq = 1 - deep * Math.exp(-5 * k) * Math.cos(k * 17); }).then(() => { pose.sq = 1; });
function burstSparks() {
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = Math.random() * .5, s = .8 + Math.random() * 2.6; sparkPos.set([Math.cos(a) * r + pose.x, G.h + pose.y, Math.sin(a) * r], i * 3); sparkVel.set([Math.cos(a) * s, 3.2 + Math.random() * 4.6, Math.sin(a) * s], i * 3); }
  return tween(1300, (_, t, dt) => { for (let i = 0; i < N * 3; i++) { if (i % 3 === 1) sparkVel[i] -= 6.5 * dt; sparkPos[i] += sparkVel[i] * dt; } sparks.geometry.attributes.position.needsUpdate = true; pose.spark = t < .5 ? 1 : 2 - t * 2; });
}
// It rattles harder and harder, light leaking from under the lid, then the lid goes.
async function windUp(ms, base = 0) {
  cue.on?.('shake', ms);
  await tween(ms, (_, t) => {
    const f = t * t, w = t * ms / 1000;
    pose.roll = Math.sin(w * 31) * (.02 + .1 * f); pose.x = Math.sin(w * 43) * .05 * f; pose.y = base + Math.abs(Math.sin(w * 15)) * .12 * f; pose.pitch = Math.sin(w * 24) * .04 * f;
    pose.ly = Math.abs(Math.sin(w * 22)) * .13 * f; pose.lr = Math.sin(w * 27) * .06 * f; pose.glow = f * 1.1; pose.sq = 1 + .05 * f;
  });
  await to(130, { sq: .8, ly: -.03, lr: 0, roll: 0, x: 0, y: base, pitch: 0 }, out3); // one last crouch
}
function blast() {
  cue.on?.('pop');
  burstSparks(); to(160, { glow: 2.2, beam: .95 }, out3); to(220, { sq: 1.12 }, out3).then(() => to(420, { sq: 1 }, io));
  return to(760, { ly: 6.2, lx: 1.5, lz: 1.2, lr: -2.6, lp: 1.9, ls: 2.4 }, x => 1 - (1 - x) ** 2);
}

/* ---------- what app.js calls ---------- */
export async function prepare(i) { build(i); pose = rest(); if (!px) { R.setSize(64, 64, false); } await R.compileAsync(scene, cam); draw(); return !lost; }
export function mount(el, i, { shade = 0 } = {}) {
  if (lost) return false;
  jobs.forEach(j => j.done()); jobs.clear(); idle = null; build(i); pose = rest(); pose.shade = shade; host = el; el.classList.add('real');
  el.querySelector('.back,.c-back').before(canvas); el.querySelector('.front,.c-front').after(over); size(); draw(); return true;
}
export function unmount() { jobs.forEach(j => j.done()); jobs.clear(); idle = null; host?.classList.remove('real'); canvas.remove(); over.remove(); host = null; clear(); }
// Out of the pile: a crouch, a full turn on the way, a soft landing.
export async function fly(ms) {
  pause(90).then(() => to(ms - 90, { spin: Math.PI * 2 }, x => 1 - (1 - x) ** 2.6));
  tween(ms, t => { pose.roll = Math.sin(t * Math.PI) * .16; pose.pitch = Math.sin(t * Math.PI) * -.12; pose.sq = 1 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * .05; });
  await pause(ms); pose.spin = 0; thud(.13);
}
// The lid pops, swings over and leans behind; the question's window comes up from inside.
export async function lift() {
  cue.on?.('lid'); pose.split = true; pose.sq = 1; to(500, { glow: .5 });
  await to(430, { lx: -.55, ly: 1.35, lr: .23 }, out3); pose.sq = 1;
  await to(560, { lx: -1.15, ly: -.33, lz: -1.25, lr: .6 }, io); thud(.03);
}
// The right answer: the lid slams back on, it shakes, and bursts.
export async function burst(onSlam, onBlast) {
  await pause(230);
  await to(260, { lx: -.4, ly: 1.2, lz: 0, lr: .15 }, out3); await to(150, { lx: 0, ly: 0, lr: 0, glow: 0 }, in3);
  pose.split = false; onSlam?.(); thud(.15); await pause(260);
  await windUp(880); onBlast?.(); blast(); await pause(480);
}
// The second present falls in, bounces, then turns slowly until it's opened. It can be spun by hand.
export async function drop(ms = 780) {
  pose.y = 5.4; pose.spin = -Math.PI * 1.5; pose.roll = .25;
  to(ms + 260, { spin: 0 }, out3); to(ms, { roll: 0 }, out3); await to(ms, { y: 0 }, x => x * x);
  thud(.2); await tween(330, t => { pose.y = Math.sin(t * Math.PI) * .42; }); thud(.1);
  await pause(180);
}
export function rock(el) { // turning by itself, and by hand
  let v = 0, held = null, moved = 0, still = 0;
  const down = e => { held = e.clientX; moved = 0; v = 0; try { el.setPointerCapture(e.pointerId); } catch { /* already gone */ } };
  const move = e => { if (held === null) return; const d = e.clientX - held; held = e.clientX; moved += Math.abs(d); pose.spin += d * .012; v = d * .012 * 60; };
  const up = () => { held = null; still = .9; };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  let t = 0;
  idle = dt => { t += dt; pose.y = .13 + Math.sin(t * 2) * .09; if (held !== null) return; v *= Math.exp(-2.4 * dt); still = Math.max(0, still - dt); pose.spin += (v + (still ? 0 : .5)) * dt; };
  go();
  return { dragged: () => moved > 10, stop() { idle = null; el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); } };
}
export async function open(onBlast) {
  pose.spin %= Math.PI * 2; if (pose.spin > Math.PI) pose.spin -= Math.PI * 2; if (pose.spin < -Math.PI) pose.spin += Math.PI * 2;
  to(500, { spin: 0 }, io); await to(180, { y: 0 }, in3); thud(.1);
  await windUp(980); onBlast?.(); blast(); to(900, { shade: 0 }); await pause(520);
}
export async function sink() { await to(330, { y: -4.6, sq: .8, glow: 0, beam: 0 }, in3); }
export const stats = () => ({ scale, px, calls: R.info.render.calls, triangles: R.info.render.triangles, lost });
export const look = p => { pose = { ...rest(), ...p }; draw(); };
addEventListener('resize', () => { if (host) { size(); draw(); } });
