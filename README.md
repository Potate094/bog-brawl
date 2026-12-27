# Bog Brawl

An original 3D survival game for phones held sideways. Pick a hero, survive the monsters of Earth, Heaven and Hell, wake the Statue of Atlas, beat its boss and leave through the gate.

[![Trailer preview](media/preview.gif)](media/trailer.mp4)

**[Watch the trailer (48 s, with sound)](media/trailer.mp4)**

## Screenshots

| | |
|---|---|
| ![Main menu](media/menu.jpg) | ![Characters](media/heroes.jpg) |
| ![Worlds](media/worlds.jpg) | ![Earth](media/earth.jpg) |
| ![Heaven](media/heaven.jpg) | ![Hell](media/hell.jpg) |
| ![Boss](media/boss.jpg) | ![Boss fight with fast flyers](media/flyers.jpg) |
| ![Horde](media/horde.jpg) | ![Boss chest](media/chest.jpg) |

## Play

Open `index.html` in a browser. There is nothing to build or install. An internet connection is only needed for the fonts.

The online leaderboard works only in the claude.ai version. Everywhere else your best run is saved on your own device.

## Apps

Everything for the Android, Windows and iPhone apps is in `apps`. It needs Node 24. Run `npm ci` there first.

| App | Command in `apps` | Result |
| --- | --- | --- |
| Android | `npm run android` | `android/app/build/outputs/apk/release/app-release.apk` |
| Windows | `npm run exe` | `dist/BogBrawl.exe` |
| iPhone | `npm run ios`, then open `ios/App/App.xcodeproj` in Xcode on a Mac | Runs on your iPhone after you pick your Apple account under Signing |

The Apps workflow in the Actions tab builds and starts all three. The Android signing key is not in this repository: without `apps/signing.properties` the APK gets a test key and cannot update an app signed with the real one.

## Files

| File | What is inside |
| --- | --- |
| `index.html` | Page, windows and styles |
| `game.js` | Game rules, controls, menus |
| `data.js` | Heroes, weapons, books, items, monsters, story, quests |
| `models.js` | 3D models, all built in code |
| `gfx.js` | Lighting, water, colours, effects |
| `audio.js` | Music and sounds, all made in code |
| `world0.jpg` to `world2.jpg` | Pictures for the world page |
| `media` | Trailer and screenshots |
| `apps` | Android, Windows and iPhone apps |
| `three.min.js` | [three.js](https://threejs.org) r128, MIT licence |
