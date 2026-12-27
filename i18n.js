// Valodas: teksti kodā ir angliski, tulkojumi stāv mapē lang/. Kas nav iztulkots, paliek angliski.
const LANGS = [['en', 'English'], ['lv', 'Latviešu'], ['lt', 'Lietuvių'], ['et', 'Eesti'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['cs', 'Čeština'], ['sk', 'Slovenčina'], ['sl', 'Slovenščina'], ['hr', 'Hrvatski'], ['sr', 'Српски'], ['hu', 'Magyar'], ['ro', 'Română'], ['bg', 'Български'], ['el', 'Ελληνικά'], ['sv', 'Svenska'], ['da', 'Dansk'], ['nb', 'Norsk'], ['fi', 'Suomi'], ['is', 'Íslenska'], ['uk', 'Українська'], ['ru', 'Русский'], ['ca', 'Català']];
const LANG = {}; // lang/xx.js ieliek šeit savu vārdnīcu
const I18N = (() => {
  const NUM = /\d+(?:[.,:]\d+)*/g, own = Object.prototype.hasOwnProperty; let lang = 'en', D = null, pats = [], cache = new Map();
  const miss = new Set();
  // tieša atbilstība; skaitļi vārdnīcā ir #
  function direct(s) {
    if (own.call(D, s)) return D[s]; const n = [], k = s.replace(NUM, v => (n.push(v), '#')); if (n.length && own.call(D, k)) { let i = 0; return D[k].replace(/#/g, () => n[i++]); }
    return null;
  }
  function look(s, deep) {
    let r = direct(s), m; if (r !== null) return r; if (deep > 4) return null;
    if ((m = s.match(/^([+-]?[\d.,:]+%?x?) (.+)$/s)) && (r = look(m[2], deep + 1)) !== null) return m[1] + ' ' + r;               // +12% speed
    if ((m = s.match(/^(?:The|the) (.+)$/s)) && (r = look(m[1], deep + 1)) !== null) return r; if (/^[A-Z]\w+$/.test(s) && (r = direct('The ' + s)) !== null) return r; if (/^the /.test(s) && (r = direct('T' + s.slice(1))) !== null) return r;
    for (const [re, t] of pats) if (m = s.match(re)) { const a = {}, n = []; re.args.forEach((k, i) => k ? a[k] = m[i + 1] : n.push(m[i + 1])); let i = 0; return t.replace(/#|\{(\d)\}/g, (q, k) => k ? word(a[k], deep + 1) : n[i++]); }
    if ((m = s.match(/^(.+?)(\. | \(|, )(.+)$/s))) { const a = look(m[1], deep + 1), b = look(m[3], deep + 1); if (a !== null || b !== null) return (a === null ? m[1] : a) + m[2] + (b === null ? m[3] : b); }
    if ((m = s.match(/^(.+?)( x?[\d./: -]+| \([^)]*\)|[!:.,])$/s)) && (r = look(m[1], deep + 1)) !== null) return r + m[2];           // Earth 1, Refresh (2)
    if (/^[A-Z]/.test(s) && (r = direct(s[0].toLowerCase() + s.slice(1))) !== null) return r[0].toUpperCase() + r.slice(1);
    return null;
  }
  const word = (s, deep = 0) => { const r = look(s, deep); return r === null ? s : r; };
  function tr(s) {
    if (!D || typeof s !== 'string' || !/[A-Za-z]{2}/.test(s)) return s; let r = cache.get(s); if (r !== undefined) return r;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), v = look(m[2].replace(/\s+/g, ' '), 0); if (v === null) miss.add(m[2]); r = v === null ? s : m[1] + v + m[3]; if (cache.size > 3000) cache.clear(); cache.set(s, r); return r;
  }
  const ATTR = ['placeholder', 'aria-label', 'title'], skip = e => e && e.closest && e.closest('[translate="no"]');
  function text(n) { const v = n.nodeValue; if (n._t !== undefined && v === n._t) { const t = tr(n._s); if (t !== v) { n._t = t; n.nodeValue = t; } return; } if (skip(n.parentElement)) return; const t = tr(v); n._s = v; n._t = t; if (t !== v) n.nodeValue = t; }
  function walk(n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    for (const a of ATTR) if (n.hasAttribute(a)) { const q = n['_' + a] || (n['_' + a] = n.getAttribute(a)), t = tr(q); if (t !== n.getAttribute(a)) n.setAttribute(a, t); }
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  new MutationObserver(l => { if (!D) return; for (const m of l) if (m.type === 'characterData') text(m.target); else for (const n of m.addedNodes) walk(n); }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  const known = l => LANGS.some(q => q[0] === l), guess = () => { for (const l of navigator.languages || [navigator.language || 'en']) { let k = l.toLowerCase().split('-')[0]; if (k === 'no' || k === 'nn') k = 'nb'; if (known(k)) return k; } return 'en'; };
  function use(l) {
    lang = l; D = LANG[l] || null; cache.clear(); miss.clear(); pats = []; document.documentElement.lang = l;
    if (D) { // īsie vārdi: "Zeus" no "Zeus the Thunder God"
      for (const k in D) { const i = k.indexOf(' the '); if (i > 0 && /^[A-Z]\w+ the [A-Z]/.test(k) && !own.call(D, k.slice(0, i))) D[k.slice(0, i)] = D[k].split(',')[0]; }
      for (const k in D) if (k.includes('{')) { const args = [], re = new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/#|\{(\d)\}/g, (q, n) => (args.push(n), n ? '(.+?)' : '(\\d+(?:[.,:]\\d+)*)')) + '$', 's'); re.args = args; pats.push([re, D[k]]); }
      pats.sort((a, b) => b[0].source.length - a[0].source.length);
      if (['bg', 'uk', 'ru', 'sr', 'el'].includes(l)) document.documentElement.classList.add('cyr');
    } if (!['bg', 'uk', 'ru', 'sr', 'el'].includes(l)) document.documentElement.classList.remove('cyr');
    if (document.body) walk(document.body);
  }
  const load = l => new Promise(ok => { if (!known(l)) l = 'en'; const go = () => { use(l); ok(l); }; if (l === 'en' || LANG[l]) return go(); const s = document.createElement('script'); s.src = `lang/${l}.js`; s.onload = go; s.onerror = () => { use('en'); ok('en'); }; document.head.append(s); });
  return { tr, load, guess, miss, get lang() { return lang; } };
})();
const tr = I18N.tr;
