// Makes dist/BogBrawl.exe: one file, nothing to install.
import { packager } from '@electron/packager';
import builder from 'electron-builder';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('package.json'));
const [dir] = await packager({ dir: '.', name: 'Bog Brawl', platform: 'win32', arch: 'x64', out: 'dist', overwrite: true, asar: true, prune: false, icon: 'icons/windows.ico', appVersion: version, win32metadata: { CompanyName: 'Bog Brawl', FileDescription: 'Bog Brawl', ProductName: 'Bog Brawl' }, ignore: p => p && !/^\/(package\.json|electron|www)(\/|$)/.test(p) });
await builder.build({ prepackaged: dir, targets: builder.Platform.WINDOWS.createTarget('portable', builder.Arch.x64), publish: 'never', config: { appId: 'com.bogbrawl.game', productName: 'Bog Brawl', directories: { output: 'dist' }, electronVersion: JSON.parse(readFileSync('node_modules/electron/package.json')).version, win: { icon: 'icons/windows.ico', signAndEditExecutable: false }, portable: { artifactName: 'BogBrawl.exe', unpackDirName: 'BogBrawl' } } });
