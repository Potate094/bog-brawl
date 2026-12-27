// Downloads the new installer from the game's own GitHub page and checks it before it may run.
const { createWriteStream, createReadStream } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const { once } = require('node:events');
const HOME = 'https://raw.githubusercontent.com/Potate094/bog-brawl/', LIMIT = 400e6;

async function fetchUpdate(o, dir, step = () => {}, get) {
  const url = String(o && o.url), sum = String(o && o.sha256);
  if (!url.startsWith(HOME) || url.includes('..') || !url.endsWith('.exe') || !/^[0-9a-f]{64}$/.test(sum)) throw new Error('address');
  const r = await (get || require('electron').net.fetch)(url, { cache: 'no-store' }); if (!r.ok) throw new Error('status ' + r.status);
  const all = +r.headers.get('content-length') || 0, file = join(dir, `BogBrawl-Setup-${sum.slice(0, 12)}.exe`), out = createWriteStream(file); let got = 0, last = -1;
  for await (const b of r.body) { got += b.length; if (got > LIMIT) { out.destroy(); throw new Error('size'); } if (!out.write(b)) await once(out, 'drain'); const p = all ? Math.floor(got / all * 100) : 0; if (p !== last) step(last = p); }
  out.end(); await once(out, 'finish');
  const h = createHash('sha256'); for await (const b of createReadStream(file)) h.update(b); if (h.digest('hex') !== sum) throw new Error('checksum'); return file;
}
module.exports = { fetchUpdate };
