// Offers a new version when GitHub has one. Only in the Android and Windows apps, only in the main menu.
(() => {
  const INFO = 'https://raw.githubusercontent.com/Potate094/bog-brawl/main/downloads/version.json', cap = window.Capacitor, pc = window.bogUpdater;
  const U = pc || (cap && cap.isNativePlatform && cap.isNativePlatform() ? cap.Plugins && cap.Plugins.Updater || cap.registerPlugin && cap.registerPlugin('Updater') : null); if (!U) return;
  const nums = v => String(v).split('.').map(Number), newer = (a, b) => { const x = nums(a), y = nums(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  let seen = 0, skip = '', box = null, onStep = () => {};
  if (pc) pc.progress(p => onStep(p)); else U.addListener('progress', o => onStep(o.percent));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const css = el('style'); css.textContent = `#upd{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:#000a;padding:12px}#upd>div{width:min(430px,100%);max-height:100%;overflow:auto;background:#24282a;border:3px solid #14100e;outline:2px solid #ffc23344;padding:14px 18px 16px;text-align:center;color:#fff;font-size:17px;line-height:1.3}#upd h2{margin:0 0 6px;color:#ffc233;font-size:25px;line-height:1.15}#upd p{margin:6px 0}#upd ul{margin:8px 0;padding:0 0 0 18px;text-align:left;font-size:15px;color:#d8d2c4}#upd .row{display:flex;gap:10px;margin-top:12px}#upd .row .st{flex:1;white-space:normal}#upd .bar{height:14px;background:#14100e;margin:12px 0 4px}#upd .bar i{display:block;height:100%;width:0;background:#6fce4a}`; document.head.append(css);

  function show(v, d) {
    box = el('div'); box.id = 'upd'; box.setAttribute('role', 'dialog'); const c = el('div'), row = el('div', 'row'), msg = el('p', '', `Version ${v.version} is out. Download and install it now?`), no = el('button', 'st', 'Later'), yes = el('button', 'st green', 'Update'), bar = el('div', 'bar'), fill = el('i'), list = el('ul'); bar.append(fill); bar.hidden = true; bar.style.display = 'none';
    no.id = 'upd-no'; yes.id = 'upd-yes'; list.setAttribute('translate', 'no'); const N = v.notes || {}; for (const t of (N[I18N.lang] || N.en || []).slice(0, 5)) list.append(el('li', '', String(t).slice(0, 140)));
    row.append(no, yes); c.append(el('h2', '', 'A new version is ready'), msg, list, bar, row); box.append(c); document.body.append(box);
    no.onclick = () => { skip = v.version; box.remove(); box = null; };
    yes.onclick = async () => {
      yes.disabled = no.disabled = true; bar.style.display = ''; bar.hidden = false; fill.style.width = '0'; msg.textContent = 'Downloading the update'; onStep = p => { fill.style.width = p + '%'; };
      let bad = ''; try { bad = (await U.install({ url: d.url, sha256: d.sha256 })) || ''; } catch (e) { bad = e && e.message || 'download'; } if (typeof bad !== 'string') bad = '';
      yes.disabled = no.disabled = false; bar.style.display = 'none';
      msg.textContent = !bad ? 'Confirm the installation. Your progress stays safe.' : bad === 'permission' ? 'Allow this app to install updates, then tap Update again.' : 'The update could not be downloaded. Try again later.';
      if (!bad && pc) yes.disabled = no.disabled = true;
    };
  }
  async function check() {
    if (box || Date.now() - seen < 3600e3) return; seen = Date.now();
    try {
      const have = pc ? await pc.version() : (await U.version()).version, r = await fetch(INFO + '?' + Math.floor(seen / 60000), { cache: 'no-store' }); if (!r.ok) return;
      const v = await r.json(), d = v[pc ? 'windows' : 'android']; if (!/^\d+\.\d+\.\d+$/.test(v.version) || !d || !d.url || v.version === skip || !newer(v.version, have)) return;
      const t = setInterval(() => { if (!window.dumpis || dumpis.mode !== 'menu' || document.getElementById('load') || box) return; clearInterval(t); show(v, d); }, 700);
    } catch { seen = Date.now() - 3300e3; /* no internet: try again in five minutes */ }
  }
  check(); setInterval(check, 60e3);
})();
