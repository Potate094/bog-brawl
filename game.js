{
const $ = id => document.getElementById(id), { sin, cos, PI, hypot, min, max, floor, atan2, sqrt, exp, abs, ceil } = Math;
let rng = Math.random; const random = () => rng(), seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = (a, b) => a + random() * (b - a), pick = a => a[floor(random() * a.length)], clamp = (v, a, b) => min(b, max(a, v));
const PC = !matchMedia('(pointer:coarse)').matches, DESK = /Electron/.test(navigator.userAgent); // dators; datora lietotne
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = 240;                                   // pasaules rādiuss

/* ---------- saglabāšana ---------- */
let save = { gold: 0, own: [], hero: 0, hid: 'raider', shop: {}, gems: 0, ws: 2, bs: 2, a: {}, n: {}, m: {}, wh: {}, best: 0, wins: 0, mute: 0 };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('senu-dumpis') || '{}')); } catch (e) {}
for (const h of HEROES) if (!h.cost && !save.own.includes(h.id)) save.own.push(h.id);
{ // vecie varoņi pārtop jaunajos: iegādātais, rekordi un uzvaras paliek
  const O = RENAMED; save.own = [...new Set(save.own.map(k => O[k] || k))]; save.hid = O[save.hid] || save.hid; for (const k in O) { if (save.wh[k]) { save.wh[O[k]] = 1; delete save.wh[k]; } if (save.m['as_' + k]) { save.m['as_' + O[k]] = max(save.m['as_' + O[k]] || 0, save.m['as_' + k]); delete save.m['as_' + k]; } } if (save.top && O[save.top.h]) save.top.h = O[save.top.h];
  if (!save.pr) { const o = save.m.tw ? 3 : 0; save.pr = [o, 0, 0]; save.open = [0]; save.tier = o ? 2 : 0; if (o) save.m.w0 = 3; delete save.m.tw; } // agrākie uzvarētāji Zemi jau izgājuši
  if (!save.buy) { save.buy = []; if (save.n.runs || save.n.ends || save.best) save.buy.push('w_broom', 'w_nut'); for (const t in OLD) for (const k in OLD[t]) if (save.a[OLD[t][k]]) save.buy.push(t + '_' + k); }
}
save.hero = max(0, HEROES.findIndex(h => h.id === save.hid)); // varoni glabā pēc id, ne kārtas numura
if (!HEROES[save.hero] || !save.own.includes(HEROES[save.hero].id)) save.hero = 0; // drošībai, ja saglabātais varonis nav atrasts
if (save.wins && !save.m.tw) save.m.tw = 1;
if (save.best && !save.m.t) { save.m.t = save.best; save.n.wins = save.wins; save.n.ends = 1; } // vecais rekords skaitās sasniegumos
const count = (k, v = 1) => save.n[k] = (save.n[k] || 0) + v, top1 = (k, v) => { if (v > (save.m[k] || 0)) save.m[k] = v; };
const free = i => save.open.includes(TIERS[i].w) && i % 3 <= (save.pr[TIERS[i].w] || 0), tier = () => CO.run ? CO.tier : free(save.tier || 0) ? save.tier || 0 : 0;
const opened = (t, k) => t === 'h' ? save.own.includes(k) : START[t].includes(k) || save.buy.includes(t + '_' + k), price = (t, k) => t === 'h' ? HEROES.find(h => h.id === k).cost : PRICE[t][k], forSale = (t, k) => !opened(t, k) && ACH.some(a => a[t] === k && save.a[a.id]), got = a => floor(a.c ? save.n[a.c] || 0 : save.m[a.m] || 0);
// uzdevums tikai ieliek lietu veikalā; pēc tam to pērk par dimantiem
const sale = () => ({ h: HEROES.filter(h => forSale('h', h.id)).length, w: Object.keys(WEAPONS).filter(k => forSale('w', k)).length, b: Object.keys(PASSIVES).filter(k => forSale('b', k)).length });
function buyIt(t, k) { const c = price(t, k); if (!forSale(t, k) || save.gems < c) { sfx('deny'); return false; } save.gems -= c; t === 'h' ? save.own.push(k) : save.buy.push(t + '_' + k); G = null; medals(); store(); sfx('chest'); return true; }
if (!save.aa) { save.aa = 1; save.look = 1; } // gludas malas tagad ir parastais izskats
save.tut = save.tut || {}; save.eggs = save.eggs || {}; // redzētās pamācības un atrastās pūces
const kind = a => a.h ? 'h' : a.w ? 'w' : a.b ? 'b' : '';
const dias = n => `${n} diamond${n === 1 ? '' : 's'}`;
const BOOK = k => ICON['bk_' + k];
const prize = a => a.h ? [face(HEROES.findIndex(h => h.id === a.h)), HEROES.find(h => h.id === a.h).n, '#8a4a20'] : a.w ? [ICON[a.w], `Weapon: ${WEAPONS[a.w].n}`, '#1f7f78'] : a.b ? [BOOK(a.b), PASSIVES[a.b].b, '#5b3f9a'] : a.g ? [ICON.dia, dias(a.g), '#2c5a9a'] : [ICON.silver, `${a.z} silver`, '#6a7486'];
/* sasniegumi: pārbauda ik pēc brīža; balva uzreiz */
function medals() {
  top1('own', save.own.length); if (G) { top1('as_' + G.id, G.t); top1('lvl', G.lvl); top1('t', G.t); top1('rk', G.kills); top1('rp', G.broke); top1('rg', G.sum); top1('rc', G.opened); top1('clean', G.hitT || G.t); for (const w of G.arms) top1('wl', w.lvl); }
  let any = 0; for (const a of ACH) if (!save.a[a.id] && got(a) >= a.t) { any = 1; save.a[a.id] = 1; save.gems += a.g || 0; save.gold += a.z || 0; const q = prize(a); if (G && mode !== 'menu') { G.got.push(a); toast(q[0], q[2], 'Quest done: ' + a.n, kind(a) && !opened(kind(a), a[kind(a)]) ? `For sale: ${q[1]}, ${dias(price(kind(a), a[kind(a)]))}` : `Reward: ${q[1]}`, 1); } } if (any) store();
}
const store = () => { save.hid = HEROES[save.hero].id; try { localStorage.setItem('senu-dumpis', JSON.stringify(save)); } catch (e) {} };

/* ---------- skaņa (audio.js) ---------- */
const sfx = SND.play, sfx_ = (n, g) => { sfx(n, g); if (CO.echo) CO.ev(['x', n]); }, vol = () => { SND.opt.mute = save.mute; SND.opt.music = save.nomus ? 0 : 1; }; vol();
const audio = () => { vol(); SND.start(() => ({ w: WD, film: mode === 'cine' ? (cine.end ? 10 : 0) + cine.i + 1 : 0, fn: cine.n, gate: !!(G && G.idol && G.idol.st === 2 && mode === 'play'), menu: mode === 'menu' || mode === 'cine', on: mode === 'play', fresh: G && G.t < 1, i: G ? clamp(G.t / 300 + (G.wave > 0 ? .4 : 0), 0, 1) : 0, b: !!(G && G.boss) })); };

/* ---------- aina ---------- */
const gl = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' });
let ratio = min(devicePixelRatio || 1, 2); gl.setPixelRatio(ratio);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .3, 400);
GFX.init(gl, scene); cam.layers.enable(1);           // 1. slānis: viss, kas neatspīd ūdenī
// atsevišķi materiāli: three.js r128 nedrīkst dalīt vienu starp instancēm ar krāsu un bez tās
const mat = GFX.pbr({ key: 'h', bump: .016, scale: .9, rough: .7, glow: .07, rim: [.5, .8, 1], met: 1, skinned: 1 }), matI = GFX.pbr({ key: 'i', bump: .06, scale: .55, rough: .5 }), matT = GFX.pbr({ key: 't', bump: .1, scale: .35, rough: .8, tree: 1 });
const matGold = GFX.pbr({ key: 'g', metal: 1, rough: .25, bump: .01, glow: .25 }), matGem = GFX.pbr({ key: 'm', rough: .12, bump: 0, glow: 1.5 });

let WD = 0, ST = 0, MP = MAPS.list[0]; // pasaule: 0 Zeme, 1 Debesis, 2 Elle
// taka: divi līkloči cauri vidum un loks apkārt; atgriež attālumu līdz takas vidum
function path(x, z) { const a = WD * 2.1 + ST * 1.3, d = hypot(x, z), t = atan2(z, x); return min(abs(x - (sin(z * .055 + a) - sin(a)) * 13) * .9, abs(z - (sin(x * .05 + 1 + a) - sin(1 + a)) * 12) * .9, abs(d - 60 - sin(t * 3 + a) * 5), abs(d - 116 - sin(t * 4 + a * 2) * 7), abs(d - 182 - sin(t * 5 + a) * 9)); }
function H(x, z) {
  const d = hypot(x, z); let h = MP.h(x, z), q0 = -1; if (d < 22) { const k = clamp((d - 4) / 18, 0, 1); h *= k * k * (3 - 2 * k); }
  if (MP.flatPath && h > .4) { q0 = path(x, z); if (q0 < 11) { const u = clamp((11 - q0) / 5, 0, 1); h += (.4 - h) * u * u * (3 - 2 * u); } } // kanjonos taka iet pa ieleju
  if (h < -2.2) h = -2.2 - (1 - exp((h + 2.2) * .7)) * 1.15; // ezeri, mākoņu bedres vai lava
  if (h < -1.4) { const q = path(x, z); if (q < 7) { const u = clamp((7 - q) / 4, 0, 1); h += (-1.4 - h) * u * u * (3 - 2 * u); } } // taka vienmēr sausa
  if (DEN) { const q = (x - DEN.x) ** 2 + (z - DEN.z) ** 2; if (q < 1156) { const r = sqrt(q), u = clamp((34 - r) / 11, 0, 1); h += (DEN.y - h) * u * u * (3 - 2 * u); if (r < 19) h += MAPS.denFloor(r); } } // ala: līdzena vieta kalnam un iedziļināta grīda
  return d > R - 5 ? h - (d - R + 5) ** 2 * .06 : h;
}
/* katrā kartē viena ala; vieta atkarīga tikai no kartes, tāpēc visiem spēlētājiem tā ir viena un tā pati */
let DEN = null; const denR = o => DEN ? hypot(o.x - DEN.x, o.z - DEN.z) : 999, denAt = (a, r) => ({ x: DEN.x + sin(DEN.ry + a) * r, z: DEN.z + cos(DEN.ry + a) * r });
function digDen() {
  DEN = null; const r = seeded(977 + WD * 31 + ST * 7); let b = null, bs = -1e9;
  for (let i = 0; i < 260; i++) {
    const a = r() * PI * 2, d = 84 + r() * 80, x = cos(a) * d, z = sin(a) * d, w = min(27, path(x, z)); if (w < 17) continue; let ry = 0, m = 1e9; for (let k = 0; k < 24; k++) { const t = k * PI / 12, q = path(x + sin(t) * 31, z + cos(t) * 31); if (q < m) { m = q; ry = t; } }
    const y = H(x + sin(ry) * 34, z + cos(ry) * 34), s = w * 1.5 - m - abs(y - 2) * .8 - abs(H(x, z) - y) * .3; if (s > bs) { bs = s; b = { x, z, ry, y: clamp(y, 1.4, 6) }; }
  }
  DEN = b;
}
digDen();
const DENC = ['#6a5f52', '#b4b8d0', '#4a343a'].map(q => new THREE.Color(q));
const landG = new THREE.PlaneGeometry(540, 540, 270, 270).rotateX(-PI / 2);
function land() {
  const g = landG, p = g.attributes.position, c = [], t = new THREE.Color(), [lo, mid, hi, moss, trail] = MP.c.map(q => new THREE.Color(q));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = H(x, z); p.setY(i, y);
    t.copy(mid).lerp(y < 1 ? lo : hi, clamp(abs(y - 1) / (y < 1 ? 5 : 10), 0, 1)).lerp(moss, clamp(sin(x * .13) * cos(z * .11 + 2) * 1.3, 0, .75)).lerp(trail, clamp((3.1 - path(x, z)) / 1.3, 0, 1)); { const r = denR({ x, z }), f = DEN ? hypot(x - denAt(0, 25).x, z - denAt(0, 25).z) : 99; if (r < 22 || f < 8) t.lerp(DENC[WD], max(clamp((22 - r) / 3, 0, 1), clamp((8 - f) / 4, 0, .8))); } t.multiplyScalar(.985 + random() * .03); t.convertSRGBToLinear(); c.push(t.r, t.g, t.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); p.needsUpdate = true; g.computeVertexNormals(); GFX.terrain(g, WD, MP);
}
land();

/* instancēti baseini: katru kadru no jauna aizpilda */
const D = new THREE.Object3D(), K = new THREE.Color();
class Pool {
  constructor(geo, n, m = matI) { this.m = new THREE.InstancedMesh(geo, m, n); this.m.frustumCulled = false; if (m.isMeshStandardMaterial) this.m.castShadow = this.m.receiveShadow = true; else this.m.layers.set(1); this.n = 0; this.cap = n; this.m.setColorAt(0, K.setRGB(1, 1, 1)); for (let i = 0; i < n; i++) this.m.setColorAt(i, K); this.m.count = 0; scene.add(this.m); }
  put(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0, r = 1, g = 1, b = 1) {
    if (this.n >= this.cap) return; D.position.set(x, y, z); D.rotation.set(rx, ry, rz, 'YXZ'); D.scale.set(sx, sy, sz); D.updateMatrix();
    this.m.setMatrixAt(this.n, D.matrix); this.m.setColorAt(this.n++, K.setRGB(r * r, g * g, b * b));
  }
  end() { if (this.o) { this.o.count = this.far === undefined ? this.n : this.far; this.far = undefined; this.o.visible = this.n > 0; } this.m.count = this.n; this.m.visible = this.n > 0; if (this.n) { const a = this.m.instanceMatrix, c = this.m.instanceColor; a.updateRange.count = this.n * 16; c.updateRange.count = this.n * 3; a.needsUpdate = c.needsUpdate = true; } this.n = 0; } // sūta tikai to, kas tiešām redzams
}
const glow = (o, c = '#fff', add, hdr = 1) => new THREE.MeshBasicMaterial({ color: GFX.lin(c).multiplyScalar(hdr), transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
const pools = {};
/* kontūra: tas pats modelis, izpūsts pa gludām normālēm un redzams tikai no aizmugures */
const hullM = (c, w, sk) => new THREE.ShaderMaterial({ side: THREE.BackSide, skinning: !!sk, uniforms: { c: { value: GFX.lin(c[0]).multiplyScalar(c[1]) }, w: { value: w }, b: { value: .45 } }, vertexShader: `attribute vec3 sn;uniform float w,b;
#include <skinning_pars_vertex>
void main(){mat4 m=modelViewMatrix;
  #ifdef USE_INSTANCING
  m=m*instanceMatrix;
  #endif
  vec3 q=position,k=sn;
  #ifdef USE_SKINNING
  mat4 bx=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z;bx=bindMatrixInverse*bx*bindMatrix;q=(bx*vec4(q,1.)).xyz;k=mat3(bx)*k;
  #endif
  vec4 v=m*vec4(q,1.);v.xyz+=normalize(mat3(m)*k+1e-5)*min(-v.z,20.)*w;v.xyz*=1.+b/max(1.,-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' });
function smoothN(g) {
  if (g.attributes.sn) return g; const a = g.attributes.position, b = g.attributes.normal, m = new Map(), o = new Float32Array(a.count * 3), key = i => `${Math.round(a.getX(i) * 200)},${Math.round(a.getY(i) * 200)},${Math.round(a.getZ(i) * 200)}`;
  for (let i = 0; i < a.count; i++) { const k = key(i), v = m.get(k) || [0, 0, 0]; v[0] += b.getX(i); v[1] += b.getY(i); v[2] += b.getZ(i); m.set(k, v); }
  for (let i = 0; i < a.count; i++) { const v = m.get(key(i)), l = hypot(...v) || 1; o[i * 3] = v[0] / l; o[i * 3 + 1] = v[1] / l; o[i * 3 + 2] = v[2] / l; } g.setAttribute('sn', new THREE.BufferAttribute(o, 3)); return g;
}
const hFoe = hullM(['#24060c', .6], .0046), hShot = hullM(['#fff3c4', 1.1], .0032), hBad = hullM(['#ff1030', 1.8], .005), hHero = hullM(['#eaffff', .85], .0007, 1);
const FOE_DAY = GFX.lin('#24060c').multiplyScalar(.6), FOE_NIGHT = GFX.lin('#ff3a22').multiplyScalar(1.3), HERO_DAY = GFX.lin('#fff0d8').multiplyScalar(.8), HERO_MENU = GFX.lin('#1e0e1a');
const outline = (P, m) => { const o = P.o = new THREE.InstancedMesh(smoothN(P.m.geometry), m, P.cap); o.instanceMatrix = P.m.instanceMatrix; o.frustumCulled = false; o.layers.set(1); o.count = 0; scene.add(o); };
const matE = GFX.pbr({ key: 'e', bump: .03, scale: .9, rough: .72, glow: .02, rim: [1, .62, .4], life: 1, met: 1 }), matS = GFX.pbr({ key: 's', bump: .02, scale: .55, rough: .4, glow: .55, rim: [1, .9, .6] });
/* monstri: viena āda katram, 0 tuvumam un 1 tālumam; katram eksemplāram sava kustība (an) */
class Pack extends Pool {
  constructor(g, n) { super(g, n, matE); this.an = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('an', this.an); this.m.customDepthMaterial = GFX.deep; }
  life(ph, w, at, hit) { if (this.n < this.cap) this.an.setXYZW(this.n, ph, w, at, hit); return this; }
  end() { if (this.n) { this.an.updateRange.count = this.n * 4; this.an.needsUpdate = true; } super.end(); }
}
for (const k in SKINS) if (!'@#'.includes(k[0])) for (const i of [0, 1]) pools[k + i] = new Pack(GFX.skin(k, i), 130);
const hBoss = hullM(['#24060c', .6], .0012, 1), matB = [0, 1, 2, 3, 4].map(i => GFX.pbr({ key: 'b' + i, bump: .035, scale: .7, rough: .7, glow: .02, rim: [1, .6, .4], met: 1, skinned: 1 })); hBoss.uniforms.c = hFoe.uniforms.c; BOSS.init(scene, matB, hBoss);
const SHOT = ['missile', 'fireball', 'frost', 'skull', 'bat', 'potion', 'pike', 'hammer', 'scythe', 'pea', 'needle', 'cone', 'cheese', 'nut', 'bee', 'bones', 'spore', 'arrow', 'fist', 'jav'];
for (const k in TINY_GEO) pools[k + '_'] = new Pool(TINY_GEO[k], { gem: 260, bit: 240, pot: 150, stem: 150, bloom: 150, spore: 120, needle: 120, pea: 130 }[k] || 60, { gem: matGem, coin: matGold, dia: matGem, net: matS, heart: matS, magnet: matS }[k] || (SHOT.includes(k) ? matS : matI)); for (const k of SHOT) outline(pools[k + '_'], k === 'spore' ? hBad : hShot);
pools.tail = new Pool(new THREE.CylinderGeometry(0, 1, 1, 6, 1, true).translate(0, .5, 0).rotateX(-PI / 2), 160, glow(.5, '#fff', 1, 1.6));
pools.ray = new Pool(new THREE.CylinderGeometry(1, 1.25, 1, 14, 1, true).translate(0, .5, 0), 40, glow(.16, '#fff', 1, 1.5));
pools.shadow = new Pool(new THREE.CircleGeometry(1, 12).rotateX(-PI / 2), 260, glow(.22, '#34182b'));
pools.ring = new Pool(new THREE.RingGeometry(.86, 1, 36).rotateX(-PI / 2), 60, glow(.85, '#fff', 0, 1.7));
pools.disc = new Pool(new THREE.CircleGeometry(1, 30).rotateX(-PI / 2), 40, glow(.26));
pools.ball = new Pool(new THREE.SphereGeometry(1, 12, 9), 40, glow(.42, '#fff', 1, 1.5));
pools.beam = new Pool(new THREE.CylinderGeometry(1, .5, 1, 5), 50, glow(.95, '#fff', 0, 9));
pools.laser = new Pool(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(PI / 2).translate(0, 0, .5), 14, glow(.55, '#fff', 1, 2.2)); pools.wall = new Pool(new THREE.CylinderGeometry(1, 1.02, 1, 56, 1, true).translate(0, .5, 0), 10, glow(.3, '#fff', 1, 1.8)); outline(pools.boulder = new Pool(flat(new THREE.IcosahedronGeometry(1, 0)), 40, matI), hBad); pools.spear = new Pool(new THREE.CylinderGeometry(0, 1, 1, 6).translate(0, .5, 0), 70, matGold);
pools.arc = new Pool(new THREE.RingGeometry(.55, 1, 20, 1, PI / 2 - 1.1, 2.2).rotateX(PI / 2), 8, glow(.75, '#fff', 0, 1.5));
pools.chest = new Pool(WORLD_GEO.chest, 48); for (const k of ['tbox', 'tlid']) outline(pools[k] = new Pool(WORLD_GEO[k], 8, matS), hShot); for (const k of ['well', 'fight', 'greed']) pools['t_' + k] = new Pool(WORLD_GEO['t_' + k], 20); for (const k of ['owl', 'horse', 'apple', 'sisy', 'scroll', 'digx']) outline(pools['x_' + k] = new Pool(WORLD_GEO[k], 2, matS), hShot); outline(pools.crown = new Pool(WORLD_GEO.crown, 12, matS), hShot); pools.orb = new Pool(WORLD_GEO.orb, 24, matS);
pools.camp = new Pool(WORLD_GEO.brazier, 2); pools.atlas = new Pool(WORLD_GEO.atlas, 1); pools.globe = new Pool(WORLD_GEO.globe, 1); pools.gate = new Pool(new THREE.CircleGeometry(1, 40), 4, glow(.5, '#fff', 1, 1.6)); pools.phoenix = new Pool(WORLD_GEO.phoenix, 2, matS); for (const k of ['zap', 'swords', 'eye']) outline(pools[k + 'S'] = new Pool(WORLD_GEO[k], 8, matS), hShot);
pools.flame = new Pool(WORLD_GEO.flame, 190, new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.6, 1.7, 1.3) }));

/* koki un akmeņi */
const cells = new Map(), key = (x, z) => floor((x + 300) / 6) * 1000 + floor((z + 300) / 6);
let flora = [];
let MARKS_ = [];
function plantAll() {
  for (const f of flora) { scene.remove(f.mesh); f.mesh.dispose(); } flora = []; cells.clear(); let seed = 7 + WD * 13 + ST * 101; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // katram augam sava matrica; plants() katru kadru bufera sākumā saliek tikai redzamos
  const field = (kind, n, shadow, leaf) => { const mesh = new THREE.InstancedMesh(MAPS.geo(kind, leaf), matT, n), f = { mesh, l: [], shadow }; mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = true; scene.add(mesh); flora.push(f); return f; };
  const marks = MARKS_ = [{ x: DEN.x, z: DEN.z, r: 25, k: 'den' }, { ...denAt(0, 30), r: 9, k: '' }], put = t => { const c = key(t.x, t.z); cells.has(c) ? cells.get(c).push(t) : cells.set(c, [t]); };
  // lielie objekti: tālu cits no cita, prom no takas, ar vairākām sadursmju vietām
  for (const [kind, n0, sc, rad, hit] of MP.big) {
    const n = ceil(n0 * 1.3), f = field(kind, n, true);
    for (let i = 0; i < n; i++) {
      let x, z, g = 0, ok; do { const a = r() * PI * 2, d = 20 + sqrt(r()) * (R - 32); x = cos(a) * d; z = sin(a) * d; const y = H(x, z); ok = path(x, z) > rad * .7 + 2.5 && y > GFX.WL + (kind === 'hut' ? -.9 : .25) && !marks.some(m => hypot(m.x - x, m.z - z) < m.r + rad + 17) && max(...[0, 1, 2, 3].map(q => abs(H(x + cos(q * 1.571) * rad * .6, z + sin(q * 1.571) * rad * .6) - y))) < (g > 150 ? 3.2 : 1.5); } while (!ok && g++ < 260); if (!ok) continue;
      const s = sc[0] + r() * (sc[1] - sc[0]), ry = r() * 6.28, t = { x, z, s, ry, r: 0, tall: true, big: 1, mesh: f.mesh, m: new Float32Array(16) }, c = cos(ry), q = sin(ry); marks.push({ x, z, r: rad * s, k: kind }); f.l.push(t); setTree(t);
      for (const [a, b, w] of hit) put({ x: x + (a * c + b * q) * s, z: z + (b * c - a * q) * s, r: w * s, s: s * 2, tall: true });
    }
  }
  for (let a = .4; a < PI * 2 - .4; a += .108) put({ ...denAt(a, 19.3), r: 2.4, s: 4, tall: true, den: 1 }); // alas sienas
  const thin = new Map(), tight = (x, z, w) => { const a = floor(x / 8), b = floor(z / 8); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of thin.get((a + i) * 999 + b + j) || []) if (hypot(t.x - x, t.z - z) < max(w, t.w)) return true; return false; };
  const add = (kind, n, sc, rad, leaf, wet) => {
    const f = field(kind, n, true, leaf), gap = kind === 'rock' || kind === 'spike' || kind === 'stump' ? 6.4 : 5.6;
    for (let i = 0; i < n; i++) {
      let x, z, g = 0; do { const a = r() * PI * 2, d = sqrt(r()) * (R - 3); x = cos(a) * d; z = sin(a) * d; } while (hypot(x, z) < 13 || path(x, z) < 4.6 || H(x, z) < GFX.WL + (wet ? -.75 : kind === 'rock' ? -.6 : .3) || marks.some(m => hypot(m.x - x, m.z - z) < m.r + rad * 2 + 2.5) || g++ < 60 && tight(x, z, gap)); if (g > 60) continue;
      const s = sc[0] + r() * (sc[1] - sc[0]), t = { x, z, s, ry: r() * 6, r: rad * s, tall: kind !== 'rock', mesh: f.mesh, m: new Float32Array(16) }; f.l.push(t); setTree(t); put(t); const c = floor(x / 8) * 999 + floor(z / 8); thin.has(c) ? thin.get(c).push({ x, z, w: gap }) : thin.set(c, [{ x, z, w: gap }]);
    }
  };
  // sīkie augi bez sadursmēm; ok(h) nosaka, kādā augstumā aug
  const OK = { dry: h => h > GFX.WL + .4, high: h => h > 0, reed: h => h > GFX.WL - .5 && h < GFX.WL + .15, lily: h => h < GFX.WL - .4, cloud: h => h > GFX.WL - .3 };
  const deco = (kind, n, sc, rule, shadow = false, leaf) => {
    const ok = OK[rule], y0 = rule === 'lily' ? GFX.WL + .03 : undefined, f = field(kind, n, shadow, leaf); if (kind !== 'reed') f.mesh.layers.set(1); let cx = 0, cz = 0, left = 0;
    for (let i = 0; i < n; i++) { let x, z, g = 0; do { if (left-- <= 0 || g > 6) { const a = r() * PI * 2, d = sqrt(r()) * (R - 2); cx = cos(a) * d; cz = sin(a) * d; left = 5 + r() * 9; g = 0; } g++; x = cx + (r() - .5) * 7; z = cz + (r() - .5) * 7; } while (!ok(H(x, z)) || path(x, z) < 3.2 || hypot(x, z) < 6 || hypot(x, z) > R || denR({ x, z }) < 24);
      const s = sc[0] + r() * (sc[1] - sc[0]); D.position.set(x, y0 === undefined ? H(x, z) - .04 : y0 + r() * .015, z); D.rotation.set(0, r() * 6.28, 0); D.scale.setScalar(s); D.updateMatrix(); f.l.push({ x, z, s, m: new Float32Array(D.matrix.elements) }); }
  };
  if (window.dumpis) window.MARKS = marks;
  for (const [k, n, ...q] of MP.add) add(k, ceil(n * 1.7), ...q);
  for (const [k, n, ...q] of MP.deco) deco(k, ceil(n * 1.8), ...q);
}
plantAll();
/* alas kalns: ārpuse izšķīst, kad varonis ir iekšā; iekšpuses sienas redzamas tikai no iekšas, tāpēc kamera redz cauri tuvākajai */
const matDen = GFX.pbr({ key: 'dn', bump: .12, scale: .3, rough: .92, fade: 1 }), matIn = GFX.pbr({ key: 'di', bump: .12, scale: .3, rough: .85 }); let den = null, denK = 0;
function denMesh() {
  if (!den) { den = new THREE.Group(); den.o = new THREE.Mesh(undefined, matDen); den.i = new THREE.Mesh(undefined, matIn); for (const m of [den.o, den.i]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; den.add(m); } scene.add(den); den.g = []; }
  const g = den.g[WD] || (den.g[WD] = MAPS.cave(WD)); den.o.geometry = g.out; den.i.geometry = g.inn; den.position.set(DEN.x, DEN.y, DEN.z); den.rotation.y = DEN.ry; den.updateMatrixWorld(true);
}
denMesh();
function setWorld(w, s = 0) { if (w === WD && s === ST && !CO.seed) return; WD = w; ST = s; MP = MAPS.list[w * 3 + s]; digDen(); land(); plantAll(); denMesh(); LAND = chart(); }
function setTree(t) { D.position.set(t.x, H(t.x, t.z) - .15, t.z); D.rotation.set(0, t.ry, 0); D.scale.set(t.s, t.s, t.s); D.updateMatrix(); t.m.set(D.matrix.elements); }
const eyeM = new THREE.Matrix4(), eyeF = new THREE.Frustum();
function plants() { // tikai sānu un tuvā plakne: ūdens spogulī redz arī to, kas ir virs ekrāna malas
  cam.updateMatrixWorld(); eyeF.setFromProjectionMatrix(eyeM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const [a, b, , , , c] = eyeF.planes, e = cam.position;
  for (const f of flora) {
    const u = f.mesh.instanceMatrix, o = u.array, far = f.shadow ? 128 : 70; let n = 0;
    for (const t of f.l) { const y = t.m[13] + 3, r = (t.big ? -13 : -9) * t.s, on = q => q.normal.x * t.x + q.normal.y * y + q.normal.z * t.z + q.constant > r; if (hypot(t.x - e.x, t.z - e.z) < far && on(a) && on(b) && on(c) || f.shadow && GFX.shade(focus, t.x, y, t.z)) o.set(t.m, n++ * 16); }
    f.mesh.count = n; f.mesh.visible = n > 0; u.updateRange.count = n * 16; u.needsUpdate = true;
  }
}
function near(x, z, f) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = cells.get(key(x + a * 6, z + b * 6)); if (l) for (const t of l) f(t); } }

/* varonis */
const FIRE = { x: -3.4, z: -2.6 }; // sākuma ugunskurs: tas pats izvēlnē un spēlē
const hero = new THREE.Group(); scene.add(hero); let body, footL, footR, man = null;
/* varonis ar skeletu: kājas karājas pie saknes, lai slīdiens un lēciens tās var kustināt atsevišķi */
const HIP = 1.13, HSZ = .9, GRIP = { L: { raider: -1.35, knight: -1, valkyrie: -1 }, R: { wizard: -1.3, witch: -1.3, valkyrie: -1.3, frost: -1.3, necro: -1.3, medusa: -1.3, anubis: -1.3, hades: -1.3, storm: -1.3, knight: -.8, pirate: -.8, vampire: -.8, angel: -.8, barbarian: -.9, zeus: -.8 } };
function person(i, hero) {
  hero.traverse(o => { if (o.skeleton) o.skeleton.dispose(); }); hero.clear(); const id = HEROES[i].id, J = GFX.puppet('#' + id, hero, mat, hHero); J.head.scale.setScalar(['ogre', 'dragon', 'storm', 'anubis'].includes(id) ? 1.12 : 1); J.handL.scale.setScalar(1.02); J.handR.scale.setScalar(1.02); J.legL.knee = J.shinL; J.legR.knee = J.shinR;
  return { body: J.hip, footL: J.legL, footR: J.legR, man: { aL: J.armL, aR: J.armR, J, gl: GRIP.L[id] || -.25, gr: GRIP.R[id] || -.3 } };
}
function setHero(i) { ({ body, footL, footR, man } = person(i, hero)); hero.scale.setScalar((mode === 'menu' ? .96 : 1.2) * HSZ); }
// cilvēka poza: skrējiens, lēciens, slīdiens, vēziens vai miers
function pose(st, a, k, dt) {
  const { aL, aR, J } = man, s = sin(a), T = { cy: 0, hx: 0, eL: man.gl, eR: man.gr,  by: HIP, bx: .03, bz: 0, ry: 0, lL: 0, lR: 0, kL: .05, kR: .05, xL: .1, xR: .1, zL: -.1, zR: .1 };
  if (st === 'run') Object.assign(T, { by: HIP + abs(cos(a)) * .09, bx: .16 + k * .1, ry: s * .16, bz: cos(a) * .03, lL: -s * 1.0 - .1, lR: s * 1.0 - .1, kL: .25 + max(0, cos(a)) * 1.35, kR: .25 + max(0, -cos(a)) * 1.35, xL: s * (man.gl < -.9 ? .45 : 1.05), xR: -s * (man.gr < -.7 ? .45 : .8), cy: s * -.34, hx: -.12 - k * .08, eL: min(man.gl, -.85), eR: min(man.gr, -.85) });
  if (st === 'air') Object.assign(T, { bx: .12, lL: -1.1, lR: .25, kL: 1.35, kR: .9, xL: -2.2, xR: -1.5, zL: -.6, zR: .5 });
  if (st === 'slide') Object.assign(T, { by: .46, bx: -.55, lL: -1.5, lR: -1.2, kL: .1, kR: .75, xL: .9, xR: -.9, zL: -.8, zR: .7 });
  if (st === 'idle') Object.assign(T, { by: HIP + sin(a) * .012, xL: .04 + s * .04, xR: -.12 - s * .04, bz: .018, lL: -.07, lR: .05, kL: .12, cy: .06 });
  if (st === 'wave') Object.assign(T, { by: HIP + sin(a) * .012, bz: sin(a * .7) * .03, xL: -2.75, zL: -.35 + sin(a * 3.2) * .3, xR: -.2 });
  const f = st === 'run' ? 1 - exp(-28 * dt) : 1 - exp(-15 * dt), g = (o, q, v) => o[q] += (v - o[q]) * f, sw = p.swing > 0 ? p.swing / .3 : 0;
  g(body.position, 'y', T.by); footL.position.y = footR.position.y = body.position.y; g(body.rotation, 'x', T.bx); g(body.rotation, 'z', T.bz);
  footL.position.z = footR.position.z = 0; g(footL.rotation, 'x', T.lL); g(footR.rotation, 'x', T.lR); g(footL.knee.rotation, 'x', T.kL); g(footR.knee.rotation, 'x', T.kR);
  g(aL.rotation, 'x', T.xL); g(aR.rotation, 'x', sw ? -1.35 : T.xR); g(aL.rotation, 'z', T.zL); g(aR.rotation, 'z', sw ? .9 : T.zR); body.rotation.y = T.ry - sw * PI * 2;
  const fl = sin(clock * (st === 'air' ? 13 : st === 'run' ? 6 : 2.2)) * (st === 'air' ? .5 : .13), op = st === 'air' ? .15 : .72, r3 = (o, x, y, z) => { if (!o) return; g(o.rotation, 'x', x); g(o.rotation, 'y', y); g(o.rotation, 'z', z); }; if (sw) T.eR = -.15;
  r3(J.chest, sin(clock * 1.9) * .018, T.cy, 0); r3(J.head, T.hx, -T.cy * .8 - T.ry * .7, 0); g(J.foreL.rotation, 'x', p.jab > 0 && p.side ? -.1 : T.eL); g(J.foreR.rotation, 'x', p.jab > 0 && !p.side ? -.1 : T.eR);
  for (const [q, m] of [['L', -1], ['R', 1]]) { r3(J['wing' + q], 0, m * op, m * (.2 + fl)); r3(J['tip' + q], 0, m * op * 1.35, m * (fl * .8 - .2)); } r3(J.tail1, .12, s * (st === 'run' ? .3 : .12), 0); r3(J.tail2, -.1, sin(a - .9) * (st === 'run' ? .4 : .2), 0);
  if (p.jab > 0) { p.jab -= dt; const k = sin(clamp(p.jab / .22, 0, 1) * PI), q = p.side ? aL : aR; q.rotation.x = -1.65 * k - .2; q.position.z = k * .3; body.rotation.y += (p.side ? -1 : 1) * k * .45; } else aL.position.z = aR.position.z = 0;
  if (p.pound > 0) { p.pound -= dt; aL.rotation.x = aR.rotation.x = p.pound > .2 ? -2.8 : -.7; body.rotation.x = p.pound > .2 ? -.15 : .6; }
  if (HEROES[save.hero].id === 'dragon' && mode === 'play' && (G.breath > 0 || G.arms.some(w => w.k === 'breath' && w.on > 0))) body.rotation.x = .2;
}

/* ---------- stāvoklis ---------- */
let W = 1, HH = 1, Z = 1, turned = false; // spēles laukuma izmērs; turned: telefons stāvus, saturs pagriezts sāniski
let mode = 'menu', G, S, yaw = 0, pitch = .5, shake = 0, clock = 0;
const p = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, dir: 0, ground: true, jumps: 0, slide: false, sq: 0 }, inp = { x: 0, y: 0, slide: false, jump: 0 };
/* ---------- spēle kopā: saimnieka ierīce vada briesmoņus, katrs spēlētājs pats rēķina savu varoni un laupījumu ---------- */
const CV = 14, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', PCOL = ['#ffd24a', '#7fd4ff', '#8dff8a', '#ff9ad8'], CS = ['run', 'air', 'slide', 'idle'];
const num = (v, a = -1e9, b = 1e9) => { v = +v; return v === v ? min(b, max(a, v)) : 0; }, e2 = v => { v = clamp(Math.round(v), 0, 4095); return A64[v >> 6] + A64[v & 63]; }, d2 = (s, i) => (A64.indexOf(s[i]) << 6) + A64.indexOf(s[i + 1]), KS = () => CO.ks || (CO.ks = Object.keys(FOES)), HK = o => { const q = {}; for (const k in o) if (/^(k|o)$/.test(k)) q[k] = String(o[k]).slice(0, 6); else if (/^[a-z]{1,4}$/.test(k)) q[k] = num(o[k]); return q; };
const CO = {
  on: 0, host: 0, guest: 0, run: 0, seed: 0, tier: 0, echo: 0, slot: 0, rid: 0, code: '', link: null, msg: '', mates: new Map(), q: [], dm: new Map(), acts: [], acc: 0, hb: 0, hit: -1,
  hard: () => CO.run && CO.host ? 1 + .6 * CO.mates.size : 1, ev(a) { if (CO.host && CO.run) CO.q.push(a); }, act(a) { CO.acts.push(a); },
  alive() { const l = [...CO.mates.values()].filter(m => m.live && !m.down); if (!G.down) l.push(p); return l; },
  pick() { if (!CO.run || !CO.mates.size) return p; const l = CO.alive(); return l.length ? pick(l) : p; },
  aim(e) { if (!CO.run || !CO.mates.size) return p; let b = G.down ? null : p, d = b ? (p.x - e.x) ** 2 + (p.z - e.z) ** 2 : 1e9; for (const m of CO.mates.values()) if (m.live && !m.down) { const q = (m.x - e.x) ** 2 + (m.z - e.z) ** 2; if (q < d) { d = q; b = m; } } return b || p; },
  deal(e, d, x, z) { const m = CO.dm.get(e.id) || [0, 0, 0]; m[0] += d; m[1] += x; m[2] += z; CO.dm.set(e.id, m); CO.hit = e.id; },
  name(m) { const n = first(HEROES[m.h]), l = [...CO.mates.values()].filter(q => q.h === m.h && q.slot < m.slot).length + (save.hero === m.h && CO.slot < m.slot ? 1 : 0); return l ? `${n} ${l + 1}` : n; },
  /* savienojums */
  async open(host, code) {
    CO.leave(); CO.on = 1; CO.host = +host; CO.guest = +!host; CO.code = code; CO.msg = ''; CO.wait0 = 0; CO.gid = LINK.code() + LINK.code(); CO.slot = 0; CO.ok = 0; CO.lobby(); const my = CO.gid;
    const l = await LINK.open(code, host, { up: l => { if (CO.gid !== my) return l.close(); CO.link = l; CO.up = 1; CO.last = performance.now(); if (host) CO.ok = 1; CO.beat(9); CO.paint(); }, fail: w => { if (CO.gid === my) CO.drop(w === 'none' ? 'No room with this code' : 'Could not connect. Check the internet and try again.'); }, gone: f => { if (CO.gid !== my) return; if (CO.guest) CO.drop('The host left'); else CO.lose(f); }, msg: (f, d) => { if (CO.gid === my) try { CO.host ? CO.fromGuest(f, d) : CO.fromHost(d); } catch (e) { if (window.CODEBUG) throw e; } } });
    if (CO.gid !== my) l.close(); else CO.link = l;
  },
  send(o) { if (CO.link) { o.me = CO.gid; CO.link.send(o); } },
  leave() { if (!CO.on) return; const l = CO.link; CO.send({ k: 'bye' }); if (l) setTimeout(() => l.close(), 300); for (const m of CO.mates.values()) CO.undoll(m); CO.mates.clear(); Object.assign(CO, { on: 0, host: 0, guest: 0, run: 0, link: null, up: 0, ok: 0, gid: '', q: [], acts: [], echo: 0 }); CO.dm.clear(); },
  drop(t) { const r = CO.run && G && mode !== 'end'; CO.leave(); if (r) { say(t); mode = 'play'; finish(false); say(t); } else if (mode === 'menu') CO.lobby(t); else say(t); },
  lose(f) { const m = CO.mates.get(f); if (!m) return; if (CO.run) { CO.ev(['s', `${CO.name(m)} left`]); say(`${CO.name(m)} left`); } CO.undoll(m); CO.mates.delete(f); CO.roll(); CO.paint(); },
  undoll(m) { if (m.g) { scene.remove(m.g); m.g = null; } },
  roll() { CO.send({ k: 'lob', v: CV, r: CO.run ? CO.rid : 0, t: tier(), p: [[0, CO.gid, save.hero], ...[...CO.mates.values()].map(m => [m.slot, m.gid, m.h])] }); },
  beat(raw) { // reizi sekundē: esmu te
    if (!CO.on || !CO.link || !CO.up || (CO.hb += raw) < 1) return; CO.hb = 0; const n = performance.now(); if (CO.host) { for (const [f, m] of CO.mates) if (n - m.seen > 14e3) CO.lose(f); CO.roll(); } else { CO.send({ k: 'hi', v: CV, h: save.hero }); if (n - CO.last > (CO.ok ? 16e3 : 11e3)) CO.drop(CO.ok ? 'The host left' : 'No room with this code'); }
  },
  fromGuest(f, d) {
    let m = CO.mates.get(f); if (d.k === 'bye') return CO.lose(f); const gid = String(d.me || '').slice(0, 24);
    if (d.k === 'hi') { if (d.v !== CV) return CO.send({ k: 'no', to: gid, w: 'v' }); if (!m) { if (CO.mates.size > 2) return CO.send({ k: 'no', to: gid, w: 'f' }); const u = [...CO.mates.values()].map(q => q.slot); m = { slot: [1, 2, 3].find(i => !u.includes(i)), gid, h: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, hp: 1 }; CO.mates.set(f, m); m.seen = performance.now(); m.h = floor(num(d.h, 0, HEROES.length - 1)); say(`${CO.name(m)} joined`); sfx('ready'); CO.roll(); CO.paint(); } m.seen = performance.now(); const h = floor(num(d.h, 0, HEROES.length - 1)); if (h !== m.h) { m.h = h; CO.undoll(m); CO.roll(); CO.paint(); } return; }
    if (!m) return; m.seen = performance.now(); if (d.k === 're' && CO.run && CO.goMsg) return CO.send(CO.goMsg); if (d.k !== 'u' || !CO.run || d.r !== CO.rid) return;
    CO.pose(m, d.s); if (Array.isArray(d.d)) for (const q of d.d.slice(0, 250)) { const e = G.foes.find(e => e.id === q[0]); if (!e || e.dead) continue; const v = num(q[1], 0, 1e9); if (num(q[4])) e.sl = max(e.sl, num(q[4], 0, 9)); if (num(q[5]) && !e.boss) e.stone = G.t + num(q[5], 0, 9); if (v) { e.hp -= v; e.fl = .12; e.kx += num(q[2], -60, 60); e.kz += num(q[3], -60, 60); if (e.hp <= 0) kill(e); } }
    if (Array.isArray(d.a)) for (const a of d.a.slice(0, 20)) { const o = G.idol, e0 = CO.echo; CO.echo = 1; if (a[0] === 'sum') summon(); if (a[0] === 'gift' && o.st < .5) { o.st = .5; o.c = 0; CO.gift(m.slot); G.ask = 'gift'; } if (a[0] === 'win' && o.st === 2) CO.won(); if (a[0] === 'camp') { const i = floor(num(a[1], 0, 99)), c = G.camps[i]; if (c && !c.done && c.k !== 'well') { c.done = true; CO.ev(['c', i]); if (c.k === 'greed') { G.midas++; S.curse += .2; say(`The statue will call ${G.midas + 1} bosses!`); } else fight(c); } } CO.echo = e0; }
  },
  fromHost(d) {
    CO.last = performance.now(); if (d.k === 'bye') return CO.drop('The host left'); if (d.k === 'no') { if (d.to === CO.gid) CO.drop(d.w === 'f' ? 'The room is full' : 'Your friend has a different game version. Update the game.'); return; }
    if (d.k === 'lob' && Array.isArray(d.p)) { if (d.v !== CV) return CO.drop('Your friend has a different game version. Update the game.'); const me = d.p.find(q => q[1] === CO.gid); if (!me) return; const was = JSON.stringify([...CO.mates.values()].map(m => [m.slot, m.h])) + CO.lt; CO.ok = 1; CO.slot = floor(num(me[0], 0, 3)); CO.lt = floor(num(d.t, 0, 8)); const see = new Set(); for (const q of d.p.slice(0, 4)) if (q[1] !== CO.gid) { const f = 's' + floor(num(q[0], 0, 3)), h = floor(num(q[2], 0, HEROES.length - 1)); see.add(f); let m = CO.mates.get(f); if (!m) CO.mates.set(f, m = { slot: +f[1], h, x: 0, y: 0, z: 0, vx: 0, vz: 0, hp: 1 }); if (m.h !== h) { m.h = h; CO.undoll(m); } } for (const [f, m] of CO.mates) if (!see.has(f)) { CO.undoll(m); CO.mates.delete(f); }
      if (CO.run && !d.r && (CO.miss = (CO.miss || 0) + 1) > 3 && !G.won) finish(false); if (d.r) CO.miss = 0; if (was !== JSON.stringify([...CO.mates.values()].map(m => [m.slot, m.h])) + CO.lt || !CO.seenLob) { CO.seenLob = 1; CO.paint(); } return; }
    if (d.k === 'go') { if (!CO.ok || d.r === CO.rid && CO.run) return; CO.rid = num(d.r); CO.begin(num(d.seed, 1, 2 ** 31), floor(num(d.t, 0, 8)), d); return; }
    if (d.k !== 's' && d.k !== 'e') return; if (d.r !== CO.rid || !CO.run) { if (CO.ok && d.r !== CO.rid && performance.now() - (CO.re || 0) > 1500) { CO.re = performance.now(); CO.send({ k: 're' }); } return; }
    if (d.k === 'e') { for (const a of (d.e || []).slice(0, 400)) CO.happen(a); return; } CO.snap(d);
  },
  happen(a) {
    const n = a.map(v => num(v)), t = a[0]; if (t === 'k') { const e = G.foes.find(e => e.id === n[1]); if (e && !e.dead) kill(e); } else if (t === 'b') spit({ x: n[1], z: n[2], y: n[3], r: n[7] }, n[4], n[5], n[6]); else if (t === 'h' && a[1]) { const h = HK(a[1]); h.c = HC[floor(num(h.c, 0, HC.length - 1))]; haz(h, 1); } else if (t === 's') say(String(a[1]).slice(0, 80)); else if (t === 'x') { if (['boss', 'storm', 'mini'].includes(a[1])) sfx(a[1], 0); }
    else if (t === 'o') { boomAt(n[1], n[2], 3.4, 0, [.95, .85, .6]); if (hypot(p.x - n[1], p.z - n[2]) < 3.6 && p.y - H(p.x, p.z) < 2) ouch(n[3]); } else if (t === 'w') { const e = G.foes.find(e => e.id === n[1]); if (e) G.fx.push({ k: 'warn', e, t: 0, d: .7, r: e.r + n[2] }); } else if (t === 'a') arenaWon(); else if (t === 'c') { const c = G.camps[n[1]]; if (c) c.done = true; } else if (t === 'g') { if (n[1] !== CO.slot && G.idol.st < .5) { G.idol.st = .5; G.idol.c = 0; G.idol.in = false; G.ask = 'gift'; } } else if (t === 'v') { if (G.idol.st !== 3) clear(); } else if (t === 'z') finish(false); else if (t === 'd') CO.downSay(n[1]);
  },
  downSay(s) { if (s === CO.slot) return; const m = [...CO.mates.values()].find(m => m.slot === s); if (m) { say(`${CO.name(m)} is down!`); sfx('lose', 1); } },
  pose(m, s) { if (!Array.isArray(s)) return; const o = m.down, L = R + 5; m.tx = num(s[0], -L, L); m.ty = num(s[1], -50, 200); m.tz = num(s[2], -L, L); m.td = num(s[3], -99, 99); m.st = CS[floor(num(s[4], 0, 3))]; m.hp = num(s[5], 0, 100) / 100; m.down = !!s[6]; m.vx = num(s[7], -40, 40); m.vz = num(s[8], -40, 40); if (!m.live) { m.live = 1; m.x = m.tx; m.y = m.ty; m.z = m.tz; m.d = m.td; } if (CO.host && m.down && !o) { CO.ev(['d', m.slot]); CO.downSay(m.slot); }
    const e = num(s[9], -1, 4095) >= 0 && G.foes.find(e => e.id === s[9]); if (e && hypot(m.x - p.x, m.z - p.z) < 60) G.fx.push({ k: 'mate', x: m.x, y: m.y + 1.2, z: m.z, e, t: 0, d: .2, c: m.slot }); },
  me() { const h = CO.hit; CO.hit = -1; return [r1(p.x), r1(p.y), r1(p.z), r2(p.look || p.dir), !p.ground && p.y - H(p.x, p.z) > .15 ? 1 : p.slide ? 2 : p.sp > .8 ? 0 : 3, Math.round(clamp(G.hp / S.hp, 0, 1) * 100), G.down ? 1 : 0, r1(p.vx), r1(p.vz), h]; },
  /* saimnieka momentuzņēmums 10 reizes sekundē */
  flush() {
    if (CO.guest) { const d = []; for (const e of G.foes) { const q = CO.dm.get(e.id), s = e.sl > (e.sl0 || 0) + .1 ? r1(e.sl) : 0, st = e.stone > G.t && !(e.st0 > G.t) ? r1(e.stone - G.t) : 0; if (s) e.sl0 = e.sl; if (st) e.st0 = e.stone; if (q || s || st) { const o = q || [0, 0, 0]; d.push([e.id, r1(o[0]), r1(o[1]), r1(o[2]), s, st]); } } CO.dm.clear(); const s = CO.me(); do CO.send({ k: 'u', r: CO.rid, s, d: d.splice(0, 90), a: CO.acts.splice(0, 20) }); while (d.length); return; }
    const ks = KS(); let f = ''; const b = []; for (const e of G.foes) { if (e.dead) continue; if (e.boss || e.mini) { const q = e.an; b.push([e.id, ks.indexOf(e.k), r1(e.x), r1(e.z), r2(e.s), Math.round(max(0, e.hp)), Math.round(e.max), (e.sl > 0 ? 1 : 0) | (e.stone > G.t ? 2 : 0) | (e.rage ? 4 : 0) | (e.fl > 0 ? 8 : 0) | (e.last ? 16 : 0), r1(e.ly || 0), r2(atan2(sin(e.face), cos(e.face))), e.boss || 0, e.n, q ? [q.k, r2(q.t), r2(q.w), r2(q.d), q.n || 1] : 0, r2(e.mv || 0), r1(e.dmg), e.loot || 0, r2(e.r)]); continue; } f += e2(e.id) + A64[ks.indexOf(e.k)] + A64[(e.el ? 1 : 0) | (e.sl > 0 ? 2 : 0) | (e.stone > G.t ? 4 : 0) | (e.fu ? e.fu > 10 ? 16 : 8 : 0) | (e.fl > 0 ? 32 : 0)] + e2((e.x + 250) * 8) + e2((e.z + 250) * 8) + A64[clamp(Math.ceil(e.hp / e.max * 63), 0, 63)] + A64[clamp(Math.round(e.s * 18), 0, 63)]; }
    for (let i = 0, l = [], n = 0; i <= CO.q.length; i++) { const a = CO.q[i], z = a ? JSON.stringify(a).length + 1 : 0; if (l.length && (!a || n + z > 3400)) { CO.send({ k: 'e', r: CO.rid, e: l }); l = []; n = 0; } if (a) { l.push(a); n += z; } } CO.q = [];
    CO.send({ k: 's', r: CO.rid, t: r2(G.t), i: G.idol.st, md: G.midas, sw: r1(G.swarm), wv: r1(G.wave), fu: r1(G.fu), dn: G.den.st, f, b, p: [[0, ...CO.me()], ...[...CO.mates.values()].filter(m => m.live).map(m => [m.slot, r1(m.tx), r1(m.ty), r1(m.tz), r2(m.td), max(0, CS.indexOf(m.st)), Math.round(m.hp * 100), m.down ? 1 : 0, r1(m.vx), r1(m.vz), -1])] });
  },
  snap(d) {
    const df = num(d.t) - G.t; G.t += abs(df) > 1 ? df : df * .15; const o = G.idol, st = num(d.i, 0, 3); if (o.st < 3 && !(o.st === .5 && st < 1) && st !== o.st) { o.st = st; o.c = 0; o.in = false; } G.midas = floor(num(d.md, 0, 20)); G.swarm = num(d.sw, 0); G.wave = num(d.wv); G.fu = num(d.fu, 0); G.den.st = num(d.dn, 0, 2);
    for (const q of (d.p || []).slice(0, 4)) { const m = CO.mates.get('s' + floor(num(q[0], 0, 3))); if (m && m.slot !== CO.slot) CO.pose(m, q.slice(1)); }
    const old = new Map(G.foes.map(e => [e.id, e])), f = String(d.f || '').slice(0, 4000), ks = KS(), Q = TIERS[G.tier], dm = 1.1 * Q.dmg * (1 + G.t / 60 * SLOW * .15), put = (id, k, x, z, mk) => { let e = old.get(id); if (e && e.k !== k) { old.delete(id); e.dead = true; e = null; } if (!e) { e = { id, k, x, z, y: H(x, z), kx: 0, kz: 0, fl: 0, sl: 0, a: rnd(0, 6), cd: 9, st: 0, up: 0, face: 0, ...mk() }; G.foes.push(e); } else old.delete(id); e.vx = (x - (e.tx === undefined ? x : e.tx)) * 10; e.vz = (z - (e.tz === undefined ? z : e.tz)) * 10; if (hypot(e.vx, e.vz) > 60) e.vx = e.vz = 0; if (hypot(x - e.x, z - e.z) > 14) { e.x = x; e.z = z; } e.tx = x; e.tz = z; return e; };
    const flag = (e, sl, sto, fl) => { if (sl) { e.sl = max(e.sl, .16); e.sl0 = max(e.sl0 || 0, e.sl); } if (sto && !(e.stone > G.t)) e.stone = e.st0 = G.t + .16; if (fl) e.fl = max(e.fl, .08); };
    for (let i = 0; i + 10 <= f.length; i += 10) { const k = ks[A64.indexOf(f[i + 2])], g = A64.indexOf(f[i + 3]); if (!k || g < 0) continue; const F = FOES[k], el = g & 1, fu = g & 16 ? 100 : g & 8 ? 10 : undefined, s = A64.indexOf(f[i + 9]) / 18; const e = put(d2(f, i), k, d2(f, i + 4) / 8 - 250, d2(f, i + 6) / 8 - 250, () => ({ s, el: !!el, fu, v: F.v, r: F.r * (el ? 1.7 : 1) * (fu ? fu > 10 ? 1.75 : 1.3 : 1), xp: F.xp * (el ? 12 : fu ? fu > 10 ? 25 : 5 : 1), dmg: F.dmg * dm * (fu ? fu > 10 ? 4 : 2 : 1) })); e.max = 63; e.hp = max(1, A64.indexOf(f[i + 8])); flag(e, g & 2, g & 4, g & 32); }
    for (const q of (d.b || []).slice(0, 12)) { const k = ks[num(q[1], 0, 63)]; if (!k) continue; const g = num(q[7]), e = put(num(q[0], 0, 4095), k, num(q[2], -R, R), num(q[3], -R, R), () => ({ s: num(q[4], .1, 12), boss: num(q[10], 0, 99) || undefined, mini: num(q[10]) ? undefined : 1, n: String(q[11]).slice(0, 40), v: 4, r: num(q[16], 0, 20), xp: 40, loot: num(q[15], 0, 5), last: !!(g & 16), dmg: num(q[14], 0, 1e5) })); e.hp = num(q[5], 0); e.max = num(q[6], 1); e.rage = g & 4; e.ly = num(q[8], 0, 40); e.tf = num(q[9], -7, 7); e.tm = num(q[13], 0, 1); const a = q[12]; if (Array.isArray(a)) { const t = num(a[1], 0); if (e.an && e.an.k === a[0] && abs(e.an.t - t) < .4) e.an.t += (t - e.an.t) * .3; else e.an = { k: String(a[0]).slice(0, 8), t }; e.an.w = num(a[2], .01, 20); e.an.d = num(a[3], .02, 30); e.an.n = num(a[4], 1, 5); } else e.an = null; flag(e, g & 1, g & 2, g & 8); }
    for (const e of old.values()) e.dead = true; if (!G.foes.some(e => e.boss && !e.dead)) G.boss = null;
  },
  foes(dt) { // viesis: tikai kustina to, ko atsūta saimnieks, un pārbauda, vai kāds nav pieskāries
    grid.clear(); for (const e of G.foes) { const c = floor(e.x / 2.5) * 4096 + floor(e.z / 2.5), l = grid.get(c); l ? l.push(e) : grid.set(c, [e]); }
    for (const e of G.foes) {
      if (e.dead) continue; const k = 1 - exp(-11 * dt), ox = e.x, oz = e.z; if (e.tx !== undefined) { e.x += (e.tx + e.vx * .1 - e.x) * k; e.z += (e.tz + e.vz * .1 - e.z) * k; } const v = hypot(e.x - ox, e.z - oz) / max(dt, .001), tg = CO.aim(e), dx = p.x - e.x, dz = p.z - e.z, d = hypot(dx, dz); e.sl -= dt; e.sl0 = (e.sl0 || 0) - dt; e.fl -= dt; e.y += (max(H(e.x, e.z), e.boss ? GFX.WL - .5 : -99) - e.y) * min(1, dt * 14);
      if (e.boss && BOSS.has(e.k)) { G.boss = e.hp > 0 ? e : G.boss; if (e.an) e.an.t += dt; e.a += dt * (v > .5 ? max(2.4, v * 1.15) / e.s * 3.4 : .8); e.mv = (e.mv || 0) + ((e.tm || 0) - (e.mv || 0)) * k; const q = (e.tf || 0) - (e.face || 0); e.face = (e.face || 0) + atan2(sin(q), cos(q)) * k; if (d < e.r * .85 + .5 && p.y < e.y + 2.2 * e.s && !(e.ly > 2.6)) ouch(e.dmg, e); continue; }
      e.a += dt * min(v, 14) * 2.2; e.face = atan2(tg.x - e.x, tg.z - e.z); if (d < e.r + .55 && p.y < e.y + (FOES[e.k].fly ? 5 : 1.35) * e.s) ouch(e.dmg, e);
    } G.foes = G.foes.filter(e => !e.dead);
  },
  /* gaita */
  go() { if (!CO.host) return; CO.rid = floor(Math.random() * 1e9) + 1; CO.run = 0; const t = tier(), sd = floor(Math.random() * 2 ** 30) + 1; CO.begin(sd, t); const q = o => [r1(o.x), r1(o.z), r2(o.ry)]; CO.goMsg = { k: 'go', r: CO.rid, seed: sd, t, i: q(G.idol), h: G.chests.map(q), c: G.camps.map(o => [...q(o), Object.keys(SHRINES).indexOf(o.k)]) }; CO.send(CO.goMsg); },
  begin(sd, t, d) {
    CO.tier = t; CO.run = 1; CO.miss = 0; CO.seed = sd; CO.q = []; CO.acts = []; CO.dm.clear(); CO.acc = 0; for (const m of CO.mates.values()) { m.live = m.down = 0; CO.undoll(m); } start(); p.x = CO.slot * 1.8 - 2; p.z = CO.slot % 2 * 1.4; p.y = camY = H(p.x, p.z); if (!d) return; G.foes = []; const at = (o, q) => { o.x = num(q[0], -R, R); o.z = num(q[1], -R, R); o.ry = num(q[2], -9, 9); o.y = H(o.x, o.z); return o; }, sk = Object.keys(SHRINES);
    if (Array.isArray(d.i)) at(G.idol, d.i); if (Array.isArray(d.h)) G.chests = d.h.slice(0, 60).map(q => at({}, q)); if (Array.isArray(d.c)) G.camps = d.c.slice(0, 40).map(q => at({ c: 0, k: sk[num(q[3], 0, sk.length - 1)] || 'well' }, q)); solids();
  },
  tick(dt) {
    const k = 1 - exp(-12 * dt); for (const m of CO.mates.values()) if (m.live) { if (hypot(m.tx - m.x, m.tz - m.z) > 12) { m.x = m.tx; m.z = m.tz; m.y = m.ty; } m.x += (m.tx + m.vx * .1 - m.x) * k; m.z += (m.tz + m.vz * .1 - m.z) * k; m.y += (m.ty - m.y) * k; m.d += atan2(sin(m.td - m.d), cos(m.td - m.d)) * k; }
    if (CO.host) { if (G.idol.st === .5) { if ((G.idol.w = (G.idol.w || 0) + dt) > 25) summon(); } if (G.down && ![...CO.mates.values()].some(m => m.live && !m.down)) { finish(false); return; } } if ((CO.acc += dt) >= .1) { CO.acc = 0; CO.flush(); }
  },
  fall() { G.down = 12; p.vx = p.vz = 0; p.slide = false; burst(p.x, p.y + 1, p.z, 20, [1, .3, .3]); sfx('lose', 0); CO.ev(['d', 0]); CO.ds = 0; if (!CO.mates.size) finish(false); },
  wait(dt) { G.hp = 0; G.down = max(.01, G.down - dt); const n = Math.ceil(G.down), l = [...CO.mates.values()].filter(m => m.live && !m.down); if (n !== CO.ds) { CO.ds = n; say(`Back in ${n} s`); } if (G.down <= .02 && l.length) { const m = pick(l); G.down = 0; p.x = m.x + 1; p.z = m.z + 1; p.y = H(p.x, p.z); p.vy = 0; G.hp = S.hp * .6; G.inv = G.bl = 3; G.fx.push({ k: 'boom', x: p.x, y: p.y, z: p.z, r: 6, t: 0, d: .5, c: [1, .9, .5] }); say('You are back'); sfx('heal'); } },
  gift(s = CO.slot) { if (CO.host) CO.ev(['g', s]); else if (CO.run) CO.act(['gift']); },
  pray(c) { const i = G.camps.indexOf(c); CO.host ? CO.ev(['c', i]) : CO.act(['camp', i]); },
  won() { if (CO.guest) { CO.act(['win']); G.idol.c = .4; return; } if (G.idol.st === 3) return; CO.ev(['v']); clear(); },
  over(win) { if (!win) CO.ev(['z']); CO.flush(); },
  draw(dt) {
    for (const m of CO.mates.values()) {
      if (!CO.run || !m.live) { if (m.g) m.g.visible = false; continue; } if (!m.g) { m.g = new THREE.Group(); m.g.scale.setScalar(1.2 * HSZ); m.b = person(m.h, m.g); scene.add(m.g); } m.g.visible = true; m.g.position.set(m.x, m.y + (m.down ? .35 : 0), m.z); m.g.rotation.set(m.down ? -1.45 : 0, m.d, 0, 'YXZ');
      const o = [body, footL, footR, man, p.swing, p.jab, p.pound], sp = hypot(m.vx, m.vz); ({ body, footL, footR, man } = m.b); p.swing = p.jab = p.pound = 0; m.ph = (m.ph || 0) + dt * 11.5 * clamp(sp / 7.6, .6, 1.35); pose(m.down ? 'idle' : m.st || 'idle', m.st === 'run' ? m.ph : clock * 2.4, clamp(sp / 20, 0, 1), dt); [body, footL, footR, man, p.swing, p.jab, p.pound] = o;
      pools.shadow.put(m.x, H(m.x, m.z) + .07, m.z, 0, .75); const c = parseInt(PCOL[m.slot].slice(1), 16); pools.ring.put(m.x, H(m.x, m.z) + .14, m.z, 0, .95, 1, .95, 0, 0, (c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255);
    }
  },
  tags(at, word) { for (const m of CO.mates.values()) if (m.live) { const q = at(m.x, m.y + (m.down ? 1.4 : 2.7), m.z); if (!q || q[0] < 0 || q[0] > W || q[1] < 0) continue; word(CO.name(m), q[0], q[1], PCOL[m.slot], PC ? 18 : 14); X.fillStyle = '#14100e'; X.fillRect(q[0] - 27, q[1] + 5, 54, 7); X.fillStyle = m.down ? '#ff4a3a' : '#58d068'; X.fillRect(q[0] - 26, q[1] + 6, 52 * m.hp, 5); } },
  /* ekrāns */
  paint() { if (mode === 'menu' && screen === 'coop') CO.lobby(); },
  lobby(err) {
    mode = 'menu'; screen = 'coop'; $('hud').hidden = true; const esc_ = typeof err === 'string' ? err : '';
    if (!CO.on) { const old = $('cc') ? $('cc').value : ''; show(frame('Play together', `<div class="coop"><p>Fight together with up to 3 friends over the internet. Everyone gets the loot, and you come back while a friend is still standing.</p>${esc_ ? `<p><q>${esc_}</q></p>` : ''}<div class="jr"><button class="st gold" id="mk">Create a room</button><i></i><input id="cc" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123" aria-label="Room code" value="${esc(old)}"> <button class="st blue" id="jn">Join a room</button></div><p class="fine" id="how2">Players connect directly, so their devices can see each other's internet address. Play with people you know.</p></div>`, { c: 'big' }), 'dim');
      const go = () => { const c = LINK.clean($('cc').value); if (c.length === 6) CO.open(false, c); else { sfx('deny'); $('cc').focus(); } }; on('back', menu); on('mk', () => CO.open(true, LINK.code())); on('jn', go); $('cc').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); }; if (window.claude && window.claude.use) LINK.room().then(r => { const e = $('how2'); if (r && e) e.textContent = 'Everyone who opens this page can join with the code.'; }); return; }
    const l = [[CO.slot, save.hero, 1], ...[...CO.mates.values()].map(m => [m.slot, m.h])].sort((a, b) => a[0] - b[0]), t = CO.host ? tier() : CO.lt || 0;
    show(frame('Play together', `<div class="coop">${CO.ok ? `${CO.host ? '<p>Tell your friends this code</p>' : '<p>Room code</p>'}<div class="cd" translate="no">${CO.code}</div><div class="pls">${[0, 1, 2, 3].map(i => { const q = l.find(q => q[0] === i); return q ? `<span style="border-color:${PCOL[i]}">${face(q[1])}<bdi translate="no">${first(HEROES[q[1]])}</bdi><em>${q[2] ? 'you' : i ? '&nbsp;' : 'Host'}</em></span>` : '<span class="e"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#fff"/><path d="M4 21c0-9 16-9 16 0z" fill="#fff"/></svg><em>&nbsp;</em></span>'; }).join('')}</div><p><b>${TIERS[t].n.replace(/ (\d)/, ', stage $1')}</b></p><p>${CO.host ? l.length < 2 ? 'Waiting for friends...' : '' : 'Waiting for the host to start'}</p>` : '<p>Connecting...</p>'}</div>`, { c: 'big', x: 0, foot: `<button class="st" id="lv">Leave the room</button>${CO.ok ? `<button class="st blue" id="hr">Hero</button>${CO.host ? `<button class="st blue" id="wo">World</button><button class="st ${l.length > 1 ? 'gold' : 'dead'}" id="go">Start</button>` : ''}` : ''}` }), 'dim');
    on('lv', menu); on('hr', heroes); on('wo', worlds); on('go', () => { if (CO.mates.size) { wide(); CO.go(); } else sfx('deny'); });
  }
};
function reset(demo) {
  S = { ...BASE };
  const h = HEROES[save.hero]; h.f(S); for (const s of SHOP) if (save.shop[s.id]) s.f(S, save.shop[s.id]);
  G = { tier: demo ? 0 : tier(), gain: [], sh: S.shield, hitAt: -9, still: 0, mi: 0, eggs: [], wish: 0, bk: 0, id: h.id, pals: [], breath: 0, t: 0, hp: S.hp, lvl: 1, xp: 0, need: 4, kills: 0, gold: 0, foes: [], shots: [], zones: [], pw: 4, bad: [], drops: [], bits: [], fx: [], nums: [], arms: [], pas: {}, items: [], chests: [], camps: [], bossI: 0, midas: 0, haz: [], swarm: 0, sw: 0, boss: null, inv: 0, spawn: 0, wave: 0, opened: 0, pend: 0, rr: 2, won: false, endless: 0, pots: [], broke: 0, gems: 0, sum: 0, got: [], buf: {}, med: 0, px: {}, fu: 0, fs: 0, den: { st: 0 } }; if (!demo) G.fog = newFog();
  Object.assign(p, { x: 0, y: H(0, 0), z: 0, vx: 0, vz: 0, vy: 0, dir: 0, ground: true, jumps: 0, slide: false, roll: 0 });
  addArm(h.w);
  const spot = (a, b, big) => { for (let i = 0; i < 900; i++) { const sq = i < 500 ? 1 : i < 700 ? .8 : .6, an = rnd(0, PI * 2), d = rnd(a, b), x = cos(an) * d, z = sin(an) * d; let ok = H(x, z) > GFX.WL + .3; if (big) { const q = path(x, z); if (q < (big > 1 ? 6.5 : 5.5) || q > (big > 1 ? 11 : 9) || max(...[0, 1, 2, 3].map(i => abs(H(x + cos(i * 1.571) * 3, z + sin(i * 1.571) * 3) - H(x, z)))) > 1.5) ok = false; } near(x, z, t => { if (hypot(t.x - x, t.z - z) < (big > 1 ? 7.5 : big ? 5 : 3)) ok = false; }); for (const m of MARKS_) if (hypot(m.x - x, m.z - z) < m.r + (big > 1 ? 14 : big ? 9 : 3) * sq) ok = false; for (const o of [...G.chests, ...G.camps, ...(G.idol ? [G.idol] : [])]) if (hypot(o.x - x, o.z - z) < (o === G.idol || big > 1 ? 34 : big && o.k ? 30 : 17) * sq) ok = false; if (ok) return { x, z, y: H(x, z) }; } { const an = rnd(0, PI * 2), x = cos(an) * 60, z = sin(an) * 60; return { x, z, y: H(x, z) }; } };
  if (CO.seed) rng = seeded(CO.seed); setWorld(TIERS[G.tier].w, TIERS[G.tier].s); p.y = H(0, 0); G.chests.push({ x: 5, z: -9, y: H(5, -9), ry: -.5 }); G.hearth = { ...FIRE, y: H(FIRE.x, FIRE.z) }; G.idol = { ...spot(105, 165, 2), c: 0, st: 0, t: 0 }; G.idol.ry = atan2(-G.idol.x, -G.idol.z);
  { const n = 3 + floor(rnd(0, 3)), a0 = rnd(0, PI * 2); for (let i = 0; i < 12; i++) { const e = spawn(WORLDS[WD].arena[0][0], { net: 1 }), a = a0 + i % n / n * PI * 2 + rnd(-.45, .45), d = rnd(17, 29); e.x = cos(a) * d; e.z = sin(a) * d; e.y = H(e.x, e.z); } } // katru reizi citi virzieni, visapkārt
  for (let i = 0; i < 42; i++) G.chests.push({ ...spot(i < 6 ? 18 : 40, i < 6 ? 60 : R - 14), ry: rnd(0, 6) });
  for (let i = 0; i < 27; i++) G.camps.push({ ...spot(i < 9 ? i ? 32 : 20 : i < 18 ? 85 : 145, i < 9 ? i ? 98 : 34 : i < 18 ? 155 : R - 16, 1), ry: rnd(0, 6.28), c: 0, k: ['well', 'greed', 'well', 'fight', 'well', 'well', 'fight', i > 9 ? 'well' : 'greed', 'well'][i % 9] });
  if (CO.seed) { rng = Math.random; CO.seed = 0; } solids(); if (!demo) hide();
  for (let i = 0; i < 110; i++) addPot(1); if (demo) return; if (!save.n.runs) [['loot', -3.4, -5.5, .5], ['loot', 1.2, -6, .6], ['dia', -.8, -10, .3]].forEach(([k, x, z, s], i) => Object.assign(G.pots[i], { k, x, z, s, y: H(x, z), new: 1 })); count('runs');
  slots();
}
/* puķu podi: puķe aug, un lielāka puķe dod vairāk */
function addPot(first) {
  let x, z, i = 0, ok; do { const a = rnd(0, PI * 2), d = sqrt(random()) * (R - 14); x = cos(a) * d; z = sin(a) * d; ok = H(x, z) > GFX.WL + .3 && hypot(x - p.x, z - p.z) > (first ? 9 : 32) && abs(denR({ x, z }) - 19) > 5; near(x, z, t => { if (hypot(t.x - x, t.z - z) < t.r + 1.4) ok = false; }); for (const o of [...G.pots, ...G.chests, ...G.camps, G.idol]) if (hypot(o.x - x, o.z - z) < (o === G.idol ? 9 : 6)) ok = false; } while (!ok && i++ < 50);
  G.pots.push({ k: random() < .13 + S.luck * .02 ? 'dia' : 'loot', x, z, y: H(x, z), s: first ? random() ** 1.6 : 0, v: 1 / rnd(80, 160), a: rnd(0, 6), t: 0 });
}
/* divi podi: dzeltenā puķe (zelts vai XP) un ledaini zilā (dimanti) */
function smash(o) {
  const P = POTS[o.k], st = min(4, floor(o.s * 4.999)), T = 1 + G.t / 110, au = random() < .5; o.dead = true; G.broke++; count('pots'); sfx('pot', .02); burst(o.x, o.y + .4, o.z, 10, o.k === 'dia' ? [.3, .5, 1] : [.85, .45, .26]); burst(o.x, o.y + .9, o.z, 6, P.c); shake = max(shake, .08); if (st > 3) count('big');
  const put = (k, n, v) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = .5 + i * .2; drop(k, o.x + cos(a) * d, o.z + sin(a) * d, v); } };
  if (o.k === 'dia') { put('dia', [1, 1, 1, 2, 3][st], 1); note(o, `+${[1, 1, 1, 2, 3][st]} diamond${st > 2 ? 's' : ''}`, '#bfe9ff'); }
  else if (au) { const v = Math.ceil((4 + st * st * 1.6) * (1 + G.t / 220) / (2 + st * 2)); put('coin', 2 + st * 2, v); note(o, 'Gold!', '#ffd24a'); }
  else { put('gem', 2 + st * 2, Math.ceil((2.5 + st * st * 1.8) * T / (2 + st * 2))); note(o, 'XP!', '#7ff0de'); }
}
const note = (o, t, c) => G.nums.push({ x: o.x, y: o.y + 1.4, z: o.z, t: -.5, v: t, col: c });
/* spēks, kas izkrita no monstra */
function boost(k, x, z) {
  const P = POWS[k], m = S.pmul; count('pow'); sfx('pow'); say(PC ? `${P.n}: ${P.d}` : P.n); burst(p.x, p.y + 1, p.z, 14, P.c); G.fx.push({ k: 'boom', x: p.x, y: p.y, z: p.z, r: 4, t: 0, d: .4, c: P.c }); if (P.t) G.buf[k] = P.t * m * S.dur;
  if (k === 'magnet') { count('mag'); for (const q of G.drops) if (q.k !== 'heart' && q.k !== 'pow') q.go = true; } if (k === 'heart') heal(S.hp * .4 * m); if (k === 'safe') G.inv = max(G.inv, P.t * m);
  if (k === 'ice') for (const e of G.foes) e.sl = max(e.sl, (e.boss ? 2 : 6) * m); if (k === 'bomb') { boomAt(p.x, p.z, 13, (55 + G.t * .5) * m, [1, .5, .2]); shake = .6; }
}
const powDrop = (x, z) => { const l = Object.keys(POWS), n = G.drops.filter(d => d.k === 'pow').length; if (n < 8) drop('pow', x, z, pick(l)); };

/* ---------- noslēpumi: katrā kartē 3 pūces (vienmēr tajās pašās vietās), veca karte un kaut kas dīvains ---------- */
function hide() {
  let s = 31 + WD * 7 + ST * 53; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, dry = (x, z, q) => { let ok = H(x, z) > GFX.WL + .4 && path(x, z) > q && denR({ x, z }) > 27; near(x, z, t => { if (hypot(t.x - x, t.z - z) < t.r + 1) ok = false; }); return ok; };
  const far = (rn, a, b, q) => { for (let i = 0; i < 400; i++) { const an = rn() * PI * 2, d = a + rn() * (b - a), x = cos(an) * d, z = sin(an) * d; if (dry(x, z, q) && ![...G.camps, G.idol, ...G.eggs].some(o => hypot(o.x - x, o.z - z) < 12)) return { x, z, y: H(x, z), ry: atan2(-x, -z) }; } return { x: 20, z: 90, y: H(20, 90), ry: 0 }; };
  for (let i = 0; i < 3; i++) { const o = far(r, [60, 115, 165][i], [100, 155, 220][i], 8.5); if (!(save.eggs['o' + WD] || []).includes(i)) G.eggs.push({ ...o, k: 'owl', i }); }
  G.eggs.push({ ...far(random, 50, 180, 7), k: 'scroll' }, { ...far(random, 80, 210, 7), k: ['horse', 'apple', 'sisy'][WD] });
}
function secrets(dt) {
  for (const o of G.eggs) {
    const d = hypot(o.x - p.x, o.z - p.z); if (o.vx) { o.x += o.vx * dt; o.z += o.vz * dt; o.y = H(o.x, o.z); o.roll = (o.roll || 0) + dt * 5; for (const e of G.foes) if (hypot(e.x - o.x, e.z - o.z) < e.r + 1.7 && G.t - (e.rl || -9) > .4) { e.rl = G.t; hurt(e, 60 + G.t, o.vx, o.vz); } if ((o.life -= dt) < 0) { o.dead = true; boomAt(o.x, o.z, 5, 60, [.7, .6, .6]); give(true); } continue; }
    if (d < 20 && !o.hum) { o.hum = 1; sfx('hush', 0); if (o.k !== 'digx') say('You hear a soft chime...'); } if (d > 1.9 || p.y - o.y > 3) continue;
    burst(o.x, o.y + 1, o.z, 26, [1, .9, .5]); G.fx.push({ k: 'boom', x: o.x, y: o.y, z: o.z, r: 6, t: 0, d: .5, c: [1, .85, .4] }); sfx('secret', 0); o.dead = o.k !== 'sisy';
    if (o.k === 'owl') { const l = save.eggs['o' + WD] = [...(save.eggs['o' + WD] || []), o.i]; top1('owl1', l.length); top1('owls', [0, 1, 2].reduce((a, w) => a + (save.eggs['o' + w] || []).length, 0)); drop('dia', o.x + 1, o.z, 1); drop('dia', o.x - 1, o.z, 1); drop('dia', o.x, o.z + 1, 1); toast(ICON.owl, '#5b3f9a', `Owl ${l.length} of 3`, `Athena's owls watch over ${WORLDS[WD].n}`, 1); }
    if (o.k === 'scroll') { let q; for (let i = 0; i < 60; i++) { const a = rnd(0, PI * 2), e = rnd(30, 110), x = cos(a) * e, z = sin(a) * e; q = { x, z }; if (H(x, z) > GFX.WL + .4 && hypot(x - p.x, z - p.z) > 25 && denR(q) > 27) break; } G.dig = { ...q, y: H(q.x, q.z), ry: 0, k: 'digx' }; toast(ICON.scroll, '#8a5a2c', 'Old map', 'A red X is on your map now. Go and dig!', 1); }
    if (o.k === 'digx') { count('dig'); give(true, 2); for (let i = 0; i < 10; i++) drop('coin', o.x + rnd(-3, 3), o.z + rnd(-3, 3), 6); for (let i = 0; i < 4; i++) drop('dia', o.x + rnd(-2, 2), o.z + rnd(-2, 2), 1); G.dig = null; }
    if (o.k === 'horse') { count('horse'); say('It was a trap!'); for (let i = 0; i < 8; i++) { const e = spawn('goblin'); e.x = o.x + cos(i * .785) * 3.5; e.z = o.z + sin(i * .785) * 3.5; e.y = H(e.x, e.z); } give(true); }
    if (o.k === 'apple') { count('apple'); S.hp += 25; heal(S.hp); toast(ICON.apple, '#b8791a', 'Golden apple', '+25 max health and a full heal', 1); }
    if (o.k === 'sisy') { count('rock'); const q = hypot(o.x - p.x, o.z - p.z), an = q > .1 ? atan2(o.x - p.x, o.z - p.z) : p.dir; o.vx = sin(an) * 15 || .01; o.vz = cos(an) * 15; o.life = 3; say('There it goes again...'); sfx('boom'); }
  }
  if (G.dig && !G.eggs.includes(G.dig)) G.eggs.push(G.dig); G.eggs = G.eggs.filter(o => !o.dead);
  if (p.sp < .3) { const w = G.still; G.still += dt; if (w < 15 && G.still >= 15) count('still'); } else G.still = 0;
}
const addArm = k => G.arms.push({ k, lvl: 1, dmg: 1, rate: 1, area: 1, count: 0, t: .3, hit: new Map() });
const cost = () => G.opened ? floor(12 * 1.38 ** (G.opened - 1)) : 0; // pirmā lāde par brīvu

/* ---------- cīņa ---------- */
let UID = 0;
const SLOW = .8, XPK = .33; // gājiens ilgst ap 10 minūtēm: monstri kļūst stiprāki lēnāk, un XP ir mazāk
const arenaWon = () => { count('arena'); say('Battle won!'); sfx('quest'); give(true); };
function spawn(k, o = {}) {
  let x, z, i = 0; const p = CO.pick(), mv = hypot(p.vx, p.vz) > 3, inn = denR(p) < 18; // alā monstri izlien no sienām
  do { const a = mv && random() < .3 ? atan2(p.vz, p.vx) + rnd(-1.3, 1.3) : rnd(0, PI * 2), d = rnd(24, 34); x = p.x + cos(a) * d; z = p.z + sin(a) * d; if (inn) { const q = denAt(a, rnd(9, 14)); x = q.x; z = q.z; } } while ((hypot(x, z) > R - 6 || (inn ? hypot(x - p.x, z - p.z) < 8 : denR({ x, z }) < 24)) && ++i < 20);
  const f = FOES[k], m = G.t / 60 * SLOW, el = !o.boss && !o.mini && !o.fu && (o.el || G.t > 80 && random() < .025 + S.giant), Q = TIERS[G.tier], hs = (1 + m * .6 + m * m * .24) * (1 + G.endless * .5) * Q.hp * (1 + S.curse * .25) * CO.hard();
  const e = { id: UID = (UID + 1) % 4096, k, x, z, y: H(x, z), s: (o.s || 1) * rnd(.92, 1.1) * (el ? 1.8 : 1), hp: o.hp ? o.hp * Q.hp * CO.hard() : f.hp * hs * (el ? 7 : 1) * (o.fu || 1), v: (o.v || f.v) * rnd(.9, 1.1) * (1 + min(m, 12) * .02), dmg: (o.dmg || f.dmg) * 1.1 * Q.dmg * (1 + m * .15) * (o.fu ? o.fu > 10 ? 4 : 2 : 1), fu: o.fu, r: f.r * (o.s || 1) * (el ? 1.7 : 1), xp: f.xp * (el ? 12 : o.fu ? o.fu > 10 ? 25 : 5 : 1), el, boss: o.boss, mini: o.mini, n: o.n, mn: o.m, kx: 0, kz: 0, fl: 0, sl: 0, a: rnd(0, 6), cd: rnd(1.5, 4), st: 0, up: 0 };
  e.max = e.hp; if (!CO.guest || o.net) G.foes.push(e); return e;
}
function hurt(e, d, kx = 0, kz = 0) {
  if (e.dead) return; d *= S.dmg * (e.el || e.boss || e.mini ? S.elite : 1) * rnd(.9, 1.1) * (G.buf.rage > 0 ? 1 + S.pmul : 1); const c = random() < S.crit; if (c) d *= S.critd + max(0, S.crit - 1);
  if (!CO.guest) e.hp -= d; e.fl = .12; const kb = S.kb * (e.boss ? .06 : e.mini ? .15 : e.el ? .35 : FOES[e.k].heavy ? .5 : 1); if (!CO.guest) { e.kx += kx * kb; e.kz += kz * kb; }
  if (S.slow && random() < S.slow) e.sl = 2; if (S.leech && random() < S.leech) heal(1);
  if (!save.nonum && G.nums.length < 45) G.nums.push({ x: e.x + rnd(-.4, .4), y: e.y + 1.7 * e.s, z: e.z, t: 0, v: max(1, Math.round(d)), c }); sfx(c ? 'crit' : 'hit', c ? .09 : .06);
  CO.hit = e.id; if (CO.guest) { CO.deal(e, d, kx * kb, kz * kb); return; } if (e.hp <= 0) kill(e);
}
function kill(e) {
  const ech = CO.echo; CO.echo = 0; kill_(e); CO.echo = ech;
}
function kill_(e) {
  if (CO.host) CO.ev(['k', e.id]); e.dead = true; G.kills++; count('kills'); if (e.el) count('el'); sfx(FOES[e.k].a, .09); sfx('kill', .06); if (e.sh && --e.sh.left === 0) { CO.ev(['a']); arenaWon(); } if (e.boss && BOSS.has(e.k)) { G.fx.push({ k: 'fall', e, t: 0, d: 1.5 }); e.an = null; e.ly = 0; for (const h of G.haz) if (!G.foes.some(o => o.boss && !o.dead)) h.t = 1e3; } else G.fx.push({ k: 'dead', q: e.k + '0', x: e.x, z: e.z, s: e.s, a: e.face || 0, t: 0, ph: e.a, d: e.boss || e.mini ? 1.3 : .85, vx: e.kx * .4, vz: e.kz * .4 }); G.stop = max(G.stop || 0, e.boss ? .5 : e.mini ? .25 : e.el ? .07 : 0); burst(e.x, e.y + .6 * e.s, e.z, e.boss ? 40 : e.mini ? 28 : 6, FOES[e.k].c);
  if (FOES[e.k].bomb) { boomAt(e.x, e.z, 3, 0, [.9, .8, .6]); }
  drop('gem', e.x, e.z, e.boss ? 40 : e.mini ? 14 + G.t / 10 | 0 : e.xp);
  if (random() < .2 || e.el) drop('coin', e.x + .5, e.z, e.el ? 12 : 1 + floor(G.t / 120)); if (random() < .006 * (1 + S.luck)) drop('heart', e.x, e.z + .5, 25); if (random() < .011 * S.pdrop * (1 + S.luck * .4) || e.el && random() < .3) powDrop(e.x - .5, e.z);
  if (e.mini) { count('mini'); G.mi++; for (let i = 0; i < 8; i++) drop('coin', e.x + rnd(-3, 3), e.z + rnd(-3, 3), 4); drop('dia', e.x, e.z + 1, 1); powDrop(e.x + 1.5, e.z); shake = .5; sfx('boom'); say(`${e.n} is beaten!`); trove(e, 1, .8); }
  if (e.stone > G.t) boomAt(e.x, e.z, 2.6, 16, [.8, .8, .75]);
  if (S.boom && random() < S.boom) boomAt(e.x, e.z, 3.2, 18, [1, .3, .2]);
  if (e.boss) {
    for (let i = 0; i < 14; i++) drop('coin', e.x + rnd(-4, 4), e.z + rnd(-4, 4), 5); drop('heart', e.x + 1, e.z, 60); drop('pow', e.x, e.z + 2, 'magnet'); count('boss'); for (let i = 0; i < (e.last ? 5 : 2); i++) drop('dia', e.x + rnd(-3, 3), e.z + rnd(-3, 3), 1); shake = .8; sfx('boom'); G.boss = null; G.bk++; top1('rb', G.bk); trove(e, e.loot || 2, 1.25);
    if (e.den) { G.den.st = 2; for (let i = 0; i < 4; i++) drop('dia', e.x + rnd(-3, 3), e.z + rnd(-3, 3), 1); say('The cave is empty now. Take the treasure!'); }
    if (e.last && !G.foes.some(q => q.last && !q.dead)) { G.idol.st = 2; G.idol.t = G.idol.c = 0; G.idol.in = false; G.swarm = max(G.swarm, .01); say(`${e.n} is beaten! Open the chest`); sfx('win', 0); }
  }
}
/* bosa lāde: nokrīt tur, kur krita boss; pieej klāt, vāks atveras un izlido mantas */
function trove(e, n, s) {
  let x = e.x, z = e.z, ok = false; const l = hypot(x, z), m = R - 9; if (l > m) { x *= m / l; z *= m / l; } const x0 = x, z0 = z;
  for (let i = 0; i < 90 && !ok; i++) { const a = i * 2.4, d = i * .16; x = x0 + cos(a) * d; z = z0 + sin(a) * d; ok = H(x, z) > GFX.WL + .25 && hypot(x, z) < R - 7; if (!ok) continue; near(x, z, t => { if (hypot(t.x - x, t.z - z) < t.r + 1.7) ok = false; }); for (const [o, q] of [[G.idol, 7.5], [G.hearth, 3.5], ...G.camps.map(c => [c, 4]), ...G.chests.map(c => [c, 3])]) if (hypot(o.x - x, o.z - z) < q) ok = false; }
  G.chests.push({ x, z, y: H(x, z), ry: atan2(p.x - x, p.z - z), big: s, n, from: e.n, t: 0, op: 0 });
}
function troves(dt) {
  for (const c of G.chests) if (c.big) {
    const w = c.t; c.t += dt; if (w < .55 && c.t >= .55) { sfx('slam'); shake = max(shake, .3); burst(c.x, c.y + .3, c.z, 14, [1, .8, .3]); }
    if (!c.open && c.t > .9 && hypot(c.x - p.x, c.z - p.z) < 2.9 && p.y - c.y < 3) { c.open = true; sfx('chest', 0); G.inv = max(G.inv, 1.4); count('trove'); }
    if (c.open) { const o = c.op; c.op += dt; if (o < .3 && c.op >= .3) burst(c.x, c.y + 1.2, c.z, 26, [1, .85, .3]); if (o < .85 && c.op >= .85) { const l = []; for (let i = 0; i < c.n; i++) l.push(loot(c.n > 1, c.n > 1 && !i ? 1 : 0, l)); G.gain.push({ from: c.from, big: c.n > 1, l }); } }
  }
  if (G.chests.some(c => c.op >= .85)) { for (const c of G.chests) if (c.op >= .85) burst(c.x, c.y + .8, c.z, 20, [1, .8, .3]); G.chests = G.chests.filter(c => !(c.op >= .85)); }
}
function drop(k, x, z, v) {
  if (CO.run && hypot(x - p.x, z - p.z) > 24) { const a = rnd(0, 6.28), d = rnd(3, 7); x = p.x + cos(a) * d; z = p.z + sin(a) * d; } // drauga nogalinātais: laupījums parādās arī pie tevis
  if (k === 'gem' && G.drops.length > 230) { const d = G.drops.find(q => q.k === 'gem' && !q.go); if (d) { d.v += v; return; } }
  G.drops.push({ k, x, z, y: H(x, z) + .5, v, a: rnd(0, 6), t: 0 });
}
function burst(x, y, z, n, c) { for (let i = 0; i < n && G.bits.length < 230; i++) G.bits.push({ x, y, z, vx: rnd(-5, 5), vy: rnd(2, 8), vz: rnd(-5, 5), t: rnd(.35, .7), c, s: rnd(.6, 1.5) }); }
function boomAt(x, z, r, d, c = [1, .6, .2]) {
  const y = H(x, z); G.fx.push({ k: 'boom', x, y, z, r, t: 0, d: .32, c }); burst(x, y + .4, z, 7, c); if (r > 2.4) sfx('boom', .09);
  if (d) for (const e of G.foes) { const q = hypot(e.x - x, e.z - z); if (q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * 7, (e.z - z) / (q || 1) * 7); }
}
function heal(v, slow) { G.hp = max(G.hp, min(S.hp * (slow ? 1 : 1 + S.over), G.hp + v)); }
function ouch(d, e) { const ech = CO.echo; CO.echo = 0; ouch_(d, e); CO.echo = ech; }
function ouch_(d, e) {
  if (G.inv > 0 || mode !== 'play' || G.down) return; if (S.eva > 0 && random() < S.eva / (1 + S.eva)) { G.inv = .25; count('dodge'); sfx('dodge'); note({ x: p.x, y: p.y + .8, z: p.z }, 'Dodge!', '#cfe6ff'); return; }
  d *= 1 - S.armor / (1 + S.armor); G.hitAt = G.t; if (G.sh > 0) { const q = min(G.sh, d); G.sh -= q; d -= q; if (d <= 0) { G.inv = G.bl = .35; sfx('block'); note({ x: p.x, y: p.y + .8, z: p.z }, 'Blocked', '#8fd0ff'); if (e && S.thorns) hurt(e, S.thorns); return; } } G.hp -= d; G.inv = G.bl = .5; count('hits'); if (!G.hitT) G.hitT = G.t; $('hurt').style.opacity = .85; shake = max(shake, .3); sfx('hurt'); if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) {}
  if (e && S.thorns) hurt(e, S.thorns);
  if (G.hp <= 0) { if (S.revive > 0) { S.revive--; G.hp = S.hp * .6; G.inv = G.bl = 2.5; boomAt(p.x, p.z, 9, 150, [1, .9, .5]); say('Second Heart!'); } else { G.hp = 0; if (CO.run) CO.fall(); else finish(false); } }
}
function closest(x, z, r, skip) { let b = null, q = r * r; for (const e of G.foes) { if (e.dead || skip && skip.has(e)) continue; let d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d > r * r) continue; if (e.boss && G.fu) d *= .1; if (d < q) { q = d; b = e; } } return b; }
const zone = o => { o.t *= S.dur; o.d = o.t; G.zones.push(o); };
function tune(s) { if (s.k === 'scythe') { s.t *= S.dur; return; } if (s.k === 'cheese') { s.sp *= S.pspd; s.t *= S.dur; return; } if (s.lob) return; s.vx *= S.pspd; s.vz *= S.pspd; s.vy *= S.pspd; s.sv = S.pspd; s.bn = floor(S.bounce + .001); if (s.k === 'nut') { s.b += s.bn; s.bn = 0; } if (s.g && s.g.home) s.t *= S.dur; }
function arms(dt) { const n0 = G.shots.length; fire(dt); for (let i = n0; i < G.shots.length; i++) tune(G.shots[i]); }
function fire(dt) {
  for (const w of G.arms) {
    const b = WEAPONS[w.k], dmg = b.dmg * w.dmg, cn = floor(S.count + .001), n = b.count + w.count + cn, area = b.area * w.area * (w.k === 'nut' ? 1 : S.area); w.t -= dt;
    if (w.k === 'bee') {
      w.a = (w.a || 0) + dt * 2.7 * S.rate; w.n = n; w.ar = area;
      for (let i = 0; i < n; i++) { const a = w.a + i / n * PI * 2, x = p.x + cos(a) * area, z = p.z + sin(a) * area; for (const e of G.foes) if (!e.dead && hypot(e.x - x, e.z - z) < e.r + .6 && G.t - (w.hit.get(e) || -9) > b.cd) { w.hit.set(e, G.t); hurt(e, dmg, cos(a) * 5, sin(a) * 5); } }
      if (w.hit.size > 400) w.hit.clear(); continue;
    }
    if (w.k === 'steam') w.ar = area;
    if (w.k === 'ember') { if (w.t <= 0 && p.sp > 2 && p.ground) { w.t = b.cd / (w.rate * S.rate); for (let i = 0; i < 1 + cn && G.zones.length < 70; i++) zone({ k: 'ember', x: p.x + rnd(-1, 1) * i, z: p.z + rnd(-1, 1) * i, r: area, t: 2.8, d: 2.8, dmg, n: 0 }); } continue; }
    if (w.k === 'breath') { // uguns no mutes: liesmu konuss, kas seko tuvākajam
      const t = closest(p.x, p.z, area + 1), aim = t ? atan2(t.x - p.x, t.z - p.z) : p.dir; w.ar = area; w.n = 1 + cn;
      if (w.on > 0) { w.on -= dt; const q = atan2(sin(aim - w.ang), cos(aim - w.ang)); w.ang += clamp(q, -6 * dt, 6 * dt); if (!(G.breath > 0)) p.face = w.ang; if ((w.tk -= dt) <= 0) { w.tk = .14; sfx('fire', .16); for (let i = 0; i < w.n; i++) flame(w.ang + i * PI * 2 / w.n, area, dmg); } }
      else if (w.t <= 0) { if (!t) { w.t = .12; continue; } w.t = b.cd / (w.rate * S.rate); w.on = .85; w.tk = 0; w.ang = aim; } continue;
    }
    if (w.t > 0) continue; const cd = b.cd / (w.rate * S.rate);
    if (w.k === 'steam') { w.t = cd; for (const e of G.foes) if (hypot(e.x - p.x, e.z - p.z) < area + e.r) hurt(e, dmg); continue; }
    const t = closest(p.x, p.z, w.k === 'wing' ? area + 1.5 : w.k === 'broom' ? area + .8 : w.k === 'scythe' ? 11 : w.k === 'punch' ? 8 * sqrt(w.area * S.area) : 26); if (!t) { w.t = .12; continue; } w.t = cd;
    const y = p.y + 1.2, an = atan2(t.z - p.z, t.x - p.x);
    if (b.g) { sfx({ missile: 'magic', fireball: 'fire', frost: 'ice', skull: 'ghost', bat: 'bat' }[w.k], .08); for (let i = 0; i < n && G.shots.length < 220; i++) { const a = an + (i - (n - 1) / 2) * (b.g.home ? .5 : .16); G.shots.push({ k: w.k, g: b.g, x: p.x, y, z: p.z, vx: cos(a) * b.g.v, vz: sin(a) * b.g.v, vy: (t.y + .8 - y) / max(.2, hypot(t.x - p.x, t.z - p.z) / b.g.v), dmg, t: b.g.t || (b.g.home ? 2.4 : 1.4), r: b.g.boom ? .6 : area, ar: area, hit: new Set(), pier: b.g.pier + (b.g.pier ? floor(w.lvl / 4) : 0) }); } }
    if (w.k === 'potion') for (let i = 0; i < n; i++) { const e = i ? pick(G.foes) : t, q = hypot(e.x - p.x, e.z - p.z) > 22 ? t : e, T1 = .6; G.shots.push({ k: 'potion', lob: 1, x: p.x, y, z: p.z, vx: (q.x - p.x) / T1, vz: (q.z - p.z) / T1, vy: (q.y - y) / T1 + 14 * T1, dmg, t: T1, ar: area }); }
    if (w.k === 'bow') { sfx('shot'); for (let i = 0; i < n; i++) { const a = an + (i - (n - 1) / 2) * .12; G.shots.push({ k: 'arrow', x: p.x, y, z: p.z, vx: cos(a) * 31, vz: sin(a) * 31, vy: (t.y + .7 - y) / max(.2, hypot(t.x - p.x, t.z - p.z) / 31), dmg, t: .95, r: .55 * S.area, hit: new Set(), pier: 1 + floor(w.lvl / 3) }); } }
    if (w.k === 'punch') { sfx('swing', .1); p.jab = .22; p.side = !p.side; p.face = PI / 2 - an; p.fc = .3; for (let i = 0; i < n; i++) { const a = an + (i % 2 ? 1 : -1) * ceil(i / 2) * (PI * 2 / max(n, 5)), v = 19; G.shots.push({ k: 'fist', x: p.x, y: p.y + 1, z: p.z, vx: cos(a) * v, vz: sin(a) * v, vy: 0, dmg, t: .42 * sqrt(w.area * S.area), r: area, hit: new Set(), pier: 99, kb: 4 }); } }
    if (w.k === 'holy' || w.k === 'lava') { const l = G.foes.filter(e => !e.dead && hypot(e.x - p.x, e.z - p.z) < 20); sfx(w.k === 'holy' ? 'shrine' : 'fire', .3); for (let i = 0; i < n && l.length; i++) { const e = l.splice(floor(random() * l.length), 1)[0]; if (w.k === 'holy') beam(e.x, e.z, area, dmg); else crack(e.x, e.z, area, dmg); } }
    if (w.k === 'jav') { sfx('shot'); for (let i = 0; i < n; i++) { const a = an + (i - (n - 1) / 2) * .2; G.shots.push({ k: 'jav', x: p.x, y, z: p.z, vx: cos(a) * 27, vz: sin(a) * 27, vy: (t.y + .7 - y) / max(.2, hypot(t.x - p.x, t.z - p.z) / 27), dmg, t: 1.1, r: .7, ar: area, hit: new Set(), pier: 2 + floor(w.lvl / 4), zap: 2 }); } }
    if (w.k === 'needle') { sfx('shot'); for (let i = 0; i < n; i++) { const a = an + (i - (n - 1) / 2) * .13; G.shots.push({ k: 'needle', x: p.x, y, z: p.z, vx: cos(a) * 25, vz: sin(a) * 25, vy: (t.y + .7 - y) / max(.2, hypot(t.x - p.x, t.z - p.z) / 25), dmg, t: 1.1, r: .5 * S.area, hit: new Set(), pier: floor(w.lvl / 4) }); } }
    if (w.k === 'cone') sfx('boom', .1); if (w.k === 'cone') for (let i = 0; i < n; i++) { const e = i ? pick(G.foes) : t, d = hypot(e.x - p.x, e.z - p.z) > 26 ? t : e, T = .65 + i * .06, tx = d.x + rnd(-1, 1) * i, tz = d.z + rnd(-1, 1) * i; G.shots.push({ k: 'cone', x: p.x, y, z: p.z, vx: (tx - p.x) / T, vz: (tz - p.z) / T, vy: (H(tx, tz) - y) / T + 14 * T, dmg, t: T, ar: area, lob: 1 }); }
    if (w.k === 'hammer') for (let i = 0; i < n; i++) { const e = i ? pick(G.foes) : t, q = hypot(e.x - p.x, e.z - p.z) > 24 ? t : e, T1 = .5 + i * .13; G.shots.push({ k: 'hammer', lob: 1, x: q.x, y: q.y + 15 + i * 4, z: q.z, vx: 0, vz: 0, vy: -(15 + i * 4) / T1 + 14 * T1, dmg, t: T1, ar: area, stun: 1.3 }); }
    if (w.k === 'net') for (let i = 0; i < n; i++) { const e = i ? pick(G.foes) : t, q = hypot(e.x - p.x, e.z - p.z) > 22 ? t : e, T1 = .6; G.shots.push({ k: 'net', lob: 1, x: p.x, y, z: p.z, vx: (q.x - p.x) / T1, vz: (q.z - p.z) / T1, vy: (q.y - y) / T1 + 14 * T1, dmg, t: T1, ar: area }); }
    if (w.k === 'pike') { sfx('fire', .1); for (let i = 0; i < n; i++) { const a = an + (i - (n - 1) / 2) * .45; G.shots.push({ k: 'pike', lob: 1, x: p.x, y, z: p.z, vx: cos(a) * 12, vz: sin(a) * 12, vy: 6.5, dmg, t: .5, ar: area, hops: 4 }); } }
    if (w.k === 'scythe') { sfx('blade', .1); for (let i = 0; i < n; i++) G.shots.push({ k: 'scythe', a: an + i * PI * 2 / n, q: 1.2, x: p.x, y, z: p.z, dmg, t: 1.9, r: area, hit: new Map() }); }
    if (w.k === 'peas') { sfx('magic', .12); for (let i = 0; i < n && G.shots.length < 220; i++) { const a = an + rnd(-.09, .09) + (i - (n - 1) / 2) * .1; G.shots.push({ k: 'pea', x: p.x, y, z: p.z, vx: cos(a) * 28, vz: sin(a) * 28, vy: (t.y + .7 - y) / max(.2, hypot(t.x - p.x, t.z - p.z) / 28), dmg, t: .9, r: .45 * S.area, hit: new Set(), pier: 0 }); } }
    if (w.k === 'wing') { sfx('blade', .1); const m = 1 + cn; for (let j = 0; j < m; j++) { const a = an + j * PI * 2 / m; G.fx.push({ k: 'arc', a, r: area, t: 0, d: .22 }); for (const e of G.foes) { const dx = e.x - p.x, dz = e.z - p.z, q = hypot(dx, dz); if (q < area + e.r && (q < 1.5 || cos(atan2(dz, dx) - a) > .35)) hurt(e, dmg, dx / (q || 1) * 13, dz / (q || 1) * 13); } } }
    if (w.k === 'broom') { sfx('blade', .1); sfx('fire', .1); p.swing = .3; G.fx.push({ k: 'sweep', r: area, t: 0, d: .3 }); const m = 1 + cn * .35; for (const e of G.foes) { const dx = e.x - p.x, dz = e.z - p.z, q = hypot(dx, dz); if (q < area + e.r) hurt(e, dmg * m, dx / (q || 1) * 12, dz / (q || 1) * 12); } }
    if (w.k === 'bolt') { sfx('zap'); const l = G.foes.filter(e => !e.dead && hypot(e.x - p.x, e.z - p.z) < 23); for (let i = 0; i < n && l.length; i++) { const e = l.splice(floor(random() * l.length), 1)[0]; strike(e, dmg, area); } }
    if (w.k === 'cheese') sfx('blade', .1); if (w.k === 'cheese') for (let i = 0; i < n; i++) { const a = an + i * PI * 2 / n; G.shots.push({ k: 'cheese', x: p.x, y: p.y, z: p.z, dx: cos(a), dz: sin(a), sp: 19, dmg, t: 3.2, r: area, hit: new Map() }); }
    if (w.k === 'nut') { sfx('swing', .08); for (let i = 0; i < n; i++) { const a = an + (i - (n - 1) / 2) * .35; G.shots.push({ k: 'nut', x: p.x, y, z: p.z, vx: cos(a) * 19, vz: sin(a) * 19, vy: 0, dmg, t: 2.2, r: .6, b: Math.round(area), hit: new Set() }); } }
  }
}
function flame(a, r, dmg) { for (const f of G.foes) { const dx = f.x - p.x, dz = f.z - p.z, d = hypot(dx, dz) || 1; if (!f.dead && d < r + f.r && (d < 2 || cos(atan2(dx, dz) - a) > .84)) hurt(f, dmg, dx / d * 2.5, dz / d * 2.5); } }
function beam(x, z, r, dmg) { G.fx.push({ k: 'holy', x, y: H(x, z), z, r, t: 0, d: .5 }); for (const q of G.foes) if (hypot(q.x - x, q.z - z) < r + q.r) hurt(q, dmg, 0, 0); }
function crack(x, z, r, dmg) { burst(x, H(x, z) + .3, z, 5, [1, .4, .1]); if (G.zones.length < 80) zone({ k: 'lava', x, z, r, t: 2.2, d: 2.2, dmg, n: 0 }); }
function strike(e, dmg, r) { G.fx.push({ k: 'bolt', x: e.x, y: e.y, z: e.z, t: 0, d: .2, r, o: [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)] }); for (const q of G.foes) if (hypot(q.x - e.x, q.z - e.z) < r + q.r) hurt(q, dmg); }
/* varoņa īpašais spēks: palaižas pats, kad tuvu ir pūlis vai boss */
function auto() { if (G.pw > 0 || G.t < 6) return; let n = 0; for (const e of G.foes) { const q = hypot(e.x - p.x, e.z - p.z); if (q < 11) n += e.boss || e.mini ? 6 : e.el ? 3 : 1; } if (n > 4 || n && G.hp < S.hp * .4) power(); }
function power() {
  if (mode !== 'play' || G.pw > 0) return; const id = HEROES[save.hero].id, dmg = 34 + G.t * .32, [, cd] = POWERS[id]; G.pw = G.pm = cd * (1 - min(.6, S.cool)); count('power'); sfx('boom'); shake = max(shake, .4); p.swing = .3; G.inv = max(G.inv, .8);
  const all = (r, f) => { for (const e of G.foes) { const dx = e.x - p.x, dz = e.z - p.z, q = hypot(dx, dz) || 1; if (q < r + e.r) f(e, dx / q, dz / q, q); } }, ring = (r, c) => G.fx.push({ k: 'boom', x: p.x, y: p.y, z: p.z, r, t: 0, d: .5, c });
  if (id === 'raider') for (let j = 0; j < 2; j++) for (let i = 0; i < 24; i++) { const a = (i + j * .5) / 24 * PI * 2, v = 30 - j * 8; G.shots.push({ k: 'arrow', x: p.x, y: p.y + 1.1, z: p.z, vx: cos(a) * v, vz: sin(a) * v, vy: 0, dmg: dmg * .9, t: 1.1, r: .8, hit: new Set(), pier: 4 }); }
  if (id === 'ogre') { ring(14, [.5, 1, .55]); ring(8, [1, .9, .6]); all(14, (e, x, z) => { hurt(e, dmg * 1.15, x * 6, z * 6); e.sl = max(e.sl, e.boss ? 1 : 3.5); }); for (let i = 0; i < 16; i++) burst(p.x + cos(i * .39) * 6, p.y + .3, p.z + sin(i * .39) * 6, 2, [.7, .5, .3]); shake = .9; p.pound = .45; }
  if (id === 'pirate') { for (const d of G.drops) if (d.k !== 'heart') d.go = true; const l = G.foes.filter(e => hypot(e.x - p.x, e.z - p.z) < 24); for (let i = 0; i < 18; i++) { const e = l.length ? pick(l) : { x: p.x + rnd(-10, 10), z: p.z + rnd(-10, 10) }, T1 = .6 + i * .07; G.shots.push({ k: 'cone', lob: 1, x: p.x, y: p.y + 1.2, z: p.z, vx: (e.x - p.x) / T1, vz: (e.z - p.z) / T1, vy: (H(e.x, e.z) - p.y - 1.2) / T1 + 14 * T1, dmg: dmg * .95, t: T1, ar: 3.6 }); } }
  if (id === 'ninja') { const l = G.foes.filter(e => !e.dead && hypot(e.x - p.x, e.z - p.z) < 20).sort((a, b) => b.hp - a.hp).slice(0, 20); ring(6, [.4, .3, .7]); for (const e of l) { G.fx.push({ k: 'slash', x: e.x, y: e.y + 1, z: e.z, a: rnd(0, 6), t: 0, d: .35, r: 1.6 + e.r }); burst(e.x, e.y + 1, e.z, 3, [1, .2, .25]); hurt(e, dmg * 1.6); } G.inv = max(G.inv, 2); sfx('blade', 0); }
  if (id === 'barbarian') { G.buf.rage = max(G.buf.rage || 0, 8); G.buf.fast = max(G.buf.fast || 0, 8); ring(8, [1, .3, .15]); all(8, (e, x, z) => hurt(e, dmg * .7, x * 18, z * 18)); sfx('roar', 0); }
  if (id === 'valkyrie') { heal(S.hp * .45); ring(10, [1, .95, .6]); ring(6, [.6, .9, 1]); all(10, (e, x, z) => hurt(e, dmg, x * 15, z * 15)); for (let i = 0; i < 14; i++) burst(p.x + rnd(-6, 6), p.y + .5, p.z + rnd(-6, 6), 2, [1, .95, .6]); }
  if (id === 'angel') { heal(S.hp * .4); G.inv = max(G.inv, 5); G.wing = 5; ring(12, [1, .95, .6]); all(16, (e, x, z) => hurt(e, dmg * .8, x * 14, z * 14)); const l = G.foes.filter(e => !e.dead && hypot(e.x - p.x, e.z - p.z) < 20).slice(0, 14); for (const e of l) beam(e.x, e.z, 2, dmg * .8); sfx('shrine', 0); }
  if (id === 'hades') { ring(14, [1, .3, .1]); for (let i = 0; i < 19; i++) { const a = i * 2.4, r = 2.4 * sqrt(i); crack(p.x + cos(a) * r, p.z + sin(a) * r, 2.6, dmg * .34); } for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2, x = p.x + cos(a) * 3, z = p.z + sin(a) * 3; G.pals.push({ x, z, y: H(x, z), t: 10, cd: 0, dir: a, dmg: dmg * .7, a: i }); } sfx('storm', 0); shake = .8; }
  if (id === 'medusa') { ring(22, [.6, 1, .4]); ring(12, [.9, .9, .8]); all(22, e => { hurt(e, dmg * .7); e.sl = max(e.sl, e.boss ? 2 : 5); if (!e.boss) e.stone = G.t + 5; }); }
  if (id === 'anubis') { ring(20, [1, .8, .25]); ring(12, [.4, 1, .4]); all(20, e => { burst(e.x, e.y + 1.4, e.z, 2, [.5, 1, .45]); hurt(e, !e.boss && e.hp < e.max * .6 ? 1e6 : dmg * 1.25); }); }
  if (id === 'zeus') { G.olymp = 5; G.on = 0; G.od = dmg * .95; ring(10, [1, .95, .5]); sfx('storm', 0); }
  if (id === 'wizard') { const l = G.foes.filter(e => hypot(e.x - p.x, e.z - p.z) < 24); for (let i = 0; i < 16; i++) { const e = l.length ? pick(l) : { x: p.x + rnd(-10, 10), z: p.z + rnd(-10, 10) }, T1 = .5 + i * .1, h = 17 + i * 1.5; G.shots.push({ k: 'fireball', lob: 1, x: e.x - 4 * T1, y: H(e.x, e.z) + h, z: e.z, vx: 4, vz: 0, vy: -h / T1 + 14 * T1, dmg: dmg * 1.05, t: T1, ar: 3.8, big: 1 }); } }
  if (id === 'knight') { p.roll = 2.8; G.inv = 2.9; if (hypot(p.vx, p.vz) < 5) { p.vx = sin(p.dir) * 14; p.vz = cos(p.dir) * 14; } }
  if (id === 'witch') { zone({ k: 'poison', x: p.x, z: p.z, r: 11, t: 6, d: 6, dmg: dmg * .3, n: 0 }); ring(11, [.4, 1, .25]); }
  if (id === 'frost') { ring(20, [.6, .9, 1]); all(22, e => { hurt(e, dmg * .8); e.sl = max(e.sl, e.boss ? 2.5 : 6); }); for (let i = 0; i < 24; i++) burst(p.x + rnd(-10, 10), p.y + 1, p.z + rnd(-10, 10), 2, [.7, .95, 1.2]); }
  if (id === 'necro') for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, x = p.x + cos(a) * 3, z = p.z + sin(a) * 3; G.pals.push({ x, z, y: H(x, z), t: 13, cd: 0, dir: a, dmg: dmg * .75, a: i }); burst(x, H(x, z) + .3, z, 6, [.5, 1, .3]); }
  if (id === 'vampire') { ring(12, [1, .12, .15]); let n = 0; all(12, (e, x, z) => { n++; hurt(e, dmg * 1.1, -x * 5, -z * 5); if (n < 16) burst(e.x, e.y + 1, e.z, 2, [1, .1, .1]); }); heal(12 + min(n, 25) * 3); }
  if (id === 'dragon') { G.breath = 2.8; G.bn = 0; G.ba = p.dir; G.bd = dmg * .8; sfx('roar', 0); }
  if (id === 'storm') { const l = G.foes.filter(e => hypot(e.x - p.x, e.z - p.z) < 26).sort(() => random() - .5).slice(0, 18); for (const e of l) if (!e.dead) strike(e, dmg * 1.4, 2.4); sfx('zap', 0); }
}
/* nekromanta skeleti un pūķa elpa */
function helpers(dt) {
  if (G.olymp > 0) { G.olymp -= dt; if ((G.on -= dt) <= 0) { G.on = .13; const l = G.foes.filter(e => !e.dead && hypot(e.x - p.x, e.z - p.z) < 24); if (l.length) { strike(pick(l), G.od, 2.6); sfx('zap', .12); shake = max(shake, .1); } } }
  for (const o of G.pals) {
    o.t -= dt; o.cd -= dt; o.a += dt * 9; const e = closest(o.x, o.z, 16), gx = e ? e.x : p.x + cos(o.dir) * 2.5, gz = e ? e.z : p.z + sin(o.dir) * 2.5, d = hypot(gx - o.x, gz - o.z) || 1, stop = e ? e.r + .8 : .6;
    if (hypot(o.x - p.x, o.z - p.z) > 28) { o.x = p.x + rnd(-3, 3); o.z = p.z + rnd(-3, 3); } else if (d > stop) { const v = min(9.5, (d - stop) / dt); o.x += (gx - o.x) / d * v * dt; o.z += (gz - o.z) / d * v * dt; o.f = atan2(gx - o.x, gz - o.z); }
    o.y = H(o.x, o.z); if (e && d < stop + .5 && o.cd <= 0) { o.cd = .45; o.hit = .15; hurt(e, o.dmg, (e.x - o.x) * 4, (e.z - o.z) * 4); } o.hit = max(0, (o.hit || 0) - dt); if (o.t <= 0) burst(o.x, o.y + 1, o.z, 8, [.9, .88, .75]);
  } G.pals = G.pals.filter(o => o.t > 0);
  if (G.breath > 0) {
    G.breath -= dt; G.ba += 7.5 * dt; p.face = G.ba; if ((G.bn -= dt) <= 0) { G.bn = .1; sfx('fire', .1); flame(G.ba, 12, G.bd); }
  }
}
function shots(dt) {
  for (const s of G.shots) {
    s.t -= dt;
    if (s.k === 'scythe') { s.q += dt * 4.6; s.a += dt * 7.2 / sqrt(max(1, s.q * .45)); s.x = p.x + cos(s.a) * s.q; s.z = p.z + sin(s.a) * s.q; s.y = max(H(s.x, s.z) + .8, p.y + .7); for (const e of G.foes) if (!e.dead && hypot(e.x - s.x, e.z - s.z) < s.r + e.r && G.t - (s.hit.get(e) || -9) > .45) { s.hit.set(e, G.t); hurt(e, s.dmg, -sin(s.a) * 5, cos(s.a) * 5); } continue; }
    if (s.k === 'cheese') {
      s.sp -= 19 * dt; if (s.sp < 0) { const d = hypot(p.x - s.x, p.z - s.z) || 1; s.dx = -(p.x - s.x) / d; s.dz = -(p.z - s.z) / d; if (d < 1.4) s.t = 0; s.sp = max(s.sp, -26); }
      s.x += s.dx * s.sp * dt; s.z += s.dz * s.sp * dt; s.y = H(s.x, s.z);
      for (const e of G.foes) if (!e.dead && hypot(e.x - s.x, e.z - s.z) < s.r * .8 + e.r && G.t - (s.hit.get(e) || -9) > .5) { s.hit.set(e, G.t); hurt(e, s.dmg, s.dx * 4, s.dz * 4); }
      continue;
    }
    if (s.g && s.g.home) { const e = closest(s.x, s.z, 15, s.hit); if (e) { const d = hypot(e.x - s.x, e.z - s.z) || 1, f = 1 - exp(-s.g.home * dt), sv = s.g.v * (s.sv || 1); s.vx += ((e.x - s.x) / d * sv - s.vx) * f; s.vz += ((e.z - s.z) / d * sv - s.vz) * f; s.vy = (e.y + .9 - s.y) * 4; } else s.vy = 0; }
    s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt; if (s.lob) {
      s.vy -= 28 * dt; if (s.t > 0) continue;
      if (s.k === 'potion') { sfx('glass', .08); burst(s.x, s.y + .3, s.z, 8, [.5, 1, .3]); zone({ k: 'poison', x: s.x, z: s.z, r: s.ar, t: 3.8, d: 3.8, dmg: s.dmg, n: 0 }); continue; }
      if (s.k === 'net') { sfx('curse', .15); zone({ k: 'net', x: s.x, z: s.z, r: s.ar, t: 3.6, d: 3.6, dmg: s.dmg, n: 0 }); continue; }
      boomAt(s.x, s.z, s.ar, s.dmg, s.k === 'fireball' ? [1, .45, .1] : s.k === 'pike' ? [1, .45, .1] : s.k === 'hammer' ? [1, .8, .5] : undefined);
      if (s.stun) { sfx('anvil', .1); shake = max(shake, .16); for (const e of G.foes) if (hypot(e.x - s.x, e.z - s.z) < s.ar + e.r) e.sl = max(e.sl, s.stun); }
      if (s.hops-- > 0) { s.y = H(s.x, s.z) + .4; const nx = H(s.x + s.vx * .55, s.z + s.vz * .55); s.t = .55; s.vy = (nx - s.y) / .55 + 7.7; } continue;
    }
    s.y = max(s.y, H(s.x, s.z) + .4);
    for (const e of G.foes) if (!e.dead && !s.hit.has(e) && hypot(e.x - s.x, e.z - s.z) < s.r + e.r && s.y < e.y + 2.2 * e.s) {
      s.hit.add(e); const v = hypot(s.vx, s.vz), kb = s.kb ? s.kb * 4 : 4; hurt(e, s.dmg, s.vx / v * kb, s.vz / v * kb); if (s.kb) { sfx('hit', .06); burst(e.x, e.y + .9, e.z, 3, [1, .95, .6]); } if (s.g) { if (s.g.sl) e.sl = max(e.sl, s.g.sl); if (s.g.leech) heal(s.g.leech); if (s.g.boom) boomAt(s.x, s.z, s.ar, s.dmg * .75, s.g.boom); }
      if (s.zap && s.zap-- > 0) { sfx('zap', .09); strike(e, s.dmg * .6, s.ar); }
      if (s.k === 'nut' && s.b-- > 0) { sfx('blade', .07); const q = closest(s.x, s.z, 11, s.hit); if (q) { const d = hypot(q.x - s.x, q.z - s.z) || 1; s.vx = (q.x - s.x) / d * 21; s.vz = (q.z - s.z) / d * 21; s.y = q.y + .7; } else s.t = 0; } else if (s.k === 'nut' || s.pier-- <= 0) { const q = s.bn > 0 && closest(s.x, s.z, 12, s.hit); if (q) { s.bn--; const d = hypot(q.x - s.x, q.z - s.z) || 1, v = hypot(s.vx, s.vz); s.vx = (q.x - s.x) / d * v; s.vz = (q.z - s.z) / d * v; s.vy = 0; s.t = max(s.t, .6); } else s.t = 0; }
      break;
    }
  }
  G.shots = G.shots.filter(s => s.t > 0);
  for (const z of G.zones) { z.t -= dt; if ((z.n -= dt) <= 0) { z.n = .4; for (const e of G.foes) if (!e.dead && hypot(e.x - z.x, e.z - z.z) < z.r + e.r) { hurt(e, z.dmg); if (z.k === 'net') e.sl = max(e.sl, e.boss ? .15 : .7); } } } G.zones = G.zones.filter(z => z.t > 0);
  for (const s of G.bad) { s.t -= dt; s.x += s.vx * dt; s.z += s.vz * dt; s.y = H(s.x, s.z) + .9; if (hypot(s.x - p.x, s.z - p.z) < .85 && abs(p.y + .8 - s.y) < 1.3) { ouch(s.dmg); s.t = 0; } }
  G.bad = G.bad.filter(s => s.t > 0);
}
const spit = (e, a, v, d) => { if (CO.host) CO.ev(['b', r1(e.x), r1(e.z), r1(e.y), r2(a), r1(v), r1(d), r1(e.r)]); if (G.bad.length < 110) G.bad.push({ x: e.x + cos(a) * e.r, z: e.z + sin(a) * e.r, y: e.y + 1, vx: cos(a) * v, vz: sin(a) * v, dmg: d, t: 5 }); };
const grid = new Map();
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
/* ---------- briesmas: zīme uz zemes brīdina, tad notiek trieciens. Katrs spēlētājs pats rēķina savus sitienus ---------- */
const RED = [1, .16, .1], VEN = [.45, 1, .15], FIR = [1, .45, .08], ICY = [.45, .75, 1], GLD = [1, .8, .25];
const HC = [RED, VEN, FIR, ICY, GLD, [1, .5, .2], [1, .75, .2], [.4, .5, 1]], haz = (o, local) => { const h = { t: 0, d: 1, on: .28, p: 0, c: RED, r: 3, ...o }; if (CO.host && !local) { const q = { ...h, c: max(0, HC.findIndex(c => c.join() === h.c.join())) }; for (const k in q) if (typeof q[k] === 'number') q[k] = r2(q[k]); CO.ev(['h', q]); } G.haz.push(h); return h; };
const angD = (a, b) => abs(atan2(sin(a - b), cos(a - b)));
function inHaz(h, u) {
  const x = p.x - h.x, z = p.z - h.z, d = hypot(x, z), up = p.y - H(p.x, p.z);
  if (h.k === 'c') return d < h.r + .25 && up < 2.4; if (h.k === 'p' || h.k === 's') return d < h.r && up < 1;
  if (h.k === 'w') return abs(d - h.v * u) < .95 && up < 1.05; if (h.k === 'n' || h.k === 'g') return d < h.r && angD(atan2(x, z), h.a) < h.h && up < 3;
  const a = h.a + (h.rot || 0) * max(0, u), l = x * sin(a) + z * cos(a), s = abs(x * cos(a) - z * sin(a)); return s < h.w + .3 && l < h.len && l > (h.both ? -h.len : 0) && up < 2.6;
}
function hazards(dt) {
  p.slow = max(0, (p.slow || 0) - dt);
  for (const h of G.haz) {
    h.t += dt; const u = h.t - h.d; if (u < 0) continue;
    if (!h.hot) { h.hot = 1; const y = H(h.x, h.z), nr = hypot(h.x - p.x, h.z - p.z);
      if (h.k === 'c') { G.fx.push({ k: 'boom', x: h.x, y, z: h.z, r: h.r * 1.15, t: 0, d: .4, c: h.c }); burst(h.x, y + .4, h.z, 9, h.c); if (nr < 40) { sfx('boom', .09); shake = max(shake, .12 + h.r * .02); } if (h.pool) haz({ k: 'p', x: h.x, z: h.z, r: h.r * .85, d: .1, on: h.pool, p: h.p * .5, c: h.c }, 1); }
      if (h.k === 'w') { sfx('slam', .1); shake = max(shake, .45); burst(h.x, y + .5, h.z, 16, h.c); } if (h.k === 'n') sfx('fire', .1); if (h.k === 'b') sfx('storm', .2); if (h.k === 'l' && h.p) { sfx('blade', .1); shake = max(shake, .2); } }
    if (u > h.on || G.idol.st === 3) continue; if (h.k === 'w') { if (random() < dt * 40) { const a = rnd(0, 6.28), q = h.v * u; burst(h.x + cos(a) * q, H(h.x + cos(a) * q, h.z + sin(a) * q) + .3, h.z + sin(a) * q, 1, h.c); } }
    if (!inHaz(h, u) || G.down) continue; if (h.k === 's') { p.slow = .25; continue; } if (h.k === 'g') { p.x += sin(h.a) * h.push * dt; p.z += cos(h.a) * h.push * dt; continue; }
    if (h.p > 0 && !(h.did && h.on < .5) && !(h.k === 'w' && h.did)) { h.did = 1; ouch(h.p); }
  }
  G.haz = G.haz.filter(h => h.t < h.d + h.on);
}
/* lielās spējas: go zīmē brīdinājumu, hit notiek trieciena brīdī, run strādā katru soli pēc tam */
const around = (tg, n, r0, r1, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(0, 1), q = i ? rnd(r0, r1) : 0; f(clampR(tg.x + cos(a) * q + (i ? 0 : (tg.vx || 0) * .5)), clampR(tg.z + sin(a) * q + (i ? 0 : (tg.vz || 0) * .5)), i); } }, clampR = v => clamp(v, -R + 4, R - 4);
const calls = (e, n) => { for (let i = 0; i < n && G.foes.length < 170; i++) { const q = spawn(e.mn || 'gremlin'), a = i / n * PI * 2; q.x = e.x + cos(a) * (e.r + 3); q.z = e.z + sin(a) * (e.r + 3); q.y = H(q.x, q.z); burst(q.x, q.y + .5, q.z, 5, FIR); } };
const wave = (e, o) => haz({ k: 'w', x: e.x, z: e.z, d: 0, v: 14, on: 1.8, p: e.dmg * .8, c: GLD, ...o });
const SKILL = {
  triple: { n: 'Triple Charge', act: 'charge', w: .85, d: 1.55, rep: 2, go(e, q) { q.a = q.ta; haz({ k: 'l', x: e.x, z: e.z, a: q.a, len: 25, w: e.r * .8, d: q.w, on: .05 }); }, run(e, q, dt) { const v = 34 * min(1, (q.d - q.t) * 5); e.x += sin(q.a) * v * dt; e.z += cos(q.a) * v * dt; if (random() < dt * 30) burst(e.x, e.y + .3, e.z, 2, [.7, .55, .35]); } },
  axe: { n: 'Axe Slam', act: 'slam', w: 1.05, d: 2, go(e, q) { q.a = q.ta; haz({ k: 'n', x: e.x, z: e.z, a: q.a, h: .8, r: 13, d: q.w, p: e.dmg * 1.1 }); }, hit(e, q) { wave({ ...e, x: e.x + sin(q.a) * 6, z: e.z + cos(q.a) * 6 }, { on: e.rage ? 1.8 : 1.1 }); shake = .7; for (let i = 0; i < 4; i++) burst(e.x + sin(q.a + (i - 1.5) * .4) * 8, e.y + .5, e.z + cos(q.a + (i - 1.5) * .4) * 8, 8, [.75, .55, .35]); } },
  leap: { n: 'Big Leap', act: 'leap', w: .7, d: 2.2, go(e, q, tg) { q.x0 = e.x; q.z0 = e.z; const k = min(1, 34 / (hypot(tg.x - e.x, tg.z - e.z) || 1)); q.x1 = clampR(e.x + (tg.x - e.x) * k); q.z1 = clampR(e.z + (tg.z - e.z) * k); haz({ k: 'c', x: q.x1, z: q.z1, r: 8, d: 1.78, p: e.dmg * 1.2 }); }, run(e, q) { const u = min(1, (q.t - q.w) / 1.08); e.x = q.x0 + (q.x1 - q.x0) * u; e.z = q.z0 + (q.z1 - q.z0) * u; e.ly = sin(u * PI) * 15; if (u >= 1 && !q.land) { q.land = 1; e.ly = 0; wave(e, { v: 15 }); shake = .9; } } },
  rocks: { n: 'Rock Rain', act: 'cast', w: .9, d: 2.8, go(e, q, tg) { around(tg, e.rage ? 17 : 12, 4, 15, (x, z, i) => haz({ k: 'c', x, z, r: 3, d: 1.1 + i * .15, p: e.dmg * .8, o: 'rock', c: [1, .5, .2] })); } },
  gwave: { n: 'Ground Wave', act: 'stomp', w: .9, d: 1.6, hit(e) { wave(e, { v: 15, on: 2 }); if (e.rage) wave(e, { v: 9, on: 2.6 }); } },
  eye: { n: 'Eye Beam', act: 'beam', w: 1, d: 3.6, go(e, q) { q.s = random() < .5 ? 1 : -1; q.a = q.ta - q.s * .95; q.rot = q.s * (e.rage ? 1.05 : .85); haz({ k: 'b', x: e.x, z: e.z, a: q.a, rot: q.rot, len: 34, w: 1.1, d: q.w, on: 2.4, p: e.dmg * .7, c: [1, .75, .2], hy: 2.2 * e.s }); }, face: (q) => q.a + q.rot * max(0, min(2.4, q.t - q.w)) },
  breath: { n: 'Poison Breath', act: 'breath', w: 1, d: 2.8, go(e, q) { q.a = q.ta; haz({ k: 'n', x: e.x, z: e.z, a: q.a, h: .55, r: 20, d: q.w, on: 1.5, p: e.dmg * .6, c: VEN, hy: 1.7 * e.s }); }, end(e, q) { for (let i = 0; i < 3; i++) haz({ k: 'p', x: e.x + sin(q.a + (i - 1) * .35) * 12, z: e.z + cos(q.a + (i - 1) * .35) * 12, r: 3.2, d: .3, on: 5, p: e.dmg * .4, c: VEN }); }, face: q => q.a },
  acid: { n: 'Acid Rain', act: 'roar', w: .9, d: 2.2, go(e, q, tg) { around(tg, e.rage ? 14 : 10, 4, 14, (x, z, i) => haz({ k: 'c', x, z, r: 2.7, d: 1.1 + i * .13, p: e.dmg * .7, o: 'acid', c: VEN, pool: i % 2 ? 0 : 5 })); } },
  five: { n: 'Five Heads', act: 'spit', w: .6, d: 2.8, run(e, q, dt, tg) { q.n = (q.n || 0) + dt; if (q.n < .14) return; q.n = 0; q.i = (q.i || 0) + 1; const a = atan2(tg.z - e.z, tg.x - e.x) + ((q.i % 5) - 2) * .2; spit(e, a, 12, e.dmg * .55); if (e.rage) spit(e, a + PI, 9, e.dmg * .5); sfx('spit', .1); }, face: q => q.ta },
  dive: { n: 'Dive Attack', act: 'dive', w: 1, d: 2.3, rep: 1, go(e, q, tg) { q.a = q.ta; const l = hypot(tg.x - e.x, tg.z - e.z) + 14; q.l = clamp(l, 26, 44); haz({ k: 'l', x: e.x, z: e.z, a: q.a, len: q.l, w: e.r * .85, d: q.w + .15, on: .5, p: e.dmg }); q.x0 = e.x; q.z0 = e.z; }, pre(e, q) { e.ly = 10 * clamp(q.t / q.w, 0, 1); }, run(e, q) { const u = clamp((q.t - q.w) / .85, 0, 1); e.x = q.x0 + sin(q.a) * q.l * u; e.z = q.z0 + cos(q.a) * q.l * u; e.ly = 10 * (2 * u - 1) ** 2 * (u > .5 ? .6 : 1) * (q.t > q.w + .85 ? max(0, 1 - (q.t - q.w - .85) * 3) : 1); } },
  fan: { n: 'Feather Fan', act: 'gust', w: .6, d: 2.2, run(e, q, dt, tg) { q.n = (q.n || 0) - dt; if (q.n > 0 || (q.i = q.i || 0) >= (e.rage ? 4 : 3)) return; q.n = .42; q.i++; const a = atan2(tg.z - e.z, tg.x - e.x) + (q.i % 2) * .1; for (let i = -4; i <= 4; i++) spit(e, a + i * .19, 13, e.dmg * .55); sfx('blade', .1); }, face: q => q.ta },
  gust: { n: 'Storm Gust', act: 'gust', w: .8, d: 2.8, go(e, q) { q.a = q.ta; haz({ k: 'g', x: e.x, z: e.z, a: q.a, h: .8, r: 30, d: q.w, on: 1.8, push: 10, c: ICY }); for (let i = -1; i < 2; i++) haz({ k: 'c', x: clampR(e.x + sin(q.a + i * .4) * 19), z: clampR(e.z + cos(q.a + i * .4) * 19), r: 4.4, d: 2.1, p: e.dmg, o: 'bolt', c: ICY }); }, hit(e) { calls(e, 5); }, face: q => q.a },
  quake: { n: 'Double Quake', act: 'stomp', n_: 2, w: .9, d: 2.5, hit(e) { wave(e, { v: 13, on: 2.2 }); }, run(e, q) { if (!q.two && q.t > q.w + .8) { q.two = 1; wave(e, { v: 13, on: 2.2 }); shake = .6; } } },
  spears: { n: 'Spear Lines', act: 'cast', w: 1, d: 2.1, go(e, q, tg) { const a = q.ta + rnd(-.3, .3); for (let k = 0; k < (e.rage ? 2 : 1); k++) for (let i = -2; i < 3; i++) { const b = a + k * PI / 2; haz({ k: 'l', x: tg.x + cos(b) * i * 5.2, z: tg.z - sin(b) * i * 5.2, a: b, len: 17, w: 1, both: 1, d: 1.05 + abs(i) * .16 + k * .7, on: .35, p: e.dmg * .9, c: GLD, o: 'spear' }); } } },
  rings: { n: 'Time Rings', act: 'cast', w: .9, d: 2.9, run(e, q) { const n = q.i || 0; if (n < (e.rage ? 4 : 3) && q.t > q.w + n * .55) { q.i = n + 1; wave(e, { v: 10, on: 2.8, c: ICY }); } } },
  scythe: { n: 'Scythe Cross', act: 'sweep', w: 1.1, d: 4.2, go(e, q) { q.s = random() < .5 ? 1 : -1; for (let i = 0; i < 2; i++) haz({ k: 'b', x: e.x, z: e.z, a: q.ta + .5 + i * PI / 2, rot: q.s * (e.rage ? .95 : .7), len: 24, w: .95, both: 1, d: q.w, on: 2.9, p: e.dmg * .7, c: ICY, hy: 1 }); }, spin: q => q.s * 5 },
  slow: { n: 'Slow Time', act: 'cast', w: .8, d: 2, go(e, q, tg) { haz({ k: 's', x: tg.x, z: tg.z, r: 9, d: .9, on: 5, c: [.4, .5, 1] }); around(tg, 8, 2, 8, (x, z, i) => haz({ k: 'c', x, z, r: 2.6, d: 1.7 + i * .26, p: e.dmg * .8, o: 'bolt', c: ICY })); } },
  fire3: { n: 'Triple Fire', act: 'breath', w: .95, d: 2.7, go(e, q) { q.a = q.ta; for (let i = -1; i < 2; i++) haz({ k: 'n', x: e.x, z: e.z, a: q.a + i * .78, h: .27, r: 21, d: q.w, on: 1.4, p: e.dmg * .7, c: FIR, hy: 1.5 * e.s }); if (e.rage) for (const i of [-.39, .39, 1.2, -1.2]) haz({ k: 'n', x: e.x, z: e.z, a: q.a + i, h: .16, r: 17, d: q.w + 1.5, on: .5, p: e.dmg * .7, c: FIR, hy: 1.5 * e.s }); }, face: q => q.a },
  howl: { n: 'Howl', act: 'roar', w: .8, d: 1.9, hit(e) { calls(e, 7); wave(e, { v: 16, on: 1.5, c: FIR }); sfx_('boss', .3); } },
  meteor: { n: 'Meteor Rain', act: 'cast', w: .9, d: 3, go(e, q, tg) { around(tg, e.rage ? 19 : 13, 4, 18, (x, z, i) => haz({ k: 'c', x, z, r: 3.7, d: 1.2 + i * .16, p: e.dmg * .9, o: 'fire', c: FIR, pool: i % 3 ? 0 : 4 })); } },
  pools: { n: 'Lava Pools', act: 'stomp', w: .9, d: 1.7, go(e, q, tg) { const l = hypot(tg.x - e.x, tg.z - e.z); for (let i = 1; i < 8; i++) haz({ k: 'p', x: clampR(e.x + sin(q.ta) * i * 4.6), z: clampR(e.z + cos(q.ta) * i * 4.6), r: 3, d: .9 + i * .09, on: 5, p: e.dmg * .5, c: FIR }); for (const s of [-1, 1]) haz({ k: 'p', x: clampR(tg.x + cos(q.ta) * s * 7), z: clampR(tg.z - sin(q.ta) * s * 7), r: 3.4, d: 1.3, on: 5, p: e.dmg * .5, c: FIR }); }, hit(e) { shake = .5; if (e.rage) wave(e, { c: FIR }); } },
  fbeam: { n: 'Fire Beam', act: 'beam', w: 1.1, d: 4.2, go(e, q) { q.s = random() < .5 ? 1 : -1; q.a = q.ta + q.s * -.9; q.rot = q.s * (e.rage ? .95 : .75); haz({ k: 'b', x: e.x, z: e.z, a: q.a, rot: q.rot, len: 32, w: 1.35, both: 1, d: q.w, on: 2.9, p: e.dmg * .75, c: FIR, hy: 1.4 }); }, face: q => q.a + q.rot * max(0, min(2.9, q.t - q.w)) },
  hell: { n: 'Hell Rain', act: 'cast', w: 1, d: 4, go(e) { for (let k = 0; k < (e.rage ? 5 : 4); k++) { const n = 6 + k * 4, o = rnd(0, 6); for (let i = 0; i < n; i++) { const a = o + i / n * PI * 2, q = 6 + k * 5.5; if (i % 4 === k % 4) continue; haz({ k: 'c', x: e.x + cos(a) * q, z: e.z + sin(a) * q, r: 2.5, d: 1.1 + k * .55, p: e.dmg * .8, o: 'fire', c: FIR }); } } }, run(e, q, dt) { q.n = (q.n || 0) - dt; if (q.n > 0) return; q.n = .13; q.i = (q.i || 0) + 1; for (let i = 0; i < 2; i++) spit(e, q.i * .37 + i * PI, 8, e.dmg * .45); } }
};
const KIT = { minotaur: ['triple', 'axe', 'gwave'], cyclops: ['leap', 'rocks', 'eye', 'gwave'], hydra: ['breath', 'acid', 'five'], griffin: ['dive', 'fan', 'gust'], titan: ['quake', 'spears', 'leap'], cronus: ['rings', 'scythe', 'slow'], cerberus: ['fire3', 'howl', 'triple'], magma: ['meteor', 'pools', 'axe'], demon: ['fbeam', 'hell', 'leap'] };
const aim = e => CO.aim(e); // tuvākais dzīvais spēlētājs
function act(e, id, tg, w) { const s = SKILL[id], q = e.an = { k: s.act, id, t: 0, w: w || s.w, d: s.d - s.w + (w || s.w), n: s.n_ || 1, ta: atan2(tg.x - e.x, tg.z - e.z) }; if (s.go) s.go(e, q, tg); if (e.rep === undefined) say(s.n); return q; }
function bossAI(e, dt, tg, dx, dz, d) {
  const still = e.stone > G.t, v0 = e.v * (still ? 0 : e.sl > 0 ? .5 : 1) * (e.rage ? 1.2 : 1); let v = 0, want = atan2(dx, dz); e.sl -= dt; e.fl -= dt; const q = e.an;
  if (q) {
    const s = SKILL[q.id] || {}; q.t += dt; if (s.pre && q.t < q.w) s.pre(e, q, dt, tg); if (q.t >= q.w && !q.hot) { q.hot = 1; if (s.hit) s.hit(e, q, tg); if (q.id === 'rage') { wave(e, { v: 17, c: RED, p: e.dmg * .6 }); sfx_('boss', .2); shake = .9; } }
    if (q.hot && s.run) s.run(e, q, dt, tg); if (s.face) want = s.face(q); else if (q.a !== undefined) want = q.a; else if (q.hot) want = q.ta; if (s.spin && q.hot && q.t < q.d - .3) want = (e.face || 0) + s.spin(q) * dt * 3;
    if (q.t >= q.d) { e.an = null; e.ly = 0; if (s.end) s.end(e, q); if (e.rep === undefined && s.rep) e.rep = s.rep + (e.rage ? 1 : 0); if (e.rep > 0) { e.rep--; act(e, q.id, tg, q.w * .65); if (e.rep === 0) e.rep = -1; } else { e.rep = undefined; e.cd = (e.rage ? 1.1 : 1.9) - e.boss * .12; } }
  } else {
    e.cd -= dt * (still ? 0 : e.sl > 0 ? .6 : 1); v = d > e.r + 1.2 ? v0 * (d > 24 ? 2.1 : 1.15) : 0; if (!e.rage && e.hp < e.max * .5) { e.rage = 1; e.an = { k: 'roar', id: 'rage', t: 0, w: .7, d: 1.7, n: 1, ta: want }; say('The boss is angry!'); }
    else if (e.cd < 0 && d < 36) { const l = KIT[e.k]; e.si = ((e.si === undefined ? floor(random() * l.length) : e.si) + 1) % l.length; act(e, l[e.si], tg); }
  }
  e.a += dt * (v ? max(2.4, v * 1.15) / e.s * 3.4 : .8); e.mv = (e.mv === undefined ? 0 : e.mv) + ((v ? 1 : 0) - (e.mv || 0)) * min(1, dt * 7); const df = atan2(sin(want - (e.face || 0)), cos(want - (e.face || 0))); e.face = (e.face || 0) + df * min(1, dt * (q ? 9 : 5));
  e.x += (dx * v + e.kx) * dt; e.z += (dz * v + e.kz) * dt; const f = exp(-7 * dt); e.kx *= f; e.kz *= f; const m = hypot(e.x, e.z); if (m > R - 6) { e.x *= (R - 6) / m; e.z *= (R - 6) / m; }
  for (const o of G.foes) if (o !== e && o.boss && !o.dead) { const x = e.x - o.x, z = e.z - o.z, g = hypot(x, z) || .1, w = (e.r + o.r) * 1.05; if (g < w && !(e.ly > 2)) { e.x += x / g * (w - g) * .1; e.z += z / g * (w - g) * .1; } }
  const h0 = max(H(e.x, e.z), GFX.WL - .5); if (!((e.ly || 0) > 2)) bump(e, .8); e.y += (h0 - e.y) * min(1, dt * 12); if (hypot(p.x - e.x, p.z - e.z) < e.r * .85 + .5 && p.y < e.y + 2.2 * e.s && !((e.ly || 0) > 2.6) && !e.dead) ouch(e.dmg, e);
}
/* ceļš apkārt alas kalnam un caur ieeju: atgriež nākamo punktu vai null, ja var iet taisni */
function route(e, tg) {
  const ax = e.x - DEN.x, az = e.z - DEN.z, r = hypot(ax, az); if (r > 46) return null; const bx = tg.x - DEN.x, bz = tg.z - DEN.z, ti = hypot(bx, bz) < 19; if (r < 19) return ti ? null : abs(ax * cos(DEN.ry) - az * sin(DEN.ry)) > 3 ? denAt(0, 12) : denAt(0, 28);
  const a = atan2(ax, az) - DEN.ry, to = ti ? 0 : atan2(bx, bz) - DEN.ry, da = atan2(sin(to - a), cos(to - a)); if (ti) { if (abs(da) < .2) return denAt(0, 9); }
  else { const ex = bx - ax, ez = bz - az, t = -(ax * ex + az * ez) / (ex * ex + ez * ez || 1); if (t <= 0 || t >= 1 || hypot(ax + ex * t, az + ez * t) > 23) return null; }
  return denAt(a + clamp(da, -.5, .5), 27);
}
/* alas saimnieks: pamostas, kad kāds ieiet zālē */
function lair() {
  const D_ = G.den; if (D_.st || G.t < 3) return; const l = CO.alive(); if (!l.some(m => denR(m) < 13)) return; D_.st = 1; const t = max(60, G.t), [name, k, s, mn] = DENS[WD], q = denAt(PI, 6);
  const e = spawn(k, { s, hp: (260 + t * 5.5 + t * t * .024) * 2.3, v: 4, dmg: 15 + ST * 3, n: name, m: mn, boss: 1 }); e.x = q.x; e.z = q.z; e.y = H(q.x, q.z); e.r *= .82; e.den = 1; e.loot = 3; e.xp = 30; e.cd = 1.6; e.face = DEN.ry; burst(e.x, e.y + 2, e.z, 24, [1, .7, .3]); G.fx.push({ k: 'boom', x: e.x, y: e.y, z: e.z, r: 9, t: 0, d: .7, c: [1, .6, .2] }); say(`${name}!`); sfx_('boss', 0); shake = .8;
}
function foes(dt) {
  if (CO.guest) return CO.foes(dt);
  grid.clear(); for (const e of G.foes) { const c = floor(e.x / 2.5) * 4096 + floor(e.z / 2.5); const l = grid.get(c); l ? l.push(e) : grid.set(c, [e]); }
  for (const e of G.foes) {
    const tg = aim(e); let dx = tg.x - e.x, dz = tg.z - e.z, d = hypot(dx, dz) || .01; dx /= d; dz /= d;
    if (d > 52 && !e.boss) { const a = rnd(0, PI * 2), x = tg.x + cos(a) * 30, z = tg.z + sin(a) * 30; if (hypot(x, z) < R - 4) { e.x = x; e.z = z; } continue; }
    let v = e.v * (e.stone > G.t ? 0 : e.sl > 0 ? .45 : 1), mx = dx, mz = dz; { const w = FOES[e.k].fly || e.boss ? null : route(e, tg); if (w) { mx = w.x - e.x; mz = w.z - e.z; const g = hypot(mx, mz) || 1; mx /= g; mz /= g; } } e.sl -= dt; e.fl -= dt; e.cd -= dt; e.a += dt * v * 2.2; e.face = atan2(dx, dz);
    if (FOES[e.k].bow && !e.boss && !e.mini) { if (d < 13) v *= d < 8 ? -.7 : 0; if (e.cd < 0 && d < 20) { e.cd = 3.4; spit(e, atan2(dz, dx), 8.5, e.dmg); sfx('spit', .12); } }
    if (FOES[e.k].bomb) { if (d < 2.6 || e.st) { e.st += dt; v *= .15; if (e.st > .65) { CO.ev(['o', r1(e.x), r1(e.z), r1(e.dmg)]); boomAt(e.x, e.z, 3.4, 12, [.95, .85, .6]); if (hypot(p.x - e.x, p.z - e.z) < 3.6 && p.y - H(p.x, p.z) < 2) ouch(e.dmg); e.dead = true; burst(e.x, e.y + 1, e.z, 12, [.95, .9, .8]); } } }
    if (FOES[e.k].rush && !e.boss && !e.mini) { if (e.ru > 0) { e.ru -= dt; if (e.ru > .7) { v = 0; e.dx = dx; e.dz = dz; } else { v = 15; mx = e.dx; mz = e.dz; } } else if (e.cd < 0 && d < 13) { e.cd = rnd(4, 6); e.ru = 1.35; CO.ev(['w', e.id, 1]); G.fx.push({ k: 'warn', e, t: 0, d: .6, r: e.r + 1 }); } }
    if (e.boss && BOSS.has(e.k)) { G.boss = e.hp > 0 ? e : G.boss; if (e.den) { const out = denR(tg) > 18.5; if (out) { e.cd = max(e.cd, 1); if (!e.an) e.hp = min(e.max, e.hp + e.max * .03 * dt); const x = DEN.x - e.x, z = DEN.z - e.z, g = hypot(x, z) || .01; bossAI(e, dt, DEN, x / g, z / g, g < 2 ? .1 : g); } else bossAI(e, dt, tg, dx, dz, d); const q = denR(e); if (q > 12.5) { e.x = DEN.x + (e.x - DEN.x) * 12.5 / q; e.z = DEN.z + (e.z - DEN.z) * 12.5 / q; } } else bossAI(e, dt, tg, dx, dz, d); continue; }
    if (e.boss || e.mini) {
      const lv = e.boss || 0; if (e.st > 0) { e.st -= dt; if (e.st > .75) { v = 0; e.dx = dx; e.dz = dz; } else { v = 21; mx = e.dx; mz = e.dz; } }
      else if (e.cd < 0) { e.cd = max(2.2, 4.6 - lv * .5); if (e.turn = !e.turn) { e.st = 1.5; CO.ev(['w', e.id, 2.5]); G.fx.push({ k: 'warn', e, t: 0, d: .75, r: e.r + 2.5 }); } else { const n = 8 + lv * 5; for (let i = 0; i < n; i++) spit(e, i / n * PI * 2 + e.a, 7 + lv, e.dmg * .5); sfx('spit'); if (lv > 1 && G.foes.length < 150) for (let i = 0; i < 5; i++) { const q = spawn(e.mn || 'gremlin'); q.x = e.x + rnd(-4, 4); q.z = e.z + rnd(-4, 4); } } }
      if (e.boss && e.hp > 0) G.boss = e;
    }
    e.x += (mx * v + e.kx) * dt; e.z += (mz * v + e.kz) * dt; const f = exp(-7 * dt); e.kx *= f; e.kz *= f;
    if (!e.boss) {
      const cx = floor(e.x / 2.5), cz = floor(e.z / 2.5);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = grid.get((cx + a) * 4096 + cz + b); if (l) for (const q of l) if (q !== e) { const x = e.x - q.x, z = e.z - q.z, g = hypot(x, z) || .01, w = (e.r + q.r) * .98; if (g < w) { const m = (w - g) / g * .9 * (q.boss ? 1 : q.r * q.r / (q.r * q.r + e.r * e.r)); e.x += x * m; e.z += z * m; } } }
      if (!FOES[e.k].fly) near(e.x, e.z, t => { if (t.o && t.o.open) return; const x = e.x - t.x, z = e.z - t.z, g = hypot(x, z) || .01, w = t.r + e.r * .8; if (g < w) { e.x = t.x + x / g * w; e.z = t.z + z / g * w; } });
    }
    bump(e); e.y += (H(e.x, e.z) - e.y) * min(1, dt * 14);
    if (d < e.r + .68 && p.y < e.y + (FOES[e.k].fly ? 5 : 1.35) * e.s && !e.dead) ouch(e.dmg, e);
  }
  G.foes = G.foes.filter(e => !e.dead);
}
/* monstrs un varonis neiet viens otram cauri: mazos varonis atgrūž, lielie atgrūž varoni */
function bump(e, k = 1) {
  if (e.dead || FOES[e.k].fly || G.down || p.roll > 0) return; const x = e.x - p.x, z = e.z - p.z, g = hypot(x, z) || .01, w = (e.r + .44) * k; if (g >= w || p.y > e.y + 1.2 * e.s) return;
  const h = e.boss ? 1 : e.mini || e.el ? .75 : FOES[e.k].heavy ? .5 : .16, m = w - g; e.x += x / g * m * (1 - h); e.z += z / g * m * (1 - h); p.x -= x / g * m * h; p.z -= z / g * m * h;
}
/* cietās lietas kartē: lādes, akas, altāri, ugunskurs un statujas kājas */
function solids() {
  for (const [k, l] of cells) { const q = l.filter(t => !t.o); q.length ? cells.set(k, q) : cells.delete(k); }
  const put = (o, x, z, r, s, tall) => { const t = { x, z, r, s, tall, mesh: 1, o }, c = key(x, z); cells.has(c) ? cells.get(c).push(t) : cells.set(c, [t]); };
  for (const o of G.chests) if (!o.big) put(o, o.x, o.z, .85, .9); put(G.hearth, G.hearth.x, G.hearth.z, 1.5, 1); for (const o of G.camps) put(o, o.x, o.z, o.k === 'well' ? 2.2 : 1.5, 1.4, true);
  // no statujas līdz vietai, kur parādās boss, ir klajums, lai koki to neaizsedz
  for (const l of cells.values()) for (const t of l) if (t.m) { const x = t.x - G.idol.x, z = t.z - G.idol.z, u = clamp(x * sin(G.idol.ry) + z * cos(G.idol.ry), 0, 32), far = hypot(x - sin(G.idol.ry) * u, z - cos(G.idol.ry) * u) > 15; if (far && t.s0) { t.s = t.s0; t.r = t.r0; t.s0 = 0; setTree(t); } else if (!far && !t.s0) { t.s0 = t.s; t.r0 = t.r; t.s = .001; t.r = -9; setTree(t); } }
  const o = G.idol, a = cos(o.ry) * 1.65, b = -sin(o.ry) * 1.65; put(o, o.x + a, o.z + b, .62, 3, true); put(o, o.x - a, o.z - b, .62, 3, true);
}
function director(dt) {
  const t = G.t; G.wave -= dt;
  for (const w of [80, 200, 320, 440, 530]) if (t >= w && t - dt < w) { G.wave = 18; say('Monster storm!'); sfx_('storm'); }
  const qn = TIERS[G.tier].q * .88 * (1 + S.curse), want = min(175, 22 + t * .24 + G.endless * 30) * qn * (G.wave > 0 ? 1.6 : 1) * (G.boss ? .7 : 1) * (G.swarm ? .45 : 1); G.spawn -= dt;
  if (G.spawn < 0 && G.foes.length < min(180 + min(30, S.curse * 40), want)) {
    G.spawn = max(.05, .46 - t * .0008) * (G.wave > 0 ? .4 : 1) / qn; const l = Object.entries(FOES).map(([n, f]) => [n, WORLDS[WD].cast ? (([a, w]) => ({ from: a, w }))(WORLDS[WD].cast[n] || [1e9, 0]) : f]).filter(([, f]) => t * .75 >= f.from); let q = random() * l.reduce((a, [, f]) => a + f.w, 0), k = WORLDS[WD].arena[0][0];
    for (const [n, f] of l) if ((q -= f.w) < 0) { k = n; break; } for (let i = 0; i < 1 + floor(t / 180); i++) spawn(k);
  }
  lair(); fury(dt); haunt(dt); const Q = TIERS[G.tier], i = 0, b = 0, every = G.endless && t > G.nextB;
  if (!G.endless && G.idol.st < 2 && t >= (Q.b[G.mn = G.mn || 0] || 1e9)) { const [nm, k, s] = WORLDS[Q.w].mini[(G.mn++ + Q.s) % 5], e = spawn(k, { s, mini: 1, n: nm, hp: (260 + t * 5.5 + t * t * .024) * (1 + S.curse * .25), v: 4.3, dmg: 15 }); e.cd = 3; say(`Mini boss: ${nm}`); sfx_('mini', 0); shake = .4; teach('mini'); }
  if (every) { const n = b ? i : floor(random() * 3), o = BOSSES[n], [nm, k, s, mn] = WORLDS[Q.w].boss[n], m = every ? 1 + G.endless * .8 : 1; const e = spawn(k, { ...o, n: nm, s, m: mn, hp: o.hp * m, boss: b ? ++G.bossI : 3 }); e.xp = 40; if (every) { G.endless++; G.nextB = t + 90; } say(nm + '!'); sfx('boss', 0); shake = .6; }
}

/* ---------- varoņa kustība ---------- */
function jump() { if (mode !== 'play') return; if (p.ground || p.coy > 0 || p.jumps < S.jumps) { if (!(p.ground || p.coy > 0)) { p.jumps++; count('air'); burst(p.x, p.y, p.z, 5, [1, .95, .85]); } p.vy = 11.5 * sqrt(S.jumph); count('jumps'); p.ground = false; p.coy = 0; p.sq = -.3; inp.jump = 0; sfx('jump'); } }
function move(dt) {
  const keys = mode === 'play' ? KEYS : NOKEYS;
  let ix = inp.x, iy = inp.y; if (keys.size) { ix = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0); iy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0); }
  const m = min(1, hypot(ix, iy)), a = atan2(ix, -iy); let wx = 0, wz = 0; if (m > .1) { wx = -sin(yaw - a) * m; wz = -cos(yaw - a) * m; }
  const wade = p.ground && p.y < GFX.WL - .1, run = 7.6 * S.spd * (G.buf.fast > 0 ? 1 + .45 * S.pmul : 1) * (wade ? .85 : 1) * (p.roll > 0 ? 2.1 : 1) * (p.slow > 0 ? .45 : 1), sp = hypot(p.vx, p.vz), gx = H(p.x + .4, p.z) - H(p.x - .4, p.z), gz = H(p.x, p.z + .4) - H(p.x, p.z - .4), sl = inp.slide || keys.has('shift');
  if (p.ground) {
    if (sl) {
      if (!p.slide) { p.slide = true; sfx('slide'); if (G.t - (p.lastS || -9) > 1.1 && sp > 2) { p.lastS = G.t; const k = min(1.55, 17 / sp); if (k > 1) { p.vx *= k; p.vz *= k; } } }
      p.vx += (-gx * 26 + wx * 7) * dt; p.vz += (-gz * 26 + wz * 7) * dt; const f = exp(-.55 * dt); p.vx *= f; p.vz *= f; if (random() < .4 && sp > 5) burst(p.x, p.y + .1, p.z, 1, [.75, .55, .3]);
    } else { p.slide = false; const f = 1 - exp(-(sp > run + .5 ? 3 : 11) * dt); p.vx += (wx * run - p.vx) * f; p.vz += (wz * run - p.vz) * f; }
  } else { p.slide = false; p.vx += wx * 20 * dt; p.vz += wz * 20 * dt; const n = hypot(p.vx, p.vz), c = max(sp, run); if (n > c) { p.vx *= c / n; p.vz *= c / n; } }
  const n = hypot(p.vx, p.vz); if (n > 27) { p.vx *= 27 / n; p.vz *= 27 / n; }
  p.x += p.vx * dt; p.z += p.vz * dt; const d = hypot(p.x, p.z); if (d > R) { p.x *= R / d; p.z *= R / d; }
  near(p.x, p.z, t => { if (t.o && t.o.open) return; if (t.mesh && p.y > H(t.x, t.z) + (t.tall ? 5 : 1.3) * t.s) return; const x = p.x - t.x, z = p.z - t.z, g = hypot(x, z) || .01, w = t.r + .45; if (g < w) { p.x = t.x + x / g * w; p.z = t.z + z / g * w; const k = (p.vx * x + p.vz * z) / g; if (k < 0) { p.vx -= k * x / g; p.vz -= k * z / g; } } });
  const h = H(p.x, p.z); p.coy = p.ground ? .1 : p.coy - dt; p.vy -= (p.vy < 0 ? 32 : 26) * dt; p.y += p.vy * dt;
  if (p.y <= h || p.ground && p.vy < 0 && p.y - h < .55) { if (!p.ground && p.vy < -9) { sfx('land'); p.sq = .32; burst(p.x, h + .1, p.z, 4, [.8, .6, .35]); } p.y = h; p.vy = 0; p.ground = true; p.jumps = 0; } else p.ground = false;
  if (wade && n > 2 && random() < dt * 14) burst(p.x, GFX.WL, p.z, 1, [.95, .8, .65]);
  if (inp.jump > 0) { inp.jump -= dt; if (p.ground) jump(); }
  if (n > .6) { const w = atan2(p.vx, p.vz); let q = (w - p.dir + PI * 3) % (PI * 2) - PI; p.dir += q * min(1, dt * 14); }
  p.sp = n; p.sq *= exp(-9 * dt); p.swing = max(0, (p.swing || 0) - dt); G.pw -= dt; if (p.ground && !p.slide && n > 2 && (p.fs = (p.fs || 0) + n * dt) > 2.6) { p.fs = 0; sfx('step'); } if (G.hp < S.hp * .3) sfx('heartbeat', 1);
  if (p.roll > 0) { p.roll -= dt; for (const e of G.foes) if (!e.dead && hypot(e.x - p.x, e.z - p.z) < e.r + 1.7 && G.t - (e.rl || -9) > .35) { e.rl = G.t; hurt(e, 30 + G.t * .3, (e.x - p.x) * 9, (e.z - p.z) * 9); } }
  // kamera maigi seko skrējiena virzienam, ja to neviens negroza
  if (m > .3 && G.t - lookT > 1.2 && abs(ix) > .25) yaw -= ix * dt * .75;
}

/* ---------- pasaules lietas ---------- */
let nearChest = null;
function world(dt) {
  for (const o of G.pots) { o.t += dt; o.s = min(1, o.s + o.v * dt); if (hypot(o.x - p.x, o.z - p.z) < 1.6 && p.y - o.y < 2) smash(o); } G.pots = G.pots.filter(o => !o.dead); while (G.pots.length < 110) addPot();
  for (const k in G.buf) G.buf[k] -= dt; const mv = hypot(p.vx, p.vz) * dt; count('dist', mv); if (p.slide && mv > 4 * dt) count('slide', dt); if ((G.med -= dt) < 0) { G.med = .5; medals(); }
  const pr = 3 * S.pick;
  for (const d of G.drops) {
    d.t += dt; const x = p.x - d.x, z = p.z - d.z, y = p.y + .7 - d.y, q = hypot(x, z); if (q < pr && abs(y) < 5 && (d.k !== 'heart' || G.hp < S.hp * (1 + S.over)) && (d.k !== 'pow' || q < 2.2)) d.go = true;
    if (d.go) { const v = 10 + (d.f = (d.f || 0) + dt * 40), g = hypot(q, y) || 1; if (g < .9 + v * dt) { d.t = -1; take(d); } else { d.x += x / g * v * dt; d.z += z / g * v * dt; d.y += y / g * v * dt; } }
  }
  G.drops = G.drops.filter(d => d.t >= 0 && !(d.k === 'pow' && d.t > 40 && !d.go));
  nearChest = null; for (const c of G.chests) if (!c.open && !c.big && hypot(c.x - p.x, c.z - p.z) < 3.2) nearChest = c; troves(dt);
  const o = $('open'); o.hidden = !nearChest; if (nearChest) { const c = cost(), t = !c ? 'Open for free' : G.gold >= c ? `Open for ${c} gold` : `Need ${c} gold`; put(o, t); o.style.opacity = G.gold >= c ? 1 : .65; }
  { const h = G.hearth; if (hypot(h.x - p.x, h.z - p.z) < 5 && G.hp < S.hp) { heal(4 * dt); if (!h.told) { h.told = 1; say('Phoenix fire heals you'); sfx('heal'); } } }
  idol(dt); secrets(dt); lessons(dt);
  for (const c of G.camps) if (!c.done) { c.in = hypot(c.x - p.x, c.z - p.z) < CR; if (c.in) { c.c += dt / 3; SND.charge = c.c; sfx('charge', .22); if (c.c >= 1) pray(c); } else c.c = max(0, c.c - dt * .3); }
}
/* Atlanta statuja: 0 gaida, 1 kauja ar bosiem, 2 vārti vaļā, 3 pabeigts. Posmu pabeidz tikai tas, kurš ieiet vārtos */
const IR = 7, AS = .8;
function idol(dt) {
  const o = G.idol, d = hypot(o.x - p.x, o.z - p.z); o.t += dt;
  if (o.st === 0 && G.t < WAKE) { if (d < IR && !(o.nap > G.t)) { o.nap = G.t + 6; say(`The statue wakes in ${mmss(WAKE - G.t)}`); } o.in = false; o.c = 0; } else if (o.st === 0) { if (!o.up) { o.up = 1; if (!CO.guest) CO.echo = CO.host; say('The statue is awake!'); CO.echo = 0; sfx('quest'); } o.in = d < IR; if (o.in) { o.c += dt / 2.5; SND.charge = o.c; sfx('charge', .22); if (o.c >= 1) { o.st = .5; o.c = 0; o.in = false; G.ask = 'gift'; CO.gift(); } } else o.c = max(0, o.c - dt * .3); }
  if (o.st === 2) { o.in = d < 2.6; if (o.in) { o.c += dt / .8; SND.charge = o.c; sfx('charge', .22); if (o.c >= 1) CO.run ? CO.won() : clear(); } else o.c = max(0, o.c - dt); }
}
function summon() {
  if (CO.run && G.idol.st >= 1) return; if (CO.guest) { G.idol.st = 1; return CO.act(['sum']); }
  const o = G.idol, Q = TIERS[G.tier], n = 1 + G.midas; o.st = 1; o.c = 0; o.in = false; G.bossI = 9; const nm = [];
  for (let i = 0; i < n; i++) { const b = (Q.s + i) % 3, [name, k, s, mn] = WORLDS[Q.w].boss[b], e = spawn(k, { ...BOSSES[Q.s], hp: BOSSES[Q.s].hp * (i ? .7 : 1), n: name, s: s * (i ? .85 : 1), m: mn, boss: Q.s + 1 }), a = o.ry + (i - (n - 1) / 2) * .9; e.x = o.x + sin(a) * 11; e.z = o.z + cos(a) * 11; e.y = H(e.x, e.z); e.r *= .82; e.last = true; e.loot = i ? 2 : 3; e.xp = 40; e.cd = 2 + i; nm.push(name); burst(e.x, e.y + 2, e.z, 24, [1, .3, .8]); }
  G.fx.push({ k: 'boom', x: o.x, y: o.y, z: o.z, r: 12, t: 0, d: .7, c: [1, .3, .8] }); { const t = n > 1 ? `${n} bosses!` : nm[0] + '!', ec = CO.echo; CO.echo = CO.host; say(t); sfx_('boss', 0); CO.echo = ec; } shake = .9;
}
function clear() {
  const o = G.idol; o.st = 3; G.inv = 9; G.won = true; save.wins++; count('wins'); { const Q = TIERS[G.tier]; if (save.pr[Q.w] < Q.s + 1) { save.pr[Q.w] = Q.s + 1; G.first = 1; save.gems += 10 + G.tier * 3; count('gems', 0); } top1('w' + Q.w, save.pr[Q.w]); if (Q.s < 2) save.tier = G.tier + 1; else if (Q.w && save.open.length < 3) { save.open = [0, 1, 2]; G.both = 1; save.tier = (3 - Q.w) * 3; } } save.wh[HEROES[save.hero].id] = 1; top1('wh', Object.keys(save.wh).length); burst(p.x, p.y + 1, p.z, 40, [.6, .9, 1.4]); G.fx.push({ k: 'boom', x: o.x, y: o.y, z: o.z, r: 14, t: 0, d: .7, c: [.5, .9, 1] }); sfx('shrine', 0); G.winT = .5;
}
/* bosa cīņā: ātri lidoņi, vispirms 10 reizes stiprāki, pēc pusminūtes 100 reizes. Kad boss kritis, tie pazūd */
const FURY = [5, 35], WAKE = 480; // statuja pamostas, kad varonis paspējis kļūt stiprs
function fury(dt) {
  if (!G.foes.some(e => e.boss && !e.den && !e.dead)) { if (G.fu) { G.fu = 0; for (const e of G.foes) if (e.fu && !e.dead) { e.dead = true; burst(e.x, e.y + 1, e.z, 6, [1, .7, .3]); } } return; }
  const w = G.fu, u = G.fu += dt; if (w < FURY[0] && u >= FURY[0]) { say('Fast flyers! 10x stronger!'); sfx_('storm', 0); } if (w < FURY[1] && u >= FURY[1]) { say('Watch out! 100x stronger!'); sfx_('mini', 0); shake = max(shake, .5); }
  if (u < FURY[0] || (G.fs -= dt) > 0) return; const z = u >= FURY[1]; G.fs = z ? 1 : 1.2; if (G.foes.filter(e => e.fu && !e.dead).length >= (z ? 16 : 12)) return;
  spawn(WD === 2 ? 'hellbat' : 'stymph', { fu: z ? 100 : 10, s: z ? 1.75 : 1.3, v: z ? 11 : 9.5 });
}
/* gari: sāk lidot, kad bosi pieveikti vai laiks beidzies, un kļūst arvien stiprāki, līdz tevi pieveic */
function haunt(dt) {
  const Q = TIERS[G.tier], t = G.t; if (G.endless || G.idol.st === 3) return;
  if (!G.swarm && t > Q.end - 30 && t - dt <= Q.end - 30) { say('30 seconds left!'); sfx_('storm'); }
  if (!G.swarm && t > Q.end) { G.swarm = .01; say('Time is up! Ghosts!'); sfx_('storm', 0); }
  if (!G.swarm) return; const s = G.swarm += dt; G.sw -= dt; if (G.sw > 0) return; G.sw = max(.09, .75 - s * .009);
  if (G.foes.length > 185) { const w = G.foes.find(e => !FOES[e.k].fly && !e.boss && !e.sh && !e.el); if (!w) return; w.dead = true; }
  const e = spawn('wraith', {}), k = 1 + s / 16 + (s / 38) ** 3; e.hp = e.max = e.hp * k; e.dmg *= 1 + s / 40 + (s / 60) ** 2; e.v = min(13, e.v * (1 + s / 150)); e.xp = 1;
}
const CR = 5.4; // svētnīcas apļa rādiuss
function pray(c) {
  const s = SHRINES[c.k]; c.done = true; if (CO.run && c.k !== 'well') CO.pray(c); count('camps'); if (c.k === 'well') { G.ask = 'wish'; count('wish'); top1('rw', ++G.wish); heal(S.hp * .25); } shake = max(shake, .35); sfx(c.k === 'greed' ? 'curse' : c.k === 'well' ? 'wish' : 'shrine'); burst(c.x, c.y + 1.5, c.z, 26, s.c); G.fx.push({ k: 'boom', x: c.x, y: c.y, z: c.z, r: 7, t: 0, d: .6, c: s.c });
  if (c.k === 'greed') { S.curse += .2; S.xp += .25; S.gold += .25; if (!CO.guest) G.midas++; count('greed'); say(G.idol.st ? 'More monsters, more loot!' : `The statue will call ${G.midas + (CO.guest ? 2 : 1)} bosses!`); }
  if (c.k === 'fight') fight(c);
}
function fight(c) {
  { if (CO.guest) { say('Beat the 4 giants!'); return; } c.left = 4; const l = WORLDS[WD].arena[G.t > 220 ? 2 : G.t > 90 ? 1 : 0]; for (let i = 0; i < 4; i++) { const e = spawn(l[i % 2], { el: 1 }), a = i * PI / 2; e.x = c.x + cos(a) * 9; e.z = c.z + sin(a) * 9; e.y = H(e.x, e.z); e.hp = e.max = e.hp * .6; e.sh = c; } say('Beat the 4 giants!'); }
}
/* katrs ierocis un grāmata krāj savu XP no katra kristāla un ceļas līmeņos pats, līdz TOPL */
const TOPL = 99, thirst = l => 14 + 6 * l ** 1.6, SOAK = { spd: .12, count: .2, leech: .25, boom: .25, area: .25, rate: .3, crit: .3, pick: .3 };
function study(v) {
  const up = []; for (const w of G.arms) { w.xp = (w.xp || 0) + v; while (w.lvl < TOPL && w.xp >= thirst(w.lvl)) { w.xp -= thirst(w.lvl); w.lvl++; w.dmg += .06; up[0] = `${WEAPONS[w.k].n} Lv ${w.lvl}`; } }
  for (const k in G.pas) {
    G.px[k] = (G.px[k] || 0) + v; while (G.pas[k] < TOPL && G.px[k] >= thirst(G.pas[k])) {
      G.px[k] -= thirst(G.pas[k]); G.pas[k]++; const a = PASSIVES[k], [q, n] = a.cur && !a.x[3] ? [a.x[0], a.x[1]] : [a.k, a.v], g = n * (SOAK[q] || .35); S[q] += g; if (q === 'hp') G.hp += g; if (q === 'shield') G.sh += g; up[1] = `${a.b} Lv ${G.pas[k]}`;
    }
  }
  if (up.length) { slots(); sfx('ready', .4); note({ x: p.x, y: p.y + 1.6, z: p.z }, up[0] || up[1], up[0] ? '#ffd24a' : '#e2a8ff'); }
}
function take(d) {
  if (d.k === 'pow') { boost(d.v); return; }
  if (d.k === 'gem') { sfx('gem', .04); study(d.v * S.xp * XPK); G.xp += d.v * S.xp * .4; while (G.xp >= G.need) { G.xp -= G.need; G.lvl++; G.pend++; HEROES[save.hero].lv(S); G.need = floor(4 + G.lvl * 2 + .23 * G.lvl ** 2.5); } }
  if (d.k === 'dia') { G.gems++; save.gems++; count('gems'); store(); sfx('dia'); burst(d.x, d.y, d.z, 6, [.7, .95, 1.5]); }
  if (d.k === 'coin') { const v = Math.ceil(d.v * S.gold * TIERS[G.tier].g - (random() < .5 ? .5 : 0)); G.gold += v; G.sum += v; sfx('coin', .07); } if (d.k === 'heart') { heal(d.v); sfx('heal'); }
}
function openChest() { if (!nearChest || mode !== 'play') return; const c = cost(); if (G.gold < c) { sfx('deny'); return; } G.gold -= c; G.opened++; count('chests'); nearChest.open = true; burst(nearChest.x, nearChest.y + 1, nearChest.z, 18, [1, .8, .25]); give(); }
/* manta: uzreiz strādā, un liela kartīte parāda, kas tieši mainījās */
const snap = () => ({ ...S }), diffs = (a, b) => STATS.filter(([k]) => abs((a[k] || 0) - (b[k] || 0)) > 1e-6).map(([k, n, f]) => [n, statF[f](a[k]), statF[f](b[k]), b[k] < a[k]]);
function own(i, good) { const a = snap(); i.f(S); const df = diffs(a, S); if (i.f.toString().includes('heal')) { heal(S.hp); S.heal = 0; } if (S.shield > a.shield) G.sh += S.shield - a.shield; G.items.push(i); return df; }
function give(good, floor_ = 0) { const r = max(floor_, rarity(good ? .5 : .15)), l = ITEMS.filter(i => i.r === r), i = pick(l); G.gain.push([i, own(i)]); }
function loot(good, fl, had) { const r = max(fl, rarity(good ? .5 : .3)), l = ITEMS.filter(i => i.r === r), f = l.filter(i => !had.some(q => q[0] === i)), i = pick(f.length ? f : l); return [i, own(i)]; }
const dfRow = l => l.map(([n, a, b, w]) => `<div class="df"><span>${n}</span><s>${a}</s><i></i><q class="${w ? 'bad' : ''}">${b}</q></div>`).join('');
function reveal() {
  if (G.gain[0].l) return haul(G.gain.shift());
  const [i, df] = G.gain.shift(), t0 = performance.now(), n = G.items.filter(q => q === i).length; mode = 'pick'; inp.jump = 0; sfx(['item', 'item', 'item2', 'item3'][i.r], 0);
  show(`<section class="rv r${i.r}" style="--c:${RAR[i.r][1]}"><div class="ray"></div><small>You got an item</small><span class="big">${ICON[i.i]}</span><h2>${i.n}${n > 1 ? ` x${n}` : ''}</h2><em>${RAR[i.r][0]}</em><p>${i.d}</p>${dfRow(df)}<button class="st blue ok" id="ok">Continue</button></section>`, 'dim rvw');
  const ok = () => { if (performance.now() - t0 < 350) return; ui.onclick = null; ui.hidden = true; mode = 'play'; G.inv = max(G.inv, .6); }; ui.onclick = ok; on('ok', ok);
}
/* bosa lādes saturs: visas mantas vienā skatā */
function haul(q) {
  const t0 = performance.now(), b = max(...q.l.map(([i]) => i.r)); mode = 'pick'; inp.jump = 0; sfx(['item', 'item', 'item2', 'item3'][max(q.big ? 2 : 0, b)], 0);
  show(`<section class="rv haul n${q.l.length}" style="--c:${q.big ? '#d99a1c' : RAR[b][1]}"><div class="ray"></div><small>Chest of ${q.from.replace(/^The /, 'the ')}</small><h2>${q.l.length > 1 ? `You got ${q.l.length} items!` : 'You got an item!'}</h2><div class="hl">${q.l.map(([i, df], k) => `<div class="hi${i.r}" style="--c:${RAR[i.r][1]};--d:${.12 + k * .16}s"><span class="big">${ICON[i.i]}</span><b>${i.n}</b><em>${RAR[i.r][0]}</em><p>${i.d}</p>${df.slice(0, 2).map(([n, a, z, w]) => `<span class="hd">${n}<br><s>${a}</s><i></i><q class="${w ? 'bad' : ''}">${z}</q></span>`).join('')}</div>`).join('')}</div><button class="st blue ok" id="ok">Take ${q.l.length > 1 ? 'all' : 'it'}</button></section>`, 'dim rvw');
  const ok = () => { if (performance.now() - t0 < 600) return; ui.onclick = null; ui.hidden = true; mode = 'play'; G.inv = max(G.inv, 1); }; ui.onclick = ok; on('ok', ok);
}
/* pamācību kartīte pirmajā reizē */
function teach(k) {
  if (save.tut[k] || mode !== 'play' || !G || G.tc === k) return; G.tc = k; G.card = k;
}
function card() {
  const k = G.card, [ic, n, t] = TUTS[k], t0 = performance.now(); G.card = 0; G.lastCard = G.t; save.tut[k] = 1; store(); mode = 'pick'; inp.jump = 0; sfx('ready');
  show(`<section class="fr tut"><div class="bd"><span class="ic">${ICON[ic]}</span><div><small>New: ${n}</small><p>${t}</p></div></div><footer><button class="st blue ok" id="ok">Got it</button></footer></section>`, 'dim');
  on('ok', () => { if (performance.now() - t0 < 300) return; ui.hidden = true; mode = 'play'; G.inv = max(G.inv, 1.2); });
}
/* pirmā spēle: seši vienkārši uzdevumi pēc kārtas; pēc tam kartītes, kad kaut ko satiec */
const STEPS = [[(PC ? 'Press W A S D to run' : 'Drag on the left side to run'), () => G.ran > 14, 'stick'], [(PC ? 'Drag with the mouse to look around' : 'Drag on the right side to look around'), () => G.looked > .5, ''], [(PC ? 'Press Space to jump, and once more in the air' : 'Tap Jump, and once more in the air'), () => G.airs > 0, 'jump'], ['Hold Slide while you run', () => G.slid > .5, 'slide'], ['Run into a flower pot', () => G.broke > 0, ''], ['Go to the yellow chest and open it', () => G.opened > 0, '']];
function lessons(dt) {
  if (!save.tut.steps) {
    const i = G.st_ = G.st_ || 0; G.ran = (G.ran || 0) + (p.sp || 0) * dt; if (p.slide) G.slid = (G.slid || 0) + dt; if (p.jumps) G.airs = 1; G.stT = (G.stT || 0) + dt;
    const s = STEPS[i]; if (s && (s[1]() && G.stT > .8 || G.stT > 30)) { G.st_++; G.stT = 0; sfx('quest'); if (i === 1) G.looked = 0; } if (G.st_ >= STEPS.length) { save.tut.steps = save.tut.move = save.tut.pot = save.tut.chest = 1; store(); G.card = 'fight'; } return;
  }
  if (G.t < 4 || G.t - (G.lastCard || -9) < 5 || G.card) return; const nr = (o, d) => hypot(o.x - p.x, o.z - p.z) < d;
  if (!save.tut.pot && G.pots.some(o => nr(o, 7))) teach('pot'); else if (!save.tut.chest && G.chests.some(o => !o.open && nr(o, 8))) teach('chest'); else if (!save.tut.trove && G.chests.some(o => o.big && !o.open && o.t > 1 && nr(o, 16))) teach('trove'); else if (!save.tut.pow && G.drops.some(o => o.k === 'pow' && nr(o, 12))) teach('pow'); else if (!save.tut.idol && G.idol.st === 0 && nr(G.idol, 22)) teach('idol'); else if (!save.tut.gate && G.idol.st === 2 && G.idol.t > 1.5) teach('gate');
  else for (const c of G.camps) if (!c.done && nr(c, 13)) { const k = { well: 'well', greed: 'greed', fight: 'fight2' }[c.k]; if (!save.tut[k]) { teach(k); break; } }
}
const tq = []; let tb = 0;
function toast(ic, c, a, b, cup) { tq.push([ic, c, a, b, cup]); if (!tb) nextT(); }
function nextT() {
  const q = tq.shift(), e = $('toast'); if (!q || !G || mode === 'menu') { tb = 0; tq.length = 0; e.style.opacity = 0; return; }
  tb = 1; e.className = q[4] ? 'cup' : ''; e.innerHTML = `${q[0].replace('<svg', `<svg style="background:${q[1]};border-radius:8px;padding:4px"`)}<span><b>${q[2]}</b>${q[3]}</span>`; e.style.opacity = 1; if (q[4]) sfx('quest'); setTimeout(nextT, tq.length ? 2100 : 3200);
}
function rarity(b = 0) { const q = random() / (1 + S.luck + b); return q < .035 ? 3 : q < .13 ? 2 : q < .38 ? 1 : 0; }
function say(t) { if (CO.echo) CO.ev(['s', t]); const m = $('msg'); m.textContent = t; m.style.opacity = 1; clearTimeout(say.h); say.h = setTimeout(() => m.style.opacity = 0, 2000); }

/* ---------- simulācijas solis ---------- */
function step(dt) {
  G.t += dt; G.inv -= dt; heal(S.regen * dt, 1); if (G.hp > S.hp) G.hp = max(S.hp, G.hp - 1.5 * dt); if (G.t - G.hitAt > 5) G.sh = min(S.shield, G.sh + S.shield * .3 * dt); if (!G.down) { auto(); move(dt); } CO.echo = CO.host; if (!CO.guest) director(dt); foes(dt); CO.echo = 0; hazards(dt); if (!G.down) arms(dt); shots(dt); helpers(dt); if (G.down) CO.wait(dt); else world(dt); if (CO.run) CO.tick(dt);
  for (const b of G.bits) { b.t -= dt; b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } G.bits = G.bits.filter(b => b.t > 0);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.d); for (const n of G.nums) n.t += dt; G.nums = G.nums.filter(n => n.t < .7);
  if (mode !== 'play') return; if (G.winT && (G.winT -= dt) <= 0) { G.winT = 0; finish(true); } else if (G.ask) { const k = G.ask; G.ask = 0; choose(k); } else if (G.gain.length) reveal(); else if (G.card) card(); else if (G.pend > 0) { G.pend--; choose(false); }
}

/* ---------- zīmēšana ---------- */
function bird(x, y, z, s) { const q = pools; for (let i = 0; i < 5; i++) q.flame.put(x + cos(i * 1.257) * .6 * s, y + 1.95 * s, z + sin(i * 1.257) * .6 * s, clock * 2 + i, .55 * s, (.6 + sin(clock * 11 + i * 2) * .14) * s, .55 * s); q.phoenix.put(x, y + (3.7 + sin(clock * 2) * .14) * s, z, sin(clock * .5) * .5, (.95 + sin(clock * 5) * .1) * s, .95 * s, .95 * s); }
let rigs = []; const MENUB = [['minotaur', 'cyclops', 'hydra'], ['titan', 'cronus', 'griffin'], ['demon', 'cerberus', 'magma']].map(l => l.map((k, i) => ({ k, s: 2.5, a: i * 2, x: [-7.6, -1.2, 6.2][i], z: [-11, -13, -11.5][i], mv: 0 })));
const sparks2 = e => burst(e.x + rnd(-1, 1) * e.r, e.y + rnd(.3, 2) * e.s, e.z + rnd(-1, 1) * e.r, 1, WD === 1 ? [.5, .7, 1] : [1, .4, .1]);
const tintB = e => { const f = e.fl > 0 ? 1.9 : e.gone !== undefined ? 1.6 : 1; return e.stone > (G ? G.t : 0) ? [.7 * f, .72 * f, .7 * f] : e.sl > 0 ? [.55 * f, .85 * f, 1.5 * f] : e.rage ? [1.35 * f, .85 * f, .8 * f] : [f, f, f]; };
/* briesmu zīmes un lieta, kas krīt vai deg */
function drawHaz(q) {
  const M_ = [];
  for (const h of G.haz) {
    const u = h.t - h.d, k = clamp(h.t / h.d, 0, 1), on = u >= 0, c = h.c, fin = clamp((h.on - u) * 5, 0, 1), pu = on ? fin : .75 + .25 * sin(h.t * 14), y = H(h.x, h.z);
    if (h.k === 'c') { if (!on) M_.push([0, h.x, h.z, 0, h.r, h.r, k, 0, ...c, pu]); const w = -u; if (h.o && !on && w < .8) { const f = w * 26; if (h.o === 'bolt') { if (w < .16) q.beam.put(h.x, y + 11, h.z, 0, .3, 22, .3, 0, 0, .8, .95, 1.4); } else if (h.o === 'acid') q.ball.put(h.x, y + f + .5, h.z, 0, .4, .75, .4, 0, 0, .5, 1.3, .2); else { q.boulder.put(h.x + f * .25, y + f + .6, h.z - f * .2, h.x + w * 5, h.r * .42, undefined, undefined, w * 7, 0, ...(h.o === 'fire' ? [1.5, .6, .25] : [.62, .55, .5])); if (h.o === 'fire') for (let i = 0; i < 3; i++) q.flame.put(h.x + f * .25 + i * .3, y + f + .8 + i * .9, h.z - f * .2 - i * .2, i + h.t * 5, .8 - i * .2, 1.5, .8 - i * .2); } } }
    if (h.k === 'l') { const L = h.both ? h.len : h.len / 2, x = h.x + (h.both ? 0 : sin(h.a) * L), z = h.z + (h.both ? 0 : cos(h.a) * L); if (!on || h.p) M_.push([1, x, z, h.a, h.w, L, k, 0, ...c, pu]); if (on && h.o === 'spear') for (let i = -L; i <= L; i += 2.1) { const X1 = x + sin(h.a) * i, Z1 = z + cos(h.a) * i, e = sin(min(1, u / h.on) * PI) * 3.4; q.spear.put(X1, H(X1, Z1) - .3, Z1, 0, .22, e, .22, .1 * sin(i), 0, 1.7, 1.35, .6); } }
    if (h.k === 'n') { M_.push([2, h.x, h.z, h.a, h.r, h.r, k, h.h, ...c, on ? fin * .7 : pu]); if (on && h.on > .4) { const n = floor(14 + h.h * 34); for (let i = 0; i < n; i++) { const t = (clock * 1.7 + i * .618) % 1, b = h.a + (((i * .377) % 1) * 2 - 1) * h.h * .92, d = 2 + t * (h.r - 2), X1 = h.x + sin(b) * d, Z1 = h.z + cos(b) * d, s = (.45 + t * 1.1) * min(1, (1 - t) * 4) * fin, Y1 = max(H(X1, Z1), y) + (h.hy || 3) * (1 - t) * .8; if (c === VEN || c[1] > .9) q.ball.put(X1, Y1 + s * .3, Z1, 0, s * .55, undefined, undefined, 0, 0, .28, .75, .1); else q.flame.put(X1, Y1, Z1, b, s, s * 1.5, s, .7); } } }
    if (h.k === 'g') { M_.push([2, h.x, h.z, h.a, h.r, h.r, on ? (u * 2) % 1 : k, h.h, ...c, on ? fin * .5 : pu * .7]); if (on) for (let i = 0; i < 12; i++) { const t = (clock * 1.4 + i * .618) % 1, b = h.a + (((i * .377) % 1) * 2 - 1) * h.h * .9, d = 2 + t * (h.r - 2), X1 = h.x + sin(b) * d, Z1 = h.z + cos(b) * d; q.tail.put(X1, H(X1, Z1) + 1 + (i % 4) * .6, Z1, b, .12, .12, 3.4, 0, 0, .7, .9, 1.2); } }
    if (h.k === 'w' && on) { const rr = max(.6, h.v * u); M_.push([3, h.x, h.z, 0, rr, rr, 1, min(.9, 1.7 / rr), ...c, fin]); q.wall.put(h.x, y - .2, h.z, 0, rr, 1.15 * fin, rr, 0, 0, c[0] * .6, c[1] * .6, c[2] * .6); }
    if (h.k === 'p' || h.k === 's') { if (!on) M_.push([0, h.x, h.z, 0, h.r, h.r, k, 0, ...c, pu]); else { const g = min(1, u * 5); M_.push([4, h.x, h.z, h.x, h.r * g, h.r * g, 1, 0, ...c, fin]); if (h.k === 'p') for (let i = 0; i < 3; i++) { const a = i * 2.1 + h.x, X1 = h.x + cos(a) * h.r * .55, Z1 = h.z + sin(a) * h.r * .55, t = (clock * .8 + i * .33) % 1; if (c[1] > .9) q.ball.put(X1, H(X1, Z1) + t * 1.4, Z1, 0, .32 * (1 - t) * fin, undefined, undefined, 0, 0, .4, 1, .2); else { const s = (.55 + sin(clock * 12 + i * 2) * .12) * fin; q.flame.put(X1, H(X1, Z1) - .1, Z1, a, s, s * 1.9, s); } } else { q.ring.put(h.x, y + 1 + sin(clock * 2) * .3, h.z, 0, h.r * .7, 1, h.r * .7, 0, 0, .5, .7, 1.4); for (let i = 0; i < 2; i++) q.beam.put(h.x + sin(clock * (i ? .4 : 2.4)) * 2, y + 1.4, h.z + cos(clock * (i ? .4 : 2.4)) * 2, clock * (i ? .4 : 2.4), .1, i ? 3 : 5, .1, PI / 2, 0, .7, .85, 1.4); } } }
    if (h.k === 'b') { const a = h.a + (h.rot || 0) * max(0, u), L = h.both ? h.len : h.len / 2, x = h.x + (h.both ? 0 : sin(a) * L), z = h.z + (h.both ? 0 : cos(a) * L); M_.push([1, x, z, a, h.w, L, k, 0, ...c, on ? fin * .8 : pu]); if (on) { const Y0 = y + (h.hy || 1.5), w = h.w * (.62 + sin(clock * 40) * .06) * min(1, u * 8) * fin; for (const s of h.both ? [0, PI] : [0]) { const dn = atan2(Y0 - H(h.x + sin(a + s) * h.len, h.z + cos(a + s) * h.len) - .6, h.len); q.laser.put(h.x, Y0, h.z, a + s, w, w, h.len, dn, 0, ...c); q.laser.put(h.x, Y0, h.z, a + s, w * .45, w * .45, h.len, dn, 0, 1.6, 1.5, 1.3); for (let i = 0; i < 3; i++) { const l = ((clock * 1.3 + i * .33) % 1) * h.len, X1 = h.x + sin(a + s) * l, Z1 = h.z + cos(a + s) * l; q.flame.put(X1, H(X1, Z1), Z1, i, .4, .7, .4); } } } }
  }
  GFX.marks(M_);
}
function draw(dt) {
  rigs = [];
  clock += dt; const menu = mode === 'menu', q = pools, sh = (x, z, r) => q.shadow.put(x, H(x, z) + .07, z, 0, r);
  if (menu) {
    hero.position.set(0, H(0, 0), 0); hero.rotation.set(0, .1 + spin + sin(clock * .5) * .15, 0); p.sq *= exp(-7 * dt); hero.position.y += max(0, p.sq) * 1.2; hero.visible = true; p.swing = 0;
    if (man) pose('wave', clock * 2.4, 0, dt); else { body.scale.set(1, 1 + sin(clock * 3) * .025, 1); body.position.y = 0; body.rotation.x = 0; footL.position.set(-.22, 0, 0); footR.position.set(.22, 0, 0); } sh(0, 0, .8);
    const cast_ = [['goblin', 'skeleton', 'harpy', 'scorpion', 'mummy', 'gorgon', 'lion', 'wolf'], ['statue', 'cupid', 'harpy', 'griffin'], ['imp', 'skeleton', 'imp', 'drake', 'mummy', 'scorpion']][WD];
    for (let i = 0; i < 16; i++) { const row = floor(i / 8), x = (i % 8 - 3.5) * 2.4 + (row % 2) * 1.2, z = -4.8 - row * 1.9, k = cast_[(i * 3 + row) % cast_.length], y = H(x, z), j = max(0, sin(clock * 4.4 + i * 1.7)) * .25; q[k + (floor(clock * 3 + i * .7) & 1)].put(x, y + j, z, atan2(-x, -z + 3) * .55 + sin(clock + i) * .1, 1.05); sh(x, z, .7); }
    for (const o of MENUB[WD]) { o.y = H(o.x, o.z); o.face = atan2(-o.x, -o.z + 2) * .8; rigs.push(o); sh(o.x, o.z, 2.2); }
    const fy = H(FIRE.x, FIRE.z); q.camp.put(FIRE.x, fy, FIRE.z, 0, .62); bird(FIRE.x, fy, FIRE.z, .62);
    if (random() < dt * 14) sparks.push({ x: FIRE.x + rnd(-.3, .3), y: fy + 1, z: FIRE.z, t: 0, w: rnd(0, 6) }); for (const k of sparks) { k.t += dt; q.ball.put(k.x + sin(k.t * 3 + k.w) * .35, k.y + k.t * 1.5, k.z, 0, .035 * (1 - k.t / 2.2), undefined, undefined, 0, 0, 2.4, 1.5, .6); } sparks = sparks.filter(k => k.t < 2.1);
  } else {
    const y = p.y, w = p.sp > .8 && p.ground && !p.slide, a = G.t * 13 * min(1.4, p.sp / 7.6); hero.position.set(p.x, y, p.z); { const b = G.arms.find(w => w.k === 'breath' && w.on > 0), t = G.breath > 0 ? G.ba : b ? b.ang : (p.fc = (p.fc || 0) - dt) > 0 ? p.face : p.dir; if (mode === 'cine') p.look = .25; if (p.look === undefined) p.look = t; p.look += atan2(sin(t - p.look), cos(t - p.look)) * min(1, dt * (G.breath > 0 ? 40 : 18)); } hero.rotation.set(G.down ? -1.45 : 0, p.look, 0, 'YXZ'); if (G.down) hero.position.y += .35;
    if (man) pose(!p.ground && p.y - H(p.x, p.z) > .15 ? 'air' : p.slide ? 'slide' : p.sp > .8 ? 'run' : 'idle', p.sp > .8 ? (p.ph = (p.ph || 0) + dt * 11.5 * clamp(p.sp / 7.6, .6, 1.35)) : clock * 2.4, clamp(p.sp / 20, 0, 1), dt); else {
    body.position.y = w ? abs(sin(a)) * .13 : 0; body.rotation.x = p.roll > 0 ? G.t * 16 % (PI * 2) : p.slide ? -.5 : p.ground ? min(.22, p.sp * .02) : -.12; body.rotation.z = w ? sin(a) * .07 : 0;
    const f = w ? sin(a) : 0; footL.position.set(-.22, max(0, f) * .28, p.slide ? .55 : f * .35); footR.position.set(.22, max(0, -f) * .28, p.slide ? .7 : -f * .35); }
    body.scale.set(1 + p.sq * .5, 1 - p.sq, 1 + p.sq * .5); q.ring.put(p.x, H(p.x, p.z) + .14, p.z, 0, .95, 1, .95, 0, 0, .75, .95, 1); G.bl = max(0, (G.bl || 0) - dt); hero.visible = !(mode === 'cine' && (cine.end ? cine.i < 1 : cine.i < 5)) && !(G.bl > 0 && floor(G.t * 16) % 2); sh(p.x, p.z, .75);
    eyeV.w = Math.tan(cam.fov * PI / 360) * cam.aspect * 1.08; { const a = look.x - cam.position.x, b = look.z - cam.position.z, l = hypot(a, b) || 1; eyeV.x = a / l; eyeV.z = b / l; }
    const vis = G.foes, dist2 = e => (e.x - cam.position.x) ** 2 + (e.z - cam.position.z) ** 2;
    for (let pass = 0; pass < 2; pass++) {
    for (const e of vis) {
      if (e.boss && BOSS.has(e.k)) { if (pass) { rigs.push(e); sh(e.x, e.z, e.r * 1.2 / (1 + (e.ly || 0) * .1)); q.ring.put(e.x, H(e.x, e.z) + .2, e.z, 0, e.r + .8, 1, e.r + .8, 0, 0, 1, e.rage ? .1 : .3, .2); if (e.rage && random() < dt * 14) sparks2(e); } continue; }
      const big = e.boss || e.mini, d2 = dist2(e); if ((d2 < 900 || !!big) === !!pass) continue; if (!big && !seen(e.x, e.z, 5)) continue; gait(e, dt);
      const j = FOES[e.k].fly ? .75 + sin(e.a * .22 + e.x * .1) * .3 : FOES[e.k].hop ? abs(sin(e.a * (FOES[e.k].hop > 1 ? .4 : .8))) * FOES[e.k].hop : 0, sw = FOES[e.k].bomb && e.st ? 1 + e.st * .8 : 1, s = e.s * sw, fl = e.fl > 0 ? 1.7 : 1, ice = e.sl > 0, st = e.stone > G.t;
      q[e.k + pass].life(e.a * 2.2, e.wk, (e.boss || e.mini || FOES[e.k].bomb) && e.st > 0 ? (e.st > .75 ? -.6 : .8) : e.ru > 0 ? (e.ru > .7 ? -.6 : .7) : e.bite, max(0, e.fl) * 8).put(e.x, e.y + j * e.s, e.z, e.fd, s, s, s, e.tx, e.tz, (st ? .8 : ice ? .55 : e.fu ? e.fu > 10 ? 1.7 : 1.9 : e.el ? 1.5 : 1) * fl, (st ? .82 : ice ? .85 : e.fu ? e.fu > 10 ? .5 : .95 : e.el ? 1.25 : 1) * fl, (st ? .8 : ice ? 1.6 : e.fu ? e.fu > 10 ? 2.2 : .35 : e.el ? .6 : 1) * fl); sh(e.x, e.z, e.r * 1.05);
      if (e.fu) q.ring.put(e.x, H(e.x, e.z) + .15, e.z, 0, e.r + .4, 1, e.r + .4, 0, 0, ...(e.fu > 10 ? [.8, .2, 1] : [1, .5, .1])); if (e.el || big) q.ring.put(e.x, H(e.x, e.z) + .15, e.z, 0, e.r + .5, 1, e.r + .5, 0, 0, 1, e.boss ? .2 : .75, e.boss ? .3 : .2); if (e.mini) q.crown.put(e.x, e.y + (j + (TALL[e.k] || 1.95)) * e.s + .25 + sin(clock * 3) * .1, e.z, clock * 1.5, 1.7);
    } }
    for (const s of G.shots) { if (s.k === 'cheese') { const cr = min(2, s.r * .95); q.cheese_.put(s.x, s.y + 1, s.z, clock * 17, cr, cr, cr, .12); } else if (s.k === 'pike') { q.pike_.put(s.x, s.y + .5, s.z, atan2(s.vx, s.vz), 1.3, 1.3, 1.3, clock * 9); q.flame.put(s.x - s.vx * .05, s.y + .4, s.z - s.vz * .05, atan2(s.vx, s.vz), .75, .95, .75, -1.5); } else if (s.k === 'nut') q.nut_.put(s.x, s.y, s.z, atan2(s.vx, s.vz) + 1.571, 1.35, 1.35, 1.35, 0, clock * -20); else if (s.k === 'hammer') q.hammer_.put(s.x, s.y + .8, s.z, .6, 1.5, 1.5, 1.5, 0, s.t * 9); else if (s.k === 'scythe') q.scythe_.put(s.x, s.y, s.z, -s.t * 15, s.r * .95); else if (s.k === 'net') q.net_.put(s.x, s.y, s.z, s.t * 6, s.ar * (.35 + (.6 - s.t)), 1); else if (s.k === 'bat') q.bat_.put(s.x, s.y + sin(s.t * 9) * .15, s.z, atan2(s.vx, s.vz), 1.5 * (.45 + abs(sin(s.t * 13)) * .55), 1.5, 1.5); else if (s.k === 'fireball' && s.big) q.fireball_.put(s.x, s.y, s.z, atan2(s.vx, s.vz), 2.4, 2.4, 2.4, 1.3); else if (s.k === 'fireball' || s.k === 'frost' || s.k === 'skull') q[s.k + '_'].put(s.x, s.y, s.z, atan2(s.vx, s.vz), s.k === 'fireball' ? 1.6 : max(1.45, s.r * 1.4)); else if (s.k === 'needle' || s.k === 'arrow' || s.k === 'jav') q[s.k + '_'].put(s.x, s.y, s.z, atan2(s.vx, s.vz), max(1.25, S.area * 1.25)); else if (s.k === 'fist') q.fist_.put(s.x, s.y + .1, s.z, atan2(s.vx, s.vz), s.r * .85 * min(1, s.t * 9)); else { const z = 1.6; q[s.k + '_'].put(s.x, s.y, s.z, s.t * 9, z, z, z, s.t * 11); }
      const c = TAIL[s.k]; if (c && !s.lob) q.tail.put(s.x, s.y, s.z, atan2(s.vx, s.vz), c[3], c[3], c[4], 0, 0, c[0], c[1], c[2]); }
    for (const z of G.zones) { const y = H(z.x, z.z), u = min(1, z.t * 2, (z.d - z.t) * 6); if (z.k === 'net') { q.net_.put(z.x, y + .35, z.z, clock * .8, z.r * (.5 + .5 * u), 1); q.disc.put(z.x, y + .22, z.z, 0, z.r * u, 1, z.r * u, 0, 0, .3, .1, .45); } else if (z.k === 'poison') { q.disc.put(z.x, y + .22, z.z, 0, z.r * u, 1, z.r * u, 0, 0, .16, .42, .06); q.ring.put(z.x, y + .26, z.z, 0, z.r * u, 1, z.r * u, 0, 0, .5, 1, .25); for (let i = 0; i < 4; i++) { const h = (clock * .9 + i * .27 + z.x) % 1, a = i * 1.7 + z.z; q.ball.put(z.x + cos(a) * z.r * .55, y + h * 1.3, z.z + sin(a) * z.r * .55, 0, .3 * (1 - h) * u, undefined, undefined, 0, 0, .4, 1, .2); } } else if (z.k === 'lava') { q.disc.put(z.x, y + .2, z.z, 0, z.r * u, 1, z.r * u, 0, 0, .55, .1, .02); q.ring.put(z.x, y + .24, z.z, 0, z.r * u, 1, z.r * u, 0, 0, 1, .55, .1); for (let i = 0; i < 3; i++) { const a = i * 2.094 + z.x, k = (.3 + sin(clock * 12 + i * 2) * .06) * u; q.flame.put(z.x + cos(a) * z.r * .6, y - .1, z.z + sin(a) * z.r * .6, a, k, k * 1.8, k); } } else for (let i = 0; i < 2; i++) q.flame.put(z.x + sin(i * 3 + z.x) * z.r * .45, H(z.x, z.z) - .1, z.z + cos(i * 3 + z.x) * z.r * .45, clock * 3 + i, .5 * u * z.r / 1.5, (.55 + sin(clock * 14 + i * 2 + z.x) * .12) * u * z.r / 1.5); }
    for (const o of G.pals) { const u = min(1, (13 - o.t) * 2.5, o.t * 3); q.bones_.put(o.x, o.y - (1 - u) * 1.9 + abs(sin(o.a)) * .12, o.z, o.f || 0, 1.15, 1.15, 1.15, o.hit > 0 ? .5 : .1, sin(o.a) * .1, .75, 1.2, .7); sh(o.x, o.z, .6); }
    const jet = (a, r, n, u, wd) => { // liesmas no mutes līdz zemei
      const big = ['dragon', 'storm', 'ogre'].includes(G.id), my = big ? 2.3 : 2, mz = big ? .85 : .5; for (let i = 0; i < n; i++) { const h = (clock * 2.3 + i / n) % 1, b = a + sin(i * 7.3) * .52 * wd * h, d = mz + h * (r - mz), k = (.16 + h * 1.1) * min(1, (1 - h) * 3.5, u) * r / 9; q.flame.put(p.x + sin(b) * d, p.y + my - h * (my - .5) - k * .5, p.z + cos(b) * d, b, k, k * 1.5, k, 1.35, 0, 1, 1 - h * .35, 1); if (i % 3 === 0) q.ball.put(p.x + sin(b) * d, p.y + my - h * (my - .7), p.z + cos(b) * d, 0, k * .75, undefined, undefined, 0, 0, 1.6, .75 - h * .4, .12); }
    };
    if (G.breath > 0) jet(G.ba, 12, 30, G.breath * 4, 1.1); for (const w of G.arms) if (w.k === 'breath' && w.on > 0) for (let i = 0; i < w.n; i++) jet(w.ang + i * PI * 2 / w.n, w.ar, w.n > 2 ? 14 : 22, min(w.on * 6, (.85 - w.on) * 10 + .3), 1);
    if (p.roll > 0) { q.disc.put(p.x, p.y + .2, p.z, 0, 2, 1, 2, 0, 0, 1, .8, .3); q.ring.put(p.x, p.y + .25, p.z, 0, 2 + sin(clock * 20) * .15, 1, 2, 0, 0, 1, .85, .3); }
    for (const s of G.bad) { q.spore_.put(s.x, s.y, s.z, s.t * 4, 1 + sin(s.t * 14) * .12); sh(s.x, s.z, .4); }
    for (const d of G.drops) { const b = sin(clock * 3 + d.a) * .12, r = clock * 2 + d.a; if (d.k === 'gem') { const v = d.v, s = v > 10 ? 1.9 : v > 2 ? 1.35 : 1; q.gem_.put(d.x, d.y + b, d.z, r, s, s, s, 0, 0, ...(v > 10 ? [1, .35, .5] : v > 2 ? [.4, 1, .3] : [.25, .95, .85])); } else if (d.k === 'pow') { const c = POWS[d.v].c, u = 1 + sin(clock * 5 + d.a) * .08; q.orb.put(d.x, d.y + .5 + b, d.z, r, 1.3 * u, undefined, undefined, 0, 0, ...c); q.ring.put(d.x, H(d.x, d.z) + .14, d.z, 0, .9 * u, 1, .9 * u, 0, 0, ...c); q.ray.put(d.x, d.y - .4, d.z, 0, .22, 5, .22, 0, 0, ...c); } else q[d.k + '_'].put(d.x, d.y + b + (d.k === 'coin' ? 0 : .3), d.z, r, d.k === 'coin' ? 1 : 1.5, undefined, undefined, 0, 0, ...(d.k === 'dia' ? [.3, .68, 1.1] : [1, 1, 1])); }
    for (const b of G.bits) q.bit_.put(b.x, b.y, b.z, b.t * 9, b.s * min(1, b.t * 3), undefined, undefined, b.t * 7, 0, ...b.c);
    for (const w of G.arms) { if (w.k === 'bee' && w.n) for (let i = 0; i < w.n; i++) { const a = w.a + i / w.n * PI * 2; q.bee_.put(p.x + cos(a) * w.ar, p.y + 1 + sin(clock * 5 + i) * .12, p.z + sin(a) * w.ar, -a, 1.5); } if (w.k === 'steam' && w.ar) { const r = w.ar * (1 + sin(clock * 4) * .02); q.disc.put(p.x, p.y + .2, p.z, 0, r, 1, r, 0, 0, .5, .14, .04); q.ring.put(p.x, p.y + .28, p.z, 0, r, 1, r, 0, 0, 1, .5, .12); const n = 11; for (let i = 0; i < n; i++) { const a = clock * .9 + i * PI * 2 / n, x = p.x + cos(a) * r * .94, z = p.z + sin(a) * r * .94, k = .34 + sin(clock * 11 + i * 2.3) * .08; q.flame.put(x, H(x, z) + .05, z, a, k, k * 1.5, k); } } }
    for (const f of G.fx) {
      const t = f.t / f.d;
      if (f.k === 'boom') { const r = f.r * sqrt(t), k = 1 - t; q.ball.put(f.x, f.y + .5, f.z, 0, r * .8, undefined, undefined, 0, 0, f.c[0] * k, f.c[1] * k, f.c[2] * k); q.ring.put(f.x, f.y + .3, f.z, 0, r, 1, r, 0, 0, ...f.c); }
      if (f.k === 'dead') { const v = (1 - exp(-5 * f.t)) / 5, X1 = f.x + f.vx * v * 2.4, Z1 = f.z + f.vz * v * 2.4, u = min(1, f.t / .38), dn = u * u * (1.12 - .12 * u), sink = max(0, t - .62) / .38, w = f.t < .08 ? 1.5 : 1; q[f.q].life(f.ph * 2.2, 0, 0, .8 * (1 - u)).put(X1, H(X1, Z1) + .16 * dn * f.s - sink * .75 * f.s, Z1, f.a, f.s, f.s, f.s, -1.5 * dn, f.x % 1 * .5 * dn, w, w, w); }
      if (f.k === 'mate') { const u = f.t / f.d, c = PCOL[f.c || 0], v = parseInt(c.slice(1), 16); q.ball.put(f.x + (f.e.x - f.x) * u, f.y + (f.e.y + 1 - f.y) * u + sin(u * PI) * .5, f.z + (f.e.z - f.z) * u, 0, .2, undefined, undefined, 0, 0, (v >> 16) / 160, (v >> 8 & 255) / 160, (v & 255) / 160); }
      if (f.k === 'fall') { f.e.gone = f.t; rigs.push(f.e); if (random() < dt * 40) burst(f.e.x + rnd(-2, 2), f.e.y + rnd(0, 3), f.e.z + rnd(-2, 2), 2, FOES[f.e.k].c); }
      if (f.k === 'arc') q.arc.put(p.x, p.y + .9, p.z, PI / 2 - f.a, f.r * (.7 + t * .35), 1, f.r * (.7 + t * .35), 0, 0, 1, 1, .9);
      if (f.k === 'sweep') { const b = p.dir - t * PI * 2; for (let i = 0; i < 2; i++) q.arc.put(p.x, p.y + .8, p.z, b + i * .9, f.r * (1 - i * .06), 1, f.r * (1 - i * .06), 0, 0, 1, .62 - i * .2, .12); for (let i = 0; i < 6; i++) { const a = b - i * .22, k = .55 * (1 - t); q.flame.put(p.x + sin(a) * f.r * .85, p.y + .5, p.z + cos(a) * f.r * .85, a, k, k * 1.4, k); } q.ring.put(p.x, p.y + .3, p.z, 0, f.r * sqrt(t), 1, f.r * sqrt(t), 0, 0, 1, .9, .6); }
      if (f.k === 'slash') for (let i = 0; i < 2; i++) q.beam.put(f.x, f.y, f.z, f.a + i * 1.2, .1 * (1 - t), f.r * 2, .1 * (1 - t), PI / 2 - .5 + i, 0, 1, .3, .4);
      if (f.k === 'holy') { const w = f.r * (1 - t) * .8; q.ray.put(f.x, f.y, f.z, 0, w, 24, w, 0, 0, 3, 2.7, 1.5); q.ray.put(f.x, f.y, f.z, 0, w * .5, 24, w * .5, 0, 0, 5, 5, 4); q.ring.put(f.x, f.y + .25, f.z, 0, f.r * (.6 + t * .5), 1, f.r * (.6 + t * .5), 0, 0, 1, .92, .5); }
      if (f.k === 'warn') q.disc.put(f.e.x, f.e.y + .2, f.e.z, 0, f.r * t, 1, f.r * t, 0, 0, 1, .1, .1);
      if (f.k === 'bolt') { let x = f.x, y = f.y, z = f.z; for (let i = 0; i < 3; i++) { const nx = f.o[i], w = .22 * (1 - t); q.beam.put(x + nx * .5, y + 2, z, 0, w, 4.4, w, 0, -nx * .24, 1, .95, .45); x += nx; y += 4; } q.ring.put(f.x, f.y + .2, f.z, 0, f.r * (.5 + t), 1, f.r * (.5 + t), 0, 0, 1, .9, .3); }
    }
    for (const o of G.pots) {
      if (hypot(o.x - p.x, o.z - p.z) > 60 || !seen(o.x, o.z, 4)) continue; const P = POTS[o.k], di = o.k === 'dia', j = min(1, o.t * 2 + (G.t < 2 ? 1 : 0)), f = (.3 + o.s * .34) * j, PS = .95, w = sin(clock * 1.6 + o.a) * .07, by = o.y + .6 * j + f * .95;
      q.pot_.put(o.x, o.y - .03, o.z, o.a, j * PS, j * PS, j * PS, 0, 0, ...(di ? [.34, .5, 1] : [.95, .5, .28])); q.stem_.put(o.x, o.y + .6 * j, o.z, yaw, f * .9, f, f * .9, 0, w); sh(o.x, o.z, .5);
      q.bloom_.put(o.x - w * f, by, o.z, yaw + w, f * 1.15, f * 1.15, f * 1.15, .75, w, ...P.c); const u = by + .42 + f * .5 + sin(clock * 3 + o.a) * .06; if (di) q.dia_.put(o.x, u, o.z, clock * 2, .6 + o.s * .3, undefined, undefined, 0, 0, .3, .68, 1.1); else if (o.s > .8) q.coin_.put(o.x, u, o.z, clock * 2, .7);
    }
    for (const c of G.chests) if (c.big && seen(c.x, c.z, 8)) {
      const s = c.big, f = c.t < .55 ? (1 - (c.t / .55) ** 2) * 9 : abs(sin((c.t - .55) * 9)) * max(0, .9 - c.t) * 1.2, u = min(1, c.op * 2.2), an = -(1 - (1 - u) ** 3) * 1.95, wb = c.open ? 0 : sin(clock * 22) * max(0, sin(clock * 2.2) - .8) * .22, y = c.y + f, sn = sin(c.ry), cs = cos(c.ry), sq = s * (c.op > .68 ? max(.01, (.85 - c.op) / .17) : 1);
      q.tbox.put(c.x, y, c.z, c.ry, sq, sq, sq, 0, wb); q.tlid.put(c.x - sn * .575 * sq, y + .86 * sq, c.z - cs * .575 * sq, c.ry, sq, sq, sq, an, wb); sh(c.x, c.z, 1.5 * s);
      const w = c.open ? .5 * (1 - min(1, c.op / 3)) : .3 + sin(clock * 4) * .04; if (w > .02) q.ray.put(c.x, y + 1.35 * s, c.z, 0, w * s, 20, w * s, 0, 0, 1.25, .85, .25); q.ring.put(c.x, c.y + .2, c.z, 0, s * (1.9 + sin(clock * 3) * .12), 1, s * (1.9 + sin(clock * 3) * .12), 0, 0, 1, .76, .2);
      if (c.op > .1 && c.op < 1.6) { q.ball.put(c.x, y + .95 * s, c.z, 0, s * (.3 + c.op * .3), undefined, undefined, 0, 0, .8, .55, .15); for (let i = 0; i < c.n; i++) { const a = c.ry + (i - (c.n - 1) / 2) * 1.1, t = min(1, c.op / .85); q.orb.put(c.x + sin(a) * t * 1.5, y + s + sin(t * 2.4) * 2.2, c.z + cos(a) * t * 1.5, clock * 5, 1.1 * t, undefined, undefined, 0, 0, 1, .78, .25); } }
    }
    for (const c of G.chests) if (!c.open && !c.big && seen(c.x, c.z, 6)) { q.chest.put(c.x, c.y + abs(sin(clock * 2 + c.x)) * .08, c.z, c.ry, 1.2); sh(c.x, c.z, 1.2); if (c === nearChest) q.ring.put(c.x, c.y + .25, c.z, 0, 2, 1, 2, 0, 0, 1, .76, .2); }
    if (mode !== 'cine') { const h = G.hearth; q.camp.put(h.x, h.y, h.z); bird(h.x, h.y, h.z, 1); q.ring.put(h.x, h.y + .2, h.z, 0, 5, 1, 5, 0, 0, 1, .5, .15); }
    { const o = G.idol, sn = sin(o.ry), cs = cos(o.ry), op = o.st > 1 && o.st < 4, C = op ? [.35, .85, 1.3] : o.st ? [1, .2, .7] : [1, .78, .25]; q.atlas.put(o.x, o.y - .25, o.z, o.ry, AS, AS, AS); const dr = mode === 'cine' ? cine.drop : 0, hd = mode === 'cine' && cine.hold, T = [[1, 1, 1], [1.25, 1.15, .75], [1.1, .4, .3]][WD]; if (hd) q.globe.put(p.x, p.y + 3.4 + sin(clock * 9) * .02, p.z, clock * .25, .3, .3, .3, 0, 0, ...T); else q.globe.put(o.x + sn * (.1 + min(4.4, dr * .8)), o.y - .25 + 12.95 * AS - dr, o.z + cs * (.1 + min(4.4, dr * .8)), clock * .35, AS, AS, AS, dr * .35, 0, ...T); sh(o.x, o.z, 5);
      if (op) for (let i = 0; i < 4; i++) { const u = 1 + sin(clock * 3 + i * 1.6) * .06; q.gate.put(o.x + sn * (.06 * i), o.y + 2.7 * AS, o.z + cs * (.06 * i), o.ry, (1.35 - i * .3) * u * AS, (2.3 - i * .5) * u * AS, 1, 0, 0, .3 + i * .22, .7 + i * .12, 1.3); }
      const v = clamp((hypot(o.x - p.x, o.z - p.z) - 16) / 14, 0, 1); if (v > .02 && (mode !== 'cine' || op)) q.ray.put(o.x, o.y, o.z, 0, 1.8 * v, 60, 1.8 * v, 0, 0, ...C); if (o.st < 3 && mode !== 'cine') { const r = op ? 2.6 : IR; q.ring.put(o.x, o.y + .42, o.z, 0, r, 1, r, 0, 0, ...C); if (o.c > 0) q.disc.put(o.x, o.y + .4, o.z, 0, r * o.c, 1, r * o.c, 0, 0, ...C); } }
    for (const o of G.eggs) { const d = hypot(o.x - p.x, o.z - p.z); if (d > 70) continue; const y = o.y, bob = sin(clock * 2 + o.x) * .1; if (o.k === 'apple') q.x_apple.put(o.x, y, o.z, clock * .6, 1.2); else if (o.k === 'scroll') q.x_scroll.put(o.x, y + .4 + bob, o.z, clock, 2.1); else if (o.k === 'sisy') q.x_sisy.put(o.x, y, o.z, o.ry, 1.1, 1.1, 1.1, o.vx ? 0 : 0, o.roll || 0); else q['x_' + o.k].put(o.x, y, o.z, o.ry); if (d < 24 && o.k !== 'digx') q.gem_.put(o.x + cos(clock * 2) * 1.2, y + 1.6 + bob * 3, o.z + sin(clock * 2) * 1.2, clock * 4, .35, undefined, undefined, 0, 0, 1.4, 1.2, .5); if (o.k === 'digx') { q.ray.put(o.x, y, o.z, 0, .9, 30, .9, 0, 0, 1, .2, .15); q.ring.put(o.x, y + .3, o.z, 0, 1.9, 1, 1.9, 0, 0, 1, .3, .2); } }
    for (const c of G.camps) {
      if (!seen(c.x, c.z, 12)) continue; const s = SHRINES[c.k], [a, b, d] = s.c, k = c.done ? .45 : 1; q['t_' + c.k].put(c.x, c.y - .15, c.z, c.ry, 1, 1, 1, 0, 0, k, k, k); sh(c.x, c.z, 3.4); if (c.done) continue;
      const y = c.y + { well: 6.7, fight: 2.4, greed: 6.2 }[c.k] + sin(clock * 2 + c.x) * .15, z = 2 + c.c * .5; if (hypot(c.x - cam.position.x, y - cam.position.y, c.z - cam.position.z) > 2.6) q[{ well: 'coin_', fight: 'swordsS', greed: 'eyeS' }[c.k]].put(c.x, y, c.z, clock * (1.4 + c.c * 9), c.k === 'well' ? z * 1.5 : z);
      { const v = clamp((hypot(c.x - p.x, c.z - p.z) - 14) / 16, 0, 1); if (v > .02) q.ray.put(c.x, c.y, c.z, 0, .75 * v, 26, .75 * v, 0, 0, a, b, d); } q.ring.put(c.x, c.y + .35, c.z, 0, CR, 1, CR, 0, 0, a, b, d); q.ring.put(c.x, c.y + .33, c.z, 0, CR - .4, 1, CR - .4, 0, 0, a * .5, b * .5, d * .5); if (c.c > 0) q.disc.put(c.x, c.y + .3, c.z, 0, CR * c.c, 1, CR * c.c, 0, 0, a, b, d);
    }
  }
  if (!menu && G) CO.draw(dt); if (!menu && G) drawHaz(q); else GFX.marks([]); BOSS.draw(rigs, dt, clock, tintB); for (const k in q) q[k].end();
  camera(dt, menu);
  { const r = mode === 'play' || mode === 'pick' || mode === 'pause' || mode === 'end' ? denR(p) : 99, h = r < 21.5 || r < 60 && denR(cam.position) < 23 && cam.position.y < DEN.y + 13, k = denK; denK = clamp(denK + (h ? dt : -dt) * 5, 0, 1); matDen.fade.value = denK * 1.02; den.o.visible = denK < 1; den.visible = hypot(cam.position.x - DEN.x, cam.position.z - DEN.z) < 200; dim += (clamp((22 - r) / 7, 0, 1) - dim) * min(1, dt * 5); if (dim < .01) dim = 0; }
  let fire = null; if (!menu) {
    let bd = 26; for (const c of [G.hearth, ...G.camps]) if (c === G.hearth || c.c > 0 && !c.done) { const d = hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; fire = { x: c.x, y: c.y + 1.8, z: c.z, i: (c === G.hearth ? 2.6 : c.c * 2.6) * (1 + sin(clock * 13) * .12) }; } }
    for (const f of G.fx) if (f.k === 'boom' || f.k === 'bolt') fire = { x: f.x, y: f.y + 2, z: f.z, i: 3.2 * (1 - f.t / f.d) };
    if (mode === 'cine') focus.set(look.x, look.y, look.z); else focus.set(p.x - sin(yaw) * 11, p.y, p.z - cos(yaw) * 11); hpos.set(p.x, p.y, p.z);
    if (denR(p) < 19) { if (!fire || fire.i < 1.5) fire = { x: DEN.x, y: DEN.y + 3.4, z: DEN.z, i: 2.7 * (1 + sin(clock * 9) * .05 + sin(clock * 23) * .03) }; }
    if (!fire && GFX.night > .05) fire = { x: p.x + sin(p.dir) * .8, y: p.y + 2.4, z: p.z + cos(p.dir) * .8, i: GFX.night * 2.6 * (1 + sin(clock * 9) * .05) };
  } else { focus.set(0, H(0, 0), -7); hpos.set(0, H(0, 0), 0); fire = { x: FIRE.x + .3, y: H(0, 0) + 1.5, z: FIRE.z + .5, i: 1.7 * (1 + sin(clock * 13) * .1 + sin(clock * 7.3) * .08) }; }
  // saulriets → krēsla (2:00–4:00) → nakts (4:30–6:30) → pēc uzvaras rīts
  let md = 0; if (mode === 'cine') md = cine.m; else if (!menu) { md = clamp((G.t - 120) / 120, 0, 1) + clamp((G.t - 270) / 120, 0, 1); if (G.endless && G.dawn === undefined) G.dawn = G.t; if (G.dawn !== undefined) md *= 1 - clamp((G.t - G.dawn) / 60, 0, 1); }
  mb = menu ? .3 : mode === 'cine' ? 0 : max(0, mb - dt * .3); GFX.mood(max(md, mb)); GFX.dark(dim); hFoe.uniforms.c.value.lerpColors(FOE_DAY, FOE_NIGHT, menu ? 0 : clamp(GFX.night * 1.4, 0, 1)); if (WD === 2 && !menu) hFoe.uniforms.c.value.set('#ffd9a0'); hHero.uniforms.c.value.copy(menu ? HERO_MENU : HERO_DAY); // no krēslas izvēlnē uz saulainu sākumu
  plants(); GFX.render(cam, clock, focus, hpos, fire, menu ? 0 : clamp(1 - G.hp / S.hp / .3, 0, 1) * .8); overlay();
}
/* vai vieta ir redzes laukā (ar rezervi ēnām) */
const eyeV = { x: 0, z: 1, w: 1 };
function seen(x, z, m = 6) { const dx = x - cam.position.x, dz = z - cam.position.z, f = dx * eyeV.x + dz * eyeV.z, s = abs(dx * eyeV.z - dz * eyeV.x); return f > -m && f < 95 && s < max(0, f) * eyeV.w + m; }
/* kustības sīkumi, kas neietekmē spēli: plūstoša pagriešanās, solis pēc īstā ātruma, kodiens tuvumā, sasvēršanās slīpumā */
function gait(e, dt) {
  const k = dt || 1e-4; if (e.fd === undefined) { e.fd = e.face || 0; e.wk = 1; e.bite = 0; e.ox = e.x; e.oz = e.z; e.tx = e.tz = 0; }
  const q = atan2(sin((e.face || 0) - e.fd), cos((e.face || 0) - e.fd)); e.fd += q * min(1, k * 10); const v = hypot(e.x - e.ox, e.z - e.oz) / k; e.ox = e.x; e.oz = e.z; const fly = FOES[e.k].fly; e.wk += ((fly ? 1 : min(1, v / 1.6)) - e.wk) * min(1, k * 8);
  const d = hypot(p.x - e.x, p.z - e.z), n = d < e.r + 1.5 && !G.down; e.bt = n || e.bt > 0 ? ((e.bt || 0) + k * 1.9) % 1 : 0; if (!n && e.bt < .1) e.bt = 0; const t = e.bt; e.bite = t < .4 ? -.55 * sin(t / .4 * PI / 2) : t < .55 ? -.55 + 1.55 * (t - .4) / .15 : 1 - (t - .55) / .45; if (!t) e.bite = 0;
  const sx = fly ? 0 : H(e.x + sin(e.fd) * .5, e.z + cos(e.fd) * .5) - H(e.x - sin(e.fd) * .5, e.z - cos(e.fd) * .5); e.tx += (clamp(-sx * .55, -.45, .45) - e.tx) * min(1, k * 7); e.tz += (clamp(-q * .5, -.25, .25) - e.tz) * min(1, k * 7);
}
const TALL = { boar: 1.35, lion: 1.75, satyr: 2, treant: 2.75, storm: 1.8, sphinx: 1.9, titan: 2.3, hellbat: 1.9, magma: 2.2, goblin: 1.6, imp: 1.7, archer: 2, ghoul: 1.65, statue: 1.8, cupid: 1.75 };
const TAIL = { nut: [.8, .9, 1, .2, 1.4], missile: [.75, .35, 1, .26, 2.2], fireball: [1, .4, .1, .4, 2.4], frost: [.4, .85, 1, .2, 1.8], skull: [.5, 1, .35, .36, 2.2], bat: [1, .15, .3, .2, 1.4], needle: [.5, 1, .95, .2, 2.4], jav: [1, .9, .3, .3, 3.2], arrow: [1, .95, .7, .13, 2.2], fist: [.5, 1, .6, .5, 1.8], pea: [.45, .8, 1, .2, 1.9] };
let sparks = [], spin = 0, menuT = 0, intro = 0, mb = 1.25; const mPos = new V3(), mLook = new V3(), focus = new V3(), hpos = new V3(), look = new V3(), pv = new V3();
/* intro: pieci kadri tajā pašā pasaulē, zem katra viens teikums */
const cine = { i: 0, t: 0, m: 0 };
function film(end) {
  if (mode === 'cine') return; end = end === true; mode = 'cine'; screen = 'cine'; $('hud').hidden = true; Object.assign(cine, { i: 0, t: 0, m: .1, end, L: end ? OUTRO : INTRO, drop: 0, v: 0, hold: 0, n: 0 }); setWorld(0); setHero(save.hero); reset(1); G.foes = []; G.t = 3; shake = 0; Object.assign(p, { x: 0, z: -7, y: H(0, -7), sp: 0, dir: 0, look: undefined, ground: true }); G.camps = []; G.chests = []; G.eggs = []; G.pots = [];
  const l = ['goblin', 'skeleton', 'boar', 'goblin', 'minotaur', 'satyr', 'goblin', 'cyclops', 'gorgon', 'treant', 'goblin', 'stymph']; if (!end) for (let i = 0; i < 60; i++) { const e = spawn(l[i % 12]); e.x = (i % 10 - 4.5) * 2.3 + rnd(-.5, .5); e.z = -16 - floor(i / 10) * 2.6 + rnd(-.5, .5); e.el = false; e.s = min(e.s, 1.1); e.y = H(e.x, e.z); }
  { const o = G.idol, s = sin(o.ry), c = cos(o.ry); for (const l of cells.values()) for (const t of l) { if (!t.m) continue; const x = t.x - o.x, z = t.z - o.z, f = x * s + z * c, q = abs(x * c - z * s); if (f > -4 && f < 26 && q < 5 + max(0, f) * .42 || hypot(t.x, t.z + 11) < 11) { t.s = .001; setTree(t); } } } // filmai atbrīvo skatu
  if (SND.on()) return scene_(0); cine.i = 0; // telefons ļauj skaņu tikai pēc pieskāriena
  show(`<div class="tapin"><p>${PC ? 'Click' : 'Tap'} to begin</p><small>Best with sound on</small></div>`, 'cine'); ui.onclick = () => { audio(); ui.onclick = null; scene_(0); };
}
const LVV = [[3.45, 8.44, 1.2, 7.97, 6.32, 6.27, 1.2], [5.09, 6.4, 1.93]]; // latviešu balss garumi
function scene_(i) {
  const L = cine.L; cine.i = i; cine.t = 0; cine.n++; shake = 0; SND.hush(); if (i >= L.length) { save.intro = 2; store(); G = null; ui.onclick = null; mode = 'x'; cine.end = 0; plantAll(); menu(); return; }
  const lv = I18N.lang === 'lv', vo = L[i][2] && lv ? LVV[cine.end ? 1 : 0][i] : L[i][2], t = tr(L[i][0]); cine.d = vo && lv ? max(L[i][1], vo + 1.4) : L[i][1]; G.bits.length = 0; cine.m = (cine.m + (cine.end ? [.55, .1, .3, 0] : [.12, 1.5, 1.35, 1.1, .85, .35, .3])[i]) / 2; if (!cine.end) { G.idol.st = i === 4 ? 2 : 0; cine.drop = i === 2 ? .01 : 0; cine.v = 0; cine.hit = 0; if (i === 1) sfx('whisper', 0); if (i === 3) sfx('storm', 0); if (i === 4) sfx('shrine', 0); if (i === 6) sfx('slam', 0); } else { G.idol.st = 0; cine.hold = i > 0 && i < 3; if (i === 1) sfx('heal', 0); if (i === 3) sfx('slam', 0); }
  if (vo) SND.talk((lv && vo !== L[i][2] ? 'lv/' : '') + (cine.end ? 'outro' : 'intro') + i); const pace = vo ? vo * .92 / t.split(' ').length : .13; // vārdi parādās līdzi balsij
  const last = i === L.length - 1; show(`<div class="bar"></div>${last ? '' : '<button class="st" id="skip">Skip</button>'}<div class="fl ${last || !cine.end && i === 3 ? 'wh' : ''}"></div>${last ? `<div class="ttl">${LOGO()}<em>${cine.end ? 'The end. Thank you for playing!' : 'Close the nine gates'}</em></div>` : ''}<div class="bar low"><p translate="no">${t.split(' ').map((w, k) => `<b style="animation-delay:${(.1 + k * pace).toFixed(2)}s">${w}</b>`).join(' ')}</p></div>`, last ? 'cine end' : 'cine'); { const f = ui.querySelector('.fl'); f.onanimationend = () => f.remove(); } if (!last) on('skip', () => scene_(L.length)); ui.onclick = e => { audio(); if (e.target.id !== 'skip' && cine.t > .7) scene_(i + 1); };
}
function cineStep(dt) {
  if (ui.querySelector('.tapin')) return; cine.t += dt; G.t += dt; const i = cine.end ? -1 : cine.i, t = cine.t;
  for (const e of G.foes) { e.a += dt * 7; e.face = atan2(p.x - e.x, p.z - e.z); if (i === 3 && e.z < -9) { e.z += dt * 2.3; e.y = H(e.x, e.z); } if (i === 5 || i === 6) { const d = hypot(e.x - p.x, e.z - p.z); if (d > 6) { e.x += (p.x - e.x) / d * dt * 1.6; e.z += (p.z - e.z) / d * dt * 1.6; e.y = H(e.x, e.z); } } }
  if (i === 2 && t > .5) { const o = G.idol; cine.v += 26 * dt; cine.drop += cine.v * dt; const lim = 8.6; if (cine.drop > lim) { if (!cine.hit) { cine.hit = 1; shake = 1.4; sfx('slam', 0); sfx('boom', 0); for (let k = 0; k < 5; k++) burst(o.x + rnd(-3, 3), o.y + 1, o.z + 4 + rnd(-2, 2), 12, [.7, .5, .35]); G.fx.push({ k: 'boom', x: o.x, y: o.y, z: o.z + 3, r: 14, t: 0, d: .9, c: [1, .6, .25] }); } cine.drop = lim; cine.v = -abs(cine.v) * .22; } }
  shake = max(0, shake - dt * 1.1); for (const b of G.bits) { b.t -= dt; b.vy = (b.vy || 0) - 14 * dt; b.x += (b.vx || 0) * dt; b.y += b.vy * dt; b.z += (b.vz || 0) * dt; } G.bits = G.bits.filter(b => b.t > 0); for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.d);
  if (t > cine.d) scene_(cine.i + 1);
}
function cineCam() {
  const o = G.idol, t = cine.t, i = cine.i, q = (a, d, h, lh) => { const x = o.x + sin(o.ry + a) * d, z = o.z + cos(o.ry + a) * d; cam.position.set(x, max(H(x, z) + 1.2, o.y + h), z); look.set(o.x, o.y + lh, o.z); }, near_ = (a, d, h, lh, lx = 0) => { cam.position.set(p.x + sin(a) * d, p.y + h, p.z + cos(a) * d); look.set(p.x + lx, p.y + lh, p.z); p.look = .1; };
  let fv = 50;
  if (cine.end) { cine.m += ([.55, .1, .3, 0][i] - cine.m) * .03; if (i === 0) q(-.5 + t * .1, 20 - t, 6 - t * .2, 5.5); if (i === 1) near_(.5 - t * .07, 7.5 - t * .25, 1 + t * .1, 3.2 - t * .1); if (i === 2) near_(-.35 + t * .06, 3.4 + t * 1.5, 1.4 + t * .5, 2 + t * .1); if (i === 3) near_(.2, 13 + t * .5, 4.6, 5); }
  else {
    cine.m += ([.12, 1.5, 1.35, 1.1, .85, .35, .3][i] - cine.m) * .05;
    if (i === 0) q(-.6 + t * .12, 23 - t * 1.6, 1.6 + t * .75, 5 + t * .35); // no zāles augšup pie pasaules
    if (i === 1) { q(.34 - t * .035, 9.4 - t * .55, 6.6 + t * .1, 7.1 + t * .06); fv = 44 - t * 1.6; } // tuvplāns sejai
    if (i === 2) { q(-.24, 19, 2.2, 6.4 - min(4, cine.drop * .4)); fv = 54; }
    if (i === 3) { cam.position.set(sin(t * .4) * 1.8, H(0, -4) + .95 + t * .22, -4.2 + t * .28); look.set(0, H(0, -14) + 1.5, -16); fv = 58; }
    if (i === 4) q(-.16 + t * .025, 17 - t * 1.75, 2.1, 3.6 - t * .1);
    if (i === 5) { near_(.95 - t * .16, 2.3 + t * .36, 1.05 + t * .1, 1.72 - t * .03, .12); }
    if (i === 6) near_(-.25, 6.2 + t * .5, 1.7 + t * .12, 3.2);
  }
  if (shake > 0) { cam.position.x += rnd(-1, 1) * shake * .3; cam.position.y += rnd(-1, 1) * shake * .3; }
  cam.lookAt(look); if (abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); }
}
let tilt = 0;
function camera(dt, menu) {
  if (mode === 'cine') return cineCam();
  const port = HH > W;
  menuT = menu ? menuT + dt : 0; const h0 = H(0, 0), far = exp(-menuT * 1.5) * 7;
  if (menu || intro > 0) { mPos.set(sin(clock * .22) * .55 + (port ? .15 : 0), h0 + (port ? 1.55 : 1.45) + far * .5, (port ? 7.4 : 5.2) + far); mLook.set(port ? -.25 : screen === 'pick' ? .28 : 1.75, h0 + (port ? .3 : 1.1), 0); }
  if (menu) { cam.position.copy(mPos); cam.lookAt(mLook); const fv = port ? 62 : 56; if (cam.fov !== fv) { cam.fov = fv; cam.updateProjectionMatrix(); } return; }
  const v = clamp((p.sp - 8) / 18, 0, 1), dist = (port ? 14 : 11.5) + v * 3; camY += (p.y - camY) * min(1, dt * 9);
  tilt += ((G && G.idol.st < 3 && G.idol.st !== 1 ? clamp((34 - hypot(G.idol.x - p.x, G.idol.z - p.z)) / 14, 0, 1) : 0) - tilt) * min(1, dt * 2.5); const bs = G && G.boss && !G.boss.dead && BOSS.has(G.boss.k) ? clamp((44 - hypot(G.boss.x - p.x, G.boss.z - p.z)) / 14, 0, 1) : 0; bossT += (bs - bossT) * min(1, dt * 2.2); const tl = max(tilt, bossT), pt = pitch * (1 - tl * .5), ds = dist + tilt * 2 + bossT * 3.5; // pie statujas kamera paskatās augšup
  let x = p.x + sin(yaw) * cos(pt) * ds, z = p.z + cos(yaw) * cos(pt) * ds, y = camY + 1.6 + sin(pt) * ds; y = max(y, H(x, z) + 1.4);
  shake *= exp(-6 * dt); const k = calm || save.noshake ? 0 : shake; cam.position.set(x + rnd(-k, k), y + rnd(-k, k), z + rnd(-k, k)); look.set(p.x, camY + 1.5 + tl * 2.6, p.z);
  if (intro > 0) { intro = max(0, intro - dt / 1.7); const u = 1 - intro, e = u * u * (3 - 2 * u); cam.position.lerpVectors(mPos, cam.position, e); cam.position.y += sin(u * PI) * 1.6; look.lerpVectors(mLook, look, e); }
  cam.lookAt(look);
  const fv = (port ? 68 : 58) + (calm ? 0 : v * 11); if (abs(cam.fov - fv) > .05) { cam.fov += (fv - cam.fov) * min(1, dt * 6); cam.updateProjectionMatrix(); }
}
let camY = 0, bossT = 0, dim = 0;
let LAND = chart(); function chart() { // kartes attēls no paša reljefa: ūdens, krasts, pļava, pakalni
  const n = 400, f = R * 2 / n, c = document.createElement('canvas'), x = c.getContext('2d'), im = x.createImageData(n, n), rgb = q => { const v = parseInt(q.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }, C = MP.c.map(rgb), W3 = MP.water ? [70, 120, 70] : [[58, 130, 176], [236, 244, 255], [255, 120, 30]][WD], put = (i, r, g, b) => { im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = 255; }; c.width = c.height = n;
  for (let a = 0; a < n; a++) { let up = 0; for (let b = 0; b < n; b++) { const X1 = b * f - R, Z1 = a * f - R, i = (a * n + b) * 4; if (hypot(X1, Z1) > R - 2) { put(i, 29, 43, 51); continue; } const h = H(X1, Z1), l = clamp((h - up) * .2, -.24, .26); up = h; if (h < GFX.WL) put(i, ...W3); else if (path(X1, Z1) < 2.4) put(i, C[4][0] * 1.1, C[4][1] * 1.1, C[4][2] * 1.1); else { const k = clamp(h / 12, 0, 1); put(i, ...[0, 1, 2].map(q => min(255, (C[1][q] * .92 + (C[2][q] - C[1][q]) * k) * (1 + l)))); } } }
  x.putImageData(im, 0, 0); const k = n / R / 2, dark = `rgba(${C[3].map(q => q * .5 | 0)},.75)`;
  for (const l of flora) for (const t of l.l) if (t.tall && !t.big) { x.fillStyle = dark; x.beginPath(); x.arc((t.x + R) * k, (t.z + R) * k, 1.25, 0, 7); x.fill(); } // koki
  for (const m of MARKS_) if (m.k && m.k !== 'den') { // lielie objekti
    const a = (m.x + R) * k, b = (m.z + R) * k, r = clamp(m.r * k * .62, 3, 7); x.lineWidth = 1.6; x.strokeStyle = '#1c1512'; x.fillStyle = '#e8dfc8'; x.beginPath(); if (/henge|starring/.test(m.k)) { x.arc(a, b, r * .8, 0, 7); x.lineWidth = 4; x.stroke(); x.lineWidth = 1.8; x.strokeStyle = '#e8dfc8'; x.stroke(); continue; }
    if (/hut|ruin/.test(m.k)) { x.moveTo(a - r, b - r * .1); x.lineTo(a, b - r); x.lineTo(a + r, b - r * .1); x.lineTo(a + r * .75, b - r * .1); x.lineTo(a + r * .75, b + r * .8); x.lineTo(a - r * .75, b + r * .8); x.lineTo(a - r * .75, b - r * .1); } else if (/arch|basalt|crystal/.test(m.k)) { x.moveTo(a - r, b + r * .7); x.lineTo(a - r * .2, b - r); x.lineTo(a + r * .3, b - r * .1); x.lineTo(a + r * .55, b - r * .4); x.lineTo(a + r, b + r * .7); } else x.arc(a, b, r * .55, 0, 7); x.closePath(); x.stroke(); x.fill();
  }
  return c;
}
const fx = $('fx'), X = fx.getContext('2d'); for (const k of ['fillText', 'strokeText', 'measureText']) { const f = X[k].bind(X); X[k] = (t, ...a) => f(tr(t), ...a); } const M = $('map').getContext('2d'); let tick = 0;
function overlay() {
  const W = $('app').clientWidth / Z, HH = $('app').clientHeight / Z; X.setTransform(Z, 0, 0, Z, 0, 0); X.clearRect(0, 0, W, HH); if (mode === 'menu' || mode === 'cine' || !G) return; X.textAlign = 'center'; X.lineJoin = 'round';
  for (const n of G.nums) { pv.set(n.x, n.y + n.t * 2, n.z).project(cam); if (pv.z > 1) continue; const x = (pv.x + 1) / 2 * W, y = (1 - pv.y) / 2 * HH, s = (n.col ? 19 : n.c ? 25 : 17) * (PC ? 1 : .68) * (1 + max(0, .12 - n.t) * 4); X.font = `${s * 1.25}px "New Rocker","Alegreya",serif`; X.globalAlpha = min(1, (.7 - n.t) * 4); X.lineWidth = 4; X.strokeStyle = '#34182b'; X.strokeText(n.v, x, y); X.fillStyle = n.col || (n.c ? '#ffc233' : '#fff'); X.fillText(n.v, x, y); } X.globalAlpha = 1;
  if (mode === 'play' && G.foes.filter(e => hypot(e.x - p.x, e.z - p.z) < 5).length > 3) { // bulta virs varoņa, kad apkārt pūlis
    pv.set(p.x, p.y + 3.3 + sin(clock * 6) * .12, p.z).project(cam); const x = (pv.x + 1) / 2 * W, y = (1 - pv.y) / 2 * HH; X.beginPath(); X.moveTo(x - 11, y - 10); X.lineTo(x + 11, y - 10); X.lineTo(x, y + 6); X.closePath(); X.lineWidth = 6; X.strokeStyle = '#14100e'; X.stroke(); X.fillStyle = '#8ff4ff'; X.fill();
  }
  const lab = [], A = PC ? 16 : 13, B = PC ? 21 : 16; // mazie un lielie burti: telefonā tie nedrīkst aizsegt spēli
  const near = G.camps.filter(c => !c.done).sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0];
  const io = G.idol, id = hypot(io.x - p.x, io.z - p.z), al = G.foes.filter(e => e.last && !e.dead).length, IT = [[`Gives an item, then calls ${G.midas ? 1 + G.midas + ' bosses' : 'the big boss'}`, '#ffd24a'], [`${al} boss${al > 1 ? 'es' : ''} left`, '#ff8ad8'], ['Walk in to finish the stage', '#8ff4ff'], ['', '#fff']][ceil(io.st)];
  if (io.st < 3 && (id < 34 && io.st !== 1 || io.st === 2) && !(io.st === 2 && io.t < 3) && G.t > 5) { // statuja: ko tā dara tagad
    pv.set(io.x, io.y, io.z).project(cam); const beh = pv.z > 1, ph = beh ? -Math.sign(pv.x || 1) : pv.x, t = io.in ? '' : id < 16 || io.st ? IT[0] : ''; X.font = `${A}px "New Rocker","Alegreya",serif`; const w = X.measureText(t).width, x = clamp((ph + 1) / 2 * W, w / 2 + 170, W - w / 2 - 120), y = io.st === 2 && id < 22 ? 100 : io.in || beh ? 158 : clamp((1 - pv.y) / 2 * HH, 158, HH - 100);
    X.lineWidth = 4; X.strokeStyle = '#14100e'; X.fillStyle = '#fff'; X.strokeText(t, x, y + 4); X.fillText(t, x, y + 4); X.font = `${B}px "New Rocker","Alegreya",serif`; const nm = 'Statue of Atlas' + (id > 34 ? `, ${floor(id)} m` : ''); X.strokeText(nm, x, y - A + 1); X.fillStyle = IT[1]; X.fillText(nm, x, y - A + 1); lab.push([x, y, w / 2 + 20]);
    if (io.c > 0) { X.fillStyle = '#14100e'; X.fillRect(x - 52, y - 2, 104, 10); X.fillStyle = IT[1]; X.fillRect(x - 50, y, 100 * min(1, io.c), 6); }
  }
  for (const c of near && !(id < 20) && io.st !== 2 ? [near] : []) { // svētnīcas nosaukums, ko tā dod un cik palicis
    const d = hypot(c.x - p.x, c.z - p.z), s = SHRINES[c.k]; if (d > 20) continue; pv.set(c.x, c.y - .2, c.z).project(cam); if (pv.z > 1 || abs(pv.x) > 1 || pv.y < -1) continue; const t = c.in || d > 10 ? '' : s.d; X.font = `${A}px "New Rocker","Alegreya",serif`; const w = X.measureText(t).width, x = clamp((pv.x + 1) / 2 * W, w / 2 + 170, W - w / 2 - 120), y = c.in ? 96 : clamp((1 - pv.y) / 2 * HH + 34, 96, HH - 100);
    X.lineWidth = 4; X.strokeStyle = '#14100e'; X.fillStyle = '#fff'; X.strokeText(t, x, y + 4); X.fillText(t, x, y + 4); X.font = `${B}px "New Rocker","Alegreya",serif`; X.strokeText(s.n, x, y - A + 1); X.fillStyle = s.css; X.fillText(s.n, x, y - A + 1);
    lab.push([x, y, w / 2 + 20]); if (c.c > 0) { X.fillStyle = '#14100e'; X.fillRect(x - 52, y - 2, 104, 10); X.fillStyle = s.css; X.fillRect(x - 50, y, 100 * min(1, c.c), 6); }
  }
  let np = null, nd = 6; for (const o of G.pots) { const d = hypot(o.x - p.x, o.z - p.z); if (d < nd) { nd = d; np = o; } }
  const free_ = (x, y) => !lab.some(l => abs(x - l[0]) < l[2] + 40 && abs(y - l[1]) < 44), word = (t, x, y, c, s = 21) => { X.font = `${s}px "New Rocker","Alegreya",serif`; X.lineWidth = 4; X.strokeStyle = '#1c0d18'; X.strokeText(t, x, y); X.fillStyle = c; X.fillText(t, x, y); }, at_ = (x, y, z) => { pv.set(x, y, z).project(cam); return pv.z > 1 ? null : [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * HH]; };
  if (np && PC) { const q = at_(np.x, np.y + 1.7 + np.s * .6, np.z); if (q && free_(...q)) word(POTS[np.k].n, q[0], q[1], POTS[np.k].css, 19); }
  for (const d of G.drops) if (d.k === 'pow') { const e = hypot(d.x - p.x, d.z - p.z); if (e > 32) continue; const q = at_(d.x, d.y + 1.7, d.z), P = POWS[d.v]; if (!q) continue; const s = (e < 12 ? 34 : 24) * (PC ? 1 : .8); X.fillStyle = '#14100ecc'; X.beginPath(); X.arc(q[0], q[1], s * .66, 0, 7); X.fill(); X.lineWidth = 3; X.strokeStyle = P.css; X.stroke(); if (P.im && P.im.width) X.drawImage(P.im, q[0] - s / 2, q[1] - s / 2, s, s); if (e < 12 && PC) word(P.n, q[0], q[1] - s * .8, P.css, 18); }
  const used = []; // divu mini bosu vārdi nestāv viens uz otra
  for (const e of G.foes) if (e.mini && !e.dead) { const q = at_(e.x, e.y + (TALL[e.k] || 1.95) * e.s + 1.5, e.z); if (!q || hypot(e.x - p.x, e.z - p.z) > 45) continue; const x = clamp(q[0], 300, W - 200), w = (X.font = `${PC ? 17 : 13}px "New Rocker","Alegreya",serif`, max(104, X.measureText(e.n).width)); let y = max(q[1], 92); for (let i = 0; i < 6; i++) { const o = used.find(o => abs(o[0] - x) < (o[2] + w) / 2 + 8 && abs(o[1] - y) < 32); if (!o) break; y = o[1] + 33; } used.push([x, y, w]); word(e.n, x, y, '#ffd24a', PC ? 17 : 13); X.fillStyle = '#14100e'; X.fillRect(x - 52, y + 6, 104, 10); X.fillStyle = '#ff9a2a'; X.fillRect(x - 50, y + 8, 100 * max(0, e.hp / e.max), 6); }
  if (CO.run) CO.tags(at_, word);
  if (tick++ % 4) return; explore(); if ($('bigm')) bigDraw();
  const c = 84, sc = c / 56, U = MS / 168; M.setTransform(U, 0, 0, U, 0, 0); M.fillStyle = FOGC; M.fillRect(0, 0, 168, 168); M.save(); M.translate(c, c); M.rotate(yaw); M.scale(sc, sc); M.drawImage(LAND, -R - p.x, -R - p.z, R * 2, R * 2); M.drawImage(G.fog.c, -R - p.x, -R - p.z, R * 2, R * 2); M.restore();
  const at = (o, edge) => { const dx = o.x - p.x, dz = o.z - p.z; let x = (dx * cos(yaw) - dz * sin(yaw)) * sc, y = (dx * sin(yaw) + dz * cos(yaw)) * sc; const d = hypot(x, y); if (d > 70) { if (!edge) return null; x *= 69 / d; y *= 69 / d; } return [c + x, c + y, d > 70]; };
  M.fillStyle = '#ff4a3a'; for (const e of G.foes) if (!e.mini && !e.boss) { const q = at(e); if (!q) continue; if (e.el || e.fu) { M.fillStyle = e.fu > 10 ? '#c04aff' : '#ff9a2a'; M.beginPath(); M.arc(q[0], q[1], 5, 0, 7); M.fill(); M.fillStyle = '#ff4a3a'; } else M.fillRect(q[0] - 2.2, q[1] - 2.2, 4.4, 4.4); }
  for (const [o, k, col, r, edge] of signs()) { const q = at(o, edge); if (q) sign(M, q[0], q[1], q[2] ? r * .85 : r, k, col); }
  hereAt(M, c, c, 0, 1.15);
}
/* ---------- karte: neizpētīto sedz migla, zīmēm katrai sava forma ---------- */
const MS = 288, FOGC = '#0e151b', FN = 120, SEE = 36; { const c = $('map'); c.width = c.height = MS; }
function newFog() {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 240; x.fillStyle = FOGC; x.fillRect(0, 0, 240, 240);
  for (let i = 0; i < 90; i++) { const a = Math.random() * 240, b = Math.random() * 240, r = 10 + Math.random() * 26, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, '#2c3a4438'); g.addColorStop(1, '#2c3a4400'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  return { c, x, m: new Uint8Array(FN * FN), n: 0, last: new Map() };
}
const fogI = o => clamp(floor((o.x + R) / R / 2 * FN), 0, FN - 1) * FN + clamp(floor((o.z + R) / R / 2 * FN), 0, FN - 1), known = o => !!G.fog.m[fogI(o)];
function reveal_(o) { // atklāj apli ap spēlētāju
  const F = G.fog, l = F.last.get(o); if (l && hypot(l[0] - o.x, l[1] - o.z) < 3) return; F.last.set(o, [o.x, o.z]); const k = 240 / R / 2, a = (o.x + R) * k, b = (o.z + R) * k, r = SEE * k, g = F.x.createRadialGradient(a, b, r * .62, a, b, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
  F.x.globalCompositeOperation = 'destination-out'; F.x.fillStyle = g; F.x.fillRect(a - r, b - r, r * 2, r * 2); const w = R * 2 / FN, m = ceil(SEE / w), cx = floor((o.x + R) / w), cz = floor((o.z + R) / w);
  for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const X1 = cx + i, Z1 = cz + j; if (X1 < 0 || Z1 < 0 || X1 >= FN || Z1 >= FN || hypot(i, j) * w > SEE * .88) continue; const q = X1 * FN + Z1; if (!F.m[q]) { F.m[q] = 1; if (hypot((X1 + .5) * w - R, (Z1 + .5) * w - R) < R) F.n++; } }
}
const explored = () => min(100, Math.round(G.fog.n * (R * 2 / FN) ** 2 / (PI * R * R) * 100));
function explore() {
  reveal_(p); if (CO.run) for (const m of CO.mates.values()) if (m.live) reveal_(m);
  if (!G.den.seen && denR(p) < 48 && known(DEN) && mode === 'play') { G.den.seen = 1; if (!G.den.st) say('You found a cave!'); sfx('hush', 0); teach('cave'); }
}
// zīmes 24 × 24 laukumā
const SIGN = Object.fromEntries(Object.entries({
  chest: 'M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1h-7v-1h-4v1H3zM3 13h7v2h4v-2h7v7H3z', well: 'M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z', fight: 'M3 3l4 1 5 5 5-5 4-1-1 4-5 5 4 4 2-1 1 2-2 2 1 2-2 0-2-2-2 1-1-2 1-2-3-3-3 3 1 2-1 2-2-1-2 2-2 0 1-2-2-2 1-2 2 1 4-4-5-5z',
  greed: 'M6 12V6a1.6 1.6 0 0 1 3 0V4a1.6 1.6 0 0 1 3 0v0a1.6 1.6 0 0 1 3 1v1a1.6 1.6 0 0 1 3 1v8c0 4-2 7-6 7-3 0-5-1-6-4l-3-5a1.7 1.7 0 0 1 3-1z', idol: 'M12 1a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM5 9l3 3h8l3-3 2 2-5 5v3h2v4H6v-4h2v-3l-5-5z', gate: 'M4 22V11a8 8 0 0 1 16 0v11h-5V11a3 3 0 0 0-6 0v11z',
  den: 'M1 21L6 9l3-4 4-2 5 4 5 14h-7v-5a4 4 0 0 0-8 0v5z', skull: 'M12 2a9 9 0 0 0-9 9c0 3 2 5 4 6v4h10v-4c2-1 4-3 4-6a9 9 0 0 0-9-9zM8.500 9a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM15.500 9a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z', crown: 'M3 19V6l5 5 4-8 4 8 5-5v13z', pow: 'M13 1L4 14h6l-1 9 9-13h-6z', dia: 'M12 2l8 10-8 10L4 12z', dig: 'M5 2l7 7 7-7 3 3-7 7 7 7-3 3-7-7-7 7-3-3 7-7-7-7z', fire: 'M12 1c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-3 2-6 1-10z', mate: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM4 21c0-10 16-10 16 0z'
}).map(([k, d]) => [k, new Path2D(d)]));
function sign(x, X0, Y0, r, k, col) { x.save(); x.translate(X0, Y0); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = '#12100e'; x.fill(); x.lineWidth = max(1.2, r * .2); x.strokeStyle = col; x.stroke(); const s = r * 1.32 / 24; x.scale(s, s); x.translate(-12, -12); x.fillStyle = col; x.fill(SIGN[k], 'evenodd'); x.restore(); }
function hereAt(x, X0, Y0, a, s) { x.save(); x.translate(X0, Y0); x.rotate(a); x.scale(s, s); x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(0, 4); x.lineTo(-8, 8); x.closePath(); x.lineWidth = 5; x.strokeStyle = '#14100e'; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#fff'; x.fill(); x.restore(); }
/* viss, ko karte rāda: [vieta, zīme, krāsa, izmērs, vai rādīt pie malas]. Neizpētītās vietas nerāda; statuja, boss un draugi ir vienmēr */
function signs() {
  const l = [], o = G.idol, A = (e, ...q) => { if (known(e)) l.push([e, ...q]); }; A(G.hearth, 'fire', '#ff9a3a', 8);
  for (const e of G.pots) if (e.k === 'dia') A(e, 'dia', '#bfefff', 6); for (const e of G.chests) if (!e.open && !e.big) A(e, 'chest', '#ffc233', 8.5); for (const e of G.camps) if (!e.done) A(e, { well: 'well', fight: 'fight', greed: 'greed' }[e.k], SHRINES[e.k].css, 9.5);
  if (G.den.seen || known(DEN)) l.push([DEN, 'den', G.den.st > 1 ? '#8f8a80' : '#ff8a4a', 11]); for (const e of G.drops) if (e.k === 'pow') A(e, 'pow', POWS[e.v].css, 7.5);
  for (const e of G.chests) if (e.big && !e.open) l.push([e, 'chest', '#ff5a4a', 11, 1]); if (G.dig) l.push([G.dig, 'dig', '#ff3a2a', 10, 1]); if (o.st < 3) l.push([o, o.st > 1 ? 'gate' : 'idol', o.st > 1 ? '#8ff4ff' : '#ffd24a', 12, 1]);
  for (const e of G.foes) if (e.mini && !e.dead) l.push([e, 'crown', '#ff9a2a', 10, 1]); for (const e of G.foes) if (e.boss && !e.dead) l.push([e, 'skull', '#ff4ad8', 12, 1]); if (CO.run) for (const m of CO.mates.values()) if (m.live) l.push([m, 'mate', m.down ? '#ff4a3a' : PCOL[m.slot], 9.5, 1]); return l;
}
/* lielā karte: pieskaries mazajai kartei vai spied M */
const LEG = [['idol', '#ffd24a', 'Statue of Atlas'], ['den', '#ff8a4a', 'Cave'], ['chest', '#ffc233', 'Chests'], ['well', SHRINES.well.css, 'Well of Wishes'], ['fight', SHRINES.fight.css, 'Arena of Ares'], ['greed', SHRINES.greed.css, 'Hand of Midas'], ['fire', '#ff9a3a', 'Healing fire'], ['crown', '#ff9a2a', 'Mini boss'], ['dia', '#bfefff', 'Diamonds']];
function bigMap() {
  if (mode !== 'play') return; mode = 'pause'; inp.x = inp.y = 0; inp.slide = false; sid = null; rest(); keys.clear(); sfx('ready', .1);
  show(frame('Map', `<div class="bm"><canvas id="bigm" width="720" height="720"></canvas><div class="lg"><b id="expl"></b>${LEG.map(([k, c, n], i) => `<span><canvas width="48" height="48" data-i="${i}"></canvas>${n}</span>`).join('')}</div></div>`, { c: 'big' }), 'dim');
  for (const c of ui.querySelectorAll('.lg canvas')) { const [k, col] = LEG[c.dataset.i]; sign(c.getContext('2d'), 24, 24, 19, k, col); } $('expl').textContent = tr(`Explored: ${explored()}%`); on('back', () => { ui.hidden = true; ui.innerHTML = ''; mode = 'play'; }); bigDraw();
}
function bigDraw() {
  const c = $('bigm'), x = c.getContext('2d'), n = 720, k = n / R / 2, X1 = o => (o.x + R) * k, Y1 = o => (o.z + R) * k; x.fillStyle = FOGC; x.fillRect(0, 0, n, n); x.save(); x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 3, 0, 7); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(LAND, 0, 0, n, n); x.drawImage(G.fog.c, 0, 0, n, n); x.restore(); x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 3, 0, 7); x.lineWidth = 4; x.strokeStyle = '#8a8474'; x.stroke();
  for (const [o, s, col, r] of signs()) sign(x, X1(o), Y1(o), r * 1.42, s, col); hereAt(x, X1(p), Y1(p), PI - (p.look || p.dir), 1.7);
}
const put = (e, t) => { if (e.put !== t) e.textContent = e.put = t; }; // nemaina, ja teksts tas pats
const mmss = t => `${floor(t / 60)}:${String(floor(t % 60)).padStart(2, '0')}`;
/* mērķis augšā: viena rinda, kas vienmēr pasaka, ko darīt tagad */
function goal() {
  const o = G.idol, e = $('goal'), s = !save.tut.steps && STEPS[G.st_ || 0], d = floor(hypot(o.x - p.x, o.z - p.z)), al = G.foes.filter(q => q.last && !q.dead).length, bc = G.chests.find(q => q.big && !q.open); let t, c = '', a = null;
  if (s) { t = `<small>${(G.st_ || 0) + 1}/${STEPS.length}</small> ${s[0]}`; c = 'tu'; } else if (bc && o.st !== 1) { t = `Open the ${bc.n > 1 ? 'boss chest' : 'red chest'}, ${floor(hypot(bc.x - p.x, bc.z - p.z))} m`; c = 'go'; a = bc; } else if (G.endless || o.st === 3) t = ''; else if (o.st === 2) { t = `Go into the statue! ${d} m`; c = 'go'; a = o; } else if (o.st === 1) { t = al > 1 ? `Beat ${al} bosses` : 'Beat the boss'; c = 'bad'; if (G.boss) a = G.boss; } else if (G.dig) { t = `Dig at the red X, ${floor(hypot(G.dig.x - p.x, G.dig.z - p.z))} m`; a = G.dig; } else { t = `Find the Statue of Atlas, ${d} m`; a = o; }
  if (G.gh !== t + c) { G.gh = t + c; e.innerHTML = t && (a ? '<svg viewBox="0 0 12 12"><path d="M6 0l5 11-5-3-5 3z" fill="currentColor"/></svg>' : '') + `<span>${t}</span>`; e.className = c; e.hidden = !t || !!G.boss && c !== 'bad'; } if (a) { const v = e.querySelector('svg'), dx = a.x - p.x, dz = a.z - p.z; if (v) v.style.transform = `rotate(${atan2(dx * cos(yaw) - dz * sin(yaw), -(dx * sin(yaw) + dz * cos(yaw)))}rad)`; }
  const hi = s ? s[2] : ''; if (goal.h !== hi) { goal.h = hi; for (const k of ['stick', 'jump', 'slide']) $(k).classList.toggle('hint', k === hi); }
}
function hud() {
  $('xp').firstChild.style.width = min(100, G.xp / G.need * 100) + '%'; const h = $('hp'); put(h.children[1], `${Math.ceil(G.hp)} / ${Math.round(S.hp)}`);
  h.children[0].style.width = min(100, G.hp / S.hp * 100) + '%'; h.children[2].style.width = min(100, max(0, G.hp - S.hp) / S.hp * 100) + '%'; $('shd').hidden = !(S.shield > 0); $('shd').firstChild.style.width = G.sh / (S.shield || 1) * 100 + '%';
  { const cd = G.pm || POWERS[HEROES[save.hero].id][1], pb = $('power'), rd = G.pw <= 0; pb.style.setProperty('--c', clamp(1 - G.pw / cd, 0, 1)); pb.classList.toggle('ready', rd); const nr = rd ? '' : String(Math.ceil(G.pw)); if (pb.lastChild.textContent !== nr) pb.lastChild.textContent = nr; } goal();
  { const o = $('time'), q = G.endless ? 0 : G.swarm ? 2 : G.t > TIERS[G.tier].end - 30 ? 1 : 0; put(o, mmss(G.t)); o.style.color = q ? '#ff6a5a' : ''; } { const q = `<span>${ICON.acorn}${G.gold}</span><span>${ICON.skull}${G.kills}</span><span>${ICON.dia}${G.gems}</span>`; if ($('stat').h !== q) $('stat').innerHTML = $('stat').h = q; } put($('lvl'), 'Lv ' + G.lvl); { const l = [...G.arms.map(w => (w.xp || 0) / thirst(w.lvl)), ...Object.keys(G.pas).map(k => (G.px[k] || 0) / thirst(G.pas[k]))]; $('slots').querySelectorAll('i').forEach((e, i) => { const q = `scaleX(${min(1, l[i] || 0).toFixed(2)})`; if (e.q !== q) e.style.transform = e.q = q; }); } const bf = Object.keys(G.buf).filter(k => G.buf[k] > 0).map(k => `<i style="--c:${POWS[k].css}">${POWS[k].n} ${Math.ceil(G.buf[k])}</i>`).join(''); if ($('buf').h !== bf) $('buf').innerHTML = $('buf').h = bf; const o = $('hurt'); o.style.opacity = max(0, o.style.opacity - .07);
  $('boss').hidden = !G.boss; if (G.boss) { const l = G.foes.filter(e => e.boss && !e.dead), s = k => l.reduce((a, e) => a + max(0, e[k]), 0); put($('boss').firstElementChild, l.length > 1 ? l.length + ' bosses' : G.boss.n); $('boss').querySelector('i').style.width = s('hp') / (s('max') || 1) * 100 + '%'; }
}
const bars = (w, b) => [[w, save.ws, ''], [b, save.bs, 'p']].map(([l, n, c]) => `<div>${[0, 1, 2, 3].map(i => l[i] ? `<span class="${c}">${l[i][0]}<b>${l[i][1]}</b><i></i></span>` : `<span class="${c} ${i < n ? 'e' : 'l'}">${i < n ? '' : LOCK}</span>`).join('')}</div>`).join('');
function slots() { $('slots').innerHTML = bars(G.arms.map(w => [ICON[w.k], w.lvl]), Object.entries(G.pas).map(([k, l]) => [BOOK(k), l])); }

/* ---------- ekrāni ---------- */
const ui = $('ui');
function show(html, cls) { ui.className = cls; ui.innerHTML = html; ui.hidden = false; ui.scrollTop = 0; }
const on = (id, f) => { const e = $(id); if (e) e.onclick = () => { audio(); sfx('tap'); f(); }; };
const LOGO = () => `<h1><span>BOG</span><span>BRAWL</span></h1>`;
const LOCK = '<svg class="lock" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 6V2h1V1h4v1h1v4H7V3H5v3zM2 5h8v6H2z" fill="#fff"/><path d="M5 7h2v2H5z" fill="#34182b"/></svg>';
/* visas ikonas boot laikā pārzīmē 48×48 režģī: tumša kontūra, gaisma no kreisās augšas, ēna labajā apakšā, atspīdums */
async function pixels(src, N = 64) {
  const [, , w, h] = src.match(/viewBox="([^"]*)"/)[1].split(' ').map(Number), k = (N - 6) / max(w, h), im = new Image(), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = N; if (/<image/.test(src)) return src;
  im.src = 'data:image/svg+xml,' + encodeURIComponent(src.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 8}" height="${h * 8}"`)); await im.decode(); x.imageSmoothingQuality = 'high'; x.drawImage(im, (N - w * k) / 2, (N - h * k) / 2, w * k, h * k);
  const d = x.getImageData(0, 0, N, N), a = d.data, o = a.slice(), on = (i, j) => i >= 0 && j >= 0 && i < N && j < N && o[(j * N + i) * 4 + 3] > 120, lum = (i, j) => { const q = (j * N + i) * 4; return on(i, j) ? o[q] * .3 + o[q + 1] * .59 + o[q + 2] * .11 : -1; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = (j * N + i) * 4; if (on(i, j)) {
      let f = 1.13 - j / N * .3, add = 0; const L = lum(i, j); if (!on(i - 1, j - 1) || !on(i, j - 2)) add = 62; else if (!on(i - 2, j - 2)) add = 30; if (!on(i + 1, j + 1) || !on(i, j + 2)) { f *= .62; add = 0; } else if (!on(i + 3, j + 3)) f *= .82;
      const e = lum(i + 1, j + 1); if (e >= 0 && e - L > 45) f *= .72; const b = lum(i - 1, j - 1); if (b >= 0 && L - b > 45) add += 20; if ((i + j) % 2 && j > N * .6) f *= .95;
      for (let e = 0; e < 3; e++) a[q + e] = min(255, Math.round((o[q + e] * f + add) / 14) * 14); a[q + 3] = 255;
    } else { let n = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) if (u * u + v * v < 6 && on(i + u, j + v)) n = 1; if (n) { a[q] = 30; a[q + 1] = 14; a[q + 2] = 26; a[q + 3] = 255; } else a[q + 3] = 0; }
  }
  x.putImageData(d, 0, 0); return `<svg viewBox="0 0 24 24"><image href="${c.toDataURL()}" width="24" height="24" style="image-rendering:pixelated"/></svg>`;
}
const BKC = { dmg: '#b8321e', rate: '#3f8fb0', area: '#8a6a20', spd: '#4a8a3a', hp: '#a8622a', regen: '#3f9a6a', crit: '#8a2f5a', luck: '#2f7a3a', pick: '#3a4fa8', armor: '#5a6a7a', xp: '#2f7f9f', gold: '#a87a12', thorns: '#5a3a8a', leech: '#7a1020', boom: '#c0501a', cool: '#5a4a3a', echo: '#2a5a9a', curse: '#2a1236', giant: '#3a2418', glass: '#1a3040', ward: '#2a62a8', dodge: '#4a4a6a', slayer: '#8a2a1a', last: '#8a6a3a' };
async function retro() {
  // grāmata: ādas vāks, izliekta muguriņa ar joslām, zelta stūri, sprādze, lapas un lente
  for (const k in PASSIVES) { const c = BKC[k] || '#2f7f9f', cu = PASSIVES[k].cur, go = cu ? '#c070ff' : '#ffd24a', gd = cu ? '#6a2a90' : '#b8811a'; ICON['bk_' + k] = `<svg viewBox="0 0 24 24"><path d="M5 19h16v3.600H5z" fill="#fff1d6"/><path d="M6 20.200h15M6 21.400h15" stroke="#b9a583" stroke-width=".5"/><path d="M4 1h16.500l1 1v17.500H5a1.600 1.600 0 000 3.200h16.500V24H4.500A3 3 0 012 21V3a2 2 0 012-2z" fill="${c}"/><path d="M4 1h16.500l1 1v3H2V3a2 2 0 012-2z" fill="#fff" opacity=".18"/><path d="M2 3a2 2 0 012-2h2v18.500H4.500A3 3 0 002 21z" fill="#000" opacity=".38"/><path d="M2 4.500h4v1.600H2zM2 9h4v1.600H2zM2 13.500h4v1.600H2z" fill="${go}"/><path d="M7.500 2.500h12.500v15.500H7.500z" fill="none" stroke="${gd}" stroke-width=".9"/><path d="M17 1h4.500v4.500zM21.500 15v4.500H17zM7 1h4L7 5zM7 19.500h4L7 15.500z" fill="${go}"/><circle cx="13.800" cy="10.200" r="5.700" fill="#1a1018"/><circle cx="13.800" cy="10.200" r="5.700" fill="none" stroke="${go}" stroke-width="1"/><path d="M20.500 8.500H23v3.400h-2.500z" fill="${go}"/><path d="M9 19.500h2.200V24L10.100 23 9 24z" fill="${cu ? '#58d86a' : '#e0342a'}"/>${ICON[PASSIVES[k].i].replace('<svg ', '<svg x="9.6" y="6" width="8.4" height="8.4" ')}</svg>`; }
  await Promise.all(Object.keys(ICON).map(async k => { try { ICON[k] = await pixels(ICON[k], k.startsWith('bk_') ? 80 : 64); } catch (e) {} }));
  for (const id of ['jump', 'slide']) { const v = $(id).querySelector('svg'); try { v.outerHTML = await pixels(v.outerHTML); } catch (e) {} }
}
/* varoņu portreti: reizi uzzīmē no tiem pašiem 3D modeļiem */
const FACE = (() => {
  try {
    const g = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 20), m = new THREE.MeshLambertMaterial({ vertexColors: true }), l = new THREE.DirectionalLight('#fff0dc', 1.25); g.setSize(168, 168, false); g.outputEncoding = THREE.sRGBEncoding; l.position.set(-2, 3, 4); sc.add(l, new THREE.HemisphereLight('#fff', '#a07090', .95));
    const hu = hullM(['#1e0e1a', 1], .006), out = HEROES.map(h => { const k = '#' + h.id, b = new THREE.Mesh(GFX.skin(k), m), R = SKINS[k][5], q = n => R.find(e => e[0] === n), y = q('hip')[3] + q('chest')[3] + q('head')[3] + .2 + ({ wizard: .16, witch: .16, hades: .1, medusa: .08, anubis: .08, angel: .06 }[h.id] || 0), d = { wizard: 3.1, witch: 3.1, ogre: 3, dragon: 3, storm: 3, hades: 2.9, medusa: 2.8, anubis: 2.8 }[h.id] || 2.5; b.rotation.y = .38; sc.add(b); c.position.set(0, y + .08, d); c.lookAt(0, y, 0); b.add(new THREE.Mesh(b.geometry, hu)); g.render(sc, c); const u = g.domElement.toDataURL('image/png'); sc.remove(b); return u; });
    g.dispose(); g.forceContextLoss(); return out;
  } catch (e) { return []; }
})();
// akmens rāmis ar zaļu virsrakstu; x: vai rādīt aizvēršanas pogu
const frame = (title, body, o = {}) => `<section class="fr ${o.c || ''}"><header><h2>${title}</h2>${o.side || ''}${o.x === 0 ? '' : '<button id="back" aria-label="Close"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#ff2a1f" stroke-width="2.4"/></svg></button>'}</header>${o.tabs ? `<nav>${o.tabs.map(([k, n], i) => `<button id="t_${k}" class="${i === o.on ? 'on' : ''}">${n}</button>`).join('')}</nav>` : ''}<div class="bd">${body}</div>${o.foot ? `<footer>${o.foot}</footer>` : ''}</section>`;
const purse = () => `<div class="purse"><span>${ICON.silver}${save.gold}</span><span>${ICON.dia}${save.gems}</span></div>`;
const first = h => h.n.split(' the ')[0], face = i => FACE[i] ? `<img src="${FACE[i]}" alt="">` : ICON[HEROES[i].w];
const quests = () => ACH.map(a => ({ a, d: !!save.a[a.id], v: min(1, got(a) / a.t) })).sort((x, y) => x.d - y.d || y.v - x.v);
const quest = ({ a, d, v }, sm) => { const q = prize(a), num = v => a.m === 't' || a.m === 'clean' || (a.m || '').startsWith('as_') ? mmss(v) : v; return `<div class="q ${d ? 'done' : ''}"><span class="ic" style="--c:${q[2]}">${q[0]}</span><div><b>${a.s && !d ? '???' : a.n}</b><em>${a.s && !d ? a.s : a.d}</em><span class="pr"><i><u style="width:${v * 100}%"></u></i>${d ? 'Done' : `${num(min(floor(got(a)), a.t))} / ${num(a.t)}`}</span>${sm ? '' : `<small>${q[1]}${kind(a) ? opened(kind(a), a[kind(a)]) ? ', yours' : `, then ${dias(price(kind(a), a[kind(a)]))}` : ''}</small>`}</div></div>`; };
/* ---------- rekordu tabula: viena rinda katram spēlētājam, glabājas artefakta datubāzē ---------- */
const NET = { db: null, id: null, rows: null, st: 'wait', ro: 0, busy: 0 }, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), nick = s => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14), int = (v, m) => clamp(floor(+v) || 0, 0, m);
const score = () => floor((G.t * 10 + G.kills * 2 + G.bk * 500 + G.lvl * 20) * TIERS[G.tier].m);
async function online() {
  setTimeout(() => { if (NET.st === 'wait') { NET.st = 'off'; fresh(); } }, 12000);
  try {
    if (!window.claude || !claude.use) throw 0; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) throw 0; const id = await user.id(); if (!id) throw 0; NET.db = db; NET.id = id;
    db.collection('scores').orderBy('s', 'desc').limit(50).onSnapshot(q => {
      NET.rows = q.docs.map(x => { const v = x.data() || {}; return { id: x.id, n: nick(v.n) || 'Someone', s: int(v.s, 1e9), t: int(v.t, 1e5), k: int(v.k, 1e7), l: int(v.l, 1e4), h: HEROES.findIndex(h => h.id === (RENAMED[v.h] || v.h)), d: int(v.d, 8) }; }).filter(x => x.s > 0); if (q.metadata.fromCache) return fresh(); NET.st = 'on'; fresh(); send();
    }, () => { NET.st = 'off'; fresh(); });
  } catch (e) { NET.st = 'off'; fresh(); }
}
// sūta tikai tad, ja rezultāts labāks par saglabāto vai mainīts vārds
async function send() {
  const b = save.top; if (NET.st !== 'on' || NET.ro || NET.busy || !b || !save.nick) return; NET.busy = 1; let w = 0;
  try { const ref = NET.db.doc('scores/' + NET.id), c = await ref.get(), o = c.exists ? c.data() : null, best = !o || b.s > int(o.s, 1e9); if (best || o.n !== save.nick) { w = 1; await ref.set(best ? { n: save.nick, ...b } : { ...o, n: save.nick }); } } catch (e) { if (w && e && e.code === 'invalid_argument') { NET.ro = 1; fresh(); } }
  NET.busy = 0;
}
const line = (r, i) => `<div class="lb ${r.id === NET.id ? 'me' : ''}"><span>#${i + 1}</span><span>${r.h >= 0 ? face(r.h) : ''}<bdi translate="no">${esc(r.n)}</bdi></span><b>${r.s}</b></div>`;
const top5 = rec => NET.rows && NET.rows.length ? NET.rows.slice(0, 4).map(line).join('') : [0, 1, 2, 3].map(i => { const x = rec[i]; return `<div class="lb"><span>#${i + 1}</span><span>${x ? face(x.i) + first(x.h) : '-'}</span><b>${x ? mmss(x.t) : ''}</b></div>`; }).join('');
const mine = () => HEROES.map((h, i) => ({ h, i, t: save.m['as_' + h.id] || 0 })).filter(x => x.t > 0).sort((a, b) => b.t - a.t);
function rows(tab) {
  if (tab) { const l = mine(); return l.length ? l.map((x, i) => `<div class="lb wide5"><span>#${i + 1}</span><span>${face(x.i)}${x.h.n}</span><b>${mmss(x.t)}</b></div>`).join('') : '<p>Play a run and your best times show up here.</p>'; }
  if (NET.rows && NET.rows.length) return `<div class="lb wide5 hd"><span>Rank</span><span>Player</span><span>Time</span><span>Kills</span><span>Level</span><span>Score</span></div>` + NET.rows.map((r, i) => `<div class="lb wide5 ${r.id === NET.id ? 'me' : ''}"><span>#${i + 1}</span><span>${r.h >= 0 ? face(r.h) : ''}<bdi translate="no">${esc(r.n)}</bdi>${r.d ? `<small>${TIERS[r.d].n}</small>` : ''}</span><span>${mmss(r.t)}</span><span>${r.k}</span><span>${r.l}</span><b>${r.s}</b></div>`).join('');
  return `<p>${NET.st === 'wait' ? 'Loading scores...' : NET.st === 'on' ? 'Nobody is here yet. Type your name below, finish a run and take first place!' : 'Online scores cannot be reached here. Your best run is saved on this device and will be sent next time.'}</p>`;
}
const status = () => NET.ro ? 'You can view this board, but only people with edit access can post to it.' : !save.nick ? 'Pick a name to join the board. Everyone who opens the game sees it.' : save.top ? `Your best score: ${save.top.s}` : 'Finish a run to post a score.';
function board(tab = 0) {
  show(frame('Leaderboard', `<div id="rows">${rows(tab)}</div>`, { c: 'big', tabs: [['on', 'Online'], ['me', 'My heroes']], on: tab, foot: tab ? '' : `<input id="nick" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Your name" aria-label="Your name" value="${esc(save.nick || '')}"><button class="st blue" id="join">Save</button><em id="stt">${status()}</em>` }), 'dim'); ui.tab = tab;
  on('back', menu); on('t_on', () => board(0)); on('t_me', () => board(1)); const ok = () => { const e = $('nick'), v = nick(e.value); e.value = v; if (!v) { sfx('deny'); return; } save.nick = v; store(); e.blur(); sfx('ready'); $('stt').textContent = status(); send(); }; on('join', ok); if ($('nick')) $('nick').onkeydown = e => { if (e.key === 'Enter') ok(); };
}
const fresh = () => { if ($('rows')) $('rows').innerHTML = rows(ui.tab); if ($('stt')) $('stt').textContent = status(); if ($('top5')) $('top5').innerHTML = top5(mine()); };
let screen = 'home';
function menu() {
  CO.leave(); if (mode !== 'menu') menuT = 0; mode = 'menu'; screen = 'home'; $('hud').hidden = true; spin = 0; intro = 0; setWorld(TIERS[tier()].w, TIERS[tier()].s); medals(); setHero(save.hero); p.sq = 0;
  const n = sale(), bd = v => v ? `<i class="bdg">${v}</i>` : '', rec = HEROES.map((h, i) => ({ h, i, t: save.m['as_' + h.id] || 0 })).filter(x => x.t > 0).sort((a, b) => b.t - a.t).slice(0, 5);
  show(`<div class="tl">${quests().filter(q => !q.d && !q.a.s).slice(0, 3).map(q => quest(q, 1)).join('')}</div>${purse()}
    <div class="mid">${LOGO()}<p class="tag">${TIERS[tier()].n.replace(/ (\d)/, ', stage $1')}</p><button class="st brk" id="play">Play${bd(n.h)}</button><button class="st w2" id="coop">Play together</button><button class="st w2" id="unl">Unlocks${bd(n.w + n.b)}</button><div class="two"><button class="st" id="ach">Quests</button><button class="st" id="shop">Shop</button></div></div>
    <div class="bl"><button class="st" id="set">${GEAR}Settings</button><button class="st" id="how">Help</button>${DESK ? '<button class="st" id="quit">Quit</button>' : ''}</div>
    <div class="br">${frame('Top players', `<div id="top5">${top5(rec)}</div>`, { x: 0, foot: '<button class="st" id="board">Leaderboard</button>' })}</div>`, 'home');
  on('play', heroes); on('coop', () => CO.lobby()); on('unl', () => unlocks(0)); on('ach', trophies); on('shop', () => shop()); on('how', how); if (DESK) on('quit', () => window.close()); on('board', () => board()); on('set', () => settings(menu)); let kn = 0; const h1 = ui.querySelector('h1'); h1.onclick = () => { audio(); sfx('tap'); h1.style.transform = `rotate(${(++kn % 2 ? 1 : -1) * kn}deg)`; if (kn === 7) { kn = 0; h1.style.transform = ''; if (!save.n.logo) { count('logo'); medals(); store(); sfx('secret', 0); menu(); } else sfx('k_goose', 0); } };
}

/* pasaules izvēle pēc varoņa: trīs bildes no pašas spēles, zem tām posmi. Nākamais posms atveras, kad iepriekšējais iziets */
function worlds() {
  mode = 'menu'; screen = 'home'; $('hud').hidden = true; const c = tier(), w = TIERS[c].w, s = TIERS[c].s, W_ = WORLDS[w];
  const need = i => save.pr[0] > 2 ? 'Finish the other world first' : 'Finish Earth first';
  show(frame('Choose your world', `<div class="wd">${WORLDS.map((q, i) => { const o = save.open.includes(i); return `<button id="w${i}" class="${i === w ? 'on' : ''} ${o ? '' : 'no'}" style="--c:${q.css};background-image:url(world${i}.jpg)" aria-label="${q.n}">${o ? `<span class="strs">${[0, 1, 2].map(k => `<i class="${save.pr[i] > k ? 'f' : ''}"></i>`).join('')}</span>` : LOCK}<b>${q.n}</b><em>${o ? q.d : need(i)}</em></button>`; }).join('')}</div>
    <div class="sg">${[0, 1, 2].map(k => { const i = w * 3 + k, f = free(i); return `<button id="d${i}" class="${i === c ? 'on' : ''} ${f ? '' : 'no'}"><b><span>${k + 1}. ${MAPS.list[i].n}</span>${f ? save.pr[w] > k ? '<i class="ck"></i>' : '' : LOCK}</b><small>${f ? `${mmss(TIMES[k])}, ${W_.boss[k][0].replace(/^The /, '').split(' the ')[0]}` : `Finish stage ${k}`}</small></button>`; }).join('')}</div>`, { side: purse(), c: 'big wds', foot: `<span class="ic hf">${face(save.hero)}</span><div><b>${first(HEROES[save.hero])}</b><em>${W_.n}, stage ${s + 1}</em></div><button class="st gold brk" id="go">Start</button>` }), 'dim');
  on('back', () => CO.on ? CO.lobby() : heroes()); on('go', () => { wide(); CO.on ? CO.lobby() : start(); }); if (CO.on) $('go').textContent = 'Choose';
  WORLDS.forEach((_, i) => on('w' + i, () => { if (!save.open.includes(i)) return ask() ? gate() : sfx('deny'); if (i !== w) { save.tier = i * 3 + min(2, save.pr[i]); store(); worlds(); } }));
  TIERS.forEach((_, i) => on('d' + i, () => { if (free(i)) { save.tier = i; store(); worlds(); } else sfx('deny'); }));
}
/* pēc Zemes trešā posma: augšā vai lejā */
function gate() {
  mode = 'menu'; screen = 'home'; $('hud').hidden = true; show(`<section class="gate"><h2>Earth is saved. Where now?</h2><div><button id="gup" style="--c:#ffe28a"><svg viewBox="0 0 48 48"><path d="M24 4l14 16h-8v14H18V20h-8z" fill="#fff0a0" stroke="#7a5a14" stroke-width="2"/><path d="M4 42c4-7 10-5 12-3 3-5 13-5 16 0 4-3 10-2 12 3z" fill="#fff"/></svg><b>Up: Heaven</b><em>Marble temples, griffins and titans. Meet the Angel and Zeus.</em></button><button id="gdn" style="--c:#ff6a3a"><svg viewBox="0 0 48 48"><path d="M24 34L10 18h8V4h12v14h8z" fill="#ff7a3a" stroke="#4a100a" stroke-width="2"/><path d="M2 46c2-10 6-4 8-12 4 6 5 2 8 6 2-4 4-4 6-8 3 5 5 4 6 8 3-4 5 0 8-6 2 8 6 2 8 12z" fill="#ffb01f"/></svg><b>Down: Hell</b><em>Lava, demons and Cerberus. Meet Anubis and Hades.</em></button></div><p>The other one opens after you clear this one.</p></section>`, 'dim');
  const go = w => () => { save.open = [...new Set([...save.open, w])]; save.tier = w * 3; store(); sfx(w === 1 ? 'shrine' : 'storm', 0); worlds(); }; on('gup', go(1)); on('gdn', go(2));
}
const ask = () => save.pr[0] > 2 && save.open.length < 2;
/* varoņu izvēle */
function heroes() {
  screen = 'pick'; let view = save.hero;
  const paint = () => {
    const h = HEROES[view], own = opened('h', h.id), fs = forSale('h', h.id), can = fs && save.gems >= h.cost, ach = ACH.find(a => a.h === h.id), best = save.m['as_' + h.id] || 0, w = WEAPONS[h.w], row = (ic, a, b) => `<div class="ab"><span class="ic">${ic}</span><div><b>${a}</b><em>${b}</em></div></div>`, old = document.querySelector('.grid'), sc = old ? old.parentNode.scrollTop : 0;
    setHero(view); p.sq = .3;
    show(`${purse()}${frame('Character selection', `<div class="grid">${HEROES.map((q, i) => `<button id="h${i}" class="${i === view ? 'on' : ''} ${save.own.includes(q.id) ? '' : 'no'}" aria-label="${q.n}">${face(i)}<b>${first(q)}</b>${save.own.includes(q.id) ? '' : forSale('h', q.id) ? `<i class="tag2">${ICON.dia}</i>` : LOCK}</button>`).join('')}</div>`, { c: 'sel' })}
    <section class="fr info"><div class="bd"><div class="who"><span class="ic">${face(view)}</span><div><h3>${h.n}</h3><em>${own ? best ? `Best time ${mmss(best)}` : 'Not played yet' : fs ? 'Quest done!' : 'Locked'}</em></div></div>
    ${!own && !fs ? `<div class="need"><b>${ach.d}</b><span class="pr"><i><u style="width:${min(1, got(ach) / ach.t) * 100}%"></u></i>${ach.m === 't' ? `${mmss(min(got(ach), ach.t))} / ${mmss(ach.t)}` : `${min(got(ach), ach.t)} / ${ach.t}`}</span></div>` : ''}${row(ICON[h.w], w.n, w.d)}${row(ICON.cup, 'Every level', h.t)}<h3 class="sth">Stats</h3>${(s => statList(s, BASE))(heroStats(view))}</div>
    <footer><button class="st ${own ? 'blue' : can ? 'gold' : 'dead'}" id="go">${own ? 'Choose' : fs ? `${can ? 'Buy' : 'Need'} ${ICON.dia}${h.cost}` : `Quest first, then ${ICON.dia}${h.cost}`}</button></footer></section>`, 'pickh');
    document.querySelector('.grid').parentNode.scrollTop = sc;
    HEROES.forEach((_, i) => on('h' + i, () => { if (i !== view) { view = i; spin = 0; paint(); } })); on('back', () => CO.on ? CO.lobby() : menu());
    on('go', () => { if (own) { save.hero = view; store(); wide(); CO.on ? CO.lobby() : ask() ? gate() : worlds(); } else if (buyIt('h', h.id)) { save.hero = view; store(); paint(); } });
  }; paint();
}
/* viss, ko var atbloķēt */
function unlocks(tab, sel = 0) {
  const old = document.querySelector('.tiles'), sc = old && ui.tab === 'u' + tab ? old.parentNode.scrollTop : 0, n = sale();
  const by = (k, id) => { const a = ACH.find(a => a[k] === id), v = got(a), f = a.m === 't' || a.m === 'clean' || (a.m || '').startsWith('as_') ? mmss : x => x; return `Quest: ${a.d} (${f(min(v, a.t))} / ${f(a.t)})`; };
  const make = (t, k, ic, nm, d, c) => { const o = opened(t, k), s = !o && forSale(t, k); return { t, k, ic, n: nm, d: o || s ? d : by(t, k), o, s, c, p: o ? 0 : price(t, k) }; };
  const l = tab === 0 ? Object.keys(WEAPONS).map(k => make('w', k, ICON[k], WEAPONS[k].n, WEAPONS[k].d, '#2f6fae')) : tab === 1 ? Object.keys(PASSIVES).map(k => make('b', k, BOOK(k), PASSIVES[k].b, PASSIVES[k].cur ? `Cursed: more ${k === 'glass' ? 'damage, less health' : k === 'curse' ? 'monsters, more experience' : 'giants, more luck'}` : `Raises ${PASSIVES[k].t}`, '#a03aa8')) : ITEMS.map(i => ({ ic: ICON[i.i], n: i.n, d: `${i.d}. ${RAR[i.r][0]}, found in chests`, o: 1, c: RAR[i.r][1] }));
  const x = l[sel], can = x.s && save.gems >= x.p, bd = v => v ? `<i class="bdg">${v}</i>` : '';
  show(`${frame('Unlocks', `<div class="tiles">${l.map((q, i) => `<button id="u${i}" class="${q.o ? '' : q.s ? 'sale' : 'no'} ${i === sel ? 'brk' : ''}" style="--c:${q.c}" aria-label="${q.n}">${q.ic}${q.s ? `<span class="pc">${ICON.dia}${q.p}</span>` : q.o ? '' : LOCK}</button>`).join('')}</div>`, { side: purse(), c: 'big', tabs: [['w', `Weapons ${tab ? '' : l.filter(q => q.o).length + '/' + l.length}${bd(n.w)}`], ['b', `Books ${tab === 1 ? l.filter(q => q.o).length + '/' + l.length : ''}${bd(n.b)}`], ['i', 'Items']], on: tab, foot: `<span class="ic ${x.o || x.s ? '' : 'no'}" style="--c:${x.c}">${x.ic}</span><div><b>${x.n}</b><em>${x.d}</em></div>${x.o ? '' : `<button class="st ${can ? 'gold' : 'dead'}" id="buy">${x.s ? can ? 'Buy' : 'Need' : LOCK} ${ICON.dia}${x.p}</button>`}` })}`, 'dim'); ui.tab = 'u' + tab; document.querySelector('.tiles').parentNode.scrollTop = sc;
  l.forEach((_, i) => on('u' + i, () => unlocks(tab, i))); ['w', 'b', 'i'].forEach((k, i) => on('t_' + k, () => unlocks(i))); on('back', menu); on('buy', () => { if (buyIt(x.t, x.k)) unlocks(tab, sel); });
}
/* veikals: uzlabojumi par zeltu, vietas par dimantiem */
const shopTabs = [['up', 'Upgrades'], ['vault', 'Slots']];
function shop() {
  const old = document.querySelector('.offers'), sc = old ? old.parentNode.scrollTop : 0;
  show(`${frame('Shop', `<div class="offers two">${SHOP.map((s, i) => { const l = save.shop[s.id] || 0, c = s.c * (l + 1); return `<button class="of" id="b${i}" style="--c:#8c2f28"><span class="ic">${ICON[s.i]}</span><span><b>${s.n}</b><em>${s.d}</em><span class="pips">${Array.from({ length: 8 }, (_, j) => `<i class="${j < l ? 'f' : ''}"></i>`).join('')}</span></span><strong class="${l > 7 || save.gold >= c ? '' : 'poor'}">${l > 7 ? 'Max' : ICON.silver + c}</strong></button>`; }).join('')}</div>`, { side: purse(), c: 'big', tabs: shopTabs, on: 0 })}`, 'dim');
  document.querySelector('.offers').parentNode.scrollTop = sc; on('t_vault', vault);
  SHOP.forEach((s, i) => on('b' + i, () => { const l = save.shop[s.id] || 0, c = s.c * (l + 1); if (l < 8 && save.gold >= c) { save.gold -= c; save.shop[s.id] = l + 1; store(); sfx('chest'); shop(); } else sfx('deny'); })); on('back', menu);
}
function vault() {
  const row = (t, id, n, ic) => `<h3>${t}</h3><div class="vault">${[0, 1, 2, 3].map(i => i < n ? `<span class="on">${ic}</span>` : i === n ? `<button class="st ${save.gems >= SLOT[i] ? 'blue' : 'dead'}" id="${id}">${ICON.dia}${SLOT[i]}</button>` : `<span>${LOCK}${SLOT[i]}</span>`).join('')}</div>`;
  show(`${frame('Shop', `<p>Find diamonds in pots with icy blue flowers and on bosses.</p>${row('Weapon slots', 'sw', save.ws, ICON.bow)}${row('Book slots', 'sb', save.bs, BOOK('dmg'))}`, { side: purse(), c: 'big', tabs: shopTabs, on: 1, foot: `<button class="st" id="swap" ${save.gems < 5 ? 'disabled' : ''}>Trade 5 diamonds for 100 silver</button>` })}`, 'dim');
  const buy = k => () => { const c = SLOT[save[k]]; if (save.gems < c) { sfx('deny'); return; } save.gems -= c; save[k]++; store(); sfx('level'); vault(); };
  on('sw', buy('ws')); on('sb', buy('bs')); on('swap', () => { if (save.gems >= 5) { save.gems -= 5; save.gold += 100; store(); sfx('coin'); vault(); } }); on('t_up', shop); on('back', menu);
}
const GEAR = '<svg viewBox="0 0 24 24"><path d="M10 1h4l.6 3 2.200.9L19.500 3.200l2.800 2.800-1.700 2.700.9 2.200 2.500.6v4l-3 .6-.9 2.200 1.700 2.500-2.800 2.800-2.700-1.700-2.200.9-.6 2.200h-4l-.6-3-2.200-.9-2.500 1.700-2.800-2.800 1.700-2.700-.9-2.200L0 14v-4l3-.6.9-2.200L2.200 4.700 5 1.900l2.700 1.700L9.500 3z" fill="#e8e4d8" transform="translate(.5 .5) scale(.95)"/><circle cx="12" cy="12" r="4" fill="#33312f"/></svg>';
/* iestatījumi: viena rinda katrai lietai, izvēlētais ir zils; darbojas uzreiz */
const SETS = [
  ['q', 'Graphics quality', [[0, 'Auto'], [3, 'Low'], [2, 'Medium'], [1, 'High'], [4, 'Ultra']], 'Lower it if the game stutters'], ['look', 'Picture style', [[1, 'Smooth'], [0, 'Retro pixels']], ''],
  ['mute', 'Sound', [[0, 'On'], [1, 'Off']], ''], ['nomus', 'Music', [[0, 'On'], [1, 'Off']], ''], ['cam', 'Camera speed', [[1, 'Slow'], [0, 'Normal'], [2, 'Fast']], ''], ['noshake', 'Screen shake', [[0, 'On'], [1, 'Off']], ''], ['nonum', 'Damage numbers', [[0, 'On'], [1, 'Off']], ''], ['fps', 'Show FPS', [[1, 'On'], [0, 'Off']], 'Frames per second, 60 is smooth']
];
function settings(back) {
  const old = document.querySelector('.sets'), sc = old ? old.parentNode.scrollTop : 0, full = document.fullscreenEnabled;
  show(frame('Settings', `<div class="sets"><div><span><b>Language</b></span><button class="st" id="lang" translate="no">${LANGS.find(q => q[0] === I18N.lang)[1]}</button></div>${SETS.map(([k, n, l, d], i) => `<div><span><b>${n}</b>${d ? `<em>${d}</em>` : ''}</span><div class="seg">${l.map(([v, t], j) => `<button id="s${i}_${j}" class="${(save[k] || 0) === v ? 'on' : ''}" aria-pressed="${(save[k] || 0) === v}">${t}</button>`).join('')}</div></div>`).join('')}${full ? `<div><span><b>Full screen</b></span><button class="st" id="full">${document.fullscreenElement ? 'Leave' : 'Enter'}</button></div>` : ''}</div>`, { c: 'big' }), 'dim');
  document.querySelector('.sets').parentNode.scrollTop = sc; on('back', back);
  on('lang', () => tongues(() => settings(back))); SETS.forEach(([k, , l], i) => l.forEach(([v], j) => on(`s${i}_${j}`, () => { save[k] = v; store(); if (k === 'mute' || k === 'nomus') vol(); if (k === 'q' || k === 'look') { low = 0; setQ(); } $('fps').hidden = !save.fps; settings(back); })));
  on('full', () => { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); r && r.then(() => $('full') && settings(back)).catch(() => {}); });
}
function tongues(back) {
  show(frame('Language', `<div class="lgs" translate="no">${LANGS.map(([k, n]) => `<button class="st ${k === I18N.lang ? 'blue' : ''}" id="l_${k}">${n}</button>`).join('')}</div>`, { c: 'big' }), 'dim'); on('back', back);
  for (const [k] of LANGS) on('l_' + k, () => I18N.load(k).then(l => { save.lang = l; store(); back(); }));
}
function trophies() { const l = quests(); show(frame('Quests', `${[['Quests', l.filter(q => !q.a.s)], ['Secrets', l.filter(q => q.a.s)]].map(([n, m]) => `<h3 class="sth">${n}, ${m.filter(q => q.d).length} / ${m.length}</h3><div class="ql">${m.map(q => quest(q)).join('')}</div>`).reverse().join('')}`, { c: 'big', side: `<small>${l.filter(x => x.d).length} / ${l.length} done</small>` }), 'dim'); on('back', menu); }
function how() {
  show(frame('How to play', `<div class="hw">${Object.values(TUTS).map(([ic, n, t]) => `<div><span class="ic">${ICON[ic]}</span><div><b>${n}</b><em>${t}</em></div></div>`).join('')}</div><h3 class="sth">The story so far</h3><div class="tale"><p translate="no">${INTRO.slice(0, 6).map(q => tr(q[0])).join(' ')}</p>${STORY.map((s, i) => save.pr[TIERS[i].w] > TIERS[i].s ? `<p><q>${TIERS[i].n}.</q> ${s[2]}</p>` : `<p class="no">${TIERS[i].n}: not finished yet</p>`).join('')}</div>`, { c: 'big', foot: '<button class="st" id="again">Repeat tutorial</button><button class="st blue" id="film">Watch intro</button>' + (save.outro ? '<button class="st blue" id="end">Watch ending</button>' : '') }), 'dim');
  on('back', menu); on('film', () => film()); on('end', () => film(true)); on('again', () => { save.tut = {}; store(); sfx('ready'); $('again').textContent = 'Starts in your next run'; });
}
function start() { mode = 'play'; setHero(save.hero); if (!CO.run) CO.leave(); reset(); yaw = 0; pitch = .5; camY = p.y; lookT = -9; inp.x = inp.y = 0; inp.slide = false; inp.jump = 0; keys.clear(); shake = 0; ui.hidden = true; $('hud').hidden = false; $('power').innerHTML = `<i></i><span>${face(save.hero)}</span><b></b>`; G.gh = goal.h = null; sid = lid = null; rest(); tq.length = 0; $('toast').style.opacity = 0; mode = 'play'; intro = 1; mb = max(mb, .3); G.inv = 2.2; hud(); sfx('boss');  { const c = $('cap'); c.innerHTML = `<b>${TIERS[G.tier].n.replace(/ (\d)/, ', stage $1')}</b><p>${STORY[G.tier][0]}</p>`; c.style.opacity = 1; clearTimeout(start.c); start.c = setTimeout(() => c.style.opacity = 0, 4600); } }
const pct = v => `${v < 0 ? '' : '+'}${Math.round(v * 100)}%`, dec = v => String(Math.round(v * 10) / 10);
const SIC = { hp: 'heart', regen: 'tea', over: 'fleece', shield: 'guard', armor: 'shell', eva: 'feather', leech: 'drop', thorns: 'thorn', dmg: 'fist', crit: 'needle', critd: 'eye', rate: 'mug', count: 'echo', bounce: 'bounce', area: 'horn', pspd: 'target', dur: 'hour', elite: 'crown2', kb: 'ram', spd: 'shoe', jumps: 'spring', jumph: 'hop', luck: 'clover', curse: 'eye', pick: 'magnet', xp: 'book', gold: 'coins', silver: 'silver', giant: 'crown', pmul: 'nectar', pdrop: 'nectar', slow: 'ice', boom: 'berry', cool: 'clock', revive: 'heart' };
function options(fire) {
  const l = [];
  if (!fire) {
    for (const w of G.arms) if (w.lvl < TOPL) l.push({ w, q: 3 }); if (G.arms.length < save.ws) for (const k in WEAPONS) if (opened('w', k) && !G.arms.some(w => w.k === k)) l.push({ nw: k, q: G.arms.length < 2 ? 1.6 : .8 });
    const n = Object.keys(G.pas).length; for (const k in PASSIVES) if (G.pas[k] ? G.pas[k] < TOPL : n < save.bs && opened('b', k)) l.push({ pa: k, q: G.pas[k] ? 1.4 : .7 });
  } else if (fire === 'gift') return [0, 1, 2].reduce(a => { for (let i = 0; i < 20; i++) { const r = max(1, rarity(.6)), it = pick(ITEMS.filter(q => q.r === r)); if (!a.some(q => q.it === it)) { const b = { ...S }; it.f(b); a.push({ it, r, ic: it.i, n: it.n, s: RAR[r][0], d: it.d, df: diffs(S, b), f: () => own(it) }); break; } } return a; }, []);
  else { const o = STATS.filter(q => q[3]).sort(() => random() - .5), a = []; for (const [k, n, f, v, m, t] of o) { const r = max(rarity(.35), 0); if (r < m) continue; const w = f === 'n' && v < 2 || f === 'f' ? 1 : v * [1, 1.4, 1.9, 2.7][r], q = f === 'n' ? Math.round(w) : w, b = { ...S, [k]: S[k] + q }; a.push({ r, ic: SIC[k] || 'up', n, s: RAR[r][0], d: t, df: diffs(S, b), f: () => { S[k] += q; if (k === 'hp') heal(q); if (k === 'shield') G.sh += q; } }); if (a.length > 2) break; } return a; }
  const out = []; while (out.length < 3 && l.length) { let q = random() * l.reduce((a, o) => a + o.q, 0), i = l.findIndex(o => (q -= o.q) < 0); if (i < 0) i = 0; out.push(l.splice(i, 1)[0]); }
  return out.map(o => {
    const r = o.nw ? 0 : rarity(fire ? .4 : 0), m = [1, 1.4, 1.9, 2.7][r];
    if (o.nw) return { r, ic: o.nw, n: WEAPONS[o.nw].n, s: 'New weapon', d: WEAPONS[o.nw].d, f: () => addArm(o.nw) };
    if (o.w) { const b = WEAPONS[o.w.k], ks = Object.keys(b.ups).filter(k => k !== 'count' || o.w.count < 8).sort(() => random() - .5).slice(0, 2), up = ks.map(k => [k, k === 'count' ? (r > 2 ? 2 : 1) : b.ups[k] * m]); return { r, ic: o.w.k, n: b.n, s: `${RAR[r][0]}, level ${o.w.lvl + 1}`, d: up.map(([k, v]) => `${k === 'count' ? '+' + v : pct(v)} ${UPN[k]}`).join(', '), f: () => { o.w.lvl++; for (const [k, v] of up) o.w[k] += v; } }; }
    const a = PASSIVES[o.pa], v = a.flat && a.v > 1 ? Math.round(a.v * m) : a.v * m; return { r, ic: a.i, bk: o.fire ? 0 : o.pa, n: o.fire ? a.n : a.b, s: o.fire ? RAR[r][0] : G.pas[o.pa] ? `${RAR[r][0]}, level ${G.pas[o.pa] + 1}` : 'New book', cur: a.cur, d: `${a.flat ? '+' + dec(v) : a.k === 'count' ? '+' + v.toFixed(1) : a.v < .02 ? '+' + dec(v * 100) + '%' : pct(v)} ${a.t}${a.x ? `, ${a.x[3] ? a.x[1] : pct(a.x[1] * m)} ${a.x[2]}` : ''}`, df: diffs(S, { ...S, [a.k]: S[a.k] + v, ...(a.x ? { [a.x[0]]: S[a.x[0]] + (a.x[3] ? a.x[1] : a.x[1] * m) } : {}) }), f: () => { S[a.k] += v; if (a.k === 'shield') G.sh += v; if (a.x) { S[a.x[0]] += a.x[3] ? a.x[1] : a.x[1] * m; if (a.x[0] === 'hp') { S.hp = max(20, S.hp); G.hp = min(G.hp, S.hp); } } if (a.k === 'hp') heal(v); if (!o.fire) G.pas[o.pa] = (G.pas[o.pa] || 0) + 1; } };
  });
}
function choose(fire) {
  mode = 'pick'; if (!fire) sfx('level'); ui.onclick = null; const o = options(fire), t0 = performance.now(); inp.jump = 0;
  const done = () => { ui.hidden = true; mode = 'play'; slots(); G.inv = max(G.inv, .4); if (fire === 'gift') summon(); };
  if (!o.length) { G.gold += 20; done(); return; }
  const inv = (t, l, n) => `<h3>${t}</h3><div class="iv">${[0, 1, 2, 3].map(i => l[i] ? `<span>${l[i][0]}<b>${l[i][1]}</b></span>` : `<span class="e">${i < n ? '' : LOCK}</span>`).join('')}</div>`, lvl = c => /level/.test(c.s) ? 'Lv ' + c.s.split('level ')[1] : /New/.test(c.s) ? 'NEW' : '';
  show(`<div class="lvup ${fire ? 'solo' : ''}">${fire ? '' : frame('Inventory', inv('Weapons', G.arms.map(w => [ICON[w.k], w.lvl]), save.ws) + inv('Books', Object.entries(G.pas).map(([k, l]) => [BOOK(k), l]), save.bs), { x: 0, c: 'inv' })}${frame(fire === 'gift' ? 'Gift of Atlas: pick 1 item' : fire ? 'Make a wish' : 'Level up! Pick one', `${fire === 'gift' ? `<p class="atl">${ICON.globe2}<span>${STORY[G.tier][1]}</span></p>` : ''}<div class="offers">${o.map((c, i) => `<button class="of ${c.cur ? 'cur' : ''}" id="c${i}" style="--c:${/New/.test(c.s) ? '#55585a' : RAR[c.r][1]}"><span class="ic"><small>${/New/.test(c.s) ? 'New' : RAR[c.r][0]}</small>${c.bk ? BOOK(c.bk) : ICON[c.ic]}</span><span><b>${c.n}</b><em>${tr(c.d).replace(/([+-][\d.]+%?)/g, '<q>$1</q>')}</em>${c.df ? c.df.slice(0, 2).map(([n, a, b, w]) => `<em class="dl">${n} <s>${a}</s><i></i><q class="${w ? 'bad' : ''}">${b}</q></em>`).join('') : ''}</span><strong>${lvl(c)}</strong></button>`).join('')}</div>`, { x: 0, foot: `<button class="st green" id="skip">Skip</button><button class="st blue" id="rr" ${G.rr ? '' : 'disabled'}>Refresh (${G.rr})</button>` })}<div class="lvn">${fire ? '' : `Level<b>${G.lvl - G.pend}</b>`}</div></div>`, 'dim'); on('skip', () => { if (performance.now() - t0 > 300) done(); });
  o.forEach((c, i) => on('c' + i, () => { if (performance.now() - t0 < 300) return; c.f(); done(); })); on('rr', () => { if (G.rr) { G.rr--; choose(fire); } });
}
const statList = (s, b) => `<div class="stl">${STATS.map(([k, n, f, , , t]) => { const v = statF[f](s[k]), w = statF[f](b[k]); return `<div class="${v === w ? '' : s[k] < b[k] ? 'lo' : 'hi'}"><span class="mi">${ICON[SIC[k]]}</span><span><b>${n}</b><em>${t}</em></span><q>${v}</q></div>`; }).join('')}</div>`;
const heroStats = i => { const s = { ...BASE }; HEROES[i].f(s); for (const q of SHOP) if (save.shop[q.id]) q.f(s, save.shop[q.id]); return s; };
function pause() {
  if (mode !== 'play') return; mode = 'pause'; inp.x = inp.y = 0; inp.slide = false; sid = null; rest();
  show(frame('Paused', `${figs()}<button class="st blue wide" id="res">Resume</button><div class="btns three"><button class="st" id="sts">My stats</button><button class="st" id="set">${GEAR}Settings</button><button class="st red" id="quit">End run</button></div>`, { x: 0, c: 'mdl' }), 'dim');
  on('res', () => { ui.hidden = true; mode = 'play'; }); on('sts', () => { show(frame(`${first(HEROES[save.hero])}: stats`, `${G.items.length ? `<div class="its">${[...new Set(G.items)].map(i => `<span style="--c:${RAR[i.r][1]}" title="${i.n}">${ICON[i.i]}${G.items.filter(q => q === i).length > 1 ? `<b>${G.items.filter(q => q === i).length}</b>` : ''}</span>`).join('')}</div>` : ''}${statList(S, BASE)}`, { c: 'big' }), 'dim'); on('back', () => { mode = 'play'; pause(); }); }); on('quit', () => { mode = 'play'; if (CO.guest) CO.leave(); finish(false); }); on('set', () => settings(() => { mode = 'play'; pause(); }));
}
const figs = () => `<div class="fig"><span><b>${mmss(G.t)}</b>time</span><span><b>${G.lvl}</b>level</span><span><b>${G.kills}</b>kills</span><span><b>${G.gold}</b>gold</span><span><b>${G.gems}</b>diamonds</span></div>`;
function finish(win) {
  if (CO.host && CO.run) CO.over(win); const co = CO.run; CO.run = 0;
  mode = 'end'; inp.x = inp.y = 0; inp.slide = false; sid = null; rest(); const g = (Math.round(sqrt(G.gold) * 2 + G.kills * .03 + G.t / 6 + (win ? 100 : 0)) * S.silver | 0) - (G.paid || 0), rec = floor(G.t) > save.best; G.paid = (G.paid || 0) + max(0, g); save.gold += max(0, g); save.best = max(save.best, floor(G.t)); if (!G.ended) { G.ended = 1; count('ends'); } const sc = score(), pb = sc > (save.top ? save.top.s : 0); if (pb) { save.top = { s: sc, t: floor(G.t), k: G.kills, l: G.lvl, h: G.id, d: G.tier }; if (!co) send(); } medals(); store(); sfx(win ? 'win' : 'lose', 0); hud();
  show(frame(win ? `${TIERS[G.tier].n.replace(/ (\d)/, ', stage $1')} cleared!` : G.idol.st === 2 ? 'So close! The gate was open' : 'The monsters won', `<p>${win ? `<em class="sto">${STORY[G.tier][2]}</em>` : ''}${win || G.idol.st === 3 ? '' : `<span>${G.idol.st === 2 ? 'You beat the bosses, but the stage counts only if you walk into the statue.' : 'To finish a stage, wake the Statue of Atlas, beat its bosses and walk in.'}</span> `}${rec ? '<q>New record!</q>' : `<span>Best time: ${mmss(save.best)}.</span>`} <span>Score:</span> <q>${sc}</q>${pb ? ' <q>Your best!</q>' : ''} <span>Silver for the shop:</span> <q>${max(0, g)}</q>${win && G.first ? ` <span>Diamonds:</span> <q>${10 + G.tier * 3}</q>` : ''}${win ? G.both ? ' <q>Every world is open now!</q>' : TIERS[G.tier].s < 2 ? ` <span>Stage ${TIERS[G.tier].s + 2} is open and lasts ${mmss(TIMES[TIERS[G.tier].s + 1])}.</span>` : '' : ''}</p>${figs()}${G.got.length ? `<div class="got">${G.got.map(a => { const q = prize(a); return `<span>${q[0]}${q[1].replace('Weapon: ', '')}${kind(a) && !opened(kind(a), a[kind(a)]) ? ' for sale' : ''}</span>`; }).join('')}</div>` : ''}`, { x: 0, c: 'mdl', foot: `<button class="st" id="home">Home</button>${win ? (TIERS[G.tier].s > 1 ? '<button class="st" id="more">Endless</button>' : '') + `<button class="st blue" id="next">${ask() ? 'Up or down?' : 'Next'}</button>` : '<button class="st blue" id="again">Again</button>'}` }), 'dim');
  if (co && CO.on) { const f = ui.querySelector('footer'); f.innerHTML = `<button class="st" id="home">Home</button><button class="st blue" id="lob">Play together</button>${CO.host ? '<button class="st gold" id="again">Again (host)</button>' : ''}`; on('home', () => { CO.leave(); menu(); }); on('lob', CO.lobby); on('again', CO.go); return; }
  const fin = win && !save.outro && save.pr.every(v => v > 2); if (fin) { save.outro = 1; store(); $('next').textContent = 'The ending'; $('next').onclick = $('home').onclick = () => { audio(); G.endless = 0; film(true); }; return; }
  on('again', start); on('home', menu); on('next', () => { mode = 'menu'; menuT = 0; $('hud').hidden = true; spin = intro = 0; setWorld(TIERS[tier()].w, TIERS[tier()].s); ask() ? gate() : heroes(); }); on('more', () => { G.endless = 1; G.swarm = 0; for (const e of G.foes) if (FOES[e.k].fly) e.dead = true; G.nextB = G.t + 60; G.inv = 2; ui.hidden = true; mode = 'play'; say('Endless!'); });
}

/* ---------- vadība ---------- */
const NOKEYS = new Set(), KEYS = new Set(), keys = KEYS, T = $('touch'), st = $('stick'); let sid = null, lid = null, sx = 0, sy = 0, lx = 0, ly = 0, lookT = -9;
T.addEventListener('pointerdown', e => {
  const [x, y] = at(e); audio(); if (mode === 'menu') { lid = e.pointerId; lx = x; return; } if (mode !== 'play') return; try { T.setPointerCapture(e.pointerId); } catch (q) {}
  if (e.pointerType !== 'mouse' && x < W * .45 && sid === null) { sid = e.pointerId; sx = x; sy = y; st.classList.add('on'); st.style.left = sx + 'px'; st.style.top = sy + 'px'; st.firstChild.style.transform = ''; }
  else if (lid === null) { lid = e.pointerId; lx = x; ly = y; }
});
T.addEventListener('pointermove', e => {
  const [cx, cy] = at(e); if (mode === 'menu') { if (e.pointerId === lid) { spin += (cx - lx) * .012; lx = cx; } return; }
  if (e.pointerId === sid) { let x = cx - sx, y = cy - sy; const d = hypot(x, y), m = 50; if (d > m) { sx += x / d * (d - m); sy += y / d * (d - m); st.style.left = sx + 'px'; st.style.top = sy + 'px'; x *= m / d; y *= m / d; } inp.x = x / m; inp.y = y / m; st.firstChild.style.transform = `translate(${x}px,${y}px)`; }
  else if (e.pointerId === lid) { const cs = [1, .6, 1.6][save.cam || 0]; yaw -= (cx - lx) * .0075 * cs; if (G) G.looked = (G.looked || 0) + abs(cx - lx) * .0075; pitch = clamp(pitch + (cy - ly) * .005 * cs, .12, 1.15); lx = cx; ly = cy; lookT = G ? G.t : 0; }
});
const rest = () => { st.classList.remove('on'); st.style.left = st.style.top = st.firstChild.style.transform = ''; };
const up = e => { if (e.pointerId === sid) { sid = null; inp.x = inp.y = 0; rest(); } if (e.pointerId === lid) lid = null; };
T.addEventListener('pointerup', up); T.addEventListener('pointercancel', up);
const hold = (id, a, b) => { const e = $(id), u = () => { e.classList.remove('on'); b && b(); }; e.addEventListener('pointerdown', v => { v.preventDefault(); audio(); e.classList.add('on'); a(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(k, u); };
hold('jump', () => { inp.jump = .16; jump(); }); hold('slide', () => inp.slide = true, () => inp.slide = false);
$('open').addEventListener('pointerdown', e => { e.preventDefault(); openChest(); }); $('pause').onclick = pause; $('mm').onclick = bigMap;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (mode !== 'play') {
    if (ui.hidden || e.repeat || e.target.tagName === 'INPUT') return; const b = k === 'escape' || k === 'm' && $('bigm') ? $('back') || $('skip') : k === 'enter' && document.activeElement.tagName !== 'BUTTON' ? ui.querySelector('.brk') : /^[1-9]$/.test(k) && screen !== 'home' ? $('c' + (k - 1)) : null; if (b) { e.preventDefault(); b.click(); } return;
  } if (k === ' ') { e.preventDefault(); if (!e.repeat) { inp.jump = .16; jump(); } } else if (k === 'escape' || k === 'p') pause(); else if (k === 'm') bigMap(); else if (k === 'e') openChest(); else if (/^(w|a|s|d|shift|arrow.*)$/.test(k)) { keys.add(k); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!ui.contains(e.target)) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!CO.run) pause(); SND.stop(); } else SND.resume(); });

/* ---------- cikls ---------- */
const touch = matchMedia('(pointer:coarse)').matches, app = $('app');
const at = e => turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
function wide() { // pilnekrāns un sāniski, ja pārlūks ļauj; ja ne, saturu pagriež pati spēle
  if (!touch || !document.fullscreenEnabled || document.fullscreenElement) return; const lock = () => { try { const q = screen.orientation.lock('landscape'); q && q.catch(() => {}); } catch (e) {} };
  try { const q = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); q && q.then(lock).catch(() => {}); } catch (e) {}
}
// datora ekrāns ir daudz lielāks par telefonu: izvēlnes un rādītājus palielina tik, lai tie aizņem tādu pašu daļu kā telefonā
function pcUI() {
  Z = touch ? 1 : clamp(min(W / 1000, HH / 540), .75, 3); app.classList.toggle('pc', !touch); app.classList.toggle('ph', touch); for (const e of [ui, $('hud')]) { const s = e.style; s.width = touch ? '' : W / Z + 'px'; s.height = touch ? '' : HH / Z + 'px'; s.transform = touch ? '' : `scale(${Z})`; }
}
function size() {
  turned = touch && innerHeight > innerWidth; W = turned ? innerHeight : innerWidth; HH = turned ? innerWidth : innerHeight;
  app.style.cssText = turned ? `width:${W}px;height:${HH}px;transform:translateX(${innerWidth}px) rotate(90deg)` : ''; pcUI(); gl.setSize(W, HH, false); cam.aspect = W / HH; cam.fov = W < HH ? 68 : 58; cam.updateProjectionMatrix(); fx.width = W; fx.height = HH; GFX.size(floor(W * ratio), floor(HH * ratio)); M.setTransform(1, 0, 0, 1, 0, 0); }
addEventListener('resize', () => setQ()); size();
// grafikas līmeņi: 0 auto, 1 augsta, 2 vidēja, 3 zema. Auto pakāpjas uz leju tikai tad, ja telefons nespēj
const top = min(devicePixelRatio || 1, 2);
function setQ() { const k = save.q || (low ? 2 : 1); const hd = min(innerWidth, innerHeight) * (devicePixelRatio || 1); ratio = save.look ? [0, top, min(top, 1.5), min(top, 1.15), min(devicePixelRatio || 1, 3)][k] : hd / max(1, Math.round(hd / [0, 540, 450, 330, 720][k])) / min(innerWidth, innerHeight); GFX.retro(!save.look); GFX.msaa = save.look && k !== 3; $('gl').style.imageRendering = save.look ? '' : 'pixelated'; GFX.quality(k > 3 ? 2 : 3 - k); gl.setPixelRatio(ratio); size(); slow = .012; }
function degrade() { slow = .012; if (!save.look && !low) { low = 1; setQ(); return; } if (save.look && ratio > 1.55) ratio = 1.5; else if (GFX.q > 1) GFX.quality(1); else if (GFX.msaa) GFX.msaa = false; else if (save.look && ratio > 1.2) ratio = 1.15; else if (GFX.q) GFX.quality(0); else if (save.look && ratio > .85) ratio = .85; else return; gl.setPixelRatio(ratio); size(); }
let fn = 0, ft = 0; $('fps').hidden = !save.fps;
let lt = 0, low = 0, slow = .012;
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - lt) / 1000; lt = t; if (save.fps) { fn++; if (t - ft > 500) { $('fps').textContent = Math.round(fn * 1000 / (t - ft)) + ' FPS'; fn = 0; ft = t; } } const dt = min(.05, max(.001, raw));
  const net = CO.run && G && (mode === 'pick' || mode === 'pause'); if (CO.run && G) G.stop = 0; CO.beat(raw);
  if (net) { inp.x = inp.y = 0; inp.slide = false; step(dt); }
  else if (mode === 'play' && G.stop > 0) { G.stop -= raw; step(dt * .12); hud(); }
  else if (mode === 'play') { if (dt > .025) { step(dt / 2); if (mode === 'play') step(dt / 2); } else step(dt); hud(); slow = slow * .97 + raw * .03; if (!save.q && slow > .0185 && raw < .3) degrade(); }
  $('hud').classList.toggle('off', mode !== 'play');
  if (mode === 'cine') cineStep(dt); if (mode === 'x') return; draw(mode === 'play' || mode === 'menu' || mode === 'cine' || net ? dt : .001);
}
setQ(); Promise.all([retro(), I18N.load(save.lang || I18N.guess())]).then(() => { for (const k in POWS) { const m = POWS[k].im = new Image(); m.src = (ICON[POWS[k].i].match(/href="([^"]+)/) || [])[1] || ''; } save.intro > 1 ? menu() : film(); online(); $('load').remove(); requestAnimationFrame(loop); });
window.dumpis = { CO, get DEN() { return DEN; }, denAt, denR, known, bigMap, explored, get marks() { return MARKS_; }, get flora() { return flora; }, get hero() { return hero; }, SKILL, KIT, act, haz, aim, summon, tongues, menu, heroes, worlds, unlocks, shop, vault, trophies, how, board, pause, finish, choose, gate, start, cineStep, scene, pools, save, film, scene_, give, teach, boost, own, get cine() { return cine; }, sale, settings, NET, pray, smash, H, power, addArm, slots, get turned() { return turned; }, get G() { return G; }, get S() { return S; }, get mode() { return mode; }, p, inp, step, start, jump, openChest, get yaw() { return yaw; }, set yaw(v) { yaw = v; } };
}
