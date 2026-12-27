// Makes dist/BogBrawl-Setup.exe (normal installer) and dist/BogBrawl.exe (one file, nothing to install).
import { packager } from '@electron/packager';
import builder from 'electron-builder';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
const { version } = JSON.parse(readFileSync('package.json')), only = process.argv[2], W = builder.Platform.WINDOWS, x64 = builder.Arch.x64;
const [dir] = await packager({ dir: '.', name: 'Bog Brawl', platform: 'win32', arch: 'x64', out: 'dist', overwrite: true, asar: true, prune: false, icon: 'icons/windows.ico', appVersion: version, win32metadata: { CompanyName: 'Bog Brawl', FileDescription: 'Bog Brawl', ProductName: 'Bog Brawl' }, ignore: p => p && !/^\/(package\.json|electron|www)(\/|$)/.test(p) });
// The game is only in English and does not use WebGPU, so these files are not needed.
for (const f of readdirSync(join(dir, 'locales'))) if (f !== 'en-US.pak') rmSync(join(dir, 'locales', f));
for (const f of ['dxcompiler.dll', 'dxil.dll']) rmSync(join(dir, f), { force: true });
const config = { appId: 'com.bogbrawl.game', productName: 'Bog Brawl', compression: 'maximum', directories: { output: 'dist' }, electronVersion: JSON.parse(readFileSync('node_modules/electron/package.json')).version, win: { icon: 'icons/windows.ico', signAndEditExecutable: false },
  portable: { artifactName: 'BogBrawl.exe', unpackDirName: 'BogBrawl' } };
if (only !== 'setup') await builder.build({ prepackaged: dir, targets: W.createTarget('portable', x64), publish: 'never', config });
// The installer is made with NSIS directly, so it can be built on Linux and Mac without Wine.
if (only !== 'portable') {
  const home = process.env.NSISDIR || findNsis();
  execFileSync(join(home, process.platform === 'win32' ? 'makensis.exe' : process.platform === 'darwin' ? 'mac/makensis' : 'linux/makensis'), ['-V2', `-DVERSION=${version}`, `-DDIR=${resolve(dir)}`, `-DOUT=${resolve('dist/BogBrawl-Setup.exe')}`, 'installer.nsi'], { stdio: 'inherit', env: { ...process.env, NSISDIR: home } });
}
function findNsis() { // electron-builder downloads NSIS to its cache when it makes the portable file above
  const c = process.env.ELECTRON_BUILDER_CACHE || join(homedir(), process.platform === 'win32' ? 'AppData/Local/electron-builder/Cache' : process.platform === 'darwin' ? 'Library/Caches/electron-builder' : '.cache/electron-builder');
  const f = existsSync(c) && readdirSync(c, { recursive: true }).find(f => /makensis\.exe$/.test(f) && !/Bin/.test(f)); if (!f) throw new Error('NSIS was not found. Run "node build-exe.mjs portable" once first, or set NSISDIR.'); return dirname(join(c, f));
}
