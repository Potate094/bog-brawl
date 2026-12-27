# <img src="icon.png" width="40" alt=""> Bog Brawl

An original 3D survival game for phones held sideways. Pick a hero, survive the monsters of Earth, Heaven and Hell, wake the Statue of Atlas, beat its boss and leave through the gate. Nine maps, nine big bosses with their own attacks, and online co-op for up to four players.

## Download and play

[<img src="media/get-android.png" width="300" alt="Download for Android">](https://github.com/Potate094/bog-brawl/raw/main/downloads/BogBrawl.apk) [<img src="media/get-windows.png" width="300" alt="Download for Windows">](https://github.com/Potate094/bog-brawl/raw/main/downloads/BogBrawl-Setup.exe)

**Android:** open `BogBrawl.apk` on your phone and tap Install. If the phone asks, allow your browser to install apps. Works on Android 8 and newer.

**Windows:** open `BogBrawl-Setup.exe`. The game gets a desktop icon and starts. If Windows shows a blue warning, click More info, then Run anyway: the file is not signed with a paid certificate.

**Updates:** from version 1.3.0 on, the game checks GitHub when it starts. If there is a newer version, it offers to download and install it. Android asks you to confirm. Your progress stays.

**Keys on a computer:** W A S D to run, mouse drag to look, Space to jump, Shift to slide, Esc to pause, F11 for full screen.

## All versions

| Version | Date | Android | Windows | New |
| --- | --- | --- | --- | --- |
| **1.4.1** | 2026-12-27 | [BogBrawl.apk](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.4.1/BogBrawl.apk) | [BogBrawl-Setup.exe](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.4.1/BogBrawl-Setup.exe) | All 19 heroes sculpted anew: faces, hair, beards, armor and cloth. New sculpted monsters and nine big bosses. Smoother movement: elbows, chest, wings and tails. Faster start and less memory |
| 1.4.0 | 2026-12-27 | [BogBrawl.apk](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.4.0/BogBrawl.apk) | [BogBrawl-Setup.exe](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.4.0/BogBrawl-Setup.exe) | A cave with its own boss on every map. A new map with clear signs, a big view and fog over places you have not explored. Smooth edges instead of pixels. More room between buildings, trees and rocks |
| 1.3.0 | 2026-12-27 | [BogBrawl.apk](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.3.0/BogBrawl.apk) | [BogBrawl-Setup.exe](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.3.0/BogBrawl-Setup.exe) | Monsters and bosses with smooth bodies and real shadows. Bigger maps, monsters come from every side. Ten minute stages, slower levels. The game offers its own updates |
| 1.2.0 | 2026-12-27 | [BogBrawl.apk](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.2.0/BogBrawl.apk) | [BogBrawl-Setup.exe](https://github.com/Potate094/bog-brawl/raw/main/downloads/1.2.0/BogBrawl-Setup.exe) | Co-op, big bosses, nine maps, 28 languages |

## Play together

Tap **Play together**, create a room and send the 6-character code to your friends. They tap **Join a room** and type it. Up to four players, on Android and Windows in any mix. Everyone needs the same game version.

The free public [PeerJS](https://peerjs.com) server only introduces the devices to each other. After that they connect directly, so players' devices can see each other's internet address: play with people you know. Some strict mobile or school networks block direct connections.

## Languages

Settings, Language. English and Latvian are complete, with their own storyteller voice and intro. The other 26 European languages cover the most important texts, use English for the rest, and play the English voice. Those translations were not checked by native speakers, so corrections are welcome in `lang`.

## Trailer

[![Trailer preview](media/preview.gif)](media/trailer.mp4)

**[Watch the trailer (48 s, with voice and music)](media/trailer.mp4)**

## Screenshots

| | |
|---|---|
| ![Main menu](media/menu.jpg) | ![Characters](media/heroes.jpg) |
| ![Worlds](media/worlds.jpg) | ![Earth](media/earth.jpg) |
| ![Heaven](media/heaven.jpg) | ![Hell](media/hell.jpg) |
| ![Boss](media/boss.jpg) | ![Boss fight with fast flyers](media/flyers.jpg) |
| ![Horde](media/horde.jpg) | ![Boss chest](media/chest.jpg) |

## Play

Open `index.html` in a browser. There is nothing to build or install. An internet connection is only needed for the fonts and for playing together.

Every map starts dark and opens up as you walk. Tap the small map (or press M) for the big one. Each map also hides one cave with its own boss.

The online leaderboard works only in the claude.ai version. Everywhere else your best run is saved on your own device.

## Apps

Everything for the Android, Windows and iPhone apps is in `apps`. It needs Node 24. Run `npm ci` there first.

| App | Command in `apps` | Result |
| --- | --- | --- |
| Android | `npm run android` | `android/app/build/outputs/apk/release/app-release.apk` |
| Windows | `npm run exe` | `dist/BogBrawl-Setup.exe` (installer) and `dist/BogBrawl.exe` (no install) |
| iPhone | `npm run ios`, then open `ios/App/App.xcodeproj` in Xcode on a Mac | Runs on your iPhone after you pick your Apple account under Signing |

The Apps workflow in the Actions tab builds and starts all three. The Android signing key is not in this repository: without `apps/signing.properties` the APK gets a test key and cannot update an app signed with the real one.

## Files

| File | What is inside |
| --- | --- |
| `index.html` | Page, windows and styles |
| `game.js` | Game rules, controls, menus |
| `data.js` | Heroes, weapons, books, items, monsters, story, quests |
| `models.js` | 3D models, all built in code |
| `skins.js` | Smooth monster and boss bodies, made from `tools/figures.mjs`, `tools/visage.mjs` and `models.js` with `node tools/skin.mjs` |
| `maps.js` | The nine maps: terrain, plants, landmarks |
| `bosses.js` | The nine bosses: jointed models and animations |
| `coop.js` | Connection for playing together |
| `i18n.js`, `lang` | Languages |
| `gfx.js` | Lighting, water, colours, effects |
| `audio.js` | Music and sounds, all made in code |
| `world0.jpg` to `world2.jpg` | Pictures for the world page |
| `icon.png`, `thumb.png` | Game icon and link picture |
| `downloads` | Ready game for Android and Windows, every version. `version.json` tells the apps about the newest one |
| `tools` | `skin.mjs` makes the bodies, `release.mjs` adds a new version and keeps the old ones |
| `voice` | The storyteller in the intro and the ending, made with ElevenLabs |
| `media` | Trailer and screenshots |
| `apps` | Android, Windows and iPhone apps |
| `peerjs.min.js` | [PeerJS](https://peerjs.com) 1.5.5, MIT licence |
| `three.min.js` | [three.js](https://threejs.org) r128, MIT licence |
