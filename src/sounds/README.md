# Sounds

All sounds are CC0 1.0 (public domain: free for commercial games, no credit needed). `build.mjs` puts them inside `index.html`, so the game also works offline. Every `.mp3` in this folder ships: delete what nothing uses. The names are used in `CUE` in `src/sound.js`; the walk plays them in space with `src/wk_snd.js`.

## First set

From the npm package game-sound-effects 0.2.6, which collects recordings by Kenney, OpenGameArt authors and Freesound authors.

## Second set, for the walk (December 2026)

From the free sound library "Game Sound Effects" (https://anvolworks.com/games). It gives all of them as CC0 1.0. Most are the same collections as the first set and keep the library's own file name:

- Kenney (kenney.nl): `footstep_*`, `impactMining_*`, `doorOpen_*`, `doorClose_*`, `creak*`, `handleSmallLeather*`, and `soft1` (impactSoft_heavy_000)
- OpenGameArt authors: `roar-*`, `breath-3`, `wood_chop-*`, `car_start-1`, `car_horn-1`, `car_crash-*`, `airplane-1`, `bird-*`, `rain-1`, `thunder-1`, `wind-*`, `heartbeat-1`, `dog-*`, `squish-*`, `eat-*`, `leaves-*`, `crow-1`, `dig-1`
- Freesound authors: `tire_skid-*`, `owl-*`, `casing-1`, `gasp-*`

Longer recordings from Freesound, by the number of the recording there (freesound.org/s/number). Where the library gave the title, it is written down; "2nd take" is the other version it offered for the same event:

| File | Number | Title |
|---|---|---|
| mgrowl1 | 449820 | Monster Growl |
| mgrowl2 | 481642 | growl, 2nd take |
| gmoan1 | 204965 | scary moan2 |
| gmoan2 | 399163 | moan, 2nd take |
| dscream1 | 178313 | Male Death Scream |
| dscream2 | 84351 | death scream, 2nd take |
| wscream1 | 261419 | WomanScream |
| wscream2 | 384213 | scream, 2nd take |
| grunt1 | 416838 | Grunt2 - Death Pain |
| grunt2 | 547193 | pain, 2nd take |
| dgrowl1 | 246227 | Medium Dog Growl |
| dgrowl2 | 266897 | dog growl, 2nd take |
| bone2 | 269025 | bone crack, 2nd take |
| bfall1 | 504626 | BODY FALL - V HVY - DIRT |
| bfall2 | 82027 | body fall, 2nd take |
| water1 | 265582 | Footsteps Water 01 |
| water2 | 531566 | steps in water, 2nd take |
| gravel2 | 117627 | steps on gravel, 2nd take |
| wbreak1 | 443293 | Wood Break |
| wbreak2 | 454860 | wood break, 2nd take |
| tree1 | 169127 | cutting tree |
| tree2 | 494071 | tree falling, 2nd take |
| metal1 | 406557 | hit - metallic - metal gate |
| metal2 | 478675 | metal hit, 2nd take |
| idle2 | 401552 | car idle, 2nd take |
| dist1 | 436871 | Distant Explosion |
| dist2 | 438693 | distant explosion, 2nd take |
| horror1 | 578360 | Dissonant Sting 3 |
| horror2 | 522567 | sting, 2nd take |

`rain-1`, `wind-4`, `gmoan1`, `airplane-1`, `casing-1`, `dscream2` and `dgrowl1` were cut shorter. The far crowd of the dead, the echo of the hills and the strings of fear are made by code while the game runs.
