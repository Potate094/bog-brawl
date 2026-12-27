// Skaņas: viss sintezēts uz vietas. Katram ierocim, monstram un notikumam sava skaņa, mūzika aug līdzi cīņai.
const SND = (() => {
  const hz = n => 440 * 2 ** ((n - 69) / 12), R = Math.random, rr = (a, b) => a + R() * (b - a);
  function engine(C) {
    const out = C.createDynamicsCompressor(); out.threshold.value = -16; out.knee.value = 14; out.ratio.value = 5; out.attack.value = .004; out.release.value = .16;
    const end = C.createGain(); end.gain.value = .85; out.connect(end).connect(C.destination);
    const bus = v => { const g = C.createGain(); g.gain.value = v; g.connect(out); return g; }, fx = bus(1.5), mus = bus(.55);
    // telpas atbalss
    const rev = C.createConvolver(), L = C.sampleRate * 1.7 | 0, ir = C.createBuffer(2, L, C.sampleRate); for (let c = 0; c < 2; c++) { const a = ir.getChannelData(c); let q = 0; for (let i = 0; i < L; i++) { const k = 1 - i / L; q += ((R() * 2 - 1) - q) * (.15 + .6 * k); a[i] = q * k ** 3.2; } } rev.buffer = ir; const rg = C.createGain(); rg.gain.value = .55; rev.connect(rg).connect(out);
    const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); { const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1; }
    let live = 0;
    const tail = (g, o) => { let n = g; if (o.pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; } n.connect(o.m ? mus : fx); if (o.send) { const s = C.createGain(); s.gain.value = o.send; n.connect(s).connect(rev); } };
    const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); };
    // tonis: f hercos vai notis n, slīd uz to, lp: filtrs, fm: metālisks virstonis
    function tone(t, o) {
      const { d = .15, v = .1, a = .003, type = 'sine' } = o, f = o.f || hz(o.n), s = C.createOscillator(), g = C.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.det) s.detune.value = o.det;
      const to = o.to || o.tn && hz(o.tn); if (to) s.frequency.exponentialRampToValueAtTime(Math.max(12, to), t + (o.sd || d));
      if (o.fm) { const m = C.createOscillator(), k = C.createGain(); m.frequency.value = f * o.fm[0]; k.gain.setValueAtTime(f * o.fm[1], t); k.gain.exponentialRampToValueAtTime(.5, t + d * .8); m.connect(k).connect(s.frequency); m.start(t); m.stop(t + d + a + .02); }
      if (o.vib) { const m = C.createOscillator(), k = C.createGain(); m.frequency.value = o.vib[0]; k.gain.value = o.vib[1]; m.connect(k).connect(s.detune); m.start(t); m.stop(t + d + a + .02); }
      let n = s; if (o.lp) { const q = C.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(o.lp[0], t); q.frequency.exponentialRampToValueAtTime(o.lp[1], t + d); n.connect(q); n = q; }
      env(g, t, v, a, d); n.connect(g); tail(g, o); s.start(t); s.stop(t + a + d + .02); if (!o.m) { live++; s.onended = () => live--; }
    }
    function hiss(t, o) {
      const { d = .15, v = .2, a = .002, f = 1500, q = .8, type = 'bandpass' } = o, s = C.createBufferSource(), g = C.createGain(), b = C.createBiquadFilter(); s.buffer = nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d);
      env(g, t, v, a, d); s.connect(b).connect(g); tail(g, o); s.start(t, R()); s.stop(t + a + d + .02); if (!o.m) { live++; s.onended = () => live--; }
    }
    const bell = (t, n, d, v, send = .4) => tone(t, { n, d, v, fm: [3.5, .9], send }), pk = () => rr(-.3, .3);
    let gs = 0, gt = 0; const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const S = {
      // ieroči
      shot: t => { tone(t, { f: rr(900, 1050), to: 420, d: .06, v: .05, type: 'triangle' }); hiss(t, { d: .05, v: .09, f: 5200, to: 2400 }); },
      magic: t => { tone(t, { f: 620, to: 1500, d: .16, v: .05, vib: [28, 60], send: .35 }); bell(t + .02, 88 + rr(0, 4), .22, .025); },
      fire: t => { hiss(t, { d: .34, v: .26, f: 420, to: 1700, a: .03, q: .6 }); tone(t, { f: 190, to: 70, d: .25, v: .12, type: 'sawtooth', lp: [900, 200] }); },
      ice: t => { for (let i = 0; i < 3; i++) bell(t + i * .025, 93 + i * 5 + rr(-1, 1), .16, .028, .5); hiss(t, { d: .09, v: .06, f: 8000 }); },
      ghost: t => { tone(t, { f: 210, to: 330, d: .4, v: .07, a: .06, vib: [7, 60], send: .7 }); hiss(t, { d: .35, v: .07, f: 700, to: 1500, a: .08, send: .4 }); },
      bat: t => { for (let i = 0; i < 3; i++) { hiss(t + i * .055, { d: .035, v: .13, f: 900 }); } tone(t, { f: 2900, to: 3800, d: .06, v: .018 }); },
      nut: t => { tone(t, { f: rr(300, 340), to: 170, d: .07, v: .2 }); tone(t, { f: 1150, to: 800, d: .025, v: .05, type: 'square' }); },
      knock: t => { tone(t, { f: rr(560, 760), to: 360, d: .045, v: .15 }); hiss(t, { d: .02, v: .09, f: 3000 }); },
      swing: t => hiss(t, { d: .2, v: .26, f: 700, to: 2600, a: .05, q: 1.4 }),
      blade: t => { hiss(t, { d: .17, v: .2, f: 1500, to: 5200, a: .03, q: 2 }); tone(t + .04, { f: 2100, d: .16, v: .022, fm: [1.41, 1.2], send: .3 }); },
      splash: t => { hiss(t, { d: .22, v: .24, f: 1900, to: 500 }); tone(t, { f: 260, to: 640, d: .1, v: .1 }); tone(t + .07, { f: 330, to: 820, d: .08, v: .07 }); },
      glass: t => { hiss(t, { d: .1, v: .22, f: 5200 }); [98, 103, 107].forEach((n, i) => bell(t + i * .02, n + rr(-1, 1), .12, .03)); tone(t + .06, { f: 180, to: 420, d: .16, v: .08 }); },
      anvil: t => { tone(t, { f: 90, to: 38, d: .3, v: .4 }); hiss(t, { d: .08, v: .3, f: 900 }); tone(t, { f: 1320, d: .5, v: .06, fm: [1.483, 1.6], send: .5 }); },
      net: t => hiss(t, { d: .24, v: .18, f: 2600, to: 700, a: .04 }),
      zap: t => { for (let i = 0; i < 4; i++) hiss(t + i * .028, { d: .03, v: .22, f: rr(2600, 6500), q: 2 }); tone(t, { f: 1700, to: 90, d: .18, v: .1, type: 'sawtooth', lp: [6000, 500] }); tone(t + .05, { f: 75, to: 34, d: .4, v: .25, send: .3 }); },
      boom: t => { tone(t, { f: 125, to: 30, d: .5, v: .5 }); hiss(t, { d: .5, v: .42, f: 1200, to: 90, type: 'lowpass', send: .3 }); hiss(t, { d: .05, v: .3, f: 3000 }); },
      hit: t => { hiss(t, { d: .045, v: .15, f: rr(900, 1500), pan: pk() }); tone(t, { f: 210, to: 95, d: .05, v: .09, pan: pk() }); tone(t, { f: 120, to: 58, d: .06, v: .1 }); },
      crit: t => { hiss(t, { d: .07, v: .2, f: 2600 }); bell(t, 84, .14, .05, .2); tone(t, { f: 260, to: 80, d: .09, v: .16 }); },
      // monstru balsis
      kill: t => { tone(t, { f: rr(260, 330), to: 90, d: .14, v: .1, type: 'square', lp: [1800, 300], pan: pk() }); hiss(t, { d: .09, v: .1, f: 1400, to: 500 }); },
      k_small: t => { const f = rr(500, 640); tone(t, { f, to: f * .45, d: .15, v: .09, type: 'sawtooth', lp: [2600, 600], vib: [34, 120], pan: pk() }); },
      k_bone: t => { for (let i = 0; i < 5; i++) tone(t + i * rr(.022, .036), { f: rr(700, 1700), d: .03, v: .09, type: 'triangle', pan: pk() }); },
      k_beast: t => { tone(t, { f: rr(150, 190), to: 62, d: .28, v: .16, type: 'sawtooth', lp: [1300, 240], vib: [27, 170] }); hiss(t, { d: .2, v: .08, f: 620 }); },
      k_goose: t => { tone(t, { f: 430, to: 330, d: .12, v: .1, type: 'sawtooth', lp: [2200, 900], q: 5 }); tone(t + .12, { f: 380, to: 240, d: .13, v: .1, type: 'sawtooth', lp: [2000, 700], q: 5 }); },
      k_dolphin: t => { for (let i = 0; i < 3; i++) tone(t + i * .05, { f: 2100 - i * 250, to: 3100 - i * 420, d: .05, v: .04, send: .3 }); },
      k_wraith: t => { tone(t, { f: 700, to: 190, d: .3, v: .07, type: 'triangle' }); hiss(t, { d: .25, v: .07, f: 1500, to: 500 }); },
      k_goat: t => { [0, .07, .14].forEach((d, i) => tone(t + d, { f: 520 - i * 50, to: 430 - i * 60, d: .06, v: .07, type: 'sawtooth', lp: [2200, 900], q: 3 })); },
      k_metal: t => { tone(t, { f: rr(1300, 1700), to: 700, d: .16, v: .05, fm: [1.41, 1.8], pan: pk() }); hiss(t, { d: .08, v: .1, f: 4200, to: 1500 }); },
      k_wood: t => { for (let i = 0; i < 4; i++) { hiss(t + i * .05, { d: .04, v: .2, f: rr(500, 1100), q: 2 }); tone(t + i * .05, { f: rr(120, 200), to: 70, d: .07, v: .14, type: 'triangle' }); } },
      wish: t => { [60, 67, 72, 76, 79, 84, 88].forEach((n, i) => bell(t + i * .07, n, .8, .05, .8)); for (let i = 0; i < 4; i++) tone(t + i * .09, { f: rr(300, 480), to: rr(800, 1200), d: .09, v: .07, send: .4 }); hiss(t, { d: .4, v: .16, f: 1800, to: 600 }); },
      item: t => { tone(t, { f: 70, to: 45, d: .25, v: .25 }); [72, 76, 79, 84].forEach((n, i) => bell(t + .05 + i * .06, n, .5, .055, .5)); },
      item2: t => { tone(t, { f: 70, to: 38, d: .4, v: .3 }); [67, 72, 76, 79, 84, 88, 91].forEach((n, i) => { bell(t + i * .06, n, .7, .055, .7); tone(t + i * .06, { n: n - 12, d: .3, v: .04, type: 'triangle', send: .4 }); }); },
      item3: t => { S.item2(t); [60, 64, 67, 72].forEach(n => [-6, 6].forEach(det => tone(t + .4, { n, d: 1.5, v: .045, a: .05, type: 'sawtooth', lp: [2600, 500], det, send: .7 }))); hiss(t + .35, { d: 1.2, v: .07, f: 7000, send: .5 }); },
      pow: t => { [64, 71, 76, 83].forEach((n, i) => tone(t + i * .045, { n, d: .14, v: .07, type: 'square', lp: [3200, 1200], send: .3 })); bell(t + .18, 88, .4, .05); },
      mini: t => { S.horn(t); tone(t, { f: 62, to: 36, d: .7, v: .35 }); tone(t + .28, { f: 62, to: 36, d: .7, v: .35 }); },
      hush: t => { [88, 95, 91].forEach((n, i) => bell(t + i * .16, n, .9, .03, .9)); },
      secret: t => { [69, 72, 76, 81, 80, 84, 88].forEach((n, i) => bell(t + i * .1, n, .9, .05, .9)); tone(t + .7, { n: 57, d: 1.2, v: .07, a: .1, type: 'triangle', send: .8 }); },
      dodge: t => { hiss(t, { d: .14, v: .2, f: 1200, to: 5000, a: .02 }); tone(t, { f: 700, to: 1300, d: .09, v: .04 }); },
      block: t => { tone(t, { f: 420, to: 300, d: .16, v: .1, fm: [2.76, 1.4], send: .3 }); hiss(t, { d: .05, v: .16, f: 3200 }); },
      k_rock: t => { hiss(t, { d: .3, v: .34, f: 420, to: 130 }); tone(t, { f: 90, to: 40, d: .22, v: .28 }); for (let i = 0; i < 3; i++) hiss(t + .08 + i * .06, { d: .04, v: .15, f: rr(600, 1500) }); },
      k_paper: t => { for (let i = 0; i < 4; i++) hiss(t + i * .035, { d: .05, v: .13, f: rr(3000, 6500) }); bell(t + .05, 79, .4, .05); },
      roar: t => { [1, 1.49, .5].forEach((k, i) => tone(t, { f: 88 * k, to: 46 * k, d: 1.25, v: .16 - i * .02, a: .09, type: 'sawtooth', lp: [1700, 220], q: 4, vib: [23 + i * 7, 150], send: .5 })); hiss(t, { d: 1.1, v: .24, f: 760, to: 210, a: .1, send: .5 }); },
      horn: t => [45, 52, 57].forEach((n, i) => tone(t + i * .02, { n, d: 1.3, v: .1, a: .07, type: 'sawtooth', lp: [1500, 320], send: .6 })),
      spit: t => tone(t, { f: 520, to: 190, d: .16, v: .06, type: 'square', lp: [1600, 400] }),
      // varonis un pasaule
      jump: t => { tone(t, { f: 250, to: 560, d: .13, v: .13 }); hiss(t, { d: .09, v: .06, f: 1500, to: 3200 }); }, land: t => { tone(t, { f: 120, to: 50, d: .1, v: .2 }); hiss(t, { d: .08, v: .1, f: 700 }); },
      step: t => { hiss(t, { d: .035, v: .055, f: rr(900, 1500), pan: pk() * .5 }); tone(t, { f: 95, to: 60, d: .035, v: .06 }); }, slide: t => hiss(t, { d: .36, v: .15, f: 1500, to: 480, a: .03 }),
      hurt: t => { tone(t, { f: 210, to: 75, d: .22, v: .24, type: 'sawtooth', lp: [1500, 300] }); hiss(t, { d: .1, v: .26, f: 850 }); }, heartbeat: t => { tone(t, { f: 68, to: 40, d: .12, v: .4 }); tone(t + .17, { f: 60, to: 36, d: .13, v: .3 }); },
      gem: t => { gs = t - gt < .45 ? Math.min(10, gs + 1) : 0; gt = t; bell(t, 79 + PENTA[gs], .13, .045, .18); }, coin: t => { bell(t, 88, .07, .045, .1); bell(t + .05, 95, .22, .055, .25); }, dia: t => [84, 91, 96, 103].forEach((n, i) => bell(t + i * .055, n, .5, .065, .7)),
      pot: t => { hiss(t, { d: .09, v: .38, f: 2500 }); hiss(t + .03, { d: .18, v: .22, f: 1100, to: 500 }); for (let i = 0; i < 4; i++) tone(t + .02 + i * .03, { f: rr(1100, 2700), d: .05, v: .05, fm: [1.7, .8] }); },
      heal: t => [67, 71, 74, 79].forEach((n, i) => tone(t + i * .07, { n, d: .35, v: .07, a: .02, send: .5 })),
      level: t => { [69, 73, 76, 81, 85].forEach((n, i) => { bell(t + i * .055, n, .45, .06, .5); tone(t + i * .055, { n: n - 12, d: .2, v: .05, type: 'triangle' }); }); hiss(t, { d: .5, v: .05, f: 2500, to: 9000, a: .25 }); },
      whisper: t => { for (let i = 0; i < 9; i++) hiss(t + .3 + i * .19 + rr(0, .05), { d: rr(.1, .24), v: rr(.05, .11), a: .05, f: rr(2200, 5200), to: rr(1500, 6000), q: 3, pan: i & 1 ? .6 : -.6, send: 1 }); tone(t, { f: 58, to: 49, d: 3, v: .12, a: .8, send: .6 }); },
      slam: t => { tone(t, { f: 92, to: 26, d: 1.3, sd: .5, v: .6 }); hiss(t, { d: .7, v: .5, f: 500, to: 90, send: .7 }); hiss(t, { d: .06, v: .4, f: 2600 }); for (let i = 0; i < 6; i++) hiss(t + .15 + rr(0, .7), { d: .05, v: .1, f: rr(500, 2000), pan: rr(-.7, .7), send: .5 }); },
      ready: t => { bell(t, 81, .3, .05, .5); bell(t + .09, 88, .5, .06, .5); },
      chest: t => { tone(t, { f: 160, to: 260, d: .16, v: .09, type: 'sawtooth', lp: [900, 1500] }); [67, 71, 74, 79, 83, 86].forEach((n, i) => bell(t + .1 + i * .05, n, .5, .055, .6)); },
      quest: t => [[72, 0], [76, .1], [79, .2], [84, .32]].forEach(([n, d]) => { tone(t + d, { n, d: .3, v: .06, type: 'square', lp: [2600, 900], send: .4 }); tone(t + d, { n: n - 12, d: .25, v: .06, type: 'triangle' }); }),
      charge: t => tone(t, { n: 57 + (engine.c || 0) * 24, d: .22, v: .055, a: .05, type: 'triangle', send: .5 }), shrine: t => { tone(t, { f: 70, to: 35, d: .8, v: .3 }); [57, 64, 69, 73, 81].forEach((n, i) => bell(t + i * .04, n, 1.3, .06, .9)); }, curse: t => { [40, 46, 52].forEach(n => tone(t, { n, tn: n - 3, d: 1.2, v: .09, a: .05, type: 'sawtooth', lp: [1300, 200], send: .8 })); hiss(t, { d: .9, v: .12, f: 2600, to: 300, a: .2, send: .5 }); },
      storm: t => { S.horn(t); for (let i = 0; i < 6; i++) tone(t + i * .16, { f: 100, to: 48, d: .13, v: .28 }); }, boss: t => { S.roar(t); S.horn(t + .15); },
      win: t => [[69, 0], [73, .13], [76, .26], [81, .4], [80, .62], [81, .78]].forEach(([n, d], i) => [0, -12, 4].forEach(k => tone(t + d, { n: n + k, d: i > 4 ? 1.4 : .3, v: .06, a: .01, type: 'sawtooth', lp: [3000, 700], send: .5 }))),
      lose: t => [[64, 0], [62, .22], [60, .44], [57, .7]].forEach(([n, d], i) => { tone(t + d, { n, d: i > 2 ? 1.5 : .32, v: .1, type: 'triangle', send: .6 }); tone(t + d, { n: n - 12, d: i > 2 ? 1.5 : .32, v: .06, type: 'sawtooth', lp: [900, 200], send: .4 }); }),
      tap: t => { tone(t, { f: 420, to: 260, d: .05, v: .13, type: 'triangle' }); hiss(t, { d: .02, v: .08, f: 2600 }); }, deny: t => { tone(t, { f: 150, d: .09, v: .1, type: 'square', lp: [900, 500] }); tone(t + .1, { f: 118, d: .14, v: .1, type: 'square', lp: [900, 400] }); }
    };
    /* MŪZIKA. Viena paša melodija, "Atlasa sauciens", skan visur, bet katrā pasaulē citā skaņkārtā un ar citiem instrumentiem.
       Takts ir 7/8 (3+2+2) kā senās grieķu dejās. Lira ir īsta stīgas simulācija, koris iet caur patskaņa filtriem. */
    const STR = [38, 50, 62, 74, 86].map(n => { // stīga: trokšņa cilpa, kas pati izdziest
      const L = C.sampleRate * 2.2 | 0, b = C.createBuffer(1, L, C.sampleRate), a = b.getChannelData(0), N = Math.round(C.sampleRate / hz(n)), z = new Float32Array(N); let lp = 0, pk = 0; for (let i = 0; i < N; i++) { lp += ((R() * 2 - 1) - lp) * .55; z[i] = lp; } const c = Array.from(z), q = N * .22 | 0; for (let i = 0; i < N; i++) z[i] = c[i] - c[(i + q) % N] * .85; const dm = .9985 - Math.max(0, n - 50) * .00005;
      for (let i = 0, k = 0; i < L; i++) { const m = (k + 1) % N; a[i] = z[k]; z[k] = (z[k] * .52 + z[m] * .48) * dm; k = m; pk = Math.max(pk, Math.abs(a[i])); } for (let i = 0; i < L; i++) a[i] *= .9 / pk * Math.min(1, (L - i) / 2000); return { b, n, f: C.sampleRate / (N + .48) };
    });
    const lyre = (t, n, v, pan = 0, send = .3) => { const s = STR.reduce((p, q) => Math.abs(q.n - n) < Math.abs(p.n - n) ? q : p), o = C.createBufferSource(), g = C.createGain(); o.buffer = s.b; o.playbackRate.value = hz(n) / s.f; g.gain.setValueAtTime(v, t); tail(g, { m: 1, pan, send }); o.connect(g); o.start(t); };
    // koris: zāģzoba balsis caur trim "ā" formantiem
    const cin = C.createGain(); [[640, 5, 1], [1090, 8, .55], [2700, 9, .2]].forEach(([f, q, v]) => { const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v * 2.4; cin.connect(b).connect(g); g.connect(mus); const s = C.createGain(); s.gain.value = .75; g.connect(s).connect(rev); });
    const lfo = [4.7, 5.5].map(f => { const m = C.createOscillator(), k = C.createGain(); m.frequency.value = f; k.gain.value = 13; m.connect(k); m.start(); return k; }); // viens vibrato visam korim
    const voice = (t, n, d, v, a = .18) => { for (const det of [-11, 9]) { const o = C.createOscillator(), g = C.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = det; const k = lfo[det > 0 ? 1 : 0]; k.connect(o.detune); o.onended = () => k.disconnect(o.detune); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, d - .12)); g.gain.linearRampToValueAtTime(.0001, t + d + .15); o.connect(g).connect(cin); o.start(t); o.stop(t + d + .2); } };
    // aulos: spalga niedru stabule ar pieslīdi; taure bosiem
    const aulos = (t, n, d, v) => { tone(t, { f: hz(n) * .955, to: hz(n), sd: .05, d: d + .1, v, a: .025, type: 'sawtooth', lp: [2300, 1500], q: 4, vib: [5.4, 15], m: 1, send: .5 }); tone(t, { n: n - 12, d, v: v * .5, a: .03, type: 'square', lp: [1300, 700], m: 1, send: .3 }); };
    const brass = (t, n, d, v) => { // vairākas balsis caur vienu filtru: skan pilnāk un telefonam vieglāk
      const q = C.createBiquadFilter(), g = C.createGain(); q.type = 'lowpass'; q.Q.value = 2; q.frequency.setValueAtTime(2600, t); q.frequency.setTargetAtTime(480, t, d * .5); env(g, t, v, .03, d); q.connect(g); tail(g, { m: 1, send: .45 });
      for (const x of [].concat(n)) for (const det of [-7, 7]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(x); o.detune.value = det; o.connect(q); o.start(t); o.stop(t + d + .05); }
    };
    const dum = (t, v) => { tone(t, { f: 118, to: 56, d: .3, sd: .09, v, m: 1, send: .1 }); hiss(t, { d: .03, v: v * .35, f: 700, m: 1 }); }, tek = (t, v) => { hiss(t, { d: .05, v, f: 2700, q: 1.4, m: 1, send: .15 }); tone(t, { f: 420, to: 330, d: .06, v: v * .5, m: 1 }); }, taiko = (t, v) => { tone(t, { f: 84, to: 34, d: .55, sd: .16, v, m: 1, send: .25 }); hiss(t, { d: .07, v: v * .5, f: 320, m: 1 }); }, zil = (t, v) => { tone(t, { f: 3150, d: .12, v: v * .35, fm: [1.47, 1.1], m: 1, send: .3 }); hiss(t, { d: .04, v, f: 9000, type: 'highpass', m: 1 }); };
    /* pakāpes, nevis notis: tāpēc tēma katrā skaņkārtā skan citādi. [solis takts astotdaļās, pakāpe] */
    const W_ = [{ r: 50, s: [0, 2, 3, 5, 7, 9, 10], c: [0, 2, 3, 4, 0, 5, 6, 0] }, { r: 53, s: [0, 2, 4, 6, 7, 9, 11], c: [0, 2, 1, 4, 0, 5, 6, 0] }, { r: 48, s: [0, 1, 4, 5, 7, 8, 10], c: [0, 0, 3, 0, 0, 1, 6, 0] }];
    const TH = [[[0, 0], [3, 4], [5, 5], [6, 4]], [[0, 7], [3, 6], [5, 4]], [[0, 5], [2, 4], [3, 3], [5, 1]], [[0, 4]], [[0, 0], [3, 4], [5, 5], [6, 4]], [[0, 7], [3, 8], [5, 9]], [[0, 8], [2, 7], [3, 5], [5, 6]], [[0, 7]]];
    const T2 = [[[0, 9], [3, 8], [4, 7]], [[0, 8], [3, 7], [4, 6]], [[0, 7], [2, 5], [5, 7]], [[0, 6], [3, 4]], [[0, 9], [3, 8], [4, 7], [6, 9]], [[0, 10], [3, 9], [4, 8], [6, 7]], [[0, 8], [2, 6], [4, 7], [6, 8]], [[0, 7]]], C2 = [[5, 4, 3, 2, 5, 6, 4, 0], [5, 4, 5, 2, 5, 6, 4, 0], [5, 6, 3, 2, 5, 6, 6, 0]];
    const deg = (w, x, o = 0) => { const s = W_[w].s; return W_[w].r + o + s[(x % 7 + 7) % 7] + 12 * Math.floor(x / 7); };
    // melodijas nots, kas sākas šajā solī, un tās garums astotdaļās
    const at_ = (T, bar, e) => { const l = T[bar], i = l.findIndex(q => q[0] === e); return i < 0 ? null : [l[i][1], (i < l.length - 1 ? l[i + 1][0] : 7) - e]; };
    function bar16(t, k, o) {
      const w = o.w || 0, s = k % 14, e = s / 2, bar = (k / 14 | 0) % 8, sec = (k / 112 | 0) % 4, sp = o.sp, ev = !(s & 1), two = sec === 2 && !o.b, ch = (two ? C2[w] : W_[w].c)[bar], full = sp * 14, acc = s === 0 || s === 6 || s === 10;
      if (o.film) return film(t, k, o, w, s, e, sp);
      if (o.menu) { // lēna: lira, koris un viena balss
        if (!s) { for (const x of [0, 2, 4]) voice(t, deg(w, ch + x), full, .013, .5); tone(t, { n: deg(w, ch, -12), d: full, v: .13, a: .05, m: 1 }); dum(t, .2); }
        if (s === 6 || s === 10) tek(t, .035); if (ev) lyre(t, deg(w, ch + [0, 2, 4, 7, 4, 2, 4][e], e ? 0 : -12), acc ? .16 : .1, e & 1 ? .3 : -.3, .5);
        const q = ev && at_(sec & 1 ? TH : T2, bar, e); if (q && sec) { lyre(t, deg(w, q[0], 12), .26, 0, .7); if (sec > 1) voice(t, deg(w, q[0], 12), q[1] * sp * 2, .012, .1); } return;
      }
      const h = o.i, B = o.b, z = o.gate;
      // bungas: 3+2+2
      if (s === 0) (w === 2 || B ? taiko : dum)(t, .5); if (s === 6 || s === 10) { (B || w === 2 ? taiko : dum)(t, .26); tek(t, .1 + h * .05); } if (s === 4 || s === 8 || s === 12) tek(t, .06 + h * .05); if (h > .3 && s === 13) tek(t, .05); if (h > .55 && (s === 3 || s === 11)) tek(t, .045);
      if ((h > .2 || B) && (B ? acc : ev)) zil(t, acc ? .055 : .025); if (z && ev && !acc) dum(t, .16);
      // bass un liras raksts
      if (acc || (h > .5 || B) && ev) tone(t, { n: deg(w, ch + (s === 10 ? 4 : 0), -12), d: sp * 2.4, v: .17, type: w === 2 ? 'sawtooth' : 'triangle', lp: [w === 2 || B ? 900 : 700, 180], q: 2, m: 1 });
      if (ev) lyre(t, deg(w, ch + (bar & 1 ? [0, 4, 7, 2, 4, 7, 4] : [0, 2, 4, 7, 4, 2, 4])[e], w === 1 ? 12 : 0), acc ? .15 : .1, e & 1 ? .35 : -.35, w === 1 ? .55 : .25); if (h > .45 && !ev) lyre(t, deg(w, ch + [4, 2, 7, 4, 2, 7, 4][s >> 1], 12), .045, s & 2 ? .5 : -.5);
      // skaņkārtas krāsa
      if (!s) { if (w === 1 || B || z || h > .6) for (const x of [0, 2, 4]) voice(t, deg(w, ch + x, z ? 12 : 0), full, B || z ? .015 : .011, B ? .04 : .3); if (w === 2) for (const x of [0, 4]) tone(t, { n: deg(w, ch + x, -12), d: full, v: .03, a: .1, type: 'sawtooth', lp: [600, 380], m: 1, send: .3 }); if (w === 0 && !B) tone(t, { n: deg(w, 0), d: full, v: .012, a: .2, type: 'sawtooth', lp: [800, 700], q: 5, m: 1, send: .3 }); }
      // melodija: 1. daļa tikai ritms, tad tēma, otrā melodija, tēma ar kori
      const q = ev && (B || sec || z) && at_(two ? T2 : TH, bar, e); if (q) { const n = deg(w, q[0]), d = q[1] * sp * 2; if (B) { brass(t, n, d * .9, .045); if (sec & 1) voice(t, n + 12, d, .015, .03); } else if (w === 0) { aulos(t, n + (two ? 0 : 12), d, .04); } else if (w === 1) { bellm(t, n + 12, d, .05); lyre(t, n + 12, .2, 0, .6); } else { brass(t, n, d * .8, .034); if (two) aulos(t, n + 12, d, .022); } if (sec === 3 && !B) { voice(t, n + (w === 2 ? 0 : 12), d, .015, .06); lyre(t, n + 12, .16, 0, .5); } }
      if (B && (s === 0 || s === 6 || s === 10)) brass(t, [0, 4, 7].map(x => deg(w, ch + x, -12)), .16, .026);
      if (bar === 7 && s > 5) (w === 1 ? tek : dum)(t, .1 + (s - 6) * .025); if (!(k % 112) && k) { hiss(t, { d: 1.3, v: .1, f: 5500, type: 'highpass', m: 1, send: .4 }); taiko(t, .3); }
    }
    const bellm = (t, n, d, v) => tone(t, { n, d: Math.max(.5, d), v, fm: [3.01, 1.1], m: 1, send: .7 });
    /* filmas mūzika: katram kadram sava, sākas no kadra pirmās sekundes */
    function film(t, k, o, w, s, e, sp) {
      const i = o.film - 1, ev = !(s & 1), b = k / 14 | 0, L = (x, v, oc = 0) => lyre(t, deg(0, x, oc), v, 0, .8), pad = (l, d, v) => l.forEach(x => voice(t, deg(0, x), d, v, .6)), one = (T, f) => { const q = ev && at_(T, b % 8, e); if (q) f(deg(0, q[0]), q[1] * sp * 2); };
      if (i === 0 || i === 10) { if (!k) pad([0, 4], sp * 40, .011); one(TH, n => lyre(t, n + 12, .3, 0, .9)); if (ev && b) lyre(t, deg(0, [0, 2, 4, 7, 4, 2, 4][e]), .08, .3, .6); } // viena lira
      if (i === 1) { if (!k) { [-14, -7].forEach(x => tone(t, { n: deg(0, x), d: 6, v: .09, a: 1.5, type: 'sawtooth', lp: [260, 420], m: 1, send: .5 })); } if (s === 0 || s === 2) taiko(t, .16); if (k === 14) voice(t, deg(0, 5, 12), 3.6, .009, 1); if (k === 28) voice(t, deg(0, 1, 12), 2.4, .009, .8); if (k === 7 || k === 25) L(8, .14, 12); } // sirdspuksti un nepareiza nots
      if (i === 2) { if (!k) hiss(t, { d: .6, v: .1, f: 400, to: 5000, a: .5, m: 1 }); if (k === 14) [0, 1, 6].forEach(x => voice(t, deg(0, x, -12), 1.6, .013, .1)); }
      if (i === 3) { if (s === 0 || s === 6 || s === 10) taiko(t, .42); else if (ev) taiko(t, .15 + b * .04); if (s === 0 || s === 6 || s === 10) brass(t, [0, 4, 7].map(x => deg(2, b & 1 ? 1 + x : x, -12)), .2, .04); if (!s) voice(t, deg(2, b & 1 ? 8 : 7), sp * 14, .02, .05); }
      if (i === 4) { if (!s) { const c = [0, 5, 3, 4][b & 3]; [c, c + 2, c + 4].forEach(x => voice(t, deg(0, x), sp * 14, .016, .3)); tone(t, { n: deg(0, c, -12), d: sp * 14, v: .16, m: 1 }); dum(t, .3); } one(TH, (n, d) => voice(t, n + 12, d, .02, .08)); }
      if (i === 5 || i === 6 || i === 13) { const c = W_[0].c[b % 8], r = i === 5; if (s === 0) taiko(t, .5); if (s === 6 || s === 10) { dum(t, .35); tek(t, .13); } if (s === 4 || s === 8 || s === 12) tek(t, .08); if (ev) { lyre(t, deg(0, c + [0, 2, 4, 7, 4, 2, 4][e]), .14, e & 1 ? .3 : -.3); zil(t, .03); } if (s === 0 || s === 6 || s === 10) tone(t, { n: deg(0, c, -12), d: sp * 3, v: .18, type: 'triangle', m: 1 }); one(TH, (n, d) => { aulos(t, n + 12, d, .04); brass(t, n, d, r ? .018 : .035); if (!r) voice(t, n + 12, d, .02, .04); }); if (!r && !k) { [0, 2, 4, 7].forEach(x => { voice(t, deg(0, x), 2.4, .018, .03); brass(t, deg(0, x), 1.6, .035); }); hiss(t, { d: 2, v: .14, f: 5000, type: 'highpass', m: 1, send: .5 }); } }
      if (i === 11 || i === 12) { const c = [0, 5, 3, 4][b & 3]; if (!s) { [0, 2, 4].forEach(x => voice(t, deg(1, c + x), sp * 14, .012, .4)); } if (ev) lyre(t, deg(1, c + [0, 2, 4, 7, 4, 2, 4][e]), .11, e & 1 ? .3 : -.3, .6); const q = ev && at_(TH, (b + (i === 12 ? 4 : 0)) % 8, e); if (q) lyre(t, deg(1, q[0], 12), .26, 0, .8); }
    }
    return { S, bar16, mus, fx, get live() { return live; } };
  }
  let C, E, last = {}, get = () => ({}), k = 0, at = 0, was = '', lw = 0, lb = false;
  const opt = { mute: 0, music: 1 };
  function start(f) {
    if (f) get = f; if (C) { if (C.state !== 'running') C.resume(); return; }
    try { C = new (window.AudioContext || window.webkitAudioContext)(); E = engine(C); } catch (e) { C = null; return; }
    at = C.currentTime + .1;
    setInterval(() => {
      if (C.state !== 'running') return; const o = get(), m = o.film ? 'f' + o.fn : o.menu ? 'm' : o.on ? 'p' : 'x'; if (at < C.currentTime) at = C.currentTime + .05;
      if (m !== was && m !== 'x' && was !== '') { if (was !== 'x' || o.fresh) k = 0; } if (m !== 'x') was = m; if (o.w !== lw) { lw = o.w; if (o.menu) k = 0; } if (!!o.b !== lb) { lb = !!o.b; k = Math.ceil(k / 14) * 14; if (lb) k = 0; }
      E.mus.gain.setTargetAtTime(opt.mute || !opt.music ? 0 : m === 'x' ? .2 : tale ? .26 : .55, C.currentTime, .15);
      while (at < C.currentTime + .22) { const sp = o.film ? [.15, .15, .15, .112, .15, .12, .12][(o.film - 1) % 10] : o.menu ? .15 : o.b ? .102 : o.gate ? .1 : [.118, .124, .112][o.w || 0] - o.i * .008; if (!opt.mute && opt.music) E.bar16(at + (k & 1 ? sp * .06 : 0), k, { w: o.w, film: o.film, gate: o.gate, menu: o.menu, i: o.i || 0, b: o.b, sp }); k++; at += sp; }
    }, 80);
  }
  // stāstītāja balss filmās: viens atskaņotājs visām rindām (iPhone to atļauj pēc pirmā pieskāriena); kamēr viņš runā, mūzika pieklust
  const teller = new Audio(); let tale = false; teller.onended = teller.onerror = () => { tale = false; };
  const hush = () => { tale = false; teller.pause(); };
  const talk = n => { hush(); if (opt.mute) return; tale = true; teller.src = `voice/${n}.mp3`; teller.play().catch(e => { if (e.name !== 'AbortError') tale = false; }); };
  const LOW = { hit: 1, step: 1, shot: 1, gem: 1 };
  return { engine, opt, start, talk, hush, on: () => !!C && C.state === 'running', stop: () => { teller.pause(); if (C) C.suspend(); }, resume: () => { if (tale) teller.play().catch(hush); if (C) C.resume(); }, set charge(v) { engine.c = v; }, play(n, gap = .05) { if (!C || opt.mute || C.state !== 'running' || !E.S[n]) return; const t = C.currentTime; if (t - (last[n] || -9) < gap || E.live > (LOW[n] ? 34 : 70)) return; last[n] = t; E.S[n](t); } };
})();
