// Grafika: PBR materiāli, GPU zāle, plakanie atspīdumi, bloom, tilpuma gaisma, krāsu korekcija.
const GFX = (() => {
  const WL = -2.45, N = 271, SPAN = 540;            // ūdens līmenis, reljefa režģis
  const lin = c => new THREE.Color(c).convertSRGBToLinear();
  const SUN = new V3(-45, 34, -62).normalize(), FOG = lin('#e58a5e'), SUNC = lin('#ffcfa3'), HAZE = lin('#ff9c6b'), SKB = lin('#ffb469'), SKC = lin('#5a2f6e');
  // diennakts: saulriets, krēsla, mēnessnakts. Krāsu objekti ir kopīgi visiem ēnotājiem
  const MOODS = [[
    { fog: '#b4d3e0', sun: '#fff0d2', haze: '#e8dcb8', b: '#a8d4ec', c: '#3f7cc0', hemi: '#dcebff', L: [1, 1, 1], disc: [12, 10, 7], i: 2.5, h: .8, e: 1 },
    { fog: '#e0a088', sun: '#ffc79a', haze: '#ff9c6b', b: '#f2b088', c: '#5a5a9e', hemi: '#ffd9c8', L: [.95, .75, .7], disc: [14, 8, 4], i: 2.3, h: .7, e: .85 },
    { fog: '#3a4f88', sun: '#b4ceff', haze: '#6c8ee8', b: '#44619e', c: '#161e4c', hemi: '#a4b8f4', L: [.38, .5, .82], disc: [5, 6, 8], i: 1.9, h: .85, e: .55 }], [
    { fog: '#d4e6fa', sun: '#fff6e4', haze: '#d8e8ff', b: '#b8dcff', c: '#5a98e8', hemi: '#eef4ff', L: [.9, .92, 1], disc: [14, 12, 8], i: 1.75, h: .62, e: .9 },
    { fog: '#f6d8c8', sun: '#ffdfae', haze: '#ffcf8a', b: '#ffd2b8', c: '#8a80d0', hemi: '#ffe8dc', L: [.92, .84, .82], disc: [14, 10, 5], i: 1.85, h: .6, e: .82 },
    { fog: '#8a90d0', sun: '#d8dcff', haze: '#b0a8ff', b: '#8f8fe0', c: '#2c2c78', hemi: '#ccd0ff', L: [.62, .66, .95], disc: [7, 7, 9], i: 1.9, h: .8, e: .65 }], [
    { fog: '#7a3222', sun: '#ffc08a', haze: '#ff7a3a', b: '#b8452a', c: '#3a1016', hemi: '#ffb498', L: [.9, .55, .45], disc: [14, 5, 2], i: 2.3, h: .85, e: .7 },
    { fog: '#6a261c', sun: '#ffa878', haze: '#ff5a2a', b: '#9c3420', c: '#2c0c14', hemi: '#ffa48c', L: [.8, .45, .4], disc: [12, 4, 2], i: 2.1, h: .85, e: .6 },
    { fog: '#4a1a28', sun: '#ff9a9a', haze: '#ff3a4a', b: '#6a2030', c: '#1c0814', hemi: '#f09aa4', L: [.7, .38, .42], disc: [10, 3, 3], i: 2, h: .9, e: .55 }]
  ].map(l => l.map(m => { for (const k of ['fog', 'sun', 'haze', 'b', 'c', 'hemi']) m[k] = lin(m[k]); return m; })); let MOOD = MOODS[0], MP = {};
  let moodAt = -1, dk = 0; const dark = k => { if (Math.abs(k - dk) < .004 && (k || !dk)) return; dk = k; const q = moodAt; moodAt = -9; mood(Math.max(0, q)); }; // alas tumsa
  function mood(k) {
    k = Math.min(2, Math.max(0, k)); if (Math.abs(k - moodAt) < .002) return; moodAt = k; const i = Math.min(1, Math.floor(k)), f = k - i, A = MOOD[i], B = MOOD[i + 1], mix = n => A[n] + (B[n] - A[n]) * f;
    FOG.lerpColors(A.fog, B.fog, f); SUNC.lerpColors(A.sun, B.sun, f); HAZE.lerpColors(A.haze, B.haze, f); SKB.lerpColors(A.b, B.b, f); SKC.lerpColors(A.c, B.c, f); hemi.color.lerpColors(A.hemi, B.hemi, f); sun.color.copy(SUNC); scene.fog.color.copy(FOG);
    sun.intensity = mix('i'); hemi.intensity = mix('h') * (1 - dk * .5); const v = (n, j) => A[n][j] + (B[n][j] - A[n][j]) * f; U.uL.value.setRGB(v('L', 0), v('L', 1), v('L', 2)); U.uDisc.value.setRGB(v('disc', 0), v('disc', 1), v('disc', 2)); U.uN.value = Math.max(MP.stars ? .6 : 0, k - .7) / 1.3; for (const m of mats) m.envMapIntensity = m.env0 * mix('e') * (1 - dk * .55); flies.visible = U.uN.value > .01;
  }
  let gl, scene, sun, spot, q = 2, W = 1, Hh = 1, T = {}, ground, water, grass, leaves, flies, hemi, sky, frame = 0, half = THREE.HalfFloatType;

  /* ---- procedurālā detaļu tekstūra (atkārtojas): R rupjš augstums, G smalks, B plaisas, A raupjums ---- */
  const detail = (() => {
    const S = 256, d = new Uint8Array(S * S * 4), r = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
    const vn = (x, y, f, s) => { x = x / S * f; y = y / S * f; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), g = (i, j) => r((a + i) % f, (b + j) % f, s); return (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - t) + (g(0, 1) * (1 - p) + g(1, 1) * p) * t; };
    const cell = (x, y, f) => { x = x / S * f; y = y / S * f; const a = Math.floor(x), b = Math.floor(y); let m = 9, n = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const c = (a + i + f) % f, e = (b + j + f) % f, D = Math.hypot(a + i + r(c, e, 5) - x, b + j + r(c, e, 9) - y); if (D < m) { n = m; m = D; } else if (D < n) n = D; } return Math.min(1, (n - m) * 1.8); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const a = vn(x, y, 8, 1) * .5 + vn(x, y, 16, 2) * .3 + vn(x, y, 32, 3) * .2, b = vn(x, y, 64, 4) * .6 + vn(x, y, 128, 5) * .4, c = cell(x, y, 14), i = (y * S + x) * 4;
      d[i] = a * 255; d[i + 1] = b * 255; d[i + 2] = c * 255; d[i + 3] = (vn(x, y, 24, 7) * .6 + b * .4) * 255;
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  })();

  const mapData = new Float32Array(N * N * 4), map = new THREE.DataTexture(mapData, N, N, THREE.RGBAFormat, THREE.FloatType);
  const U = { uGT: { value: 1 }, uWt: { value: new V3(1, 1, 1) }, uW: { value: 0 }, uD: { value: detail }, uMap: { value: map }, uT: { value: 0 }, uP: { value: new V3() }, uF: { value: new V3() }, uSunD: { value: SUN }, uSunC: { value: SUNC }, uFog: { value: FOG }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShOn: { value: 0 }, uN: { value: 0 }, uL: { value: new THREE.Color(1, 1, 1) }, uDisc: { value: new THREE.Color(14, 9, 4.5) } };
  const mats = [], TONE = new THREE.Vector3(1.12, 1.12, 1.12), TONES = [[.96, 1.06, 1.12], [.7, .78, .92], [.86, .92, 1.08]];
  const MAPF = `uniform sampler2D uMap;vec4 mapAt(vec2 w){vec2 p=clamp((w+${SPAN / 2}.)/${SPAN}.*${N - 1}.,0.,${N - 1}.001-.01);ivec2 i=ivec2(p);vec2 f=p-vec2(i);
    return mix(mix(texelFetch(uMap,i,0),texelFetch(uMap,i+ivec2(1,0),0),f.x),mix(texelFetch(uMap,i+ivec2(0,1),0),texelFetch(uMap,i+ivec2(1,1),0),f.x),f.y);}`;
  const SHF = `uniform highp sampler2D uSh;uniform mat4 uShM;uniform float uShOn;float lit(vec3 w){vec4 c=uShM*vec4(w,1.);if(uShOn<.5||c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;
    vec4 t=texture2D(uSh,c.xy);float d=dot(t,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));return step(c.z-.002,d);}`;
  const BUMP = `vec3 bumpN(vec3 p,vec3 n,float h,float k){vec3 sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a);vec3 g=sign(d)*(clamp(dFdx(h),-.3,.3)*a+clamp(dFdy(h),-.3,.3)*b)*k;return normalize(abs(d)*n-g);}`;

  /* ---- PBR: triplanāras detaļas objekta telpā, raupjums, metāls un spīdums no virsotnēm ---- */
  /* ---- dzīvs ķermenis: soļi, elpa, lēciens uz priekšu un trieciens tiek aprēķināti virsotnēs; an = fāze, solis, uzbrukums, trieciens ---- */
  const LIFE_A = 'attribute vec3 dl;attribute vec4 an;uniform float uT;\nvec3 lifeT(vec3 v,float y){float w=smoothstep(.35,1.1,y)*sin(an.x)*.13*an.y,c=cos(w),s=sin(w);v.xz=vec2(c*v.x+s*v.z,c*v.z-s*v.x);float b=(an.z*.62-an.w*.5)*smoothstep(.12,.8,y);c=cos(b);s=sin(b);v.yz=vec2(c*v.y-s*v.z,c*v.z+s*v.y);return v;}\n',
    LIFE_P = `{vec3 q=position+dl*(.5-.5*sin(an.x)*an.y);float up=-dl.z*cos(an.x)*an.y,hy=smoothstep(.25,1.3,position.y);q.y+=max(0.,up)*.75*smoothstep(.8,.15,position.y);
      q.xz*=1.+sin(uT*2.3+an.x*.05)*.022*hy;q.x+=sin(an.x)*.045*an.y*hy+sin(uT*3.6+position.z*2.6+an.x*.2)*max(0.,-position.z-.45)*.24;q.y+=abs(cos(an.x))*.05*an.y;
      float y0=q.y;q.y-=.3;q=lifeT(q,y0);q.y+=.3;q.z+=an.z*.22-an.w*.16;transformed=q;}`;
  const deep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); deep.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = LIFE_A + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + LIFE_P); }; deep.customProgramCacheKey = () => 'deep';
  // skins.js atkodēšana: '@' un '#' figūras ar skeletu, pārējās [tuvumam, tālumam] ar otro gājiena pozu
  const SKG = {};
  function skin(k, lod = 0) {
    const id = k + lod; if (SKG[id]) return SKG[id]; const E = SKINS[k], one = typeof E[0] === 'number', [n, m, sp, sd, s] = one ? E : E[lod], b = atob(s); let o = 0; const u8 = () => b.charCodeAt(o++), vi = () => { let v = 0, q = 0, c; do { c = b.charCodeAt(o++); v |= (c & 127) << q; q += 7; } while (c > 127); return v; };
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), L = new Float32Array(n), I = new Uint16Array(m), p = [0, 0, 0], set = (q, a, z, nn) => g.setAttribute(q, new THREE.BufferAttribute(a, z, nn));
    for (let i = 0; i < n * 3; i++) { const v = vi(); p[i % 3] += v & 1 ? -(v + 1) / 2 : v / 2; P[i] = p[i % 3] / 4095 * sp; }
    if (sd) { const D = new Float32Array(n * 3); p.fill(0); for (let i = 0; i < n * 3; i++) { p[i % 3] = (p[i % 3] + u8()) << 24 >> 24; D[i] = p[i % 3] / 127 * sd; } set('dl', D, 3); }
    for (let i = 0; i < n; i++) { let x = (u8() << 24 >> 24) / 127, y = (u8() << 24 >> 24) / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
    p.fill(0); for (let i = 0; i < n * 3; i++) { p[i % 3] = (p[i % 3] + u8()) & 255; C[i] = (p[i % 3] / 255) ** 2; }
    for (let i = 0; i < n; i++) { const v = u8(); L[i] = v ? SKIN_GLOW[v - 1] : 0; }
    let hw = 0; for (let i = 0; i < m; i++) { const v = hw - vi(); I[i] = v; if (v === hw) hw++; }
    set('position', P, 3); set('normal', N, 3); set('sn', N, 3); set('color', C, 3); set('glow', L, 1); g.setIndex(new THREE.BufferAttribute(I, 1));
    if (one) { const B = new Uint8Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i += 4) { B[i] = u8(); const w = 255 - u8(); W[i] = w; if (w < 255) { B[i + 1] = u8(); B[i + 2] = u8(); const v = u8(); W[i + 1] = v; W[i + 2] = Math.max(0, 255 - w - v); } } set('skinIndex', B, 4); set('skinWeight', W, 4, true); }
    return SKG[id] = g;
  }
  // figūra ar skeletu: grupa katrai locītavai, ķermenis un kontūra kopīgā skeletā; kauli bez vecāka karājas pie root
  function puppet(k, root, mat, hull) {
    const g = skin(k), J = { root }, L = [], inv = [], at = []; for (const [n, q, x, y, z] of SKINS[k][5]) { const o = new THREE.Group(), a = q < 0 ? [0, 0, 0] : at[q]; o.position.set(x, y, z); o.p0 = o.position.clone(); (q < 0 ? root : L[q]).add(o); J[n] = o; L.push(o); at.push([a[0] + x, a[1] + y, a[2] + z]); inv.push(new THREE.Matrix4().makeTranslation(-a[0] - x, -a[1] - y, -a[2] - z)); }
    const sk = new THREE.Skeleton(L, inv), I = new THREE.Matrix4(); [mat, hull].forEach((t, i) => { const o = new THREE.SkinnedMesh(g, t); o.bind(sk, I); o.frustumCulled = false; if (i) o.layers.set(1); else o.castShadow = o.receiveShadow = true; root.add(o); }); J.sk = sk; return J;
  }
  function pbr({ rough = .75, metal = 0, bump = .05, scale = .35, glow = 0, key = 'p', tree, rim, life, fade, met, skinned } = {}) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, envMapIntensity: metal ? 1.5 : .55, side: tree ? THREE.DoubleSide : THREE.FrontSide }); m.env0 = m.envMapIntensity; m.skinning = !!skinned; mats.push(m);
    const own = { uB: { value: bump }, uS: { value: scale }, uG: { value: glow }, ...(fade ? { uFd: m.fade = { value: 0 } } : {}) };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, own, { uD: U.uD, uT: U.uT, uN: U.uN, uP: U.uP, uSunD: U.uSunD, uSunL: { value: SUNC } });
      s.vertexShader = (life ? LIFE_A : 'uniform float uT;') + 'attribute float glow;varying float vG;varying vec3 vO,vN0;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (life ? 'objectNormal=lifeT(objectNormal,position.y);' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=glow;vO=position;vN0=normal;' + (life ? LIFE_P : '') + (tree ? `
#ifdef USE_INSTANCING
 if(glow<-.5){float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5,hy=position.y;transformed.x+=(sin(uT*1.3+ph)*.022*hy+sin(uT*3.7+ph+dot(position,vec3(5.,3.,4.)))*.03);transformed.z+=cos(uT*1.05+ph)*.016*hy;}
#endif` : ''));
      s.fragmentShader = 'uniform sampler2D uD;uniform float uB,uS,uG,uN;uniform vec3 uP,uSunD,uSunL;varying float vG;varying vec3 vO,vN0;\n' + (fade ? 'uniform float uFd;' : '') + BUMP + '\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `${fade ? 'if(uFd>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))+.01)discard;' : ''}
        vec3 tw=abs(normalize(vN0));tw/=tw.x+tw.y+tw.z;vec4 dt=texture2D(uD,vO.zy*uS)*tw.x+texture2D(uD,vO.xz*uS)*tw.y+texture2D(uD,vO.xy*uS)*tw.z;
        ${tree ? `
        // koks starp kameru un varoni izplēn punktiņos
        vec3 hv=(viewMatrix*vec4(uP+vec3(0.,1.4,0.),1.)).xyz,pv=-vViewPosition;float ht=dot(pv,hv)/dot(hv,hv),hd=length(pv-hv*ht);
        float fade=ht<.93?smoothstep(1.7,3.4,hd):1.;fade=min(fade,smoothstep(2.,6.,length(pv)));if(fade<.995&&fade<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))+.01)discard;
        if(vG<-.5)normal=normalize(vNormal);else ` : ''}normal=bumpN(-vViewPosition,normal,dt.r*.6+dt.g*.4,uB${met ? '*(vG<-.3?.12:vG<-.05?.1:.55)' : ''});
        diffuseColor.rgb*=${met ? 'vG<-.05&&vG>-.3?1.:' : ''}.72+.56*dt.r;roughnessFactor=clamp(roughnessFactor+(dt.a-.5)*.55,.12,1.);${met ? 'if(vG<-.3){metalnessFactor=-vG*.8;roughnessFactor=.38+dt.a*.1;diffuseColor.rgb*=1.15;}' : ''}`)
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor*((vG>.01&&vG<.1?uN*2.2:max(vG,0.))+uG);${rim ? `totalEmissiveRadiance+=vec3(${rim.map(v => v.toFixed(2))})*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6)*(.16+uN*.75);` : ''}
        ${tree ? 'if(vG<-.5){vec3 sv=normalize((viewMatrix*vec4(uSunD,0.)).xyz);totalEmissiveRadiance+=vColor*uSunL*(.10+.75*pow(max(0.,dot(normalize(pv),sv)),3.));}' : ''}`);
    };
    m.customProgramCacheKey = () => 'pbr' + key + (skinned ? 'k' : ''); return m;
  }
  function groundMat() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .5 }); m.env0 = .5; mats.push(m);
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uD: U.uD, uT: U.uT, uW: U.uW });
      s.vertexShader = 'varying vec3 vW,vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWN=normal;');
      s.fragmentShader = 'uniform sampler2D uD;uniform float uT,uW;varying vec3 vW,vWN;\n' + BUMP + '\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `
        vec4 a=texture2D(uD,vW.xz*.11),b=texture2D(uD,vW.zx*.37+.3),c=texture2D(uD,vW.xz*.023);
        float rock=smoothstep(.80,.66,normalize(vWN).y+(a.r-.5)*.25),wet=(uW<.5?1.:uW<1.5?0.:.6)*smoothstep(${(WL + .75).toFixed(2)},${(WL + .05).toFixed(2)},vW.y+(a.r-.5)*.5);
        float leaf=smoothstep(.62,.8,b.a)*smoothstep(.4,.6,c.r);
        vec3 g=diffuseColor.rgb*(.84+.32*a.r)*(.92+.16*b.g);
        g=mix(g,(uW<.5?vec3(.26,.24,.24):uW<1.5?vec3(.62,.6,.56):vec3(.12,.07,.08))*(.7+.6*b.b),rock);g*=mix(1.,.42,wet);diffuseColor.rgb=g;
        float h=a.r*.5+b.g*.25+mix(b.r*.3,b.b*.8,rock);normal=bumpN(-vViewPosition,normal,h,mix(.05,.3,rock)*(1.-wet*.6));
        roughnessFactor=mix(clamp(.75+b.a*.35-leaf*.25,0.,1.),.2,wet);
        if(uW>1.5){vec4 d=texture2D(uD,vW.xz*.034);float q=abs(d.r-.5)+abs(a.b-.5)*.12,k=smoothstep(.045,.0,q)*smoothstep(.45,.65,c.g);totalEmissiveRadiance+=vec3(2.6,.55,.06)*k*(.7+.3*sin(uT*1.5+vW.x*.4+vW.z*.3));}`);
    };
    m.customProgramCacheKey = () => 'ground'; return m;
  }

  /* ---- debesis ---- */
  function makeSky() {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, a: { value: FOG }, b: { value: SKB }, c: { value: SKC } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform sampler2D uD;uniform vec3 a,b,c,uSunD,uSunC,uL,uDisc;uniform float uT,uN,uW;void main(){vec3 v=normalize(d);float y=v.y,s=max(0.,dot(v,uSunD));
        vec3 k=mix(a,b,smoothstep(0.,.16,y));k=mix(k,c,smoothstep(.1,.7,y));vec2 p=v.xz/(max(y,0.)+.22);float n=texture2D(uD,p*.09+uT*.0012).r*.65+texture2D(uD,p*.23-uT*.002).r*.35;
        float cl=smoothstep(.5,.72,n)*smoothstep(.02,.2,y);k=mix(k,mix(uW>1.5?vec3(.35,.08,.06):vec3(.95,.93,.95),vec3(1.5,1.1,.8),pow(s,3.))*uL*mix(1.,.45,uN),cl*.65);vec3 sg=floor(v*170.);float sr=fract(sin(dot(sg,vec3(12.99,78.23,37.72)))*43758.55);k+=vec3(.9,.95,1.2)*uN*smoothstep(.9965,1.,sr)*(1.-cl)*smoothstep(.05,.3,y)*3.*(.6+.4*sin(uT*3.+sr*4e3));
        k+=uSunC*(pow(s,6.)*.35+pow(s,60.)*.9)+uDisc*smoothstep(.9975,.9988,s)*(1.-cl*.8);gl_FragColor=vec4(k,1.);
        #include <encodings_fragment>
      }` });
    const s = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), m); s.renderOrder = -2; s.frustumCulled = false; return s;
  }

  /* ---- procedurāli instancēta zāle: lauks aptinas ap spēlētāju, augstumu ņem no reljefa tekstūras ---- */
  function wrapGeo(base, n, size) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', base.attributes.position); if (base.index) g.setIndex(base.index);
    const o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = Math.random() * (i % 4 < 2 ? size : 1);
    g.setAttribute('off', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n; return g;
  }
  function makeGrass(n) {
    const v = []; for (let b = 0; b < 5; b++) { const a = b * 1.256 + .3, r = .1 + b * .045, x = Math.cos(a) * r, z = Math.sin(a) * r, w = .045, dx = -Math.sin(a) * w, dz = Math.cos(a) * w, h = .75 + (b % 3) * .2, lx = Math.cos(a) * .16, lz = Math.sin(a) * .16;
      const A = [x - dx, 0, z - dz], B = [x + dx, 0, z + dz], C1 = [x - dx * .75 + lx * .4, h * .55, z - dz * .75 + lz * .4], D1 = [x + dx * .75 + lx * .4, h * .55, z + dz * .75 + lz * .4], E = [x + lx * 1.6, h, z + lz * 1.6]; v.push(...A, ...B, ...C1, ...B, ...D1, ...C1, ...C1, ...D1, ...E); }
    const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 off;uniform float uT,uGT;uniform vec3 uP,uF,uSunD,uSunC,uL;uniform sampler2D uD;varying vec3 vC;varying float vZ;${MAPF}${SHF}
      void main(){vec2 c=mod(off.xy-uF.xz+32.,64.)-32.,w=c+uF.xz;vec4 g=mapAt(w);float n=texture2D(uD,w*.021).r,k=smoothstep(32.,24.,length(c))*smoothstep(${(WL + .1).toFixed(2)},${(WL + .5).toFixed(2)},g.a)*smoothstep(.36,.56,n+off.z*.14)*(.4+off.w*.55)*step(length(w),238.)*smoothstep(uGT,uGT*1.15,g.g/max(g.r,.001));
      float a=off.z*6.283,s=sin(a),o=cos(a);vec3 p=position;p.xz=mat2(o,s,-s,o)*p.xz;p*=k;float t=position.y;
      float wi=sin(uT*1.7+w.x*.35+w.y*.22)*.5+sin(uT*3.9+w.x*1.1)*.18;p.x+=wi*t*t*.28*k;p.z+=wi*t*t*.12*k;
      vec2 e=w-uP.xz;float r=length(e);p.xz+=e/(r+.01)*smoothstep(1.5,.2,r)*t*.6;p.y*=1.-smoothstep(1.3,.2,r)*.6;
      vec3 wp=vec3(w.x+p.x,g.a+p.y-.04,w.y+p.z);float L=lit(wp+uSunD*.35);vec3 V=normalize(wp-cameraPosition);float back=pow(max(0.,dot(V,uSunD)),4.);
      vec3 tip=mix(vec3(.55,.26,.06),vec3(.24,.30,.07),step(.55,off.w));vC=mix(g.rgb*.45,mix(g.rgb,tip,.7),t)*uL*(.42+L*(.85+back*1.5*t));
      vec4 mv=viewMatrix*vec4(wp,1.);vZ=-mv.z;gl_Position=k<.05?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
      fragmentShader: 'varying vec3 vC;varying float vZ;uniform vec3 uFog;void main(){gl_FragColor=vec4(mix(vC,uFog,smoothstep(38.,110.,vZ)),1.);}' });
    const g = new THREE.Mesh(wrapGeo(base, n, 64), m); g.frustumCulled = false; g.layers.set(1); return g;
  }
  function makeLeaves(n) {
    const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute([-.13, 0, 0, 0, .03, .08, .15, 0, 0, -.13, 0, 0, .15, 0, 0, 0, .03, -.08], 3));
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 off;uniform float uT;uniform vec3 uF,uL;varying vec3 vC;void main(){float s=.6+off.w*.7;vec2 c=off.xy+vec2(uT*1.3*s+sin(uT*s+off.z*9.),uT*.5+cos(uT*.8*s+off.w*9.));
      c=mod(c-uF.xz+24.,48.)-24.;float y=uF.y-2.+mod(off.z*15.-uT*s,15.);float a=uT*2.*s+off.z*30.,b=uT*1.4+off.w*30.;vec3 p=position*1.25;p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;p.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xz;
      vC=mix(vec3(.95,.35,.04),vec3(.75,.1,.03),off.w)*uL*(.6+.6*abs(sin(a)));gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(c.x+uF.x,y,c.y+uF.z),1.);}`, fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}' });
    const g = new THREE.Mesh(wrapGeo(base, n, 48), m); g.frustumCulled = false; g.layers.set(1); return g;
  }

  function makeFlies(n) {
    const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 off;uniform float uT;uniform vec3 uF;varying vec2 q;varying float b;${MAPF}void main(){q=position.xy;vec2 c=off.xy+vec2(sin(uT*.5+off.z*40.),cos(uT*.4+off.w*40.))*2.5;c=mod(c-uF.xz+22.,44.)-22.+uF.xz;float y=max(mapAt(c).a,${WL})+.5+off.z*2.6+sin(uT*.9+off.w*30.)*.4;
      b=pow(max(0.,sin(uT*(1.+off.w)+off.z*50.)),2.);vec4 v=viewMatrix*vec4(c.x,y,c.y,1.);v.xy+=position.xy*.13;gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying vec2 q;varying float b;uniform float uN;void main(){float d=max(0.,1.-length(q));gl_FragColor=vec4(vec3(1.6,2.4,.5)*pow(d,3.)*b*uN*6.,1.);}' });
    const g = new THREE.Mesh(wrapGeo(base, n, 44), m); g.frustumCulled = false; g.layers.set(1); return g;
  }

  /* ---- ūdens ar plakano atspīdumu ---- */
  const mir = new THREE.PerspectiveCamera(), texM = new THREE.Matrix4(); U.uTex = { value: texM }; U.uRef = { value: null }; U.uRon = { value: 0 };
  function makeWater() {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 w;varying vec4 r;varying float z;uniform mat4 uTex;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=uTex*p;vec4 v=viewMatrix*p;z=-v.z;gl_Position=projectionMatrix*v;}',
      fragmentShader: `varying vec3 w;varying vec4 r;varying float z;uniform sampler2D uD,uRef;uniform float uT,uRon,uW;uniform vec3 uP,uSunD,uSunC,uFog,uL,uWt;${MAPF}${SHF}
      void main(){float dp=${WL}-mapAt(w.xz).a;if(max(abs(w.x),abs(w.z))>188.)dp=4.;
        vec2 e=.02*vec2(1.,0.);vec2 p1=w.xz*.05+uT*.012,p2=w.zx*.11-uT*.017;float h=texture2D(uD,p1).r+texture2D(uD,p2).r*.6;
        vec2 n=vec2(h-texture2D(uD,p1+e.xy).r-texture2D(uD,p2+e.yx).r*.6,h-texture2D(uD,p1+e.yx).r-texture2D(uD,p2+e.xy).r*.6)*1.1;
        vec2 q=w.xz-uP.xz;float R=length(q);if(uP.y<${(WL + .1).toFixed(2)})n+=q/(R+.1)*sin(R*7.-uT*11.)*exp(-R*.9)*.35;
        vec3 N=normalize(vec3(n.x,1.,n.y)),V=normalize(cameraPosition-w);float f=.06+.94*pow(1.-max(0.,dot(V,N)),4.);
        vec3 sk=uFog;vec3 rf=uRon>.5?texture2D(uRef,clamp(r.xy/r.w+n*.13,.001,.999)).rgb:sk;
        vec3 body=uL*mix(vec3(.10,.075,.03),vec3(.02,.028,.03),smoothstep(0.,1.2,dp));float L=lit(w);
        vec3 c=mix(body,min(rf,vec3(4.)),clamp(f*1.15+.12,0.,1.));c+=uSunC*pow(max(0.,dot(reflect(-V,N),uSunD)),220.)*14.*L;
        float fo=smoothstep(.16,.02,dp+(h-.8)*.12);c=mix(c,uL*vec3(.75,.55,.38)*(.4+.6*L),fo*.5);float al=clamp(smoothstep(-.01,.1,dp)*(.55+smoothstep(.1,.9,dp)*.35+f),0.,1.);
        c*=uWt;
        if(uW>1.5){float n1=texture2D(uD,w.xz*.045+vec2(uT*.006,-uT*.004)).r,n2=texture2D(uD,w.zx*.12-uT*.008).g,v1=smoothstep(.16,.0,abs(n1-.5)+abs(n2-.5)*.4);c=mix(vec3(.22,.03,.01),vec3(1.9,.5,.06),clamp(n1*n1*1.1+v1*.8,0.,1.))+vec3(1.6,.9,.2)*smoothstep(.35,.0,dp)*.5;al=smoothstep(-.01,.06,dp);}
        else if(uW>.5){float n1=texture2D(uD,w.xz*.022+vec2(uT*.004,0.)).r*.6+texture2D(uD,w.zx*.06-uT*.005).g*.4;c=uL*mix(vec3(.62,.74,.95),vec3(1.05),smoothstep(.3,.62,n1))*(.75+.25*L);al=smoothstep(-.01,.25,dp)*.96;}
        gl_FragColor=vec4(mix(c,uFog,smoothstep(58.,150.,z)),al);}` });
    const g = new THREE.Mesh(new THREE.CircleGeometry(290, 48).rotateX(-Math.PI / 2), m); g.position.y = WL; g.layers.set(1); return g;
  }
  const pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), a1 = new V3(), a2 = new V3(), a3 = new V3(), rot = new THREE.Matrix4();
  function mirror(cam) {
    a1.setFromMatrixPosition(cam.matrixWorld); rot.extractRotation(cam.matrixWorld); a2.set(0, 0, -1).applyMatrix4(rot).add(a1); a3.set(0, 1, 0).applyMatrix4(rot);
    mir.position.set(a1.x, 2 * WL - a1.y, a1.z); mir.up.set(a3.x, -a3.y, a3.z); mir.lookAt(a2.x, 2 * WL - a2.y, a2.z); mir.far = cam.far; mir.updateMatrixWorld(); mir.matrixWorldInverse.copy(mir.matrixWorld).invert(); mir.projectionMatrix.copy(cam.projectionMatrix);
    texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(a3.set(0, 1, 0), a2.set(0, WL - .06, 0)).applyMatrix4(mir.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = mir.projectionMatrix.elements;
    qv.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
    const s = sky.position.clone(); sky.position.copy(mir.position); gl.setRenderTarget(T.ref); gl.clear(); gl.render(scene, mir); sky.position.copy(s);
  }

  /* ---- pēcapstrāde ---- */
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const pass = (u, f) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;\n' + f });
  const run = (m, t) => { quad.material = m; gl.setRenderTarget(t); gl.render(qs, qc); };
  const down = pass({ t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float th;vec3 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(20.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}return c;}
    void main(){gl_FragColor=vec4(s(vec2(0.))*.4+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.15,1.);}`);
  const upm = pass({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,v+o*px).rgb*.17;c+=texture2D(t,v+vec2(i==0?-2.:i==1?2.:0.,i==2?-2.:i==3?2.:0.)*px).rgb*.08;}gl_FragColor=vec4(texture2D(b,v).rgb+c,1.);}`);
  const vol = pass({ ...U, dT: { value: null }, inv: { value: new THREE.Matrix4() }, cp: { value: new V3() }, steps: { value: 14 }, pr: { value: new THREE.Vector4() } }, `uniform highp sampler2D dT;uniform mat4 inv;uniform vec3 cp,uSunD;uniform vec4 pr;float iz(vec2 u){return 1./pr.x-texture2D(dT,u).r*(1./pr.x-1./pr.y);}uniform float steps,uT;uniform sampler2D uD;${SHF}
    void main(){float d=texture2D(dT,v).r;vec4 w=inv*vec4(v*2.-1.,d*2.-1.,1.);vec3 e=w.xyz/w.w-cp;float L=length(e);vec3 r=e/L;L=min(L,58.);
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;for(float i=0.;i<18.;i++){if(i>=steps)break;vec3 p=cp+r*L*(i+j)/steps;float m=exp(-max(0.,p.y-(${WL}))*.13)*(.55+.9*texture2D(uD,p.xz*.03+vec2(uT*.01,p.y*.05)).r);s+=lit(p)*m;}
      float c=dot(r,uSunD),ph=.22+1.5*pow(max(0.,c*.5+.5),5.);float i0=iz(v),z=1./i0,o=0.;if(z<70.)for(int i=0;i<5;i++){float a=(float(i)+j)*1.2566,R=(.18+.17*float(i))/z;vec2 k=vec2(cos(a)*pr.z,sin(a)*pr.w)*R;float dz=((iz(v+k)+iz(v-k))*.5-i0)*z*z;o+=smoothstep(.015,.22,dz)*smoothstep(1.6,.5,dz);}
      gl_FragColor=vec4(s/steps*L*.0026*ph,1.-o*.2,0.,1.);}`);
  const comp = pass({ t: { value: null }, bl: { value: null }, vo: { value: null }, vp: { value: new THREE.Vector2() }, on: { value: new THREE.Vector2(1, 1) }, uSunC: { value: HAZE }, uE: { value: TONE }, hurt: { value: 0 } }, `uniform vec3 uE;uniform sampler2D t,bl,vo;uniform vec2 vp,on;uniform vec3 uSunC;uniform float hurt;
    void main(){vec3 c=min(texture2D(t,v).rgb,vec3(30.));if(on.y>.5){vec2 e=vec2(0.);for(int i=0;i<4;i++)e+=texture2D(vo,v+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*vp).rg*.25;float g=e.x;c*=mix(vec3(.30,.2,.3),vec3(1.),e.y);c=c*(1.-min(.35,g*.35))+uSunC*g;}if(on.x>.5)c+=texture2D(bl,v).rgb*.2;
      c*=uE;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));                      // ekspozīcija, ACES, gamma
      float l=dot(c,vec3(.3,.59,.11));c+=mix(vec3(.022,-.004,.045),vec3(0.),smoothstep(0.,.5,l));c*=mix(vec3(1.),vec3(1.05,1.,.9),smoothstep(.35,1.,l)); // plūmju ēnas, zelta gaišie toņi
      c=mix(vec3(l),c,1.16-hurt*.75);c=mix(c,c*c*(3.-2.*c),.22);vec2 q=v-.5;c*=1.-dot(q,q)*.36;c=mix(c,c*vec3(1.15,.75,.75),hurt);gl_FragColor=vec4(c,dot(c,vec3(.3,.59,.11)));}`);
  const fxaa = pass({ t: { value: null }, px: { value: new THREE.Vector2() }, uT: U.uT, uR: { value: 1 } }, `uniform sampler2D t;uniform vec2 px;uniform float uT,uR;float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}void main(){if(uR>.5){vec3 k=texture2D(t,v).rgb;float g=b2(gl_FragCoord.xy*.5)*.25+b2(gl_FragCoord.xy);k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,1.12);gl_FragColor=vec4(floor(k*44.+g*.8+.05)/44.,1.);return;}vec4 m=texture2D(t,v);float a=texture2D(t,v+px*vec2(-1.,-1.)).a,b=texture2D(t,v+px*vec2(1.,-1.)).a,c=texture2D(t,v+px*vec2(-1.,1.)).a,d=texture2D(t,v+px).a,lo=min(m.a,min(min(a,b),min(c,d))),hi=max(m.a,max(max(a,b),max(c,d)));
    vec3 o=m.rgb;if(hi-lo>.04){vec2 g=vec2(-(a+b)+c+d,a+c-b-d);g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*px;vec3 A=.5*(texture2D(t,v-g/6.).rgb+texture2D(t,v+g/6.).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float l=dot(B,vec3(.3,.59,.11));o=l<lo||l>hi?A:B;}
    o+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;gl_FragColor=vec4(o,1.);}`);
  const rt = (w, h, type = half, depth = false) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type, depthBuffer: depth, stencilBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const ms = (w, h) => { const m = new THREE.WebGLMultisampleRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: half, depthBuffer: true, stencilBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); m.samples = 4; return m; };
  let aa = false;
  function size(w, h) {
    W = w; Hh = h; for (const k in T) [].concat(T[k]).forEach(t => { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }); T = {};
    T.main = aa && gl.capabilities.isWebGL2 ? ms(w, h) : rt(w, h, half, true); T.main.depthTexture = new THREE.DepthTexture(w | 0, h | 0, THREE.UnsignedIntType); T.ldr = rt(w, h, THREE.UnsignedByteType);
    T.b = [2, 4, 8, 16, 32].map(k => rt(w / k, h / k)); T.u = [2, 4, 8, 16].map(k => rt(w / k, h / k)); T.vol = rt(w / (q > 1 ? 3 : 4), h / (q > 1 ? 3 : 4)); T.ref = rt(w / (q > 1 ? 2 : 3), h / (q > 1 ? 2 : 3), half, true);
  }
  function quality(v) { q = v; if (grass) grass.geometry.instanceCount = [900, 2000, 3400][q]; if (leaves) leaves.visible = q > 0 && U.uW.value === 0; if (sun) { const s = q > 1 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } } }

  function init(renderer, sc) {
    gl = renderer; scene = sc; if (!gl.extensions.get('EXT_color_buffer_float') && !gl.extensions.get('EXT_color_buffer_half_float')) half = THREE.UnsignedByteType;
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false;
    scene.fog = new THREE.Fog(FOG, 58, 150); scene.add(hemi = new THREE.HemisphereLight(lin('#ffd9c0'), lin('#5b3a5a'), .55));
    sun = new THREE.DirectionalLight(SUNC, 2.7); sun.castShadow = true; const c = sun.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 150; sun.shadow.bias = -.0007; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
    spot = new THREE.PointLight('#ff8a30', 0, 22, 2); scene.add(spot); sky = makeSky();
    const es = new THREE.Scene(); es.add(sky); const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(es, .03, .1, 600).texture; scene.add(sky);
  }
  const tinted = new Map(); // kartes nokrāsa pār pasaules debesīm
  function moods(w, m) { if (!m.tint) return MOODS[w]; if (tinted.has(m)) return tinted.get(m); const [a, k, b, j, s] = m.tint, A = lin(a), B = lin(b), S = lin(s), l = MOODS[w].map((q, i) => { const o = { ...q }, d = [1, .8, .4][i]; for (const n of ['fog', 'haze', 'b']) o[n] = q[n].clone().lerp(A.clone().multiplyScalar(d), k); o.c = q.c.clone().lerp(B.clone().multiplyScalar(d), j); o.hemi = q.hemi.clone().lerp(A.clone().lerp(new THREE.Color(1, 1, 1), .5), k * .6); o.sun = q.sun.clone().lerp(S, k * .7); return o; }); tinted.set(m, l); return l; }
  function terrain(geo, w = 0, m = {}) {
    MP = m; U.uW.value = w; U.uGT.value = m.leaves ? .55 : 1; U.uWt.value.set(...(m.water || [1, 1, 1])); TONE.set(...(m.tone || TONES[w])); MOOD = moods(w, m); moodAt = -1; if (scene && scene.fog) { scene.fog.near = 58 * (m.fog || 1); scene.fog.far = 150 * (m.fog || 1); }
    const p = geo.attributes.position, c = geo.attributes.color; for (let i = 0; i < N * N; i++) mapData.set([c.getX(i), c.getY(i), c.getZ(i), p.getY(i)], i * 4); map.needsUpdate = true;
    if (ground) { grass.visible = w === 0 || !!m.grass; leaves.visible = !!m.leaves && q > 0; return; }
    ground = new THREE.Mesh(geo, groundMat()); ground.receiveShadow = true; scene.add(ground, water = makeWater(), grass = makeGrass(11000), leaves = makeLeaves(130), flies = makeFlies(50)); quality(q); grass.visible = w === 0 || !!m.grass; leaves.visible = !!m.leaves && q > 0;
  }
  /* zīmes uz zemes: apļi, svītras, konusi un viļņi, kas precīzi seko reljefam (augstumu ņem no kartes tekstūras) */
  const DN = 56, dA = new Float32Array(DN * 4), dB = new Float32Array(DN * 4), dC = new Float32Array(DN * 4); let deco = null;
  function decals() {
    const b = new THREE.PlaneGeometry(2, 2, 18, 18).rotateX(-Math.PI / 2), g = new THREE.InstancedBufferGeometry(); g.setIndex(b.index); g.setAttribute('position', b.attributes.position);
    [['iA', dA], ['iB', dB], ['iC', dC]].forEach(([n, a]) => { const q = new THREE.InstancedBufferAttribute(a, 4); q.usage = THREE.DynamicDrawUsage; g.setAttribute(n, q); }); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader: `attribute vec4 iA,iB,iC;varying vec2 v;varying vec4 vC;varying vec3 vB;varying float vK,vS;${MAPF}
      void main(){v=position.xz;vC=iC;vB=iB.xyz;vK=iA.w;vS=iB.w;float s=sin(iA.z),c=cos(iA.z);vec2 q=v*iB.xy;q=vec2(q.x*c+q.y*s,q.y*c-q.x*s)+iA.xy;float y=max(mapAt(q).a,${WL})+.16;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,y,q.y,1.);gl_Position.z-=.0016*gl_Position.w;}`,
      fragmentShader: `varying vec2 v;varying vec4 vC;varying vec3 vB;varying float vK,vS;uniform float uT;void main(){float d=length(v),a=0.,k=vB.z;
      if(vK<.5){if(d>1.)discard;a=.2+.32*step(d,k)+.6*smoothstep(.9,.96,d)+.35*smoothstep(.05,.0,abs(d-k));}
      else if(vK<1.5){float e=max(abs(v.x),abs(v.y)),u=v.y*.5+.5;a=.2+.32*step(u,k)+.6*smoothstep(1.-.3*min(1.,1./vB.x),1.,abs(v.x))+.5*smoothstep(1.-.4/vB.y,1.,abs(v.y));}
      else if(vK<2.5){float h=abs(atan(v.x,v.y));if(d>1.||h>vS)discard;a=.2+.32*step(d,k)+.6*smoothstep(.93,.97,d)+.6*smoothstep(vS-.05/max(d,.1),vS,h);}
      else if(vK<3.5){float w=vS;if(d>1.||d<1.-w)discard;a=.95*smoothstep(1.-w,1.,d);}
      else{if(d>1.)discard;float n=sin(v.x*9.+uT*1.7)*sin(v.y*8.-uT*1.3)*.5+.5;a=(.42+.35*n)*smoothstep(1.,.86,d)+.5*smoothstep(.12,.0,abs(d-.93));}
      a=min(1.,a*1.35)*vC.a;gl_FragColor=vec4(vC.rgb*mix(.72,1.,smoothstep(.3,.9,a)),a);}` });
    deco = new THREE.Mesh(g, m); deco.frustumCulled = false; deco.renderOrder = 1; deco.layers.set(1); scene.add(deco);
  }
  // l: [veids, x, z, leņķis, platums, garums, gatavība 0..1, papildu, r, g, b, stiprums]
  function marks(l) { if (!deco) decals(); const n = Math.min(DN, l.length); for (let i = 0; i < n; i++) { const o = l[i], j = i * 4; dA[j] = o[1]; dA[j + 1] = o[2]; dA[j + 2] = o[3]; dA[j + 3] = o[0]; dB[j] = o[4]; dB[j + 1] = o[5]; dB[j + 2] = o[6]; dB[j + 3] = o[7]; dC[j] = o[8]; dC[j + 1] = o[9]; dC[j + 2] = o[10]; dC[j + 3] = o[11]; } const g = deco.geometry; g.instanceCount = n; deco.visible = n > 0; for (const k of ['iA', 'iB', 'iC']) g.attributes[k].needsUpdate = true; }
  const X = new V3().crossVectors(new V3(0, 1, 0), SUN).normalize(), Y = new V3().crossVectors(SUN, X), fo = new V3();
  // vai punkts var mest ēnu redzamajā ēnu laukumā
  const shade = (f, x, y, z) => { const a = x - f.x, b = y - f.y, c = z - f.z, d = a * SUN.x + b * SUN.y + c * SUN.z; return Math.abs(a * X.x + b * X.y + c * X.z) < 43 && Math.abs(a * Y.x + b * Y.y + c * Y.z) < 43 && d > -79 && d < 88; };
  // atspīdumu zīmē tikai uz Zemes un tikai tad, ja priekšā tiešām ir ūdens
  let was = false, pool = true; const wet = (cam, f) => { if (U.uW.value) return false; if (frame % 12 !== 1) return pool; const a = f.x - cam.position.x, b = f.z - cam.position.z, l = Math.hypot(a, b) || 1, u = a / l, v = b / l; for (let d = 0; d < 80; d += 5) for (let s = -d * 1.1 - 8; s <= d * 1.1 + 8; s += 5) { const i = Math.round((cam.position.x + u * d - v * s + SPAN / 2) / SPAN * (N - 1)), j = Math.round((cam.position.z + v * d + u * s + SPAN / 2) / SPAN * (N - 1)); if (i < 0 || j < 0 || i >= N || j >= N || mapData[(j * N + i) * 4 + 3] < WL) return pool = true; } return pool = false; };
  // f: skata centrs, p: varonis, fire: {x,y,z,i} spilgtākā uguns, hurt: 0..1
  function render(cam, t, f, p, fire, hurt) {
    frame++; gl.info.reset(); U.uT.value = t; U.uP.value.copy(p); U.uF.value.copy(f);
    const s = 68 / sun.shadow.mapSize.x, a = Math.round(f.dot(X) / s) * s, b = Math.round(f.dot(Y) / s) * s; fo.copy(X).multiplyScalar(a).addScaledVector(Y, b).addScaledVector(SUN, f.dot(SUN)); sun.target.position.copy(fo); sun.position.copy(fo).addScaledVector(SUN, 80);
    spot.intensity = fire ? fire.i : 0; if (fire) spot.position.set(fire.x, fire.y, fire.z);
    sky.position.copy(cam.position); cam.updateMatrixWorld(); gl.shadowMap.needsUpdate = true;
    const refl = q > 0 && T.ref && wet(cam, f); U.uRon.value = refl ? 1 : 0; if (refl && (frame % 2 || !was)) mirror(cam); was = refl; U.uRef.value = refl ? T.ref.texture : null;
    if (sun.shadow.map) { U.uSh.value = sun.shadow.map.texture; U.uShM.value = sun.shadow.matrix; U.uShOn.value = 1; } else U.uShOn.value = 0;
    gl.setRenderTarget(T.main); gl.clear(); gl.render(scene, cam);
    if (q > 0) { const u = vol.uniforms; u.dT.value = T.main.depthTexture; u.inv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); u.cp.value.copy(cam.position); u.pr.value.set(cam.near, cam.far, cam.projectionMatrix.elements[0] * .5, cam.projectionMatrix.elements[5] * .5); u.steps.value = q > 1 ? 16 : 9; run(vol, T.vol); }
    let src = T.main; T.b.forEach((o, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.th.value = i ? 0 : 1.15; run(down, o); src = o; });
    for (let i = 3; i >= 0; i--) { upm.uniforms.t.value = src.texture; upm.uniforms.b.value = T.b[i].texture; upm.uniforms.px.value.set(1 / src.width, 1 / src.height); run(upm, T.u[i]); src = T.u[i]; }
    const c = comp.uniforms; c.t.value = T.main.texture; c.bl.value = src.texture; c.vo.value = T.vol.texture; c.vp.value.set(1 / T.vol.width, 1 / T.vol.height); c.on.value.set(1, q > 0 ? 1 : 0); c.hurt.value = hurt; run(comp, T.ldr);
    fxaa.uniforms.t.value = T.ldr.texture; fxaa.uniforms.px.value.set(1 / T.ldr.width, 1 / T.ldr.height); run(fxaa, null);
  }
  return { marks, skin, puppet, deep, dark, retro: v => { fxaa.uniforms.uR.value = v ? 1 : 0; }, WL, lin, mood, get night() { return U.uN.value; }, pbr, init, terrain, size, quality, render, shade, get q() { return q; }, get msaa() { return aa; }, set msaa(v) { aa = !!v; }, info: () => gl.info };
})();
