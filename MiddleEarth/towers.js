import * as THREE from 'three';
import { mapToWorldXZ } from './terrain.js';

// Exact coordinates calibrated directly against map.webp and data.js
const TOWER_SPECS = {
    mountDoom:        { lat: 1772, lng: 3626 }, // Orodruin — exact volcano summit on map.webp
    baradDur:         { lat: 1786, lng: 3738 }, // Verified on mordor_crop.png
    orthanc:          { lat: 2217, lng: 2335 }, // Isengard
    minasTirith:      { lat: 1627, lng: 3279 }, // White City
    minasMorgul:      { lat: 1642, lng: 3425 }, // Verified on mordor_crop.png
    blackGate:        { lat: 1965, lng: 3402 }, // Morannon (exact pass notch!)
    doorsOfDurin:     { lat: 2810, lng: 2394 }, // West-Gate of Moria (made by Narvi & Celebrimbor!)
    weathertop:       { lat: 3198, lng: 1965 }, // Amon Sul
    deadMarshes:      { lat: 1995, lng: 3295 }, // Dead Marshes — stagnant pools, reeds & ghostly wisps
    argonath:         { lat: 2058, lng: 3032 }, // Pillars of the Kings above Nen Hithoel
    helmsDeep:        { lat: 2013, lng: 2423 }, // Hornburg & Deeping Wall
    edoras:           { lat: 1951, lng: 2589 }, // Meduseld — Golden Hall of Rohan
    brandywineBridge: { lat: 3137, lng: 1588 }, // Bridge of Stonebows on the Great East Road
    osgiliathBridge:  { lat: 1635, lng: 3328 }, // Great Bridge of Osgiliath across Anduin
    tharbadBridge:    { lat: 2722, lng: 1982 }, // Ruined stone crossing over Gwathlo
    elvenShips:       { lat: 3126, lng: 895  }, // White Swan-ships of Cirdan in the Gulf of Lune
    corsairShips:     { lat: 302,  lng: 2475 }, // Black-sailed Corsair fleet in the Haven of Umbar
    ostInEdhil:       { lat: 2742, lng: 2158 }, // City of Celebrimbor — Elven jewel-smith ruins of Eregion
    towerHills:       { lat: 3150, lng: 1200 }, // Emyn Beraid — Three White Towers (Elostirion)
    barrowDowns:      { lat: 3115, lng: 1735 }, // Tyrn Gorthad — Ancient burial mounds & standing stones
    amonHen:          { lat: 1986, lng: 3022 }, // Seat of Seeing overlooking Nen Hithoel & Rauros
    amonLhaw:         { lat: 1990, lng: 3082 }, // Hill of Hearing on the eastern shore of Nen Hithoel
    hennethAnnun:     { lat: 1748, lng: 3344 }, // Window on the West — hidden waterfall grotto of Faramir
    crossroadsKing:   { lat: 1645, lng: 3375 }  // Cross-roads of the Fallen King in Ithilien
};

/**
 * Generates a fiery, lidless Eye of Sauron canvas texture with a sharp black vertical slit pupil.
 */
function createEyeOfSauronTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Outer fiery coronal glow
    const outer = ctx.createRadialGradient(cx, cy, 10, cx, cy, 122);
    outer.addColorStop(0.0, 'rgba(255, 235, 130, 0.95)');
    outer.addColorStop(0.28, 'rgba(255, 120, 18, 0.88)');
    outer.addColorStop(0.55, 'rgba(215, 34, 6, 0.45)');
    outer.addColorStop(1.0, 'rgba(120, 0, 0, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    // Almond-shaped blazing iris
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 88, cy);
    ctx.quadraticCurveTo(cx, cy - 64, cx + 88, cy);
    ctx.quadraticCurveTo(cx, cy + 64, cx - 88, cy);
    ctx.closePath();
    const irisGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 82);
    irisGrad.addColorStop(0.0, '#fff7b2');
    irisGrad.addColorStop(0.35, '#ff9d1c');
    irisGrad.addColorStop(0.72, '#e62e08');
    irisGrad.addColorStop(1.0, 'rgba(90, 8, 0, 0.2)');
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Subtle fiery radial iris streaks
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 225, 110, 0.45)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 10);
        ctx.lineTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 56);
        ctx.stroke();
    }

    // Razor-sharp vertical black slit pupil
    ctx.beginPath();
    ctx.moveTo(cx, cy - 42);
    ctx.quadraticCurveTo(cx + 12, cy, cx, cy + 42);
    ctx.quadraticCurveTo(cx - 12, cy, cx, cy - 42);
    ctx.closePath();
    ctx.fillStyle = '#070201';
    ctx.fill();

    // Thin incandescent rim hugging the slit
    ctx.strokeStyle = 'rgba(255, 210, 80, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createHaloTexture(innerRgba, outerRgba) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, innerRgba);
    g.addColorStop(0.45, outerRgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * 0. MOUNT DOOM (ORODRUIN) — PURE MAGMA GLOW & RISING VOLCANIC SMOKE OVER NATURAL ME-DEM PEAK
 */
function buildMountDoom() {
    const group = new THREE.Group();

    // Glowing magma core shimmer nestled naturally at the DEM summit (no artificial geometry!)
    const magmaCore = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createHaloTexture('rgba(255, 225, 110, 0.95)', 'rgba(255, 78, 10, 0.55)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    magmaCore.position.set(0, 0.45, 0);
    magmaCore.scale.set(4.8, 4.0, 1);
    group.add(magmaCore);

    // Broader fiery crater glow halo
    const lavaGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createHaloTexture('rgba(255, 130, 28, 0.78)', 'rgba(210, 28, 0, 0.28)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    lavaGlow.position.set(0, 1.05, 0);
    lavaGlow.scale.set(9.4, 7.4, 1);
    group.add(lavaGlow);

    // Rising dark volcanic ash & smoke puffs drifting from the natural summit
    const smokeTex = createHaloTexture('rgba(34, 26, 26, 0.72)', 'rgba(20, 16, 16, 0.28)');
    const smokePuffs = [];
    for (let i = 0; i < 6; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
            map: smokeTex,
            transparent: true,
            opacity: 0.62,
            depthWrite: false
        }));
        sp.userData = { phase: i / 6, driftAngle: i * 1.1 };
        group.add(sp);
        smokePuffs.push(sp);
    }

    group.userData = { magmaCore, lavaGlow, smokePuffs };
    return group;
}

/**
 * 1. BARAD-DUR (THE DARK TOWER) WITH THE FIERY EYE OF SAURON
 */
function buildBaradDur() {
    const group = new THREE.Group();

    const obsidianMat = new THREE.MeshStandardMaterial({
        color: 0x161316,
        roughness: 0.72,
        metalness: 0.25,
        flatShading: true
    });
    const darkIronMat = new THREE.MeshStandardMaterial({
        color: 0x241c1f,
        roughness: 0.55,
        metalness: 0.42,
        flatShading: true
    });

    // Broad jagged fortress foundation
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.6, 3.2, 7), obsidianMat);
    base.position.y = 1.6;
    group.add(base);

    // Mid-level dark ramparts & buttress spires
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.25, 4.6, 6), obsidianMat);
    mid.position.y = 5.1;
    group.add(mid);

    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.48, 3.6, 4), darkIronMat);
        spike.position.set(Math.cos(a) * 2.1, 3.0, Math.sin(a) * 2.1);
        spike.rotation.z = -Math.cos(a) * 0.12;
        spike.rotation.x = Math.sin(a) * 0.12;
        group.add(spike);
    }

    // Tall slender upper dark tower shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.32, 6.2, 6), obsidianMat);
    shaft.position.y = 10.2;
    group.add(shaft);

    // Flared crown platform beneath the twin horns
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 0.85, 1.3, 6), darkIronMat);
    crown.position.y = 13.7;
    group.add(crown);

    // Iconic Twin Obsidian Horns framing the Eye of Sauron
    const leftHorn = new THREE.Mesh(new THREE.ConeGeometry(0.44, 4.2, 5), darkIronMat);
    leftHorn.position.set(-1.15, 16.0, 0);
    leftHorn.rotation.z = 0.22;
    group.add(leftHorn);

    const rightHorn = new THREE.Mesh(new THREE.ConeGeometry(0.44, 4.2, 5), darkIronMat);
    rightHorn.position.set(1.15, 16.0, 0);
    rightHorn.rotation.z = -0.22;
    group.add(rightHorn);

    // Fiery outer glow halo behind the Eye
    const glowMat = new THREE.SpriteMaterial({
        map: createHaloTexture('rgba(255, 160, 40, 0.9)', 'rgba(230, 40, 5, 0.38)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const eyeGlow = new THREE.Sprite(glowMat);
    eyeGlow.position.set(0, 16.1, 0);
    eyeGlow.scale.set(7.8, 7.8, 1);
    group.add(eyeGlow);

    // The Lidless Eye of Sauron (billboard sprite — watches the camera as you orbit!)
    const eyeMat = new THREE.SpriteMaterial({
        map: createEyeOfSauronTexture(),
        transparent: true,
        depthWrite: false
    });
    const eyeSprite = new THREE.Sprite(eyeMat);
    eyeSprite.position.set(0, 16.1, 0);
    eyeSprite.scale.set(4.6, 3.6, 1);
    group.add(eyeSprite);

    // Flickering warm crimson-orange point light at the summit
    const eyeLight = new THREE.PointLight(0xff5212, 24, 52, 1.5);
    eyeLight.position.set(0, 16.5, 0);
    group.add(eyeLight);

    group.userData = { eyeSprite, eyeGlow, eyeLight };
    return group;
}

/**
 * 2. ORTHANC (TOWER OF ISENGARD)
 */
function buildOrthanc() {
    const group = new THREE.Group();

    const blackGlassMat = new THREE.MeshStandardMaterial({
        color: 0x15171c,
        roughness: 0.34,
        metalness: 0.48,
        flatShading: true
    });
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x3b3835,
        roughness: 0.9,
        metalness: 0.05
    });

    // Ring of Isengard outer wall
    const ringWall = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 6, 24), wallMat);
    ringWall.rotation.x = Math.PI / 2;
    ringWall.position.y = 0.25;
    group.add(ringWall);

    // Sleek 4-sided obsidian monolith shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.25, 10.6, 4), blackGlassMat);
    shaft.rotation.y = Math.PI / 4;
    shaft.position.y = 5.3;
    group.add(shaft);

    // Four iconic razor-sharp vertical pinnacle prongs
    const prongOffsets = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]];
    for (const [px, pz] of prongOffsets) {
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.5, 4), blackGlassMat);
        prong.position.set(px, 11.4, pz);
        group.add(prong);
    }

    return group;
}

/**
 * 3. MINAS TIRITH (THE WHITE CITY & TOWER OF ECTHELION)
 */
function buildMinasTirith() {
    const group = new THREE.Group();

    const whiteMarbleMat = new THREE.MeshStandardMaterial({
        color: 0xebe6da,
        roughness: 0.65,
        metalness: 0.08,
        flatShading: true
    });
    const spireMat = new THREE.MeshStandardMaterial({
        color: 0xf7f4ec,
        emissive: 0x302b20,
        emissiveIntensity: 0.25,
        roughness: 0.42,
        metalness: 0.15
    });

    // Stepped concentric citadel tiers rising like a white crown
    const tiers = [
        { rTop: 2.8, rBot: 3.1, h: 1.0, y: 0.5 },
        { rTop: 2.3, rBot: 2.6, h: 1.0, y: 1.5 },
        { rTop: 1.85, rBot: 2.1, h: 1.0, y: 2.5 },
        { rTop: 1.4, rBot: 1.65, h: 1.0, y: 3.5 },
        { rTop: 0.95, rBot: 1.2, h: 1.0, y: 4.5 }
    ];
    for (const t of tiers) {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 10), whiteMarbleMat);
        mesh.position.y = t.y;
        group.add(mesh);
    }

    // Iconic prow of stone jutting eastward
    const prow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.55), whiteMarbleMat);
    prow.position.set(1.5, 2.2, 0);
    group.add(prow);

    // White Tower of Ecthelion at the citadel summit
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 4.4, 8), spireMat);
    tower.position.y = 7.1;
    group.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.4, 8), spireMat);
    roof.position.y = 9.95;
    group.add(roof);

    return group;
}

/**
 * 4. MINAS MORGUL (TOWER OF THE MOON — GHOSTLY GREEN GLOW)
 */
function buildMinasMorgul() {
    const group = new THREE.Group();

    const paleMat = new THREE.MeshStandardMaterial({
        color: 0x7b8f82,
        emissive: 0x164a2d,
        emissiveIntensity: 0.55,
        roughness: 0.72,
        flatShading: true
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 2.2, 8), paleMat);
    base.position.y = 1.1;
    group.add(base);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 5.4, 8), paleMat);
    spire.position.y = 4.6;
    group.add(spire);

    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.8, 8), paleMat);
    crown.position.y = 8.1;
    group.add(crown);

    const glowMat = new THREE.SpriteMaterial({
        map: createHaloTexture('rgba(130, 255, 175, 0.85)', 'rgba(30, 180, 95, 0.25)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const glow = new THREE.Sprite(glowMat);
    glow.position.set(0, 7.6, 0);
    glow.scale.set(4.8, 4.8, 1);
    group.add(glow);

    const greenLight = new THREE.PointLight(0x4dff9a, 9, 26, 1.7);
    greenLight.position.set(0, 7.8, 0);
    group.add(greenLight);

    group.userData = { glow, greenLight };
    return group;
}

/**
 * 5. THE BLACK GATE (MORANNON — TOWERS OF THE TEETH)
 */
function buildBlackGate() {
    const group = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({
        color: 0x1d1a1c,
        roughness: 0.78,
        metalness: 0.35,
        flatShading: true
    });

    // Twin watchtowers flanking the pass
    const tLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5.4, 6), ironMat);
    tLeft.position.set(-1.9, 2.7, 0);
    group.add(tLeft);

    const tRight = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5.4, 6), ironMat);
    tRight.position.set(1.9, 2.7, 0);
    group.add(tRight);

    // Fortified iron curtain gate spanning between them
    const gate = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 0.65), ironMat);
    gate.position.set(0, 1.5, 0);
    group.add(gate);

    group.rotation.y = 0.45; // Angled naturally across the northwest pass into Mordor
    return group;
}

/**
 * 7. DOORS OF DURIN (WEST-GATE OF MORIA — CRAFTED BY NARVI & CELEBRIMBOR)
 * Luminous Ithildin silver-blue archway with Star of Feanor, Crown of Durin, Hammer & Anvil,
 * flanked by the two ancient Holly trees of Eregion!
 */
function createDoorsOfDurinTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Dark blue-slate Moria cliff stone background
    ctx.fillStyle = '#1b2029';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#c8f0ff';
    ctx.fillStyle = '#ddf7ff';
    ctx.shadowColor = '#66c8ff';
    ctx.shadowBlur = 10;

    // Outer & inner Elven-Dwarven pointed arch frame
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(42, 240);
    ctx.lineTo(42, 118);
    ctx.arc(128, 118, 86, Math.PI, 0, false);
    ctx.lineTo(214, 240);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(56, 240);
    ctx.lineTo(56, 118);
    ctx.arc(128, 118, 72, Math.PI, 0, false);
    ctx.lineTo(200, 240);
    ctx.stroke();

    // Center seam of the twin doors
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(128, 46);
    ctx.lineTo(128, 240);
    ctx.stroke();

    // Two Elven Pillars / Trees of the High Elves flanking the doors
    ctx.lineWidth = 2.4;
    for (const px of [72, 184]) {
        ctx.beginPath();
        ctx.moveTo(px, 236);
        ctx.lineTo(px, 115);
        ctx.stroke();
        // Graceful curling branches at top of pillar
        ctx.beginPath();
        ctx.arc(px, 108, 10, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Star of the House of Feanor (Celebrimbor's 8-pointed star at center)
    ctx.save();
    ctx.translate(128, 148);
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 28 : 18;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crown of Durin & Seven Stars above the Star of Feanor
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(106, 102);
    ctx.lineTo(114, 88);
    ctx.lineTo(128, 96);
    ctx.lineTo(142, 88);
    ctx.lineTo(150, 102);
    ctx.closePath();
    ctx.stroke();

    for (let i = -3; i <= 3; i++) {
        const a = -Math.PI / 2 + i * 0.24;
        const sx = 128 + Math.cos(a) * 52;
        const sy = 114 + Math.sin(a) * 44;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
        ctx.fill();
    }

    // Narvi's Hammer & Anvil emblem beneath the Star
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(106, 206);
    ctx.lineTo(150, 206);
    ctx.lineTo(142, 218);
    ctx.lineTo(114, 218);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 186);
    ctx.lineTo(128, 204);
    ctx.moveTo(118, 188);
    ctx.lineTo(138, 188);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildDoorsOfDurin() {
    const group = new THREE.Group();

    const cliffMat = new THREE.MeshStandardMaterial({
        color: 0x353b46,
        roughness: 0.88,
        flatShading: true
    });

    // Dark carved cliff buttress framing the West-Gate
    const rockFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.8, 1.3), cliffMat);
    rockFrame.position.y = 1.9;
    group.add(rockFrame);

    // Top stone arch cap
    const archCap = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.35, 10, 1, false, 0, Math.PI), cliffMat);
    archCap.rotation.z = Math.PI / 2;
    archCap.rotation.y = Math.PI / 2;
    archCap.position.y = 3.6;
    group.add(archCap);

    // Glowing Ithildin Doors of Durin face (facing west toward Eriador & the Gate-stream!)
    const doorTex = createDoorsOfDurinTexture();
    const doorMat = new THREE.MeshStandardMaterial({
        map: doorTex,
        emissiveMap: doorTex,
        emissive: new THREE.Color(0x9ce2ff),
        emissiveIntensity: 1.35,
        roughness: 0.45,
        metalness: 0.2
    });
    const doorFace = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.5), doorMat);
    doorFace.position.set(0, 1.85, 0.70);
    group.add(doorFace);

    // Back-side mirror so it stays recognizable from any 3D orbit angle
    const doorBack = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.5), doorMat);
    doorBack.rotation.y = Math.PI;
    doorBack.position.set(0, 1.85, -0.70);
    group.add(doorBack);

    // Two iconic ancient Holly trees of Eregion guarding the West-Gate!
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.9 });
    const hollyMat = new THREE.MeshStandardMaterial({ color: 0x2f6b47, roughness: 0.85, flatShading: true });
    for (const side of [-2.45, 2.45]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.2, 6), trunkMat);
        trunk.position.set(side, 0.6, 0.65);
        group.add(trunk);

        const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), hollyMat);
        canopy.position.set(side, 1.75, 0.65);
        canopy.scale.set(0.95, 1.25, 0.95);
        group.add(canopy);
    }

    // Soft moonlit Ithildin glow halo & point light
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createHaloTexture('rgba(180, 238, 255, 0.85)', 'rgba(70, 165, 245, 0.25)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    }));
    glow.position.set(0, 2.6, 0.8);
    glow.scale.set(5.2, 5.2, 1);
    group.add(glow);

    const ithildinLight = new THREE.PointLight(0x88dcff, 9, 22, 1.7);
    ithildinLight.position.set(0, 2.6, 1.6);
    group.add(ithildinLight);

    // Face west-southwest toward Eregion and the Sirannon (Gate-stream)
    group.rotation.y = -Math.PI * 0.42;
    group.userData = { doorMat, glow, ithildinLight };
    return group;
}

/**
 * 6. WEATHERTOP (AMON SUL RUINED WATCHTOWER)
 */
function buildWeathertop() {
    const group = new THREE.Group();
    const ruinMat = new THREE.MeshStandardMaterial({
        color: 0x8f887b,
        roughness: 0.92,
        flatShading: true
    });

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 1.5, 10, 1, true), ruinMat);
    ring.position.y = 0.75;
    group.add(ring);

    // Broken stone pillars
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.8 + (i % 2) * 0.6, 0.32), ruinMat);
        pillar.position.set(Math.cos(a) * 1.1, 1.1, Math.sin(a) * 1.1);
        group.add(pillar);
    }

    return group;
}

/**
 * 7. THE DEAD MARSHES — STAGNANT PEAT POOLS, REEDS & GHOSTLY CORPSE-CANDLE WISPS
 */
function buildDeadMarshes() {
    const group = new THREE.Group();

    const poolMat = new THREE.MeshStandardMaterial({
        color: 0x1d4d4a,
        emissive: 0x0b2624,
        emissiveIntensity: 0.45,
        roughness: 0.16,
        metalness: 0.18
    });
    const rimMat = new THREE.MeshStandardMaterial({
        color: 0x3b4e38,
        roughness: 0.92,
        flatShading: true
    });
    const reedMat = new THREE.MeshStandardMaterial({
        color: 0x4b5c34,
        roughness: 0.88,
        flatShading: true
    });

    // Cluster of organic shallow marsh pools across the fen (roughly 12x7 world units)
    const pools = [
        { x: 0.0,  z: 0.0,  rx: 2.8, rz: 1.7, rot: 0.2 },
        { x: -3.2, z: 0.9,  rx: 2.1, rz: 1.3, rot: -0.3 },
        { x: 3.1,  z: -0.8, rx: 2.3, rz: 1.4, rot: 0.4 },
        { x: 1.6,  z: 1.9,  rx: 1.8, rz: 1.1, rot: -0.15 },
        { x: -1.8, z: -1.7, rx: 1.9, rz: 1.1, rot: 0.25 }
    ];

    for (const p of pools) {
        // Subtle boggy peat bank rim
        const rim = new THREE.Mesh(new THREE.CircleGeometry(1.0, 14), rimMat);
        rim.rotation.x = -Math.PI / 2;
        rim.rotation.z = p.rot;
        rim.scale.set(p.rx * 1.18, p.rz * 1.18, 1);
        rim.position.set(p.x, 0.20, p.z);
        rim.userData.noShadowCast = true;
        group.add(rim);

        // Reflective dark-emerald water surface
        const water = new THREE.Mesh(new THREE.CircleGeometry(1.0, 14), poolMat);
        water.rotation.x = -Math.PI / 2;
        water.rotation.z = p.rot;
        water.scale.set(p.rx, p.rz, 1);
        water.position.set(p.x, 0.26, p.z);
        water.userData.noShadowCast = true;
        group.add(water);
    }

    // Small dark marsh reed tufts along the pool edges
    const reedGeo = new THREE.ConeGeometry(0.11, 0.95, 4);
    const reedSpots = [
        [-2.3, 0.2], [-1.2, 1.3], [1.4, -1.1], [2.8, 0.6],
        [-3.9, 1.4], [0.4, -1.5], [3.8, -1.5], [-0.8, 1.9],
        [2.2, 2.3], [-2.5, -1.3], [0.9, 1.2], [-1.6, -0.4]
    ];
    for (let i = 0; i < reedSpots.length; i++) {
        const [rx, rz] = reedSpots[i];
        for (let b = 0; b < 3; b++) {
            const blade = new THREE.Mesh(reedGeo, reedMat);
            const ang = b * 2.1 + i;
            blade.position.set(rx + Math.cos(ang) * 0.18, 0.58, rz + Math.sin(ang) * 0.18);
            blade.rotation.set((b - 1) * 0.18, ang, (b % 2 ? 0.16 : -0.16));
            group.add(blade);
        }
    }

    // Ghostly pale-emerald "corpse-candle" wisps hovering over the pools
    const wispTex = createHaloTexture('rgba(200, 255, 224, 0.92)', 'rgba(56, 214, 156, 0.34)');
    const wisps = [];
    const wispCoords = [
        { x: -0.4, z: 0.2,  phase: 0.0, speed: 1.6 },
        { x: -3.0, z: 0.8,  phase: 1.4, speed: 1.9 },
        { x: 2.9,  z: -0.7, phase: 2.7, speed: 1.4 },
        { x: 1.5,  z: 1.8,  phase: 4.1, speed: 2.1 },
        { x: -1.7, z: -1.5, phase: 5.2, speed: 1.7 }
    ];
    for (const w of wispCoords) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
            map: wispTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        }));
        sp.position.set(w.x, 0.9, w.z);
        sp.scale.set(1.5, 1.5, 1);
        sp.userData = w;
        group.add(sp);
        wisps.push(sp);
    }

    group.userData = { wisps };
    return group;
}

/**
 * 8. THE ARGONATH (PILLARS OF THE KINGS — ISILDUR & ANARION FLANKING THE ANDUIN)
 */
function buildArgonath() {
    const group = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
        color: 0xc8c3b8,
        roughness: 0.80,
        flatShading: true
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
        color: 0x8e897f,
        roughness: 0.88,
        flatShading: true
    });

    for (const side of [-1, 1]) {
        const king = new THREE.Group();
        // Steep stone river-plinth
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.4, 1.15), darkStoneMat);
        plinth.position.y = 0.7;
        king.add(plinth);

        // Tall cloaked figure
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 3.2, 6), stoneMat);
        body.position.y = 2.8;
        king.add(body);

        // Broad shoulders & stern head + high Numenorean crown
        const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.55), stoneMat);
        shoulders.position.y = 4.35;
        king.add(shoulders);

        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.55, 6), stoneMat);
        head.position.y = 4.82;
        king.add(head);

        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 6), stoneMat);
        crown.position.y = 5.32;
        king.add(crown);

        // Outstretched left warning arm raised northward up the Anduin!
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.05), stoneMat);
        arm.position.set(-0.32 * side, 4.35, -0.62);
        arm.rotation.x = 0.22;
        king.add(arm);

        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.14), stoneMat);
        hand.position.set(-0.32 * side, 4.52, -1.12);
        king.add(hand);

        // Great axe held at the opposite side
        const axeShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 5), darkStoneMat);
        axeShaft.position.set(0.46 * side, 3.65, -0.18);
        king.add(axeShaft);

        king.position.set(side * 1.45, 0, 0);
        group.add(king);
    }

    return group;
}

/**
 * 9. HELM'S DEEP (THE HORNBURG & CURVED DEEPING WALL)
 */
function buildHelmsDeep() {
    const group = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x9e9c96, roughness: 0.85, flatShading: true });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x676560, roughness: 0.90, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xe8c058,
        emissive: 0x7c5308,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.6
    });

    // Curved Deeping Wall spanning the cleft (3 angled low-poly segments)
    const segs = [
        { x: -1.1, z: 0.22, rot: -0.25 },
        { x: 0.0,  z: 0.0,  rot: 0.0 },
        { x: 1.1,  z: 0.22, rot: 0.25 }
    ];
    for (const s of segs) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 0.48), wallMat);
        w.position.set(s.x, 0.68, s.z);
        w.rotation.y = s.rot;
        group.add(w);
    }

    // Tall Hornburg Keep on the western rock spur
    const keepBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.98, 2.2, 7), darkMat);
    keepBase.position.set(-1.35, 1.1, 0.35);
    group.add(keepBase);

    const hornTower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 2.6, 7), wallMat);
    hornTower.position.set(-1.35, 3.2, 0.35);
    group.add(hornTower);

    // Golden Horn of Helm parapet finial
    const hornCrown = new THREE.Mesh(new THREE.ConeGeometry(0.50, 0.72, 7), goldMat);
    hornCrown.position.set(-1.35, 4.78, 0.35);
    group.add(hornCrown);

    // Causeway ramp approaching the fortress gate
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 1.65), darkMat);
    ramp.position.set(-0.55, 0.26, -0.78);
    ramp.rotation.y = 0.22;
    group.add(ramp);

    return group;
}

/**
 * 10. EDORAS (MEDUSELD — THE GOLDEN HALL OF ROHAN ATOP ITS GREEN HILLOCK)
 */
function buildEdoras() {
    const group = new THREE.Group();
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x7a8c50, roughness: 0.92, flatShading: true });
    const palisadeMat = new THREE.MeshStandardMaterial({ color: 0x6f5336, roughness: 0.88, flatShading: true });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xc29e68, roughness: 0.82, flatShading: true });
    const goldenRoofMat = new THREE.MeshStandardMaterial({
        color: 0xeec44d,
        emissive: 0x875c08,
        emissiveIntensity: 0.38,
        roughness: 0.38,
        metalness: 0.48,
        flatShading: true
    });

    // Stepped green hillock
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.45, 1.25, 10), hillMat);
    hill.position.y = 0.62;
    group.add(hill);

    // Timber palisade ring around the hill
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.98, 0.48, 10, 1, true), palisadeMat);
    ring.position.y = 0.98;
    group.add(ring);

    // Meduseld Great Hall body & gleaming golden pitched roof
    const hall = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.05), wallMat);
    hall.position.y = 1.68;
    group.add(hall);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.38, 1.02, 4), goldenRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1.0, 0.78);
    roof.position.y = 2.60;
    group.add(roof);

    // Two smaller flanking halls on the terrace
    const sideHall = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.62), wallMat);
    sideHall.position.set(1.15, 1.48, 0.58);
    sideHall.rotation.y = -0.35;
    group.add(sideHall);

    return group;
}

/**
 * 11. MINIATURE STONE RIVER BRIDGES (BRANDYWINE, OSGILIATH, THARBAD)
 */
function buildStoneBridge(rotY = 0, ruined = false) {
    const group = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
        color: ruined ? 0x888176 : 0xb8b0a0,
        roughness: 0.88,
        flatShading: true
    });

    // Deck span (split in center if ruined like Tharbad/Osgiliath!)
    if (ruined) {
        for (const side of [-0.72, 0.72]) {
            const span = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.56), stoneMat);
            span.position.set(side, 0.48, 0);
            group.add(span);
        }
    } else {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 0.58), stoneMat);
        deck.position.y = 0.50;
        group.add(deck);
        for (const pz of [-0.26, 0.26]) {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.08), stoneMat);
            wall.position.set(0, 0.68, pz);
            group.add(wall);
        }
    }

    // Three stone piers rooted in the river bed
    for (const px of [-0.95, 0, 0.95]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.58, 0.68), stoneMat);
        pier.position.set(px, 0.24, 0);
        group.add(pier);
    }

    group.rotation.y = rotY;
    return group;
}

/**
 * 12. WHITE SWAN-SHIPS OF THE GREY HAVENS & CORSAIR GALLEYS OF UMBAR
 */
function buildShipFleet(isCorsair = false) {
    const group = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
        color: isCorsair ? 0x2a1f1c : 0xeae5d9,
        roughness: 0.65,
        flatShading: true
    });
    const sailMat = new THREE.MeshStandardMaterial({
        color: isCorsair ? 0x2e1214 : 0xfbf8f0,
        emissive: isCorsair ? 0x3b090c : 0x5c5340,
        emissiveIntensity: isCorsair ? 0.30 : 0.22,
        roughness: 0.72,
        side: THREE.DoubleSide
    });
    const trimMat = new THREE.MeshStandardMaterial({
        color: isCorsair ? 0x992020 : 0xdcb858,
        roughness: 0.45,
        metalness: 0.35
    });

    const ships = [];
    const offsets = isCorsair
        ? [{ x: 0, z: 0, rot: -0.45, s: 1.05, ph: 0 }, { x: -3.4, z: 1.2, rot: -0.25, s: 0.88, ph: 2.1 }]
        : [{ x: 0, z: 0, rot: 0.12, s: 1.08, ph: 0 }, { x: -4.2, z: -0.6, rot: 0.05, s: 0.86, ph: 1.8 }];

    for (const cfg of offsets) {
        const ship = new THREE.Group();

        // Sleek tapered hull
        const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, 0.68), hullMat);
        hull.position.y = 0.24;
        ship.add(hull);

        // Curved prow (swan neck for Elves, sharp ram for Corsairs)
        const prow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 5), trimMat);
        prow.position.set(-1.25, 0.56, 0);
        prow.rotation.z = isCorsair ? 0.75 : 0.42;
        ship.add(prow);

        // Tall mast & billowing sail
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 5), trimMat);
        mast.position.y = 1.28;
        ship.add(mast);

        const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.45), sailMat);
        sail.position.set(0.05, 1.38, 0.12);
        sail.rotation.y = Math.PI / 2;
        ship.add(sail);

        ship.position.set(cfg.x, 0.12, cfg.z);
        ship.rotation.y = cfg.rot;
        ship.scale.setScalar(cfg.s);
        ship.userData = { baseY: 0.12, phase: cfg.ph, baseRotZ: 0 };
        group.add(ship);
        ships.push(ship);
    }

    group.userData = { ships };
    return group;
}

/**
 * 13. OST-IN-EDHIL (CITY OF CELEBRIMBOR — SHATTERED ELVEN JEWEL-SMITH RUINS)
 */
function buildOstInEdhil() {
    const group = new THREE.Group();
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.72, flatShading: true });
    const mossyMat = new THREE.MeshStandardMaterial({ color: 0x989c8a, roughness: 0.88, flatShading: true });
    const mithrilMat = new THREE.MeshStandardMaterial({
        color: 0xbadcff,
        emissive: 0x4b8fd6,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.55
    });

    // Weathered circular marble terrace of the Gwaith-i-Mirdain
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.32, 10), mossyMat);
    base.position.y = 0.16;
    group.add(base);

    // Standing & broken fluted Elven columns
    const cols = [
        { x: -0.95, z: -0.55, h: 2.35, tilt: 0.02 },
        { x: 0.95,  z: -0.55, h: 2.35, tilt: -0.02 },
        { x: -1.10, z: 0.65,  h: 1.45, tilt: 0.14 },
        { x: 1.05,  z: 0.72,  h: 1.10, tilt: -0.22 },
        { x: 0.0,   z: 1.15,  h: 0.75, tilt: 0.35 }
    ];
    for (const c of cols) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, c.h, 7), marbleMat);
        col.position.set(c.x, 0.28 + c.h * 0.5, c.z);
        col.rotation.z = c.tilt;
        group.add(col);
    }

    // Broken lintel arch spanning the two tallest rear columns
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 0.32), marbleMat);
    lintel.position.set(0, 2.66, -0.55);
    lintel.rotation.z = -0.04;
    group.add(lintel);

    // Fallen column fragment on the ground
    const fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.35, 7), mossyMat);
    fallen.position.set(-0.25, 0.42, 0.42);
    fallen.rotation.set(0.15, 0.6, Math.PI / 2);
    group.add(fallen);

    // Subtle pale-mithril forge hearth crystal remembering Celebrimbor's craft
    const forge = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), mithrilMat);
    forge.position.set(0, 0.62, -0.05);
    group.add(forge);

    return group;
}

/**
 * 14. TOWER HILLS (EMYN BERAID — THREE WHITE TOWERS OF ELOSTIRION)
 */
function buildTowerHills() {
    const group = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.52, flatShading: true });
    const silverMat = new THREE.MeshStandardMaterial({
        color: 0xdcecff,
        emissive: 0x6ea6e8,
        emissiveIntensity: 0.65,
        roughness: 0.28,
        metalness: 0.45
    });

    const towers = [
        { x: 0.0,   z: 0.0,   r: 0.38, h: 4.4 }, // Elostirion (tallest, held the Elendil-stone)
        { x: -1.15, z: 0.42,  r: 0.30, h: 3.1 },
        { x: 1.05,  z: -0.35, r: 0.30, h: 3.3 }
    ];
    for (const t of towers) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.72, t.r, t.h, 8), whiteMat);
        shaft.position.set(t.x, t.h * 0.5, t.z);
        group.add(shaft);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.84, 1.15, 8), whiteMat);
        spire.position.set(t.x, t.h + 0.55, t.z);
        group.add(spire);
    }

    // West-looking palantir starlight gleam atop Elostirion
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), silverMat);
    star.position.set(0, 5.55, 0);
    group.add(star);

    return group;
}

/**
 * 15. BARROW-DOWNS (TYRN GORTHAD — ANCIENT BURIAL MOUNDS & STANDING STONES)
 */
function buildBarrowDowns() {
    const group = new THREE.Group();
    const moundMat = new THREE.MeshStandardMaterial({ color: 0x5c7344, roughness: 0.92, flatShading: true });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7e8386, roughness: 0.88, flatShading: true });

    const mounds = [
        { x: 0.0,   z: 0.0,   r: 1.35, h: 0.72 },
        { x: -1.65, z: 0.85,  r: 1.05, h: 0.55 },
        { x: 1.55,  z: -0.75, r: 1.10, h: 0.58 }
    ];
    for (const m of mounds) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(m.r, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), moundMat);
        dome.scale.set(1.0, m.h / m.r, 0.85);
        dome.position.set(m.x, 0.05, m.z);
        group.add(dome);

        // Tall ancient standing stone crowning each barrow
        const mono = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.16), stoneMat);
        mono.position.set(m.x + 0.12, m.h + 0.45, m.z);
        mono.rotation.set(0.08, 0.4, -0.10);
        group.add(mono);
    }

    return group;
}

/**
 * 16. AMON HEN & AMON LHAW (RUINED STONE WATCH-SEATS ABOVE NEN HITHOEL)
 */
function buildWatchSeat() {
    const group = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xaba598, roughness: 0.88, flatShading: true });

    // Circular flagged platform
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.55, 8), stoneMat);
    plat.position.y = 0.28;
    group.add(plat);

    // High carved stone throne seat
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.55), stoneMat);
    seatBase.position.y = 0.80;
    group.add(seatBase);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.18), stoneMat);
    seatBack.position.set(0, 1.38, -0.20);
    group.add(seatBack);

    // Four weathered broken surround pillars
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.55;
        const h = 1.05 + (i % 2) * 0.65;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, h, 6), stoneMat);
        p.position.set(Math.cos(a) * 0.92, 0.52 + h * 0.5, Math.sin(a) * 0.92);
        group.add(p);
    }

    return group;
}

/**
 * 17. HENNETH ANNUN (WINDOW ON THE WEST — HIDDEN WATERFALL GROTTO)
 */
function buildHennethAnnun() {
    const group = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c6852, roughness: 0.92, flatShading: true });
    const waterMat = new THREE.MeshStandardMaterial({
        color: 0x9ce2ff,
        emissive: 0x2c7ea8,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.82,
        roughness: 0.18,
        side: THREE.DoubleSide
    });

    // Mossy cliff overhang
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 1.25), rockMat);
    cliff.position.set(0, 1.1, -0.35);
    group.add(cliff);

    // Shimmering waterfall curtain cascading into the Forbidden Pool
    const falls = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.1), waterMat);
    falls.position.set(0, 1.08, 0.32);
    falls.rotation.x = -0.10;
    group.add(falls);

    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12), waterMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.18, 0.85);
    pool.userData.noShadowCast = true;
    group.add(pool);

    return group;
}

/**
 * 18. CROSS-ROADS OF THE FALLEN KING (ITHILIEN CROWNED STATUE)
 */
function buildCrossroadsKing() {
    const group = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xa49f94, roughness: 0.88, flatShading: true });
    const flowerGold = new THREE.MeshStandardMaterial({
        color: 0xf6d55c,
        emissive: 0x8f6b0c,
        emissiveIntensity: 0.55,
        roughness: 0.5
    });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.55, 1.05), stoneMat);
    plinth.position.y = 0.28;
    group.add(plinth);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.55, 0.52), stoneMat);
    torso.position.y = 1.30;
    group.add(torso);

    // Fallen crowned head resting beside the pedestal with golden sunlit blossoms
    const fallenHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
    fallenHead.position.set(0.68, 0.26, 0.45);
    group.add(fallenHead);

    const flowerCrown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 6, 12), flowerGold);
    flowerCrown.rotation.x = Math.PI / 2;
    flowerCrown.position.set(0.68, 0.42, 0.45);
    group.add(flowerCrown);

    return group;
}

/**
 * 19. GENERIC ANCIENT DUNEDAIN STONE RUINS (ANNUMINAS, FORNOST, THARBAD, LOND DAER, OSGILIATH)
 */
function buildAncientRuins() {
    const group = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9b968a, roughness: 0.90, flatShading: true });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x6c795b, roughness: 0.94, flatShading: true });

    // Low crumbling masonry base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.22, 0.28, 8), mossMat);
    base.position.y = 0.14;
    group.add(base);

    // Broken partial tower shell & leaning wall fragments
    const wall1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.45, 0.28), stoneMat);
    wall1.position.set(-0.32, 0.85, -0.35);
    wall1.rotation.y = 0.22;
    group.add(wall1);

    const wall2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 0.26), stoneMat);
    wall2.position.set(0.45, 0.58, 0.25);
    wall2.rotation.set(0, -0.65, -0.08);
    group.add(wall2);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.75, 6), stoneMat);
    pillar.position.set(0.35, 1.02, -0.35);
    pillar.rotation.z = 0.08;
    group.add(pillar);

    return group;
}

// Canonical 3D Settlement Houses & Fortresses (pixel-verified directly against map.webp)
const SETTLEMENT_SPECS = [
    // Hobbit settlements (cream plaster, terracotta domes & glowing golden round doors)
    { name: 'Hobbiton',       kind: 'hobbit', lat: 3172, lng: 1484, scale: 1.15 },
    { name: 'Michel Delving', kind: 'hobbit', lat: 3156, lng: 1394, scale: 0.95 },
    { name: 'Bywater',        kind: 'hobbit', lat: 3148, lng: 1510, scale: 0.85 },
    { name: 'Buckland',       kind: 'hobbit', lat: 3126, lng: 1608, scale: 0.92 },

    // Elven settlements (slender ivory & gold pavilions)
    { name: 'Rivendell',         kind: 'elf', lat: 3201, lng: 2514, scale: 1.18 },
    { name: 'Grey Havens',       kind: 'elf', lat: 3155, lng: 1020, scale: 1.10 },
    { name: 'Forlond',           kind: 'elf', lat: 3425, lng: 620,  scale: 0.90 },
    { name: 'Harlond',           kind: 'elf', lat: 2990, lng: 740,  scale: 0.90 },
    { name: 'Lothlórien',        kind: 'elf', lat: 2650, lng: 2735, scale: 1.15 },
    { name: "Thranduil's Halls", kind: 'elf', lat: 3472, lng: 3305, scale: 0.98 },
    { name: 'Edhellond',         kind: 'ruin', lat: 1466, lng: 2576, scale: 0.92 },

    // Human & Arnor settlements / Dunedain ruins
    { name: 'Bree',        kind: 'human',  lat: 3164, lng: 1790, scale: 1.05 },
    { name: 'Annúminas',   kind: 'ruin',   lat: 3382, lng: 1438, scale: 1.05 },
    { name: 'Fornost',     kind: 'ruin',   lat: 3415, lng: 1740, scale: 1.02 },
    { name: 'Tharbad',     kind: 'ruin',   lat: 2722, lng: 1978, scale: 0.95 },
    { name: 'Lond Daer',   kind: 'ruin',   lat: 2325, lng: 1618, scale: 0.92 },
    { name: 'Framsburg',   kind: 'ruin',   lat: 3578, lng: 2782, scale: 0.96 },
    { name: 'Dale',        kind: 'human',  lat: 3492, lng: 3428, scale: 0.96 },
    { name: 'Esgaroth',    kind: 'human',  lat: 3452, lng: 3418, scale: 0.94 },
    { name: 'Umbar',       kind: 'human',  lat: 245,  lng: 2510, scale: 1.02 },

    // Gondor cities, ports & strongholds (white stone citadels & keeps)
    { name: 'Cair Andros', kind: 'gondor', lat: 1738, lng: 3285, scale: 0.88 },
    { name: 'Osgiliath',   kind: 'ruin',   lat: 1635, lng: 3338, scale: 1.08 },
    { name: 'Pelargir',    kind: 'gondor', lat: 1308, lng: 3158, scale: 1.06 },
    { name: 'Linhir',      kind: 'gondor', lat: 1342, lng: 2884, scale: 0.95 },
    { name: 'Calembel',    kind: 'gondor', lat: 1586, lng: 2696, scale: 0.94 },
    { name: 'Ethring',     kind: 'gondor', lat: 1578, lng: 2766, scale: 0.85 },
    { name: 'Dol Amroth',  kind: 'gondor', lat: 1370, lng: 2498, scale: 1.10 },
    { name: 'Erech',       kind: 'fort',   lat: 1749, lng: 2587, scale: 0.85 },

    // Dark Fortresses (brooding black obsidian keeps)
    { name: 'Dol Guldur',  kind: 'dark',   lat: 2685, lng: 3035, scale: 1.20 },
    { name: 'Carn Dûm',    kind: 'dark',   lat: 3825, lng: 2110, scale: 1.18 },

    // Dwarven Halls (carved stone mountain gate — dead-center on the Lonely Mountain!)
    { name: 'Erebor',      kind: 'dwarf',  lat: 3538, lng: 3421, scale: 1.15 }
];

// Shared lightweight materials for settlements
const SETTLE_MATS = {
    hobbitWall: new THREE.MeshStandardMaterial({ color: 0xf7e9cc, roughness: 0.78, flatShading: true }),
    hobbitRoof: new THREE.MeshStandardMaterial({ color: 0xc25b34, roughness: 0.78, flatShading: true }),
    hobbitDoor: new THREE.MeshStandardMaterial({ color: 0xffcc38, emissive: 0x9e5c06, emissiveIntensity: 0.75, roughness: 0.4 }),
    brick:      new THREE.MeshStandardMaterial({ color: 0x8f3d28, roughness: 0.85 }),
    elfIvory:   new THREE.MeshStandardMaterial({ color: 0xf2ede0, roughness: 0.5, metalness: 0.1, flatShading: true }),
    elfGold:    new THREE.MeshStandardMaterial({ color: 0xe6c160, emissive: 0x6e5114, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.6 }),
    humanWall:  new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.85, flatShading: true }),
    humanRoof:  new THREE.MeshStandardMaterial({ color: 0x8c4a2e, roughness: 0.82, flatShading: true }),
    rohanRoof:  new THREE.MeshStandardMaterial({ color: 0xd9a838, emissive: 0x523708, emissiveIntensity: 0.3, roughness: 0.45, metalness: 0.35, flatShading: true }),
    gondorStone:new THREE.MeshStandardMaterial({ color: 0xe3dfd5, roughness: 0.72, flatShading: true }),
    gondorRoof: new THREE.MeshStandardMaterial({ color: 0x4b5c73, roughness: 0.7, flatShading: true }),
    dwarfStone: new THREE.MeshStandardMaterial({ color: 0x6a6e75, roughness: 0.78, flatShading: true }),
    forgeGlow:  new THREE.MeshStandardMaterial({ color: 0xff9a33, emissive: 0xff6a00, emissiveIntensity: 0.9, roughness: 0.4 }),
    darkKeep:   new THREE.MeshStandardMaterial({ color: 0x1e1920, roughness: 0.72, metalness: 0.3, flatShading: true }),
    darkEmber:  new THREE.MeshStandardMaterial({ color: 0xd64522, emissive: 0xa82208, emissiveIntensity: 0.85, roughness: 0.4 })
};

function buildHobbitSettlement() {
    const g = new THREE.Group();
    // Clearly visible warm cream-plaster Shire hobbit cottage base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.62, 10), SETTLE_MATS.hobbitWall);
    base.position.y = 0.31;
    g.add(base);

    // Warm sunlit terracotta dome roof cap (pops cleanly against the green Shire!)
    const roof = new THREE.Mesh(new THREE.SphereGeometry(1.12, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), SETTLE_MATS.hobbitRoof);
    roof.position.y = 0.56;
    roof.scale.set(1.04, 0.68, 1.04);
    g.add(roof);

    // Iconic glowing golden round Hobbit door
    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 12), SETTLE_MATS.hobbitDoor);
    door.rotation.x = Math.PI / 2;
    door.position.set(0, 0.36, 1.05);
    g.add(door);

    // Cozy brick chimney
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.72, 6), SETTLE_MATS.brick);
    chim.position.set(0.36, 1.18, -0.15);
    g.add(chim);

    // Companion smaller Hobbit smial beside it
    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.72, 0.44, 8), SETTLE_MATS.hobbitWall);
    base2.position.set(-1.18, 0.22, 0.44);
    g.add(base2);
    const roof2 = new THREE.Mesh(new THREE.SphereGeometry(0.70, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52), SETTLE_MATS.hobbitRoof);
    roof2.position.set(-1.18, 0.40, 0.44);
    roof2.scale.set(1.04, 0.68, 1.04);
    g.add(roof2);

    return g;
}

function buildElvenSettlement() {
    const g = new THREE.Group();
    // Graceful hexagonal ivory pavilion base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 1.25, 6), SETTLE_MATS.elfIvory);
    base.position.y = 0.62;
    g.add(base);

    // Slender pointed Elven golden-trimmed spire
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.84, 1.9, 6), SETTLE_MATS.elfGold);
    spire.position.y = 2.15;
    g.add(spire);

    // Delicate flanking pavilion
    const side = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.95, 6), SETTLE_MATS.elfIvory);
    side.position.set(0.95, 0.48, 0.35);
    g.add(side);
    const sideRoof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.1, 6), SETTLE_MATS.elfGold);
    sideRoof.position.set(0.95, 1.45, 0.35);
    g.add(sideRoof);

    return g;
}

function buildHumanHouse(roofMat, wallMat, hasKeep = false) {
    const g = new THREE.Group();
    // Main gabled hall / house
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 1.0), wallMat);
    body.position.y = 0.48;
    g.add(body);

    // Pitched 4-sided roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.06, 0.92, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.40;
    g.add(roof);

    // Second smaller cottage next door
    const body2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 0.72), wallMat);
    body2.position.set(-1.12, 0.34, 0.42);
    g.add(body2);

    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.66, 4), roofMat);
    roof2.rotation.y = Math.PI / 4;
    roof2.position.set(-1.12, 1.0, 0.42);
    g.add(roof2);

    if (hasKeep) {
        const keep = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.54, 2.2, 8), wallMat);
        keep.position.set(0.92, 1.1, -0.35);
        g.add(keep);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.85, 8), roofMat);
        cap.position.set(0.92, 2.6, -0.35);
        g.add(cap);
    }

    return g;
}

function buildDwarfHall() {
    const g = new THREE.Group();
    const gate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 1.2), SETTLE_MATS.dwarfStone);
    gate.position.y = 0.75;
    g.add(gate);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 0.25), SETTLE_MATS.forgeGlow);
    door.position.set(0, 0.44, 0.56);
    g.add(door);
    return g;
}

function buildDarkFortress() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.5, 1.8, 6), SETTLE_MATS.darkKeep);
    base.position.y = 0.9;
    g.add(base);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.6, 5), SETTLE_MATS.darkKeep);
    spire.position.y = 3.2;
    g.add(spire);

    for (const [ox, oz] of [[-0.95, 0.4], [0.95, 0.4], [0, -0.95]]) {
        const sub = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.2, 4), SETTLE_MATS.darkKeep);
        sub.position.set(ox, 1.9, oz);
        g.add(sub);
    }

    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.22), SETTLE_MATS.darkEmber);
    slit.position.set(0, 1.55, 0.98);
    g.add(slit);
    return g;
}

export class LandmarkTowers {
    constructor(scene, terrainModel) {
        this.scene = scene;
        this.terrainModel = terrainModel;
        this.root = new THREE.Group();
        this.entries = [];
        this.hitTargets = [];

        // Shared invisible low-poly sphere for instant zero-cost click raycasting
        const hitGeo = new THREE.SphereGeometry(1.0, 8, 6);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });

        // 1. Iconic Towers, Volcano, Gates, Statues, Bridges & Ships
        const builders = [
            ['mountDoom',        buildMountDoom,                     5.2],
            ['baradDur',         buildBaradDur,                      5.2],
            ['orthanc',          buildOrthanc,                       4.5],
            ['minasTirith',      buildMinasTirith,                   4.8],
            ['minasMorgul',      buildMinasMorgul,                   4.2],
            ['blackGate',        buildBlackGate,                     4.4],
            ['doorsOfDurin',     buildDoorsOfDurin,                  4.2],
            ['weathertop',       buildWeathertop,                    3.8],
            ['deadMarshes',      buildDeadMarshes,                   5.5],
            ['argonath',         buildArgonath,                      4.5],
            ['helmsDeep',        buildHelmsDeep,                     4.2],
            ['edoras',           buildEdoras,                        4.2],
            ['brandywineBridge', () => buildStoneBridge(0.18, false), 3.4],
            ['osgiliathBridge',  () => buildStoneBridge(0.10, true),  3.4],
            ['tharbadBridge',    () => buildStoneBridge(0.55, true),  3.4],
            ['elvenShips',       () => buildShipFleet(false),         4.6],
            ['corsairShips',     () => buildShipFleet(true),          4.6],
            ['ostInEdhil',       buildOstInEdhil,                     4.2],
            ['towerHills',       buildTowerHills,                     4.2],
            ['barrowDowns',      buildBarrowDowns,                    4.2],
            ['amonHen',          buildWatchSeat,                      3.8],
            ['amonLhaw',         buildWatchSeat,                      3.8],
            ['hennethAnnun',     buildHennethAnnun,                   3.8],
            ['crossroadsKing',   buildCrossroadsKing,                 3.8]
        ];

        for (const [id, fn, hitRadius] of builders) {
            const spec = TOWER_SPECS[id];
            const mesh = fn();
            this.root.add(mesh);
            const sink = (id === 'mountDoom' || id === 'deadMarshes' || id === 'elvenShips' || id === 'corsairShips' || id === 'barrowDowns' || id.endsWith('Bridge')) ? 0.0 : 0.30;
            this.entries.push({ id, spec, mesh, sink });

            const hit = new THREE.Mesh(hitGeo, hitMat);
            hit.scale.setScalar(hitRadius);
            hit.position.y = hitRadius * 0.45;
            hit.userData = { landmarkId: id, spec, isHitbox: true };
            mesh.add(hit);
            this.hitTargets.push(hit);
        }

        // 2. Charming Race-Specific Miniature Settlements & Crumbling Ruins
        for (const s of SETTLEMENT_SPECS) {
            let mesh;
            if (s.kind === 'hobbit') mesh = buildHobbitSettlement();
            else if (s.kind === 'elf') mesh = buildElvenSettlement();
            else if (s.kind === 'ruin') mesh = buildAncientRuins();
            else if (s.kind === 'rohan') mesh = buildHumanHouse(SETTLE_MATS.rohanRoof, SETTLE_MATS.humanWall, false);
            else if (s.kind === 'gondor') mesh = buildHumanHouse(SETTLE_MATS.gondorRoof, SETTLE_MATS.gondorStone, true);
            else if (s.kind === 'fort') mesh = buildHumanHouse(SETTLE_MATS.gondorRoof, SETTLE_MATS.dwarfStone, true);
            else if (s.kind === 'dark') mesh = buildDarkFortress();
            else if (s.kind === 'dwarf') mesh = buildDwarfHall();
            else mesh = buildHumanHouse(SETTLE_MATS.humanRoof, SETTLE_MATS.humanWall, false);

            mesh.scale.setScalar(s.scale || 1.0);
            this.root.add(mesh);
            this.entries.push({ id: s.name, spec: s, mesh, sink: 0.12 });

            const hit = new THREE.Mesh(hitGeo, hitMat);
            hit.scale.setScalar(3.4 / (s.scale || 1.0));
            hit.position.y = 1.2;
            hit.userData = { landmarkId: s.name, spec: s, isHitbox: true };
            mesh.add(hit);
            this.hitTargets.push(hit);
        }

        this.mountDoom = this.entries.find(e => e.id === 'mountDoom').mesh;
        this.baradDur = this.entries.find(e => e.id === 'baradDur').mesh;
        this.minasMorgul = this.entries.find(e => e.id === 'minasMorgul').mesh;
        this.doorsOfDurin = this.entries.find(e => e.id === 'doorsOfDurin').mesh;
        this.deadMarshes = this.entries.find(e => e.id === 'deadMarshes').mesh;
        this.elvenShips = this.entries.find(e => e.id === 'elvenShips').mesh;
        this.corsairShips = this.entries.find(e => e.id === 'corsairShips').mesh;

        // Enable real-time dynamic shadow casting & receiving on all visible 3D towers and settlements!
        this.root.traverse((obj) => {
            if (obj.isMesh && !obj.userData.isHitbox) {
                obj.castShadow = !obj.userData.noShadowCast;
                obj.receiveShadow = true;
            }
        });

        this.syncHeights();
        scene.add(this.root);
    }

    getInteractiveHit(raycaster) {
        if (!this.root.visible) return null;
        const hits = raycaster.intersectObjects(this.hitTargets, false);
        if (!hits.length) return null;
        const data = hits[0].object.userData;
        return { id: data.landmarkId, spec: data.spec };
    }

    syncHeights() {
        for (const { spec, mesh, sink } of this.entries) {
            const { x, z } = mapToWorldXZ(spec.lat, spec.lng);
            const y = this.terrainModel.sampleWorldY(spec.lat, spec.lng);
            mesh.position.set(x, y - (sink ?? 0.25), z);
        }
    }

    setVisible(visible) {
        this.root.visible = visible;
    }

    animate(timeSec) {
        if (!this.root.visible) return;

        // Animate Mount Doom's natural magma summit glow & drifting volcanic ash plume
        if (this.mountDoom) {
            const { magmaCore, lavaGlow, smokePuffs } = this.mountDoom.userData;
            const pulse = 1 + Math.sin(timeSec * 2.9) * 0.14 + Math.cos(timeSec * 5.7) * 0.06;
            magmaCore.scale.set(5.4 * pulse, 4.4 * pulse, 1);
            lavaGlow.scale.set(10.5 * pulse, 8.2 * pulse, 1);

            for (let i = 0; i < smokePuffs.length; i++) {
                const sp = smokePuffs[i];
                const t = (sp.userData.phase + timeSec * 0.09) % 1;
                const s = 3.0 + t * 8.8;
                sp.scale.set(s, s * 0.85, 1);
                sp.position.set(
                    Math.cos(sp.userData.driftAngle + timeSec * 0.25) * t * 3.8 + t * 2.5,
                    1.6 + t * 14.5,
                    Math.sin(sp.userData.driftAngle + timeSec * 0.25) * t * 2.8 - t * 1.4
                );
                sp.material.opacity = Math.sin(t * Math.PI) * 0.56;
            }
        }

        // Animate the blazing Eye of Sauron on Barad-dur!
        if (this.baradDur) {
            const { eyeSprite, eyeGlow, eyeLight } = this.baradDur.userData;
            const pulse = 1 + Math.sin(timeSec * 3.1) * 0.08 + Math.cos(timeSec * 6.4) * 0.04;
            eyeSprite.scale.set(4.6 * pulse, 3.6 * pulse, 1);
            eyeGlow.scale.set(7.8 * (1 + Math.sin(timeSec * 2.4) * 0.12), 7.8 * (1 + Math.sin(timeSec * 2.4) * 0.12), 1);
            eyeLight.intensity = 22 + Math.sin(timeSec * 4.2) * 5 + Math.cos(timeSec * 8.1) * 2.5;
        }

        // Subtle eerie pulse on Minas Morgul's ghostly emerald beacon
        if (this.minasMorgul) {
            const { glow, greenLight } = this.minasMorgul.userData;
            const gPulse = 1 + Math.sin(timeSec * 1.9) * 0.12;
            glow.scale.set(4.8 * gPulse, 4.8 * gPulse, 1);
            greenLight.intensity = 8.5 + Math.sin(timeSec * 1.9) * 2.2;
        }

        // Gentle starlight Ithildin shimmer on Narvi & Celebrimbor's Doors of Durin!
        if (this.doorsOfDurin) {
            const { doorMat, glow, ithildinLight } = this.doorsOfDurin.userData;
            const shimmer = 1 + Math.sin(timeSec * 2.2) * 0.18;
            doorMat.emissiveIntensity = 1.25 * shimmer;
            glow.scale.set(5.2 * (0.95 + shimmer * 0.08), 5.2 * (0.95 + shimmer * 0.08), 1);
            ithildinLight.intensity = 8.5 * shimmer;
        }

        // Eerie flickering corpse-candle wisps floating over the Dead Marshes pools
        if (this.deadMarshes) {
            const { wisps } = this.deadMarshes.userData;
            for (let i = 0; i < wisps.length; i++) {
                const sp = wisps[i];
                const { x, z, phase, speed } = sp.userData;
                const t = timeSec * speed + phase;
                sp.position.set(
                    x + Math.cos(t * 0.7) * 0.35,
                    0.85 + Math.sin(t) * 0.25,
                    z + Math.sin(t * 0.6) * 0.28
                );
                const flicker = 0.65 + 0.35 * Math.sin(t * 2.3);
                const s = 1.25 + flicker * 0.55;
                sp.scale.set(s, s, 1);
                sp.material.opacity = 0.45 + flicker * 0.50;
            }
        }

        // Gentle sea bobbing for the White Swan-ships & Corsair fleet
        for (const fleet of [this.elvenShips, this.corsairShips]) {
            if (!fleet) continue;
            for (const ship of fleet.userData.ships) {
                const ph = ship.userData.phase;
                ship.position.y = ship.userData.baseY + Math.sin(timeSec * 1.45 + ph) * 0.12;
                ship.rotation.z = Math.sin(timeSec * 1.15 + ph) * 0.055;
            }
        }
    }
}
