// Puts a finished build into downloads/ as a new version and keeps every older one: node tools/release.mjs notes.json
// notes.json: {"en": ["..."], "lv": ["..."]}. Build the APK and the EXE first. The apps read downloads/version.json to find updates.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), version = JSON.parse(readFileSync(join(root, 'apps/package.json'))).version, notes = JSON.parse(readFileSync(process.argv[2]));
const raw = 'https://raw.githubusercontent.com/Potate094/bog-brawl/main/downloads/', dir = join(root, 'downloads', version); if (existsSync(dir)) throw new Error(`Version ${version} is already in downloads. Raise the version first.`);
const files = { android: ['apps/android/app/build/outputs/apk/release/app-release.apk', 'BogBrawl.apk'], windows: ['apps/dist/BogBrawl-Setup.exe', 'BogBrawl-Setup.exe'] }, out = { version, date: new Date().toISOString().slice(0, 10), notes };
for (const [, [from]] of Object.entries(files)) if (statSync(join(root, from)).size > 100 * 1024 * 1024) throw new Error(from + ' is over 100 MB, GitHub will not take it.');
mkdirSync(dir, { recursive: true });
for (const [k, [from, name]] of Object.entries(files)) { const b = readFileSync(join(root, from)); writeFileSync(join(dir, name), b); copyFileSync(join(dir, name), join(root, 'downloads', name)); out[k] = { url: `${raw}${version}/${name}`, size: b.length, sha256: createHash('sha256').update(b).digest('hex') }; }
writeFileSync(join(root, 'downloads/version.json'), JSON.stringify(out, null, 2) + '\n');
const p = join(root, 'README.md'), t = readFileSync(p, 'utf8'), head = '| Version | Date | Android | Windows | New |\n| --- | --- | --- | --- | --- |\n', link = n => `[${n}](https://github.com/Potate094/bog-brawl/raw/main/downloads/${version}/${n})`;
if (!t.includes(head)) throw new Error('The version table is missing in README.md.');
writeFileSync(p, t.replace(head, `${head}| **${version}** | ${out.date} | ${link('BogBrawl.apk')} | ${link('BogBrawl-Setup.exe')} | ${notes.en.join('. ')} |\n`)); console.log(version, 'is ready in downloads');
