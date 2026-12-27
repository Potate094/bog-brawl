// Copies the game into apps/www and makes it work without internet: local fonts, no browser full screen button.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), game = join(here, '..'), out = join(here, 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of ['game.js', 'data.js', 'models.js', 'skins.js', 'maps.js', 'bosses.js', 'gfx.js', 'audio.js', 'i18n.js', 'coop.js', 'three.min.js', 'peerjs.min.js', 'peerjs.LICENSE.txt', 'icon.png', 'world0.jpg', 'world1.jpg', 'world2.jpg']) cpSync(join(game, f), join(out, f));
cpSync(join(game, 'lang'), join(out, 'lang'), { recursive: true });
cpSync(join(game, 'voice'), join(out, 'voice'), { recursive: true });
cpSync(join(here, 'fonts'), join(out, 'fonts'), { recursive: true });

const page = readFileSync(join(game, 'index.html'), 'utf8'), link = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/;
if (!link.test(page)) throw new Error('The font link in index.html has changed. Update prepare.mjs.');
const name = process.argv[2] === 'ios' ? 'game.html' : 'index.html';
if (name === 'index.html') cpSync(join(here, 'update.js'), join(out, 'update.js'));
writeFileSync(join(out, name), page.replace('</body>', name === 'index.html' ? '<script src="update.js"></script></body>' : '</body>').replace(link, `<link rel="stylesheet" href="fonts/fonts.css">
<script>Object.defineProperty(document, 'fullscreenEnabled', { get: () => false });</script>`));
// iPhone: the game sits inside a frame that stays clear of the notch.
if (name === 'game.html') writeFileSync(join(out, 'index.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bog Brawl</title><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#0b0908}iframe{position:fixed;top:0;bottom:0;left:env(safe-area-inset-left);width:calc(100% - env(safe-area-inset-left) - env(safe-area-inset-right));height:100%;border:0}</style></head><body><iframe src="game.html" allow="autoplay"></iframe></body></html>`);
for (const [, f] of page.matchAll(/<script src="([^":]+)"/g)) if (!existsSync(join(out, f))) throw new Error(f + ' is missing in www. Update prepare.mjs.');
console.log('www is ready');
