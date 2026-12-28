# Kurds vs Zombies: build spec

Give an AI builder this file together with `index.html` (the playable demo), `game-data.json` (all numbers, roads and map outlines), `strings-ckb.json` (every text in Central Kurdish) and the `src/` folder. The demo shows how the game looks and feels. This file says what the real Android game must do.

## 1. The game in short

- Online base-building survival for Android phones, landscape only, 3D with an angled camera like Clash of Clans.
- One shared map of Kurdistan with three provinces: Duhok, Erbil, Sulaymaniyah.
- Each new player is dropped at a random free place, builds a shelter, survives every night, trades, and raids zombie hordes and other players.
- A season lasts one month. At the end, the most powerful player in each city takes that city's castle and governs it.
- Story: the serpent king Zuhak of the Newroz legend has returned and leads the dead. Fire is the one thing zombies fear.

## 2. What the demo has and what is still missing

| System | Demo | Real game |
|---|---|---|
| 3D world with textured surfaces, sky light and glow; camera pan, zoom and turn; 3D map from real heights and satellite color | Works | Reuse the textures, bodies and map files in `src/assets`, or export the models from the demo |
| Opening film: four story pictures, then a flight over an eroded land to the citadel, then the title | Works. README.md section 4 lists every graphics point and where it is in the code | Rebuild in the engine from `tools/terrain.py` and the shaders in `src/intro.js`, or play it as a video |
| Realistic pictures for heroes, zombies, guns, items and castles | In the game, from `art/` | Reuse `art/` at full size; redraw or extend with the prompts in `art/CREDITS.md` |
| Large world map: 3 cities, 44 extra towns, about 1,600 sample bases and hordes shown by zoom level, overview map with coordinates | Works with sample pins | The server places every player and horde; the client loads only the area in view |
| Base, build, move, upgrade, repair | Works | Save on the server |
| Day and night, waves, tap to shoot | Works, 8x speed by default | Same clock for everyone, 1x |
| Army: 8 gunmen, 5 war machines, 12 guns, 8 defenses | Works in raids and in night defense | Same rules, checked on the server |
| Raids on hordes and bases | Works on generated bases | Attack a server copy of a real player's base |
| Shop and player market | Works with sample offers | Real offers between players |
| People and jobs | Works | Same rules, on the server |
| Castles and governing | Preview button only | Real monthly ranking |
| Sound: zombies, guns, building, coins, nightfall, dawn, raids | Works, with a mute button | Reuse the files in `src/sounds` (CC0); add music |
| Quest roads: 30 towns, 3 bosses, rounds | Works | Same rules, checked on the server |
| Heroes, guardian eagle, gear, research, bag of 26 items | Works | Save on the server |
| Daily tasks, radar missions, zombie hunt, trucks that gather | Works | Reset on the server clock |
| Clans: create, join, donate, help, gifts, text chat | Works with sample clanmates | Real players |
| Clan voice rooms | Screens work with sample clanmates shown as captions. No sound travels between players. The microphone test only shows a level on your own device | Real voice, see 7e |
| Rallies of 2 to 5 players | Works with sample clanmates who bring a hero and a squad | Real players, see 7f |
| English and Central Kurdish (Sorani), right to left | Works | Add Kurmanji and Arabic |
| Being raided by others, accounts | Not in the demo | To build |

The demo keeps nothing after a page reload.

## 3. Time

Changed by the owner on 28 December 2026: 15 minutes of day and 15 of night (`DAYMIN` in `src/sim.js`). The clock times below still run from 0 to 24.

- One cycle is 24 minutes: 12 of day, 12 of night. The server clock drives it, so night falls for everyone at once.
- Dusk fades in during the last minute of day. Zombies spawn from 12:09 until about 20:39 on the cycle clock. Survivors burn at dawn.
- **Open design question:** 60 nights pass in each real day, so most happen while a player is offline. Suggested rule: offline bases fight one automatic night every 8-hours at reduced strength, and full nights happen only while the player is online.
- The demo raises "day" by one at each dawn. In the real game, season day means a real calendar day, and zombie difficulty follows the season day.

## 4. Resources

Coins buy buildings, guns, fighters and repairs. Scrap upgrades walls. Bullets are spent one per shot by towers, machine guns and the player. Food is eaten, 2 per person at each dawn. Medicine heals in battle, fuel sends trucks to gather, gun parts, steel and cloth build gear and research, and trade goods (kilims, honey, tea, pomegranates, walnuts, saffron, silver) are sold to other players. All 26 items are in `game-data.json`.

## 5. Base

- Grid of 30 x 30 tiles. One tile is one 3D unit. The first wall ring runs from tile 8 to 22.
- Upgrade cost: `cost * 1.3 * 1.55^level` coins. All walls together: `26 * wallCount * 1.5^level / 4` scrap.
- Health: `hp * (1 + 0.35 * (level - 1))`. Tower damage: `damage * (1 + 0.3 * (level - 1))`.
- No building may pass shelter hall level + 1. Top level is 8. Up to `hall level + 1` of each building, one hall and one fire.
- Wall looks: level 1 wood, 2-3 stone, 4-5 brick, 6+ steel.
- Repair cost: `damage share * cost * (1 + 0.25 * level) * 0.45`.
- Production per minute, before a 40% bonus per extra level: farm 13 per farmer, workshop 11 per scavenger, press 12 per bullet maker, bazaar stall 34 flat. Tap the bubble to collect.
- Special buildings: the fire halves zombie speed within 4.5 tiles (not Zuhak). The clinic saves half the fallen guards. Heavy defenses: the cannon hits hard, the mortar reaches far but cannot hit within 3 tiles, the flame tower burns a small circle, and the rocket battery fires six rockets, then reloads for 6 seconds. The power station keeps machine guns at full speed. Silos halve coin loss when the hall falls. The radio tower brings 3 people at dawn instead of 1.

## 6. Night

- Zombies per night: `16 + 2 * day`, level `ceil(day / 3)`, +13% health and damage per level. New types unlock as days pass. In the demo the last zombie of every night is Zuhak, so it can be seen; in the real game he comes only on night 30.
- A zombie walks to the nearest building. If a wall blocks it, it attacks the wall. Diggers pass under walls. Spitters attack from range. Screamers make zombies within 3 tiles 50% faster.
- The player taps a zombie to fire their equipped gun, or holds a finger down to keep firing. Each gun has its own bullets per tap, blast size and bullet cost.
- Guards (a job) fight every night. The player also picks soldiers and war machines in Army > Night defense. Machines park outside the gates by day. Anyone who dies on the wall is gone.
- If the hall falls, the player loses 20% of coins. Ruined buildings stay as rubble until repaired.

## 7. Raids

- Pick a unit and tap outside the wall to send one, or hold to pour them in. Units choose targets alone. 150 seconds.
- During the night, units set to defend home cannot join a raid.
- Stars at 33%, 66% and 100% destroyed. Burning the shelter hall also gives one star. Loot = target loot x share destroyed, plus 40% of that in scrap. Fallen fighters and machines are lost.
- Burning all nests in a horde kills the rest of its zombies.
- Real game rules to add: an 8-hour shield after being raided, no raids on players under 40% of your power, revenge raids, and saved replays.

## 7b. Army

- Gunmen: rifle fighter, shotgunner, machine gunner, sniper, wall breaker (rockets, 2.5x damage to walls), grenadier, flame fighter, medic (heals people within 3 tiles, not machines).
- War machines: gun truck and drone first, then armored carrier, rocket truck and battle tank. The carrier and drone need workshop level 2, the rocket truck and tank need level 3. Drones fly over walls. Tanks do 2.5x damage to walls.
- Guns: pistol, hunting rifle, submachine gun, shotgun, assault rifle, red dot carbine, sniper rifle, machine gun, grenade launcher, flamethrower, rocket launcher, minigun. Damage grows 25% a level. Upgrade cost: `price * 0.35 * 1.6^level`.
- All numbers are in `game-data.json`. They are first guesses and need play testing.

## 7c. Quest roads

- Each city has a road of 10 real towns that ends in the city. Duhok: Zakho, Batifa, Bamarni, Amedi, Akre, Bardarash, Shekhan, Zawita, Semel, Duhok. Erbil: Choman, Rawanduz, Soran, Mergasor, Harir, Shaqlawa, Koya, Qushtapa, Binaslawa, Erbil. Sulaymaniyah: Ranya, Qaladze, Dukan, Chamchamal, Kalar, Darbandikhan, Sayid Sadiq, Penjwen, Chwarta, Sulaymaniyah.
- One horde per stop. Horde size is `min(74, 12 + 5 * level)`. Health is multiplied by `1.25^(level - 1)` up to level 10, then by a further 20% of that for each level past 10. Damage follows at 75% of the increase. Zombies also grow 2.2% taller per level.
- Stop 5 has a giant Brute. Stop 10 has the road boss: Snow Ogre (Duhok), Stone Crusher (Erbil), Brood Queen (Sulaymaniyah).
- After stop 10, a new round opens on the same road with every level raised by 10.
- Battle rules: the player's outpost is on the left, zombies walk in from the right. Energy fills at 0.85 a second, up to 10. Each fighter costs energy. Heroes charge a skill that the player fires with a tap. Grenades, fire bottles, air strikes, medicine and torches are thrown from the bag.
- Stars: 1 for a win, 2 if the outpost keeps half its health, 3 if in addition no more than 40% of the placed fighters fell. Road chests open at 10, 20 and 30 stars. Fighters do not die for good on the road.
- Tested in the demo with the starting army on autoplay: stops 1 to 8 are won, stop 9 can go either way, stop 10 is lost alone, and a rally of 4 wins it most times. Autoplay throws no grenades, so a real player does better.
- Halabja is on the map but is not a battle stop, out of respect for 1988.

## 7d. Heroes, eagle, gear and research

- 8 heroes in 3 types: Fighter, Shooter, Rider. Two of one type in the team of 3 give extra strength, three give more. Level +14% and star +30% strength. Shards come from roads, chests and radio calls. A radio call gives every hero the same chance; keep it that way and show the odds in the game.
- The guardian eagle flies in every battle. It is fed with food and gains 22% per level.
- Gear (helmet, vest, boots, medal) and 9 research lines (war, economy, survival) use gun parts and trade goods. Effects are in `game-data.json`.

## 7e. Clan voice chat

- Every clan has fixed voice rooms (war room, night watch, tea house). A member taps once to join, can keep playing, sees who is speaking, and can mute, turn sound off or leave from a small bar on every screen.
- Do not write voice transport yourself. Two services fit a Unity game:
  - Unity Vivox. Free up to 5,000 players connected at the same time, then $2,000 per 5,000 (Unity pricing page, read 27 December 2026).
  - LiveKit. Its Unity SDK supports Android, and the server is open source, so you can host it yourself.
- Start with Vivox because there is no server to run. Room name: `clan:{clanId}:{room}`. The game server gives out short-lived join tokens only to members of that clan, and cancels them when a member leaves or is removed.
- Android: ask for `RECORD_AUDIO` only when the player first joins a room. To keep talking with the game in the background, declare a foreground service of type `microphone` and start it while the game is on screen.
- Google Play asks apps with user content for a way to report and block users inside the app, accepted terms before posting, and ongoing moderation. Build "report" and "block" on every chat message and every face in a voice room before release. Do not record voice unless players are told.

## 7f. Rallies

- 2 to 5 clan members attack one target together: a horde, a road stop, a boss or another player's base.
- Flow: the leader picks a target, the server opens a rally for 60 to 300 seconds, members join with a hero and a squad, and the server locks the armies and starts at zero or when the leader taps. Under 2 players it is cancelled and the squads go home.
- Each player controls their own squad and sees the others with name tags. The server runs the battle and sends state 10 times a second.
- The horde grows 12% per extra player, which makes a rally clearly easier than going alone. Everyone gets full loot from hordes. For player bases, split the stolen coins so that a rally cannot take more than one raid would.
- A base hit by a rally gets a 12-hour shield.

## 8. Market

- Up to 4 offers per player. The city governor's tax (0-25%) is taken from each sale and goes to the city treasury.
- Offers must be handled on the server in one transaction: take the item, take the coins, pay the seller, pay the tax. Keep a price floor and ceiling per item to stop cheating between accounts.

## 9. Power, season and castles

- Power adds building levels, guns, fighters, people and kills. The exact formula is `calcPower` in `src/ui.js`.
- Weeks: 1 land and build, 2 raids and trade, 3 food shortage and double raid pay, 4 castle race, night 30 Zuhak attacks. Weekly effects are written in the demo's book but not active yet.
- The top player of each city becomes governor: sets tax, spends the treasury, and turns three laws on or off (night curfew, city truce, zombie bounty). Rebels grow when tax is above 12%.
- After the season, players keep account level, guns and looks. Bases and the map reset.

## 10. Suggested build

- **Client:** Unity 3D (C#, URP), Android, landscape locked, touch targets of 48 dp, 60 fps on mid-range phones. Godot works too if a fully free engine is preferred.
- **Server:** one authoritative service with PostgreSQL for accounts, bases, market and rankings. The client sends actions, never results. Never trust coins, damage or loot from the phone.
- **Languages:** the demo has English and Central Kurdish. All 870 texts are in `strings-ckb.json`, keyed by the English text; `#` is a number and `{}` a name. A native speaker should read them once before release. In Unity use TextMeshPro with a right-to-left shaping plugin and the Vazirmatn font, mirror the layout, and show Eastern Arabic digits. Add Kurmanji and Arabic later.

## 11. Order of work for the AI

1. Offline base: grid, build, upgrade, save on device. Load every number from `game-data.json`.
2. Night fight: zombies, walls, towers, tap to shoot, dawn report.
3. Raids on generated hordes and bases.
4. Accounts and server saving. Then the shared map with random landing spots.
5. Player market. Then raids on real players with shields.
6. Quest roads, heroes, items and research (all offline rules, so they can also move to step 3).
7. Clans, text chat, then voice rooms, then rallies.
8. Season ranking, castles and governing.
9. Music, Kurmanji and Arabic, tutorial, report and block, Play Store release.

Each step should be playable before the next one starts. Example first prompt: "Read GAME_SPEC.md and game-data.json, open index.html to see the look, then build step 1 in Unity for Android. Do not start step 2."

## 12. Look

- Colors: panel teal `#2C8AA8` to `#0D3442` with a woven cloth grain, brass rim (light `#FFF7C9`, mid `#F9D262`, dark `#7A480B`), poppy red `#DC3227`, green `#4FB03A`, parchment `#FDEBC0`, ink `#0B1A20`. A kilim band sits under every panel title.
- Materials in the interface: panel title bars are carved planks, panels and pop-ups sit in cast brass frames, cards and rows are aged paper, buttons are glossy enamel with outlined lettering. All of it is in `src/skin.css`; the small wood, plaster and cloth textures are made at start from the 3D surface set, so the interface and the world share one material set.
- Picture plates show how strong a thing is: grey green, teal, purple, gold.
- Fonts: Lalezar for titles and buttons, Rubik for text, Vazirmatn for Kurdish text (Lalezar lacks some Sorani letters).
- Surfaces: ten seamless textures with normal maps (stone, plaster, wood, roof tile, cloth, leaf, grass, dirt, cobble, rock) in `src/assets/t_*.webp` and `n_*.webp`. One shader picks the texture from a surface number stored on each vertex, so the whole base is still a handful of draw calls.
- Light: a painted sky lights every scene (image-based light), the sun casts shadows, and a finishing pass adds soft glow on fire and lamps, film tone mapping, a light color grade and a vignette. Slow phones drop the finishing pass first, then resolution, then live shadows.
- People and zombies: nine sculpted bodies (man, bearded man, woman, civilian, four zombie builds and a big one) made from the CC0 MakeHuman base mesh, dressed and painted offline, about 3,000 triangles each, stored in `src/assets/figs.bin`. Hats, gear and guns are added by code in `src/models.js`. Joints bend smoothly (weights on each vertex) and knees bend when walking.
- Buildings, war machines, guns and items are built by code in `src/models.js`, and every icon is a picture taken of those models. Everything can be exported to GLB with three.js GLTFExporter for Unity or Godot.
- One draw call per unit type (instancing).
- Pictures: hero portraits, zombie cards, guns, items and the three castles are realistic pictures (Qwen-Image, Apache-2.0) kept at full size in `art/`. `pic()` in `src/scene.js` uses a picture when one exists and a 3D render otherwise. Menu icons, buildings and the base view are still renders of the game's models.
- Film finish on every view: bloom on bright things only, film tone curve, warm highlights over blue shadows, vignette, a touch of fringing at the edges and fine grain (`finish` and `mOut` in `src/scene.js`).

## 12b. What was learned from other games

- Clash of Kings: a creature raised at home that joins battles (here the guardian eagle), daily quests with chests, points for monster kills with a ranking (here the zombie hunt), clan attacks and the castle war.
- Dark War Survival: heroes in three types with a same-type bonus, shards, radar missions, a stage road beside the base game, a research lab, radio recruiting, and survivors with small gifts in the base.
- Names, art and numbers here are our own. Do not copy text, art or logos from those games.

## 13. Sound

The `CUE` table in `src/sound.js` lists each game event, its sound files, volume and shortest gap between plays. Crickets and the fire are loops that grow louder at night. All files are CC0, so they can ship in a paid game.

## 14. Map notes

- The 3D map is the real land: heights come from Mapzen/Tilezen terrain tiles and the color from Copernicus Sentinel-2 satellite pictures, cut to the Kurdistan Region and baked into `src/assets/map*.webp/png` (2048 px color, 512 px heights, water mask, province mask). Both sources are free to use with credit, see `src/LICENSES.md`.
- Map position: `x = (longitude - 42.2) * 202`, `y = (37.5 - latitude) * 250` in map units.
- Province outlines come from Natural Earth (public domain). Its data leaves Akre district out, so that part of Duhok province was added by hand and is approximate.
- Town positions come from GeoNames (CC BY 4.0), so credit GeoNames in the app. Goizha Castle and Duhok Castle are invented; the Erbil Citadel is real, drawn freely.

## 15. Checks run on this build (28 December 2026)

- Every screen opened in English and in Kurdish at 844 x 390: no missing translation and no script error.
- Played by touch from the opening: Skip, Play, landing on the map, a road battle to its result. The page made no network request.
- Low-memory phone mode: the plain opening, base, map and road all draw.
- Four nights simulated: the base survives each with losses, as before the picture and intro changes.
- Opening film looked at by screenshot along the flight (clouds, valley, lake, citadel), at 667 x 330 and rotated, in both languages, in the plain mode and in the recording mode.
- Not checked: a real phone, real frame rates, and the Kurdish wording by a native speaker.
