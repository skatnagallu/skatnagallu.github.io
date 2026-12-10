# Frodo's Journey — 3D Middle-earth Atlas

An interactive **Three.js / WebGL 3D relief reading companion** for *The Lord of the Rings*. Follow Frodo, Aragorn, Merry & Pippin, and Gandalf across all 62 chapters of Middle-earth — synced to Tolkien's *Appendix B (The Tale of Years)* — over hydraulic-eroded 3D terrain, pixel-exact forests and waterways, dynamic sunlight & shadows, and 55 clickable 3D landmarks with canonical lore cards.

## Features
- **True Hydraulic-Eroded 3D Relief (ME-DEM):** Built on the community Middle-earth DEM thin-plate-spline aligned onto a 5K cartographic parchment map (`dem_aligned.png`), with hydrological valley carving, road-pass leveling, and real-time `PCFSoftShadowMap` shadows across 4 Sun presets (`Golden`, `Morning`, `Noon`, `Dusk`).
- **Three Switchable Map Themes (`M`):**
  - **Hybrid (Default):** 5K GPU-native crisp ink labels & artwork blended over living Middle-earth biomes.
  - **Biomes:** Full lore-accurate biomes, 3,200 instanced 3D forest trees following exact Tolkien canopy silhouettes (`forest_mask.png`), continuous terrain-blended earthen dirt roads (`roads.js`), traced rivers & deltas (`rivers.js`), animated coastal surf waves, and 95+ zoom-tiered atlas labels with 3D terrain line-of-sight occlusion.
  - **Parchment:** Embossed raised-relief antique parchment.
- **55 Clickable 3D Landmarks, Ruins & Canonical Lore Cards (`towers.js`, `lore.js`):**
  - Click any 3D structure — including **Barad-dûr** (with the animated Eye of Sauron), **Mount Doom** (natural magma glow, embers & smoke), **Minas Tirith**, **Minas Morgul**, **The Black Gate**, **Orthanc**, **Doors of Durin** (Narvi & Celebrimbor's glowing Ithildin gate), **The Argonath**, **Helm's Deep**, **Edoras (Meduseld)**, **The Dead Marshes** (peat pools & corpse-candle wisps), **Ost-in-Edhil (City of Celebrimbor)**, **Tower Hills**, **Barrow-downs**, **Amon Hen & Amon Lhaw**, **Henneth Annûn**, **Cross-roads of the Fallen King**, **White Swan-Ships**, **Corsair Fleet**, stone bridges, and 30+ Hobbit/Elf/Human/Dwarf/Ruin settlements — for an unobstructed 3D camera showcase and a lore-accurate Tolkien card.
- **Book-Accurate 62-Chapter Timelines & Reincarnation:**
  - Characters appear only when introduced in the books (Frodo & Gandalf Ch 1, Merry & Pippin Ch 3, Aragorn Ch 9), Gandalf falls in Moria (Ch 18–21) and returns visually as **Gandalf the White** in Lothlórien (Ch 22+), with smart co-location clustering and static 3D path ribbons (`P` to toggle).
- **Clean Decluttered HUD:** Collapsible hover/pin top-right **Menu**, auto-hiding bottom-right **Active Focus** telemetry card, and a built-in **Path Curator** drawer with CSV/Excel sync and river tracing.

## Controls
- **Left-drag**: Pan across Middle-earth (or toggle `Drag: Orbit` / `O` for Mac trackpad 3D orbiting)
- **Right-drag** or **Shift + Left-drag**: Orbit & tilt 3D camera
- **Scroll / Pinch**: Zoom in & out
- **Click any 3D tower, gate, ruin, or settlement**: Smooth unobstructed 3D showcase + Lore Card (`Esc` to close)
- **`←` / `→`**: Previous / Next chapter
- **`M`**: Cycle map theme (`Hybrid` / `Biomes` / `Parchment`)
- **`P`**: Toggle character paths (`Off` by default)
- **`L`**: Cycle sun angle & dynamic shadows
- **`Space`**: Toggle 3D / 2D camera
- **`Q` / `E` & `W` / `S`**: Rotate & tilt camera
- **`R`**: Reset to continental overview
- **`1`–`4`**: Focus Frodo, Aragorn, Merry & Pippin, or Gandalf

## How to Run

Serve the project over a local web server (required for WebGL textures and ES modules — zero build step):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Acknowledgements & Sources
- **Map Image & Base Coordinates:** Sourced from [Yohann-Bethoule/MiddleEarthMap](https://github.com/yohann-bethoule/MiddleEarthMap).
- **Underlying Lore Inspiration:** Inspired by [LotrProject](http://lotrproject.com/) by Emil Johansson.
- **Hydraulic-Eroded Elevation Data (ME-DEM):** Sourced from the community ME-DEM initiative via [bburns/Arda](https://github.com/bburns/Arda) and thin-plate-spline aligned onto `map.webp` as `dem_aligned.png`.
- **3D Engine:** [Three.js](https://threejs.org/).
