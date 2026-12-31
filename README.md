# Kurds vs Zombies

A multiplayer base-building survival game set in Kurdistan. By day you build, trade and join clans. When night falls, it falls for every player at once, and the dead come down from the hills.

It is a 3D game that runs in the browser, in English and Central Kurdish (Sorani, right to left).

![A player's base by day](docs/home.jpg)

| | |
|---|---|
| ![Night attack](docs/night.jpg) | ![Raiding another player's base](docs/raid.jpg) |
| ![Player market](docs/market.jpg) | ![Two clan members in one rally](docs/rally.jpg) |
| ![Guest, register or log in](docs/title.jpg) | ![The game in Kurdish](docs/kurdish.jpg) |
| ![The shared map](docs/map.jpg) | ![Exploring your own base on foot](docs/explore.jpg) |
| ![Searching a ruined town](docs/town.jpg) | |

## What you can do

- **Play as a guest or register.** A guest can register later and keep the same base.
- **Build a base** with walls, towers and workshops, and give your people jobs.
- **Survive the night.** A full day lasts 30 minutes: 15 of light, 15 of dark. There are 19 zombie types and 3 bosses.
- **Share one map** of Duhok, Erbil and Sulaymaniyah with every other player.
- **Raid** zombie hordes and other players' real bases. A base that was raided gets an 8-hour shield.
- **Trade** on a market where players sell to each other.
- **Join a clan** with text chat, voice rooms and rallies, where 2 to 5 players fight the same battle together.
- **Free the quest roads**, 30 real towns on the way to the three cities.
- **Go out yourself.** Press Explore to leave your base on foot or by car, in first or third person. Search ruined towns, climb, hide, chop wood, mine rock, build a camp, and open air drops, or teleport to a city or town of your choice (ten seconds without being hit, then a random spot there). What you carry is yours only when you are home again.
- **Play with touch controls like a mobile shooter.** Move with the left thumb, look, aim and fire with the right, switch between first and third person with one button, and drag every button to the place and size you like. Keyboard and mouse work too.
- **Meet people who look like Kurdistan.** Villagers, fighters and heroes have their own faces and wear Kurdish clothes: shal u shapik, a wound sash, a jamana turban, long bright dresses.
- **Walk through the cities.** Erbil, Duhok and Sulaymaniyah have their own streets and colours, with a citadel, mosques, covered bazaars, office towers, hotels and schools. Go in, climb the stairs and look out from the roof. Zombies follow you up. The cities are drawn for the game and are not copies of real maps.
- **Meet the people of the computer castles.** Some attack when you come close, some only when you attack them, some gather, and some run away.
- **Meet other players outside.** Fight them, or let clan mates ride in your car and use its gun. New players cannot be hurt by other players for 24 hours.
- **Watch the computer castles.** They gather, grow, raid each other and may attack you.
- **Take the castle.** After 30 days, the strongest player in each city governs it.

## Status

The game is in development. The public server runs on Cloudflare: https://kurds-vs-zombies.kurds-vs-zombies.workers.dev

| Part | State |
|---|---|
| Web version and game server | Working, tested locally with two players |
| Android app (APK) | Builds and runs on an Android phone. Tested on one phone model so far |
| iPhone app (IPA) | Builds unsigned on GitHub. Installing it on an iPhone needs an Apple Developer account |
| Public server | Running, on Cloudflare |

Known limits:

- Battles run on the player's device. The server decides what can be attacked and caps rewards and losses, but this is not complete cheat protection.
- Voice goes directly between players and has no relay server, so it can fail on some mobile networks.
- There is no password reset by email. A secret code shown at the start opens the base if the password is lost.
- The map has room for 1,054 players, and an unused base is never removed yet.
- Leaving a raid halfway costs the attacker nothing.
- There is no way to report or block players yet.
- The Kurdish text still needs a review by a native speaker.

## Play it on your computer

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
git clone https://github.com/MrKanhan/kurds-vs-zombies.git
cd kurds-vs-zombies
npm install
npm start
```

Then open http://localhost:8787. On Windows you can double-click `PLAY.bat` instead of using the commands.

To play with others on the same Wi-Fi, open the second address that the window prints. Browsers only allow the microphone on `localhost` or HTTPS, so voice does not work through that address.

To see a night quickly, make the days 20 times faster: `SCALE=20 npm start` (in PowerShell: `$env:SCALE=20; npm start`).

## Apps for Android and iPhone

Every push builds the web version, the APK and the IPA on GitHub. Open [Actions](https://github.com/MrKanhan/kurds-vs-zombies/actions), pick the newest run and download them under **Artifacts** (you need to be signed in to GitHub).

**Android.** To build the APK yourself, install Android Studio and Java 21 to 24, then run `npm run apk`. The app is saved as `dist/kurds-vs-zombies.apk`. This is a test build; Google Play needs a build signed with your own key. Test builds from different computers are signed differently, so Android may ask you to uninstall the old app first. That erases a guest's login, so register before you update.

**iPhone.** Apple only lets signed apps run on an iPhone, and signing needs an Apple Developer account. On a Mac: `npm run build`, `npx cap sync ios`, `npx cap open ios`, then choose your team in Xcode. Without that, iPhone players can use the web version.

The app connects to the address in `app.json`. If that is empty, the app asks for one: start the game on your computer and type the address that the window prints for phones.

## How it works

- **Client:** JavaScript and three.js, built into one HTML page.
- **Server:** a Cloudflare Worker with one SQLite-backed Durable Object that holds the world. `npm start` runs the same code locally.
- **Shared rules:** the build copies the game rules from `src/` into the server. A tap runs at once on the player's device and again on the server, and the server's result wins.

| Path | Contents |
|---|---|
| `src/` | The game: rules, 3D scenes, screens, languages, textures, sounds |
| `src/net.js` | The online part of the client |
| `server/world.js` | Accounts, map, market, clans, raids, rallies, seasons |
| `server/worker.js` | The Cloudflare entry point |
| `build.mjs` | Writes `www/index.html` and `server/rules.gen.js` |
| `android/`, `ios/` | The app projects (Capacitor) |
| `src/walk*.js`, `src/wk_*.js`, `src/wr_*.js` | Explore mode. `wr_` files are rules that the phone and the server share |
| `server/wo_*.js` | Explore mode on the server |
| `tools/test*.mjs` | Server tests with simulated players |
| `GAME_SPEC.md` | The original design document. Its Unity plan was replaced by this web version |
| `game-data.json` | Numbers for buildings, units, items and prices |

Run the tests with `npm test`. Every new English text needs a line `English|Kurdish` in `src/ku.txt`.

## Before going live

- Put the server online with `npx wrangler login` and `npx wrangler deploy`, then set its address in `app.json` and rebuild the apps.
- Check that password hashing (`slow` in `server/world.js`) stays inside the CPU limit of the Cloudflare plan you use.
- Add a way to report and block players. The app stores ask for it.

## Credits and licences

- three.js: MIT.
- Fonts Lalezar, Rubik and Vazirmatn: SIL Open Font License 1.1.
- Sounds: CC0.
- Town positions: GeoNames, CC BY 4.0. Province outlines: Natural Earth.
- Map heights: Mapzen, and [the sources listed by Tilezen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Map colour: contains modified Copernicus Sentinel data 2022 to 2024.
- Helper programs: FastNoise Lite, meshoptimizer, JoltPhysics.js and recast-navigation-js (all MIT), Recast & Detour (zlib).
- Some explore mode ideas: Game prompt copied from 3dai.in: https://vi3w.in/guides/zombie-survival-game-ai-prompt
- Character bodies: made from the MakeHuman base mesh, CC0.
- Hero, zombie, weapon, item, castle and story pictures: AI-generated with Qwen-Image and FLUX.1-schnell (both Apache-2.0), 13 of them drawn again with SDXL Lightning and Juggernaut XL. Models, seeds and prompts are in [art/CREDITS.md](art/CREDITS.md).
- Faces, cloth, leaves, grass and flowers: AI-generated with Juggernaut XL, then cut and fitted by scripts in `tools/`.

Details are in [src/LICENSES.md](src/LICENSES.md).

No licence has been chosen for the game's own code and design, so all rights are reserved for now. The parts listed above keep their own licences.
