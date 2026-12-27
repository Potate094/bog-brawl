// Lielie bosi: modeļi ar locītavām (bez spraugām), pozas un katra bosa lielās spējas.
const BOSS = (() => {
  const { sin, cos, PI, abs, max, min, hypot, atan2, exp } = Math, clamp = (v, a, b) => min(b, max(a, v)), ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const S16 = new THREE.SphereGeometry(1, 16, 12), taps = {};
  const cone = (ra, rb) => { const k = (rb / ra).toFixed(1); return taps[k] || (taps[k] = new THREE.CylinderGeometry(+k, 1, 1, 13)); };
  const tap = (c, a, b, ra, rb = ra) => seg(c, a, b, ra, cone(ra, rb)), ball = (c, p, r) => [S16, c, p, r.length ? r : [r, r, r]];
  const LR = f => [-1, 1].flatMap(f), eye = (c, x, y, z, r) => LR(s => [[SP2, '#1c0d18', [s * x, y, z], [r * 1.5, r * 1.2, r * .9]], [SP2, c, [s * x, y, z + r * .5], [r, r * .75, r * .7]]]);
  const row = (c, y, z, w, n, k) => Array.from({ length: n }, (_, i) => { const q = i / (n - 1) - .5; return [CON, c, [q * w, y, z - q * q * w * .5], [.035 * k, .13 * k, .035 * k], [3.14, 0, 0]]; });
  const cache = {}, geo = (k, parts) => cache[k] || (cache[k] = smoothB(SKINS['@' + k] ? GFX.skin('@' + k) : bake(build(parts), .74, 1.14)));
  let smoothB = g => g, SCENE, MATS = [], HULL;

  /* ---- skelets: grupa katrai locītavai; katras daļas galā ir lode, kas ielien nākamajā ---- */
  function rig(kind, mat) {
    const root = new THREE.Group(), J = { root }, hull = HULL; let n = 0;
    const j = (name, par, x, y, z, parts) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parts && parts.length) { const m = new THREE.Mesh(geo(kind + name, parts), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const h = new THREE.Mesh(m.geometry, hull); h.layers.set(1); h.frustumCulled = false; g.add(m, h); n++; } par.add(g); J[name] = g; g.p0 = g.position.clone(); return g; };
    return { root, J, j, kind };
  }
  function human(kind, mat, o) {
    const R = rig(kind, mat), { j, root } = R, W = o.w || 1, a = o.skin, b = o.lit, d = o.dark, foot = o.foot || d;
    const hip = j('hip', root, 0, 1.03, 0, [ball(a, [0, 0, 0], [.43 * W, .3, .35]), ball(a, [0, .2, 0], [.4 * W, .28, .34]), ...(o.hip || [])]);
    const chest = j('chest', hip, 0, .3, 0, [ball(a, [0, .02, .01], [.41 * W, .34, .35]), ball(a, [0, .4, 0], [.54 * W, .42, .39]), ...LR(s => [ball(b, [s * .21 * W, .5, .22], [.24 * W, .19, .17]), ball(a, [s * .5 * W, .62, 0], [.27, .25, .27]), ball(a, [s * .24 * W, .74, -.05], [.27, .17, .2])]), ...[0, 1, 2].flatMap(i => LR(s => [ball(b, [s * .1, .24 - i * .15, .29 + (i === 1 ? .03 : 0)], [.11, .085, .09])])), tap(a, [0, .66, 0], [0, 1.02, .1], .22, .18), ...(o.chest || [])]);
    j('head', chest, 0, .94, .1, o.head);
    for (const s of [-1, 1]) {
      const q = s < 0 ? 'L' : 'R', arm = j('arm' + q, chest, s * .62 * W, .62, 0, [ball(a, [0, 0, 0], .245), tap(a, [0, 0, 0], [s * .08, -.5, 0], .2, .16), ball(b, [s * .06, -.22, .06], [.17, .2, .15]), ball(a, [s * .08, -.5, 0], .165), ...(o.arm ? o.arm(s) : [])]);
      const fore = j('fore' + q, arm, s * .08, -.5, 0, [ball(a, [0, 0, 0], .165), tap(a, [0, 0, 0], [0, -.45, .06], .175, .13), ball(a, [0, -.46, .06], .135), ball(a, [0, -.6, .08], [.17, .18, .18]), ...[-1, 0, 1].map(i => ball(a, [i * .09, -.7, .14], [.055, .1, .085])), ball(a, [-s * .15, -.62, .15], [.06, .1, .07]), ...(o.fore ? o.fore(s) : [])]);
      if (o.hand && o.hand[q]) j('hand' + q, fore, 0, -.62, .1, o.hand[q]);
      const leg = j('leg' + q, hip, s * .24 * W, -.05, 0, [ball(a, [0, 0, 0], .27), tap(a, [0, 0, 0], [0, -.48, .02], .25, .18), ball(a, [0, -.48, .02], .185), ...(o.leg ? o.leg(s) : [])]);
      j('shin' + q, leg, 0, -.48, .02, [ball(a, [0, 0, 0], .18), tap(a, [0, 0, 0], [0, -.42, -.02], .18, .13), ball(a, [0, -.18, -.06], [.15, .2, .14]), ball(foot, [0, -.42, 0], .145), ball(foot, [0, -.44, .13], [.18, .11, .3]), ...[-1, 0, 1].map(i => ball(foot, [i * .1, -.47, .37], [.065, .06, .09])), ...(o.shin ? o.shin(s) : [])]);
    }
    if (o.wings) wings(R, chest, o.wings, .52, -.25); if (o.tail) tail(R, hip, o.tail, -.05, -.28);
    R.type = 'h'; return R;
  }
  function wings(R, par, o, y, z) {
    for (const s of [-1, 1]) {
      const q = s < 0 ? 'L' : 'R', web = (n, x0, x1, len, c) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1 || 1), x = x0 + (x1 - x0) * u; return seg(o.c[(i + c) % o.c.length], [s * x, .02, 0], [s * (x + .12 + u * .22), -len * (1 - u * .15), -.3 - u * .12], o.t || .17, CONF); });
      const w = R.j('wing' + q, par, s * .2, y, z, [ball(o.bone, [0, 0, 0], .15), tap(o.bone, [0, 0, 0], [s * 1.05, .28, -.05], .13, .085), ball(o.bone, [s * 1.05, .28, -.05], .1), ...web(5, .15, 1.05, o.l || 1.15, 0).map(p => p)]);
      R.j('tip' + q, w, s * 1.05, .28, -.05, [ball(o.bone, [0, 0, 0], .1), tap(o.bone, [0, 0, 0], [s * 1.25, .12, -.12], .09, .04), ...web(6, .05, 1.25, (o.l || 1.15) * .95, 1), ...(o.claw ? [seg(o.claw, [0, 0, 0], [s * .05, .36, .1], .06, CON)] : [])]);
    }
  }
  function tail(R, par, o, y, z) { const a = R.j('tail1', par, 0, y, z, [ball(o.c, [0, 0, 0], o.r), tap(o.c, [0, 0, 0], [0, -.12, -.62], o.r, o.r * .72), ball(o.c, [0, -.12, -.62], o.r * .73)]); R.j('tail2', a, 0, -.12, -.62, [ball(o.c, [0, 0, 0], o.r * .73), tap(o.c, [0, 0, 0], [0, .1, -.66], o.r * .72, o.r * .3), ...(o.end || [])]); }
  function beast(kind, mat, o) {
    const R = rig(kind, mat), { j, root } = R, W = o.w || 1, a = o.skin, b = o.lit, d = o.dark;
    const body = j('hip', root, 0, .86, 0, [ball(a, [0, .02, .42], [.43 * W, .45, .48]), ball(a, [0, 0, -.05], [.38 * W, .38, .66]), ball(a, [0, .02, -.52], [.4 * W, .41, .44]), ball(b, [0, -.13, .08], [.3 * W, .3, .74]), ...(o.body || [])]);
    [['FL', -1, .44], ['FR', 1, .44], ['BL', -1, -.56], ['BR', 1, -.56]].forEach(([q, s, z]) => {
      const f = z > 0, l = j('leg' + q, body, s * .3 * W, -.06, z, [ball(a, [0, 0, 0], [.21, .26, .25]), tap(a, [0, 0, 0], [s * .02, -.4, f ? .03 : .06], .2, .13), ball(a, [s * .02, -.4, f ? .03 : .06], .135)]);
      j('shin' + q, l, s * .02, -.4, f ? .03 : .06, [ball(a, [0, 0, 0], .135), tap(o.leg || a, [0, 0, 0], [0, -.33, f ? 0 : -.08], .13, .095), ball(d, [0, -.35, .05], [.15, .1, .2]), ...[-1, 0, 1].map(i => seg(o.claw || '#efe6d0', [i * .085, -.36, .18], [i * .1, -.4, .34], .04, CON))]);
    });
    o.heads.forEach(([x, y, z, x1, y1, z1, r], i) => { const nk = j('neck' + i, body, x, y, z, [ball(o.neck || a, [0, 0, 0], r * 1.3), tap(o.neck || a, [0, 0, 0], [x1, y1, z1], r * 1.25, r), ball(o.neck || a, [x1, y1, z1], r * 1.02), ...(o.mane ? o.mane(i, x1, y1, z1) : [])]); const hd = j('head' + i, nk, x1, y1, z1, o.head(i)); j('jaw' + i, hd, 0, -.07, .06, o.jaw(i)); });
    if (o.wings) wings(R, body, o.wings, .3, .25); if (o.tail) tail(R, body, o.tail, .08, -.85); R.type = 'b'; R.heads = o.heads.length; return R;
  }

  /* ---- deviņi bosi ---- */
  const kilt = (c1, c2, belt, n = 9) => [[CYL, belt, [0, -.02, 0], [.47, .13, .4]], ...Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [BOX, i % 2 ? c1 : c2, [sin(a) * .42, -.26, cos(a) * .36], [.27, .5, .09], [cos(a) * -.12, a, 0]]; })];
  const DEF = {
    minotaur: m => human('minotaur', m, { w: 1.12, skin: '#7a4a2e', lit: '#95603c', dark: '#2a1a12', hip: kilt('#a3202c', '#7a1620', '#ffc233'),
      chest: [ball('#4a2a18', [0, .68, -.12], [.62, .34, .36]), ...[-2, -1, 0, 1, 2].map(i => seg('#4a2a18', [i * .16, .82, -.16], [i * .22, 1.12 - abs(i) * .07, -.42], .16, CONF)), seg('#8a5426', [-.42, .82, .22], [.36, .06, .36], .06)],
      head: [ball('#7a4a2e', [0, .2, .06], [.29, .28, .3]), ball('#8f5a38', [0, .1, .34], [.2, .17, .24]), ball('#c79a72', [0, .06, .5], [.18, .13, .13]), ...LR(s => [ball('#1c0d18', [s * .075, .09, .62], [.035, .045, .03]), tap('#efe6d0', [s * .2, .36, .04], [s * .62, .42, .06], .115, .095), ball('#efe6d0', [s * .62, .42, .06], .095), tap('#efe6d0', [s * .62, .42, .06], [s * .8, .7, .16], .095, .06), seg('#fff8e0', [s * .79, .68, .15], [s * .8, 1.02, .32], .062, CON), seg('#5f3822', [s * .24, .24, 0], [s * .5, .16, -.08], .09, CON), [BOX, '#3a1c0e', [s * .13, .31, .31], [.2, .07, .1], [0, 0, s * .4]]]), ...eye('#ff4b4b', .13, .23, .365, .062), [new THREE.TorusGeometry(1, .18, 7, 14), '#ffc233', [0, -.03, .6], [.09, .09, .09]], [BOX, '#3a0a10', [0, -.03, .42], [.2, .05, .16]]],
      fore: s => [[CYL, '#8a5426', [0, -.3, .04], [.185, .2, .185]], [CYL, '#ffc233', [0, -.2, .03], [.195, .04, .195]]], shin: () => [ball('#4a2a18', [0, -.32, -.02], [.2, .16, .2])], foot: '#2a1a12',
      hand: { R: [tap('#6b4222', [0, 0, -.75], [0, 0, 1.35], .055, .065), [CYL, '#ffc233', [0, 0, 1.36], [.09, .12, .09], [1.571, 0, 0]], ...LR(s => [[flat(new THREE.CylinderGeometry(.95, .3, 1, 3, 1)), '#aeb8c8', [0, s * .3, 1.08], [.36, .5, .07], [0, 0, s > 0 ? 0 : 3.1416]], [flat(new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, -.9, 1.8)), '#e8eef8', [0, s * .28, 1.08], [.05, .09, .5], [0, 0, 1.571]]])] } }),
    cyclops: m => human('cyclops', m, { w: 1.28, skin: '#c99a78', lit: '#dcb08c', dark: '#8a6248', hip: kilt('#6b4e32', '#8a6a48', '#4a2a18'),
      chest: [ball('#dcb08c', [0, .08, .14], [.44, .36, .34]), seg('#5a3620', [-.52, .86, .2], [.42, .02, .4], .075), ...[0, 1, 2].map(i => [SP2, '#efe6d0', [-.3 + i * .26, .66 - i * .22, .43], [.09, .1, .07]])],
      head: [ball('#c99a78', [0, .24, .04], [.36, .38, .35]), ball('#fffffe', [0, .32, .3], [.19, .18, .13]), ball('#ffb01f', [0, .31, .4], [.1, .1, .06]), ball('#1c0d18', [0, .31, .45], [.045, .07, .03]), [BOX, '#5a2f1c', [0, .51, .29], [.5, .1, .16], [.1, 0, 0]], ball('#b88464', [0, .13, .38], [.09, .08, .1]), [BOX, '#5a0f18', [0, .0, .32], [.32, .08, .08]], ...row('#fff8e0', .03, .37, .24, 5, .8), ...LR(s => [seg('#fff8e0', [s * .13, -.03, .35], [s * .15, .15, .41], .035, CON), seg('#c99a78', [s * .3, .24, 0], [s * .6, .36, -.08], .1, CON)]), seg('#fff8e0', [0, .56, .1], [0, .9, .22], .1, CON), ...LR(s => [ball('#5a2f1c', [s * .16, .54, -.08], [.17, .1, .2])])],
      fore: () => [[CYL, '#5a3620', [0, -.28, .04], [.195, .24, .195]], ...[0, 1, 2, 3].map(i => seg('#d4dce8', [sin(i * 1.57) * .15, -.28, cos(i * 1.57) * .15 + .04], [sin(i * 1.57) * .34, -.28, cos(i * 1.57) * .34 + .04], .045, CON))],
      hand: { R: [tap('#6b4222', [0, 0, -.55], [0, 0, 1.6], .09, .25), ball('#6b4222', [0, 0, 1.6], .25), ...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, z = .8 + (i % 4) * .24; return seg('#d4dce8', [cos(a) * .17, sin(a) * .17, z], [cos(a) * .46, sin(a) * .46, z + .06], .06, CON); })] } }),
    hydra: m => beast('hydra', m, { w: 1.35, skin: '#2f7a70', lit: '#c8d08a', dark: '#1c4c4a', neck: '#358479',
      body: [0, 1, 2, 3, 4].map(i => seg('#c8d08a', [0, .34 - abs(i - 1.5) * .02, .5 - i * .28], [0, .74 - i * .04, .36 - i * .28], .13, CONF)),
      heads: [[-.34, .12, .62, -.42, .52, .38, .13], [-.18, .2, .66, -.24, .88, .3, .14], [0, .24, .72, 0, 1.12, .34, .155], [.18, .2, .66, .24, .88, .3, .14], [.34, .12, .62, .42, .52, .38, .13]],
      mane: (i, x, y, z) => [1, 2, 3].map(k => seg('#c8d08a', [x * k / 4, y * k / 4 + .05, z * k / 4 - .1], [x * k / 4, y * k / 4 + .16, z * k / 4 - .3], .06, CONF)),
      head: i => { const k = i === 2 ? 1.75 : 1.5; return [ball('#358479', [0, .02, .06], [.17 * k, .15 * k, .2 * k]), tap('#4fa596', [0, .02, .1], [0, -.02, .42 * k], .13 * k, .085 * k), ball('#4fa596', [0, -.02, .42 * k], [.09 * k, .07 * k, .08 * k]), ...eye('#ffe45c', .1 * k, .09 * k, .16 * k, .04 * k), ...row('#fff8e0', -.09, .42 * k, .14, 4, .8), ...LR(s => [seg('#e8c878', [s * .08, .12, -.02], [s * .2, .36 * k, -.24], .05, CON), seg('#1c4c4a', [s * .13, .02, 0], [s * .32, .06, -.2], .07, CONF)])]; },
      jaw: () => [tap('#c8d08a', [0, 0, 0], [0, -.08, .5], .15, .09), [BOX, '#7a1428', [0, .03, .27], [.18, .04, .4]], ...LR(s => [seg('#fff8e0', [s * .08, 0, .46], [s * .085, .15, .47], .034, CON)])], tail: { c: '#2f7a70', r: .24, end: [0, 1, 2].map(i => seg('#c8d08a', [0, .06 + i * .02, -.1 - i * .2], [0, .26, -.22 - i * .22], .07, CONF)) } }),
    griffin: m => beast('griffin', m, { w: 1.02, skin: '#c99246', lit: '#e8c07a', dark: '#ffb01f', leg: '#d8a552', claw: '#3a2416', neck: '#f4efe2', body: [ball('#fffaf0', [0, .14, .56], [.38, .42, .36]), ball('#ffc233', [0, .3, .1], [.33, .16, .42])],
      heads: [[0, .22, .7, 0, .52, .26, .24]], mane: (i, x, y, z) => Array.from({ length: 12 }, (_, k) => { const a = k * .524 + .26; return seg(k % 2 ? '#fffaf0' : '#e4dccb', [cos(a) * .2, .26 + sin(a) * .1, z * .4 + sin(a) * .16], [cos(a) * .42, -.12 + (k % 3) * .06, z * .3 + sin(a) * .36], .13, CONF); }),
      head: () => [ball('#fffaf0', [0, .06, .06], [.24, .23, .27]), tap('#ffb01f', [0, .05, .24], [0, .0, .5], .13, .085), seg('#ffb01f', [0, .02, .44], [0, -.2, .6], .09, CON), ...eye('#ffe45c', .14, .13, .2, .05), ...LR(s => [[BOX, '#8a6a2c', [s * .14, .21, .2], [.18, .05, .14], [0, 0, s * .4]], seg('#fffaf0', [s * .13, .2, -.02], [s * .22, .56, -.2], .09, CON), seg('#ffc233', [s * .06, .26, -.06], [s * .1, .5, -.4], .07, CONF)]), [new THREE.TorusGeometry(1, .16, 6, 16), '#ffc233', [0, .27, .02], [.2, .2, .2], [1.35, 0, 0]], ...[0, 1, 2, 3, 4].map(k => [CON, '#ffc233', [sin(k * 1.257) * .2, .36, cos(k * 1.257) * .2 + .02], [.04, .17, .04]])],
      jaw: () => [tap('#e08a1c', [0, -.02, .1], [0, -.07, .36], .08, .04)], wings: { c: ['#fffaf0', '#e0b060', '#f4e4c0'], bone: '#c48f3e', l: 1.25, t: .19 }, tail: { c: '#c99246', r: .13, end: [ball('#8a5a24', [0, .14, -.72], [.16, .16, .22]), seg('#8a5a24', [0, .14, -.8], [0, .22, -1.1], .13, CON)] } }),
    titan: m => human('titan', m, { w: 1.22, skin: '#c07a30', lit: '#e0a050', dark: '#8a4f1c', hip: kilt('#8a4f1c', '#c07a30', '#5fa090', 10),
      chest: [ball('#ffe45c', [0, .46, .37], [.12, .12, .08]), [new THREE.TorusGeometry(1, .2, 8, 18), '#8a4f1c', [0, .46, .38], [.16, .16, .16]], ...LR(s => [ball('#5fa090', [s * .68, .74, 0], [.36, .24, .36]), seg('#5fa090', [s * .7, .86, 0], [s * .86, 1.24, -.04], .11, CON)])],
      head: [ball('#c07a30', [0, .22, .04], [.3, .32, .31]), [BOX, '#3a1e0a', [0, .26, .3], [.42, .1, .1]], ...LR(s => [[SP2, '#8ff4ff', [s * .11, .26, .34], [.075, .045, .04]], [BOX, '#e0a050', [s * .19, .06, .24], [.14, .34, .16], [0, s * -.5, 0]]]), [BOX, '#e0a050', [0, .16, .35], [.07, .3, .07]], ...Array.from({ length: 7 }, (_, i) => [BOX, '#5fa090', [0, .56 - abs(i - 2) * .05, .26 - i * .13], [.1, .32, .14], [(i - 2) * .12, 0, 0]])],
      fore: () => [[CYL, '#8a4f1c', [0, -.26, .03], [.2, .3, .2]], [CYL, '#ffe45c', [0, -.12, .02], [.21, .03, .21]]], shin: () => [[CYL, '#8a4f1c', [0, -.22, -.01], [.2, .3, .2]]], foot: '#8a4f1c',
      hand: { R: [tap('#e6ecf5', [0, 0, -.9], [0, 0, 1.9], .06, .05), [CONF, '#e6ecf5', [0, 0, 2.15], [.17, .62, .05], [1.571, 0, 0]], [CYL, '#ffc233', [0, 0, 1.86], [.11, .12, .11], [1.571, 0, 0]]], L: [[new THREE.CylinderGeometry(.92, 1, 1, 24), '#c07a30', [-.1, .12, .06], [.78, .12, .78], [0, 0, 1.571]], [new THREE.TorusGeometry(1, .09, 7, 26), '#ffc233', [-.18, .12, .06], [.72, .72, .72], [0, 1.571, 0]], ball('#5fa090', [-.17, .12, .06], [.12, .24, .24])] } }),
    cronus: m => human('cronus', m, { w: 1.08, skin: '#7a8fc8', lit: '#93a8e0', dark: '#c8902a', hip: [...kilt('#fffaf0', '#d8d2c2', '#ffc233', 11), ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283; return [BOX, i % 2 ? '#f4f0e4' : '#e4ded0', [sin(a) * .47, -.52, cos(a) * .41], [.3, .34, .08], [cos(a) * -.1, a, 0]]; })],
      chest: [seg('#ffc233', [-.46, .8, .2], [.36, .0, .36], .08), ball('#f4f0e4', [-.42, .72, 0], [.32, .24, .34]), [new THREE.TorusGeometry(1, .1, 6, 20), '#ffc233', [.1, .42, .4], [.17, .17, .17]], ball('#8ff4ff', [.1, .42, .39], [.12, .12, .05])],
      head: [ball('#7a8fc8', [0, .24, .04], [.28, .31, .3]), ball('#eef2ff', [0, .32, -.1], [.33, .32, .28]), ball('#eef2ff', [0, .04, .2], [.27, .2, .2]), ...[-2, -1, 0, 1, 2].map(i => seg('#eef2ff', [i * .09, .02, .28], [i * .07, -.62 + abs(i) * .12, .4], .12, CON)), ...LR(s => [seg('#eef2ff', [s * .24, .3, -.14], [s * .34, -.3, -.24], .16, CON), [BOX, '#eef2ff', [s * .12, .38, .29], [.2, .07, .1], [0, 0, s * .35]]]), ...eye('#8ff4ff', .11, .29, .29, .05), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return [CON, '#ffc233', [sin(a) * .29, .62, cos(a) * .27], [.05, .32, .05]]; }), [new THREE.TorusGeometry(1, .11, 6, 22), '#ffc233', [0, .48, 0], [.3, .28, .3], [1.571, 0, 0]]],
      fore: () => [[CYL, '#ffc233', [0, -.38, .05], [.165, .08, .165]]],
      hand: { R: [tap('#5a3a22', [0, 0, -1.1], [0, 0, 1.75], .05, .05), ...Array.from({ length: 7 }, (_, i) => { const P = k => [0, -k * .21 + .1, 1.78 - k * k * .035]; return seg(i % 2 ? '#e6ecf5' : '#b8c8e0', P(i), P(i + 1.2), .13 - i * .016, CYL); }), ball('#ffc233', [0, 0, 1.76], .1)] } }),
    cerberus: m => beast('cerberus', m, { w: 1.22, skin: '#3c2430', lit: '#5a3646', dark: '#241420', claw: '#ff7a20', body: [...[0, 1, 2, 3, 4].map(i => seg('#ff7a20', [0, .36, .44 - i * .26], [0, .74, .28 - i * .26], .11, CONF)), ...Array.from({ length: 9 }, (_, i) => { const a = i * .698; return seg('#8a8494', [sin(a) * .42, .12 + cos(a) * .32, .62], [sin(a) * .62, .14 + cos(a) * .5, .68], .05, CON); })],
      heads: [[-.3, .16, .66, -.3, .3, .34, .2], [0, .26, .74, 0, .46, .36, .22], [.3, .16, .66, .3, .3, .34, .2]], mane: (i, x, y, z) => [0, 1, 2].map(k => seg('#ff7a20', [x * (k + 1) / 4, y * (k + 1) / 4 + .16, z * (k + 1) / 4 - .06], [x * (k + 1) / 4, y * (k + 1) / 4 + .4, z * (k + 1) / 4 - .26], .075, CONF)),
      head: i => { const k = i === 1 ? 1.12 : 1; return [ball('#4a2c3a', [0, .05, .06], [.24 * k, .22 * k, .26 * k]), tap('#5a3646', [0, .0, .16], [0, -.03, .52 * k], .16 * k, .11 * k), ball('#0c060a', [0, .02, .56 * k], [.07, .055, .06]), ...eye('#ff4b4b', .12 * k, .13 * k, .2 * k, .05 * k), ...row('#fff8e0', -.12, .5 * k, .2, 5, 1.1), ...LR(s => [seg('#241420', [s * .15, .2, -.02], [s * .24, .56 * k, -.14], .1, CON), seg('#fff8e0', [s * .1, -.05, .42 * k], [s * .11, -.26, .44 * k], .035, CON)])]; },
      jaw: () => [tap('#4a2c3a', [0, -.05, .02], [0, -.1, .42], .13, .08), [BOX, '#ff7a20', [0, -.0, .24], [.15, .04, .36]], ...LR(s => [seg('#fff8e0', [s * .07, -.05, .38], [s * .075, .1, .4], .03, CON)])], tail: { c: '#3c2430', r: .15, end: [0, 1, 2, 3].map(i => [CONF, i % 2 ? '#ffe45c' : '#ff7a20', [sin(i * 1.6) * .06, .14 + i * .05, -.66 - i * .04], [.13, .34, .13], [-.7, 0, 0]]) } }),
    magma: m => human('magma', m, { w: 1.3, skin: '#c8501a', lit: '#ff7a20', dark: '#2c2026', foot: '#2c2026', hip: [[ROCK, '#3a2a30', [0, 0, .1], [.44, .26, .36]], [ROCK, '#2c2026', [0, .02, -.14], [.46, .28, .3]]],
      chest: [[ROCK, '#3a2a30', [0, .62, -.1], [.7, .38, .42]], [ROCK, '#2c2026', [-.28, .44, .22], [.3, .28, .22]], [ROCK, '#3a2a30', [.3, .48, .2], [.28, .27, .22]], [ROCK, '#2c2026', [0, .04, .16], [.34, .2, .26]], ...LR(s => [[ROCK, '#3a2a30', [s * .66, .78, -.02], [.4, .32, .38]], [CONF, '#2c2026', [s * .72, 1.12, -.06], [.17, .46, .17], [0, 0, s * -.35]]]), ...[-1, 0, 1].map(i => [CONF, i ? '#ff7a20' : '#ffe45c', [i * .24, .98, -.3], [.13, .5, .13], [-.4, 0, -i * .3]])],
      head: [ball('#ff7a20', [0, .2, .08], [.27, .27, .27]), [ROCK, '#3a2a30', [0, .36, .02], [.36, .22, .34]], [ROCK, '#2c2026', [0, .04, .16], [.29, .15, .24]], ...LR(s => [[SP2, '#ffe45c', [s * .12, .23, .32], [.085, .055, .05]], seg('#2c2026', [s * .26, .42, .02], [s * .46, .86, .14], .12, CONF)]), ...[-1, 0, 1].map(i => [CONF, i ? '#ff7a20' : '#ffe45c', [i * .13, .7 - abs(i) * .08, -.06], [.13, .5, .13], [0, 0, -i * .3]])],
      arm: s => [[ROCK, '#3a2a30', [s * .07, -.26, -.02], [.24, .24, .24]]], fore: () => [[ROCK, '#2c2026', [0, -.28, .02], [.25, .25, .25]], [ROCK, '#3a2a30', [0, -.62, .08], [.3, .28, .3]]], leg: () => [[ROCK, '#3a2a30', [0, -.24, .02], [.28, .26, .28]]], shin: () => [[ROCK, '#2c2026', [0, -.22, 0], [.23, .22, .23]], [ROCK, '#3a2a30', [0, -.43, .1], [.26, .15, .34]]],
      hand: { R: [tap('#ff7a20', [0, 0, -.3], [0, 0, 2.1], .08, .05), [CONF, '#ffe45c', [0, 0, 1.3], [.2, 2.2, .07], [1.571, 0, 0]], [BOX, '#2c2026', [0, 0, .24], [.6, .12, .14]], tap('#2c2026', [0, 0, -.4], [0, 0, .2], .08, .08)] } }),
    demon: m => human('demon', m, { w: 1.16, skin: '#a81f1f', lit: '#c83a30', dark: '#1c0d10', foot: '#1c0d10', hip: [...kilt('#2a1218', '#4a1a20', '#efe6d0'), ball('#efe6d0', [0, .0, .4], [.14, .15, .09]), ...LR(s => [ball('#1c0d18', [s * .055, .01, .47], [.04, .045, .03])])],
      chest: [...[0, 1, 2].map(i => seg('#ff7a20', [(i - 1) * .14, .36, .37], [(i - 1) * .05, .02 + i * .04, .36], .03)), ...LR(s => [ball('#2a1218', [s * .64, .74, -.02], [.33, .2, .32]), seg('#efe6d0', [s * .66, .84, 0], [s * .92, 1.22, 0], .1, CON), seg('#efe6d0', [s * .5, .9, -.06], [s * .58, 1.2, -.14], .08, CON)])],
      head: [ball('#a81f1f', [0, .22, .06], [.29, .3, .3]), ball('#7a1418', [0, .06, .22], [.21, .14, .2]), [BOX, '#ff7a20', [0, .06, .39], [.26, .07, .06]], ...row('#fff8e0', .1, .42, .24, 6, 1), ...eye('#ffe45c', .12, .28, .31, .055), ...LR(s => [[BOX, '#2a0608', [s * .13, .38, .3], [.2, .07, .12], [0, 0, s * .5]], tap('#2a1218', [s * .2, .42, .04], [s * .58, .58, .0], .13, .11), ball('#2a1218', [s * .58, .58, 0], .11), tap('#3a1a20', [s * .58, .58, 0], [s * .72, .92, .12], .11, .07), seg('#5a3038', [s * .71, .9, .11], [s * .62, 1.28, .34], .072, CON), seg('#a81f1f', [s * .26, .22, 0], [s * .52, .36, -.1], .08, CON)]), seg('#2a1218', [0, -.04, .3], [0, -.34, .4], .1, CON)],
      fore: () => [[CYL, '#2a1218', [0, -.28, .03], [.19, .26, .19]], ...[-1, 0, 1].map(i => seg('#1c0d10', [i * .09, -.72, .16], [i * .11, -.92, .32], .045, CON))], hand: { R: [tap('#3a2028', [0, 0, -.9], [0, 0, 1.5], .055, .055), ...[-1, 0, 1].flatMap(i => [tap('#c9c4d6', [i * .02, 0, 1.45], [i * .26, 0, 1.7], .05, .05), seg('#ff7a20', [i * .26, 0, 1.66], [i * .27, 0, 2.25], .065, CON)])] },
      wings: { c: ['#5a0f18', '#7a1420'], bone: '#2a1218', l: 1.3, t: .24, claw: '#efe6d0' }, tail: { c: '#a81f1f', r: .13, end: [[CONF, '#2a1218', [0, .12, -.78], [.16, .34, .06], [-1.3, 0, 0]]] } })
  };

  /* ---- pozas ---- */
  const T = {}; // mērķa leņķi
  function pose(R, e, dt, clock) {
    const J = R.J, a = e.a * .62, an = e.an, sp = e.mv === undefined ? 1 : e.mv, set = (n, x = 0, y = 0, z = 0) => { const g = J[n]; if (!g) return; g.t = [x, y, z]; };
    const u = an ? clamp(an.t / an.w, 0, 1) : 0, v = an ? clamp((an.t - an.w) / max(.01, an.d - an.w), 0, 1) : 0, hit = an && an.t >= an.w, k = an ? an.k : '', s = sin(a), c = cos(a), br = sin(clock * 1.9 + e.x) * .03; let by = 0, tilt = 0, roll = 0;
    if (R.type === 'h') {
      by = abs(c) * .05 * sp; set('hip', 0, s * .14 * sp, 0); set('chest', .1 + br, -s * .24 * sp, 0); set('head', -.06 - br, s * .12 * sp, 0);
      set('legL', -s * .62 * sp - .05, 0, -.05); set('legR', s * .62 * sp - .05, 0, .05); set('shinL', .12 + max(0, c) * .85 * sp); set('shinR', .12 + max(0, -c) * .85 * sp);
      set('armL', s * .5 * sp + .05, 0, -.24 - br); set('armR', -s * .35 * sp - .25, 0, .24 + br); set('foreL', -.45); set('foreR', -.75);
      if (k === 'slam') { if (!hit) { const q = ease(u); set('chest', -.42 * q, 0, 0); set('armL', -2.75 * q, 0, -.12); set('armR', -2.95 * q, 0, .12); set('foreL', -.5); set('foreR', -.45); set('legL', -.3 * q, 0, -.14); set('legR', .3 * q, 0, .14); by = .06 * q; } else { const q = 1 - ease((v - .45) / .55); set('chest', .72 * q, 0, 0); set('armL', -1.1 * q, 0, -.1); set('armR', -.95 * q, 0, .1); set('foreL', -.1); set('foreR', .12); set('legL', -.75 * q, 0, -.1); set('legR', .35 * q, 0, .1); set('shinL', .85 * q); by = -.2 * q; } }
      if (k === 'charge') { const q = hit ? 1 : ease(u); set('chest', .68 * q, -s * .2, 0); set('head', .12, 0, 0); set('armL', .7 * q, 0, -.55); set('armR', .5 * q, 0, .5); if (!hit) { set('legL', -.75, 0, -.05); set('shinL', .9); set('legR', .4 + sin(an.t * 16) * .22, 0, .05); by = -.1; } }
      if (k === 'leap') { if (!hit) { const q = ease(u); set('chest', .5 * q); set('legL', -1.05 * q, 0, -.12); set('legR', -1.05 * q, 0, .12); set('shinL', 1.7 * q); set('shinR', 1.7 * q); set('armL', .9 * q, 0, -.4); set('armR', .9 * q, 0, .4); by = -.34 * q; } else if (v < .72) { set('chest', -.1); set('armL', -2.6, 0, -.5); set('armR', -2.8, 0, .4); set('legL', -.7, 0, -.2); set('legR', .2, 0, .2); set('shinL', 1.3); set('shinR', .9); } else { set('chest', .7); set('legL', -.95, 0, -.25); set('legR', -.6, 0, .25); set('shinL', 1.5); set('shinR', 1.2); set('armL', -.8, 0, -.3); set('armR', -.8, 0, .3); by = -.34; } }
      if (k === 'cast') { const q = hit ? 1 - ease((v - .7) / .3) : ease(u); set('chest', -.24 * q + br); set('head', -.35 * q); set('armL', -.5 * q, 0, -2.2 * q + sin(clock * 9) * .06); set('armR', -.5 * q, 0, 2.1 * q - sin(clock * 9) * .06); set('foreL', -.35); set('foreR', -.35); set('legL', -.12, 0, -.16); set('legR', .12, 0, .16); }
      if (k === 'roar') { const q = hit ? 1 - ease((v - .6) / .4) : ease(u), t = sin(clock * 38) * .03; set('chest', hit ? .3 * q + t : -.35 * q); set('head', hit ? -.55 * q + t : -.3 * q); set('armL', .35 * q, 0, -1.05 * q); set('armR', .35 * q, 0, 1.05 * q); set('foreL', -1.15); set('foreR', -1.15); set('legL', -.35 * q, 0, -.2); set('legR', .25 * q, 0, .2); by = -.07 * q; }
      if (k === 'beam') { const q = hit ? 1 - ease((v - .85) / .15) : ease(u); set('chest', .32 * q, 0, 0); set('head', .08 + sin(clock * 40) * .015 * q); set('armL', .5 * q, 0, -.75 * q); set('armR', .5 * q, 0, .75 * q); set('foreL', -.9); set('foreR', -.9); set('legL', -.45 * q, 0, -.16); set('legR', .35 * q, 0, .16); set('shinL', .4); by = -.08 * q; }
      if (k === 'stomp') { const n = an.n || 1, q = hit ? ((an.t - an.w) / (an.d - an.w) * n) % 1 : 0, up = hit ? (v < .98 ? ease((q - .35) / .5) : 0) : ease(u); set('legR', -1.35 * up, 0, .08); set('shinR', 1.45 * up); set('chest', -.12 * up + .22 * (1 - up)); set('armL', -.4 * up, 0, -.8); set('armR', -.4 * up, 0, .8); by = up * .05 - (1 - up) * .08; }
      if (k === 'sweep') { const q = hit ? ease(v * 1.6) : 0; set('chest', .22, hit ? 1.0 - 2.0 * q : ease(u) * 1.0, 0); set('armR', -1.35, 0, .8 - q * .9); set('foreR', -.12); set('armL', -.5, 0, -.7); set('legL', -.4, 0, -.2); set('legR', .35, 0, .2); set('shinL', .5); by = -.1; }
      const f = sin(clock * (k ? 7 : 3.4)) * .28; for (const [q, m] of [['L', -1], ['R', 1]]) { const op = k === 'roar' || k === 'cast' || k === 'leap' ? 1 : .25; set('wing' + q, 0, m * (.75 - op * .55), m * (.15 + op * .35 + f)); set('tip' + q, 0, m * (1.1 - op * .85), m * (-.35 + op * .25 + f * .8)); }
    } else {
      by = abs(s) * .06 * sp; set('hip', c * .035 * sp, 0, 0);
      for (const [q, m] of [['FL', 1], ['BR', 1], ['FR', -1], ['BL', -1]]) { set('leg' + q, m * s * .62 * sp); set('shin' + q, (q[0] === 'F' ? .1 : -.12) + max(0, m * c) * (q[0] === 'F' ? .75 : -.7) * sp); }
      const n = R.heads; for (let i = 0; i < n; i++) { const m = i - (n - 1) / 2, w = clock * 1.7 + i * 1.9; let nx = .08 + sin(w) * .1, ny = m * .1 + sin(w * .7) * .1, hx = -.02 + sin(w + 1) * .08, jw = .1 + max(0, sin(w * .8)) * .16;
        if (k === 'breath' || k === 'spit') { const q = hit ? 1 - ease((v - .85) / .15) : ease(u); if (!hit) { nx = -.5 * q; hx = -.3 * q; jw = .2; } else { nx = .5 * q + sin(clock * 30 + i) * .02; ny = m * (n > 3 ? .04 : .3); hx = n > 3 ? .5 * q : -.1; jw = .75 * q; } if (k === 'spit' && hit) { const b = max(0, sin((an.t - an.w) * 9 - i * 1.257)); nx = -.3 + b * .95; jw = .15 + b * .7; } }
        if (k === 'roar') { const q = hit ? 1 - ease((v - .6) / .4) : ease(u); nx = -.55 * q + sin(clock * 34 + i) * .03; hx = -.55 * q; jw = .8 * q; ny = m * .35; }
        if (k === 'charge') { nx = .6; hx = -.35; jw = .5; } if (k === 'dive') { nx = .45; hx = .1; jw = .6; }
        set('neck' + i, nx, ny, -m * .08); set('head' + i, hx, ny * .5, 0); set('jaw' + i, jw); }
      if (k === 'charge') { tilt = hit ? .06 : -.05; if (!hit) set('legFR', -.5 + sin(an.t * 15) * .4); }
      if (k === 'roar') { const q = hit ? 1 - v : u; tilt = -.18 * q; }
      if (k === 'stomp' || k === 'slam') { const q = hit ? 0 : ease(u); tilt = -.75 * q + (hit ? .1 * (1 - v) : 0); by = .42 * q; set('legFL', -.7 * q); set('legFR', -.7 * q); set('shinFL', 1 * q); set('shinFR', 1 * q); set('legBL', .6 * q); set('legBR', .6 * q); }
      const fast = k === 'dive' || k === 'gust' || k === 'roar' || e.up_ > .5, f = sin(clock * (k === 'gust' ? 15 : fast ? 11 : 3)) * (fast ? .62 : .12), op = fast ? 1 : .2;
      for (const [q, m] of [['L', -1], ['R', 1]]) { set('wing' + q, 0, m * (.9 - op * .85), m * (.12 + op * .3 + f)); set('tip' + q, 0, m * (1.2 - op * 1.05), m * (-.3 + op * .15 + f * .8)); if (k === 'dive' && hit && v < .7) { set('wing' + q, 0, m * .55, m * .25); set('tip' + q, 0, m * .5, m * -.1); } }
      if (k === 'dive') tilt = hit ? (v < .7 ? .35 : 0) : -.35 * u; if (k === 'gust') { tilt = -.5 * (hit ? 1 - ease((v - .8) / .2) : ease(u)); by = .25; set('legFL', -.6); set('legFR', -.4); }
    }
    set('tail1', .15 + sin(clock * 2.1) * .06, sin(clock * 2.3) * .3, 0); set('tail2', -.1 + sin(clock * 2.1 + 1) * .1, sin(clock * 2.3 - .9) * .4, 0);
    const f = 1 - exp(-(k && hit ? 22 : 11) * dt); for (const n in J) { const g = J[n]; if (!g.t) continue; g.rotation.x += (g.t[0] - g.rotation.x) * f; g.rotation.y += (g.t[1] - g.rotation.y) * f; g.rotation.z += (g.t[2] - g.rotation.z) * f; }
    const h = J.hip; h.position.y += (h.p0.y + by - h.position.y) * f; R.tilt = (R.tilt || 0) + (tilt - (R.tilt || 0)) * f;
  }

  /* ---- skatuve: katram bosam savs modelis un materiāls, lai var mirgot ---- */
  const live = new Map(), idle = {};
  function init(scene, mats, hull, sn) { SCENE = scene; MATS = mats; HULL = hull; smoothB = sn; }
  function get(e) {
    let R = live.get(e); if (R) return R; const l = idle[e.k] = idle[e.k] || []; R = l.pop(); if (!R) { const used = [...live.values()].map(q => q.mat), m = MATS.find(q => !used.includes(q)) || MATS[0]; R = DEF[e.k](m); R.mat = m; }
    else { const used = [...live.values()].map(q => q.mat); if (used.includes(R.mat)) { const m = MATS.find(q => !used.includes(q)) || MATS[0]; R.root.traverse(o => { if (o.material === R.mat) o.material = m; }); R.mat = m; } }
    live.set(e, R); SCENE.add(R.root); return R;
  }
  function draw(list, dt, clock, tint) { // list: bosi šajā kadrā; pārējie modeļi pazūd
    for (const [e, R] of live) if (!list.includes(e)) { SCENE.remove(R.root); idle[e.k].push(R); live.delete(e); }
    for (const e of list) {
      const R = get(e), g = R.root; pose(R, e, dt, clock); let s = e.s, y = e.y + (e.ly || 0), rx = R.tilt || 0, rz = 0; if (e.gone !== undefined) { const q = e.gone, w = ease(q / .55); rx = -1.45 * w; y -= max(0, q - .6) * e.s * 3; s *= 1 - max(0, q - .75) * .8; }
      g.position.set(e.x, y, e.z); g.rotation.set(rx, e.face || 0, rz, 'YXZ'); g.scale.setScalar(s); const c = tint(e); R.mat.color.setRGB(c[0], c[1], c[2]);
    }
  }
  return { DEF, init, draw, has: k => !!DEF[k], live };
})();
