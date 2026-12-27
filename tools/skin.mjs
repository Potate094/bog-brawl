// Iecep monstru ķermeņus: vienkāršās formas no models.js saplūst vienā gludā ādā (attāluma lauks + "surface nets"),
// katrai virsotnei krāsa, ēnojums (AO) un nobīde uz otru gājiena pozu. Palaiž: node tools/skin.mjs -> skins.js
import { Worker, isMainThread, workerData, parentPort } from 'worker_threads'; import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const box = { console, Math, Float32Array, Uint8Array, performance }; box.window = box; box.self = box; vm.createContext(box); vm.runInContext(read('three.min.js'), box);
const M = vm.runInContext(read('models.js').replace('const FOE_GEO = {', 'const FOE_SRC = {').replace(/const FOE_GEO = foeGeo.*\n/, '') + '\n;({FOE_SRC,GLOW,SPH,SP2,SPL,CYL,CY6,CON,BOX,CONF,DISC,THREE})', box), BOSS = vm.runInContext('window.BGRAB = {};' + read('bosses.js').replace('const cache = {}, geo = (k, parts) =>', 'const cache = {}, geo = (k, parts) => (window.BGRAB[k] = parts, new THREE.BufferGeometry()) || ') + ';BOSS', box), { THREE } = M;
const { min, max, abs, exp, log, sqrt, hypot, floor, sin, cos, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// formas atpazīst pēc to parametriem: lode, stienis (arī smailināts), konuss, kaste
const kind = g => { if (g.kd) return g.kd; const q = g.parameters || {}; let k = 'x'; if (g.type === 'SphereGeometry' && !(q.phiLength < 6) && !(q.thetaLength < 3)) k = 'o'; else if (g.type === 'BoxGeometry') k = 'b'; else if (g.type === 'CylinderGeometry' && !q.openEnded && q.height === 1 && g !== M.DISC) k = q.radiusTop ? 'r' : 'c'; return g.kd = k; };
const ROUND = { has: g => kind(g) === 'o' }, ROD = { has: g => kind(g) === 'r' };
const CONE = { has: g => kind(g) === 'c' };
const only = isMainThread ? null : workerData;
/* ---- troksnis ---- */
const hs = (x, y, z) => { const n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
const vn = (x, y, z) => { const a = floor(x), b = floor(y), c = floor(z), s = t => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), w = s(z - c), L = (p, q, t) => p + (q - p) * t, g = (i, j, k) => hs(a + i, b + j, c + k); return L(L(L(g(0, 0, 0), g(1, 0, 0), u), L(g(0, 1, 0), g(1, 1, 0), u), v), L(L(g(0, 0, 1), g(1, 0, 1), u), L(g(0, 1, 1), g(1, 1, 1), u), v), w); };
/* ---- dabiskākas krāsas ---- */
const nat = hex => { const c = new THREE.Color(hex), q = {}; c.getHSL(q); const s = q.s * (q.l > .8 ? .55 : .6), l = q.l > .5 ? .5 + (q.l - .5) * .72 : q.l * .95; c.setHSL(q.h, s, l); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
const metal = hex => { const c = new THREE.Color(hex), q = {}; c.getHSL(q); return q.s < .22 && q.l > .55 && q.h > .5 && q.h < .72; };
function prep(list) {
  return list.map(([geo, color, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]]) => { const o = new THREE.Object3D(); o.position.set(...p); o.rotation.set(...r); o.updateMatrix(); const R = o.matrix.clone(), I = R.clone().invert(), S = s.length ? s : [s, s, s]; o.scale.set(...S); o.updateMatrix(); return { geo, color, S, R, I: I.elements, M: o.matrix.clone() }; });
}
function field(P) { // attālums līdz vienai formai tās pašas telpā
  const { I: e, S, geo } = P, [a, b, c] = S.map(abs), rod = ROD.has(geo), con = CONE.has(geo), bx = kind(geo) === 'b', tp = rod ? geo.parameters.radiusTop : 1, thin = tp === 1 && geo.parameters.radiusBottom === 1, m = min(a, b, c);
  return (x, y, z) => {
    const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
    if (rod || con) { const t = clamp(Y / b + .5, 0, 1), q = hypot(X * a / a, Z * a / c), k = con ? a * (1 - t) + .012 : (thin ? a * (1.1 - .16 * t + .12 * sin(t * PI)) : a * (geo.parameters.radiusBottom + (tp - geo.parameters.radiusBottom) * t)); return hypot(q, max(0, abs(Y) - b / 2)) - k; }
    if (bx) { const r = m * .46, u = max(0, abs(X) - a / 2 + r), v = max(0, abs(Y) - b / 2 + r), w = max(0, abs(Z) - c / 2 + r); return hypot(u, v, w) - r + min(0, max(abs(X) - a / 2, abs(Y) - b / 2, abs(Z) - c / 2) + r); }
    const k0 = hypot(X / a, Y / b, Z / c), k1 = hypot(X / a / a, Y / b / b, Z / c / c); return k1 < 1e-6 ? -m : k0 * (k0 - 1) / k1;
  };
}
const minR = P => { const [a, b, c] = P.S.map(abs); return ROD.has(P.geo) ? min(a, c) * min(P.geo.parameters.radiusTop, P.geo.parameters.radiusBottom) : ROD.has(P.geo) || CONE.has(P.geo) ? min(a, c) : kind(P.geo) === 'b' ? min(a, b, c) / 2 : min(a, b, c); };
const FUR = new Set(['lion', 'wolf', 'minotaur', 'boar', 'cerberus', 'griffin', 'sphinx', 'satyr', 'harpy', 'goose', 'stymph', 'cyclops', 'demon', 'gremlin']);
const EYE = .85, STONE = new Set(['golem', 'magma', 'statue', 'titan', 'cronus']);
const CRISP = new Set(['mummy', 'titan']);
function skin(name, A, B, h) {
  const can = P => ROUND.has(P.geo) || ROD.has(P.geo) || CONE.has(P.geo) || kind(P.geo) === 'b' && !CRISP.has(name), soft = A.map(P => can(P) && !M.GLOW[P.color] && !metal(P.color) && P.color !== '#1c0d18' && P.color !== '#2a0d18' && minR(P) > h * (CONE.has(P.geo) ? 1.2 : kind(P.geo) === 'b' ? .42 : .95)), S = A.map((_, i) => i).filter(i => soft[i]);
  if (A !== B) for (const P of [...A, ...B]) if (M.GLOW[P.color] && ROUND.has(P.geo) && max(...P.S.map(abs)) < .2 && P.S[2] < P.S[0] * 1.3) { P.M.scale(new THREE.Vector3(.72, .66, .9)); P.dim = .45; }
  const F = A.map(P => can(P) ? field(P) : null), K = .034, col = A.map(P => nat(P.color)), inv = A.map(P => P.M.clone().invert()), T = B.map((P, i) => P.M.clone().multiply(inv[i]).elements);
  const D = (x, y, z) => { let s = 0; for (const i of S) { const d = F[i](x, y, z); if (d < .3) s += exp(-d / K); } return s < 1e-9 ? .5 : -K * log(s); };
  const fur = FUR.has(name), amp = STONE.has(name) ? .02 : .009, f = (x, y, z) => { const d = D(x, y, z); return abs(d) < .12 ? d + (vn(x * 7 + 9, y * 7, z * 7) - .5) * amp * 2 + (fur ? (vn(x * 30, y * 9 - z * 7, z * 13 + y * 5) - .5) * .026 : (vn(x * 17, y * 17 + 5, z * 17) - .5) * amp) : d; };
  const pos = [], del = [], rgb = [], glo = [], idx = [];
  const tint = (p, n, c, hard) => { let ao = 1; for (let i = 1; i < 6; i++) { const q = i * .055; ao -= max(0, q - D(p[0] + n[0] * q, p[1] + n[1] * q, p[2] + n[2] * q)) * 1.9 / 2 ** (i * .55); } ao = clamp(ao, hard ? .45 : .22, 1) * (.7 + .3 * min(1, max(0, p[1]) / .5)); const m = (.86 + .28 * vn(p[0] * 9, p[1] * 9, p[2] * 9)) * (fur ? .74 + .5 * vn(p[0] * 34, p[1] * 11 - p[2] * 8, p[2] * 15 + p[1] * 6) : .9 + .2 * vn(p[0] * 31, p[1] * 31, p[2] * 31)), b = 1 - n[1] * .13; return c.map((v, i) => v * ao * m * b * (1 - (1 - ao) * [.0, .12, .16][i])); };
  const move = p => { let s = 0; const o = [0, 0, 0]; for (let i = 0; i < A.length; i++) if (soft[i]) { const w = exp(-max(0, F[i](...p)) / .03) + 1e-9, t = T[i]; s += w; for (let j = 0; j < 3; j++) o[j] += w * (t[j] * p[0] + t[4 + j] * p[1] + t[8 + j] * p[2] + t[12 + j]); } return o.map((v, j) => v / s - p[j]); };
  if (S.length) { // surface nets
    const b = new THREE.Box3(); for (const i of S) { const g = A[i].geo.clone().applyMatrix4(A[i].M); g.computeBoundingBox(); b.union(g.boundingBox); } b.expandByScalar(h * 2.5 + .03); const n = ['x', 'y', 'z'].map(k => Math.ceil((b.max[k] - b.min[k]) / h) + 1), V = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => i + n[0] * (j + n[1] * k), W = (i, j, k) => [b.min.x + i * h, b.min.y + j * h, b.min.z + k * h];
    for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) V[at(i, j, k)] = f(...W(i, j, k)); const id = new Int32Array(V.length).fill(-1);
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
      let c = 0, x = 0, y = 0, z = 0; const v = (a, q, r) => V[at(i + a, j + q, k + r)], E = (a, q, r, A2, Q, R2) => { const s = v(a, q, r), t = v(A2, Q, R2); if (s < 0 === t < 0) return; const u = s / (s - t); c++; x += a + (A2 - a) * u; y += q + (Q - q) * u; z += r + (R2 - r) * u; };
      for (const [a, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { E(0, a, q, 1, a, q); E(a, 0, q, a, 1, q); E(a, q, 0, a, q, 1); } if (!c) continue;
      let p = [b.min.x + (i + x / c) * h, b.min.y + (j + y / c) * h, b.min.z + (k + z / c) * h]; const e = h * .3; let N = [0, 0, 0]; for (let it = 0; it < 2; it++) { const d = f(...p); N = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]; const l = hypot(...N) || 1; N = N.map(v => v / l); p = p.map((v, q) => v - N[q] * clamp(d, -h * .4, h * .4)); }
      id[at(i, j, k)] = pos.length / 3; pos.push(...p); del.push(...move(p)); glo.push(0);
      let s = 0; const cc = [0, 0, 0]; for (const q of S) { const w = exp(-F[q](...p) / .014); if (!isFinite(w)) continue; s += w; for (let r = 0; r < 3; r++) cc[r] += col[q][r] * w; } rgb.push(...tint(p, N, cc.map(v => v / s)));
    }
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const s = V[at(i, j, k)] < 0; const Q = (o, a, q, c, d) => { if (s === o < 0) return; const v = [a, q, c, d]; if (v.some(t => t < 0)) return; if (s) idx.push(a, q, c, a, c, d); else idx.push(a, c, q, a, d, c); };
      Q(V[at(i + 1, j, k)], id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]); Q(V[at(i, j + 1, k)], id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]); Q(V[at(i, j, k + 1)], id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]); }
  }
  const ns = pos.length / 3;
  A.forEach((P, i) => { if (soft[i]) return; let g = P.geo; const g0 = g.index ? g.toNonIndexed() : g.clone(); g0.applyMatrix4(P.M); if (g.flat) g0.computeVertexNormals(); const p = g0.attributes.position, nn = g0.attributes.normal, gl = M.GLOW[P.color] ? P.dim ? -1 : M.GLOW[P.color] : 0, t = T[i], c = gl ? (q => { const u = new THREE.Color(q).convertSRGBToLinear(); return [u.r, u.g, u.b]; })(P.color) : col[i], m = new Map();
    for (let j = 0; j < p.count; j++) { const v = [p.getX(j), p.getY(j), p.getZ(j)], N = [nn.getX(j), nn.getY(j), nn.getZ(j)], key = [...v, ...N].map(q => Math.round(q * 400)).join(); let k = m.get(key); if (k === undefined) { m.set(key, k = pos.length / 3); pos.push(...v); for (let q = 0; q < 3; q++) del.push(t[q] * v[0] + t[4 + q] * v[1] + t[8 + q] * v[2] + t[12 + q] - v[q]); rgb.push(...(gl ? c : tint(v, N, c, 1))); glo.push(gl < 0 ? EYE : gl); } idx.push(k); } });
  return { pos, del, rgb, glo, idx, ns };
}
/* ---- pakošana ---- */
const GL = [...new Set([...Object.values(M.GLOW), EYE])]; let out = {}, tot = 0;
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
if (isMainThread) { // darbu sadala četriem
  const all = [...Object.keys(M.FOE_SRC), ...Object.keys(BOSS.DEF).map(k => '@' + k)], want = process.argv[2] && process.argv[2].split(','); let old = {}; if (want) old = vm.runInNewContext(read('skins.js') + ';SKINS');
  const parts = await Promise.all([0, 1, 2, 3].map(i => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: (want || all).filter((_, j) => j % 4 === i) }); w.on('message', ok); w.on('error', no); })));
  const got = Object.assign({}, ...parts); for (const k of [...Object.keys(old), ...Object.keys(got)].sort()) out[k] = got[k] || old[k];
}
const pack = g => {
  const n = g.pos.length / 3, sp = max(...g.pos.map(abs)), sd = max(1e-6, ...g.del.map(abs)), i16 = Int16Array.from(g.pos, v => Math.round(v / sp * 32767)), i8 = Int8Array.from(g.del, v => Math.round(v / sd * 127)), u8 = Uint8Array.from(g.rgb, v => Math.round(sqrt(clamp(v, 0, 1)) * 255)), gl = Uint8Array.from(g.glo, v => v ? GL.indexOf(v) + 1 : 0), ix = Uint16Array.from(g.idx);
  tot += n; if (n > 65535) throw Error('liels'); return [n, +sp.toFixed(5), +sd.toFixed(5), b64(i16), b64(i8), b64(u8), b64(gl), b64(ix)]; };
for (const k in M.FOE_SRC) { if (!only || !only.includes(k)) continue; const [a, b] = M.FOE_SRC[k].parts; if (a.length !== b.length) throw Error(k + ' pozas atšķiras'); const A = prep(a), B = prep(b); out[k] = [1650, 420].map((want, lod) => {
  let h = lod ? .085 : .05, g; for (let i = 0; i < 4; i++) { g = skin(k, A, B, h); const q = g.ns / want; if (!g.ns || abs(q - 1) < .12) break; h = clamp(h * sqrt(q), .017, .16); }
  const q = pack(g); console.log(k, lod, 'v', q[0], 'āda', g.ns, 'tri', g.idx.length / 3, 'h', h.toFixed(3)); return q; }); }
/* bosi: katrai locītavai sava daļa, bez otrās pozas */
const mat = {}; for (const k in BOSS.DEF) if (only && only.includes('@' + k)) BOSS.DEF[k](mat);
let bt = 0; for (const k in box.BGRAB) { const A = prep(box.BGRAB[k]), kindName = Object.keys(BOSS.DEF).find(q => k.startsWith(q)); let h = .08, g = skin(kindName, A, A, h); if (g.ns > 750) g = skin(kindName, A, A, h * sqrt(g.ns / 750)); if (!g.pos.length) continue; const q = pack(g); q[4] = 0; out['@' + k] = q; bt += q[0]; } console.log('bosi', bt);
if (!isMainThread) parentPort.postMessage(out); else fs.writeFileSync(path.join(root, 'skins.js'), `// Izveido tools/skin.mjs: monstru ķermeņi (nemaini ar roku)\nconst SKIN_GLOW=${JSON.stringify(GL)};\nconst SKINS=${JSON.stringify(out)};\n`);
