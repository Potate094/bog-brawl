// Lielie bosi: modeļi ar locītavām (bez spraugām), pozas un katra bosa lielās spējas.
const BOSS = (() => {
  const { sin, cos, PI, abs, max, min, hypot, atan2, exp } = Math, clamp = (v, a, b) => min(b, max(a, v)), ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const HEADS = { hydra: 5, griffin: 1, cerberus: 3 }, DEF = {}; let SCENE, MATS = [], HULL;
  for (const kind of ['minotaur', 'cyclops', 'hydra', 'griffin', 'titan', 'cronus', 'cerberus', 'magma', 'demon']) DEF[kind] = mat => { const root = new THREE.Group(); return { root, J: GFX.puppet('@' + kind, root, mat, HULL), kind, type: HEADS[kind] ? 'b' : 'h', heads: HEADS[kind] || 0 }; };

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
  function init(scene, mats, hull) { SCENE = scene; MATS = mats; HULL = hull; }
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
