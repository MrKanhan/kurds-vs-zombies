Three.js r160 (three.min.js): MIT.
Fonts in `fonts/`: Lalezar, Rubik and Vazirmatn, all SIL Open Font License 1.1. They may ship inside the game; do not sell the font files alone.
Sounds in `sounds/`: CC0.
Town positions: GeoNames, CC BY 4.0 (credit "GeoNames" in the app).
Province outlines: Natural Earth, public domain.
Map heights in `assets/maph.png`, `mapn.webp`, `mapoh.png`: Mapzen/Tilezen terrain tiles (AWS Open Data). Credit "Mapzen, and the sources listed at github.com/tilezen/joerd/blob/master/docs/attribution.md" in the app.
Map color in `assets/mapc.webp`, `mapo.webp`: made from Copernicus Sentinel-2 pictures. Credit "Contains modified Copernicus Sentinel data 2022 to 2024" in the app.
Bodies in `assets/figs.bin`: made from the MakeHuman / MPFB2 base mesh and shape targets, CC0.
Surface textures in `assets/t_*.webp` and `n_*.webp`: made for this project by code, no outside source.
Pictures in `art/` and their game copies in `assets/` (`st1` to `st4`, `ph_*`, `pl_*`, `pz_*`, `pc_*`, `g_*`, `it_*`): generated for this project with Qwen-Image and FLUX.1-schnell (both Apache-2.0); model, seed and prompt for each file are in `art/CREDITS.md`. No credit line is required; keeping CREDITS.md with the project is good practice.
Background cutting of the gun and item pictures: U2-Net weights (Apache-2.0) through rembg (MIT). Only the results ship, not the tools.
Opening film land, shadows, flight path and cloud noise in `assets/i_*` and `assets/intro.json`: made for this project by `tools/terrain.py` and `tools/cloudnoise.py`, no outside source.
Close-up surfaces of explore mode in `assets/w_*.webp` (colour) and `v_*.webp` (bumps, roughness): made for this project by code, `tools/wz_textures.py`. No picture model and no outside source.
Bag pictures `it_wood`, `it_stone`, `it_ore`, `it_fiber`, `it_waxe`, `it_wpick`, `it_wband`, `it_clothes`, `it_drop0` to `it_drop5`: made for this project by code, a small path tracer in `tools/wz_icons.html` (run with `tools/wz_icons.mjs`). No picture model and no outside source.
Shop signs and posters in towns: drawn in the game by `wk_tex.js` with the Vazirmatn font and pictures listed above. All shop names and posters are made up.
Helper programs in `lib/`: FastNoise Lite (MIT), meshoptimizer (MIT), JoltPhysics.js (MIT), recast-navigation-js (MIT) with Recast & Detour (zlib). The full notices are in `lib/LICENSES.txt`.
Drawn again on the owner's own computer, with no online service: `g_pistol`, `g_sniper`, `it_battery`, `it_fuel`, `it_hour`, `it_med`, `it_chest3`, `it_torch`, `it_molotov`, `pz_hound`, `pz_crawler`, `pc_duhok`, `pc_slemani`. Models: SDXL Lightning (CreativeML OpenRAIL++-M) and Juggernaut XL (CreativeML OpenRAIL-M). For these files this line replaces the entry in `art/CREDITS.md`.
Trees, grass, flowers and meadow in `assets/kt_*.webp`, cloth and faces in `assets/kb_*.webp` and `kw_*.webp`: made from pictures of the owner's own local image model, Juggernaut XL (CreativeML OpenRAIL-M), by `tools/kt_textures.py`, `tools/kb_faces.py` and `tools/kw_textures.py`. No online service. The faces are invented, not real people. The sculpted people and the horse in `assets/kb_men.*`: made for this project by `tools/kb_sculpt.mjs`.
Some ideas for explore mode came from a prompt by 3dai.in: Game prompt copied from 3dai.in: https://vi3w.in/guides/zombie-survival-game-ai-prompt
