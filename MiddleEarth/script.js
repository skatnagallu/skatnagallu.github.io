import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
    TerrainModel,
    WORLD_WIDTH,
    WORLD_HEIGHT,
    LANDMARKS,
    mapToWorldXZ,
    worldXZToMap
} from './terrain.js';
import { LandmarkTowers } from './towers.js';
import { CANONICAL_ROADS } from './roads.js';
import { LORE_ENTRIES } from './lore.js';

// ============================================================================
// 1. DATA INITIALIZATION & CHRONOLOGICAL PATH-INDEX TIMELINE ENGINE
// ============================================================================

// Original Aragorn path in data.js is stored in reverse chronological order
aragornPath.reverse();

const STORAGE_KEY = 'middleEarthCuratedIndices_v6';
const RIVERS_STORAGE_KEY = 'middleEarthCustomRivers_v3';

const CHARACTERS = {
    frodo: {
        id: 'frodo',
        name: 'Frodo',
        role: 'Ring-bearer',
        color: '#e64545',
        hex: 0xe64545,
        path: frodoPath,
        svg: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3" opacity="0.45"/></svg>`
    },
    aragorn: {
        id: 'aragorn',
        name: 'Aragorn',
        role: 'Strider · Ranger of the North',
        color: '#38c96b',
        hex: 0x38c96b,
        path: aragornPath,
        svg: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"/></svg>`
    },
    mp: {
        id: 'mp',
        name: 'Merry & Pippin',
        role: 'Hobbits of the Shire',
        color: '#4c8dff',
        hex: 0x4c8dff,
        path: merryPippinPath,
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75"/></svg>`
    },
    gandalf: {
        id: 'gandalf',
        name: 'Gandalf',
        role: 'Istari · Wizard',
        color: '#c26bf7',
        hex: 0xc26bf7,
        path: gandalfPath,
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M8 7l4-4 4 4"/><circle cx="12" cy="8" r="2.2" fill="currentColor"/></svg>`
    }
};

function findClosestIndexInRange(pathArray, coord, minIdx = 0, maxIdx = pathArray.length - 1) {
    if (!coord) return null;
    const lo = Math.max(0, minIdx);
    const hi = Math.min(pathArray.length - 1, maxIdx);
    let minD = Infinity;
    let best = lo;
    for (let i = lo; i <= hi; i++) {
        const d = Math.hypot(pathArray[i][0] - coord[0], pathArray[i][1] - coord[1]);
        if (d < minD) {
            minD = d;
            best = i;
        }
    }
    return best;
}

function lerpIdx(a, b, f) {
    return Math.round(a + (b - a) * f);
}

/**
 * Exact monotonic chronological path-index timelines for every character.
 * Storing indices directly (instead of searching from index 0) prevents characters
 * from snapping back to earlier visits of Isengard, Edoras, Helm's Deep, or Rivendell!
 */
function buildDefaultIndexTimelines() {
    const n = journeyData.length;
    const frodo = new Array(n).fill(0);
    const aragorn = new Array(n).fill(null);
    const mp = new Array(n).fill(null);
    const gandalf = new Array(n).fill(null);

    for (let i = 0; i < n; i++) {
        const fc = journeyData[i].coords;

        // Frodo (len 700: 0=Hobbiton, 73=Bree, 94=Weathertop, 214=Rivendell, 258=Caradhras,
        // 290=Doors of Durin, 308=Moria Bridge, 359=Lothlorien, 502=Argonath, 513=Amon Hen,
        // 538=Emyn Muil, 557=Dead Marshes, 566=Black Gate, 600=Henneth Annun, 615=Cross-roads,
        // 625=Minas Morgul, 631=Cirith Ungol, 668=Isenmouthe, 699=Mount Doom)
        if (i <= 55) {
            frodo[i] = findClosestIndexInRange(frodoPath, fc, 0, frodoPath.length - 1);
        } else {
            frodo[i] = frodoPath.length - 1;
        }

        // Aragorn (len 1041: 0=Bree, 38=Weathertop, 153=Rivendell, 198=Caradhras, 229=Doors of Durin,
        // 247=Moria Bridge, 298=Lothlorien, 441=Argonath, 452=Amon Hen, 553=Fangorn meetup [d=1px with Gandalf!],
        // 580=Edoras, 627=Helm's Deep, 685=Isengard, 737=Helm's Deep return, 765=Dunharrow,
        // 792=Stone of Erech, 930=Pelargir, 982=Minas Tirith, 1022=Cormallen, 1039=Black Gate)
        if (i >= 8 && i <= 21) {
            aragorn[i] = findClosestIndexInRange(aragornPath, fc, 0, 455);
        } else if (i === 22) {
            aragorn[i] = 452; // Amon Hen (Departure of Boromir, Feb 26)
        } else if (i >= 23 && i <= 25) {
            aragorn[i] = lerpIdx(485, 540, (i - 23) / 2); // Three Hunters chasing Uruk-hai across Rohan
        } else if (i === 26) {
            aragorn[i] = 553; // Fangorn — Reunites with Gandalf the White (Mar 1)!
        } else if (i === 27) {
            aragorn[i] = 580; // Edoras — The Golden Hall (Mar 2)
        } else if (i === 28) {
            aragorn[i] = 627; // Battle of Helm's Deep (Mar 3-4)
        } else if (i === 29) {
            aragorn[i] = 662; // Road to Isengard (Mar 4-5)
        } else if (i >= 30 && i <= 31) {
            aragorn[i] = 685; // Isengard — Reunites with Merry & Pippin (Mar 5)
        } else if (i === 32) {
            aragorn[i] = 737; // Dol Baran / Helm's Deep (Mar 5 — together with Gandalf & MP!)
        } else if (i === 33) {
            aragorn[i] = 535; // Book IV overlap (Feb 29): Three Hunters nearing Fangorn
        } else if (i === 34) {
            aragorn[i] = 580; // Book IV overlap (Mar 2): Edoras
        } else if (i === 35) {
            aragorn[i] = 685; // Book IV overlap (Mar 5): Isengard
        } else if (i >= 36 && i <= 38) {
            aragorn[i] = 765; // Book IV overlap (Mar 7): Riding to Dunharrow
        } else if (i >= 39 && i <= 40) {
            aragorn[i] = 855; // Book IV overlap (Mar 10): Riding South Gondor (Calembel)
        } else if (i === 41) {
            aragorn[i] = 900; // Book IV overlap (Mar 12): Linhir
        } else if (i === 42) {
            aragorn[i] = 930; // Book IV overlap (Mar 13): Battle of Pelargir
        } else if (i === 43) {
            aragorn[i] = 765; // Book V Ch 44 (Mar 9): Dunharrow / Paths of the Dead
        } else if (i === 44) {
            aragorn[i] = 792; // Ch 45 Passing of the Grey Company: Stone of Erech
        } else if (i === 45) {
            aragorn[i] = 860; // Ch 46 Muster of Rohan (Mar 10): Calembel / Southern Gondor
        } else if (i === 46) {
            aragorn[i] = 930; // Ch 47 Siege of Gondor (Mar 13): Seizing the Corsair Fleet at Pelargir
        } else if (i === 47) {
            aragorn[i] = 960; // Ch 48 Ride of the Rohirrim (Mar 14): Sailing up the Anduin
        } else if (i >= 48 && i <= 51) {
            aragorn[i] = 982; // Ch 49-52 (Mar 15-16): Pelennor Fields & Minas Tirith
        } else if (i === 52) {
            aragorn[i] = 1039; // Ch 53 The Black Gate Opens (Mar 25)
        } else if (i === 53) {
            aragorn[i] = 955; // Ch 54 Tower of Cirith Ungol (Mar 14): Sailing up Anduin
        } else if (i === 54) {
            aragorn[i] = 1006; // Ch 55 Land of Shadow (Mar 20): Host of the West in Ithilien
        } else if (i === 55) {
            aragorn[i] = 1039; // Ch 56 Mount Doom (Mar 25): Battle of the Morannon!
        } else if (i === 56) {
            aragorn[i] = 1022; // Ch 57 Field of Cormallen (Apr 8): All 4 reunited!
        } else if (i >= 57) {
            aragorn[i] = 982; // Ch 58-62: King Elessar at Minas Tirith
        }
        // Note: i < 8 (Ch 1-8) stays null — Aragorn is first introduced as Strider at Bree in Ch 9!

        // Merry & Pippin (len 928: 0=Hobbiton, 73=Bree, 94=Weathertop, 214=Rivendell, 259=Caradhras,
        // 290=Doors of Durin, 308=Moria Bridge, 359=Lothlorien, 502=Argonath, 513=Amon Hen,
        // 590=Fangorn/Treebeard, 644=Isengard, 698=Helm's Deep/Dol Baran, 737=Edoras,
        // 863=Minas Tirith, 907=Cormallen, 926=Black Gate)
        // Introduced as companions starting Ch 3 ("Three is Company", i=2); null in Ch 1-2!
        if (i >= 2 && i <= 21) {
            mp[i] = findClosestIndexInRange(merryPippinPath, fc, 0, 515);
        } else if (i === 22) {
            mp[i] = 528; // Captured by Uruk-hai at Amon Hen (Feb 26)
        } else if (i === 23) {
            mp[i] = 558; // Carried across East Emnet of Rohan (Feb 27)
        } else if (i === 24) {
            mp[i] = 582; // Escape Orcs into Fangorn Forest (Feb 29)
        } else if (i >= 25 && i <= 26) {
            mp[i] = 598; // Fangorn — Treebeard & Entmoot (Feb 29-Mar 1)
        } else if (i === 27) {
            mp[i] = 622; // Last March of the Ents toward Isengard (Mar 2)
        } else if (i >= 28 && i <= 31) {
            mp[i] = 644; // Destruction of Isengard & Reunion with Aragorn/Gandalf (Mar 3-5)
        } else if (i === 32) {
            mp[i] = 698; // Dol Baran — Pippin gazes into the Palantir (Mar 5)
        } else if (i === 33) {
            mp[i] = 585; // Book IV overlap (Feb 29): Entering Fangorn
        } else if (i === 34) {
            mp[i] = 622; // Book IV overlap (Mar 2): March of the Ents
        } else if (i === 35) {
            mp[i] = 644; // Book IV overlap (Mar 5): Isengard
        } else if (i >= 36 && i <= 38) {
            mp[i] = 795; // Book IV overlap (Mar 7): Pippin racing east with Gandalf on Shadowfax
        } else if (i >= 39 && i <= 51) {
            mp[i] = 863; // Mar 9-16: Minas Tirith / Pelennor Fields
        } else if (i === 52) {
            mp[i] = 926; // Ch 53 The Black Gate Opens (Pippin with Host of the West)
        } else if (i === 53) {
            mp[i] = 863; // Ch 54 (Mar 14): Minas Tirith
        } else if (i === 54) {
            mp[i] = 891; // Ch 55 (Mar 20): Marching north through Ithilien
        } else if (i === 55) {
            mp[i] = 926; // Ch 56 Mount Doom (Mar 25): Battle of the Morannon!
        } else if (i === 56) {
            mp[i] = 907; // Ch 57 Field of Cormallen (Apr 8): Reunited!
        } else if (i === 57) {
            mp[i] = 863; // Ch 58 Minas Tirith Coronation (May 1)
        } else if (i === 58) {
            mp[i] = 214; // Ch 59 Many Partings: Rivendell
        } else if (i === 59) {
            mp[i] = 73;  // Ch 60 Homeward Bound: Bree
        } else if (i >= 60) {
            mp[i] = 0;   // Ch 61-62: Scouring of the Shire & Shire home
        }

        // Gandalf (len 1042: 0=Isengard escape, 46=Edoras/Shadowfax, 268=Hobbiton, 319=Bree,
        // 348=Weathertop, 432=Rivendell, 475=Caradhras, 507=Doors of Durin, 525=Moria Bridge,
        // 574=Lothlorien [Reborn as Gandalf the White!], 676=Fangorn meetup [d=1px with Aragorn!],
        // 709=Edoras, 745=Helm's Deep, 781=Isengard, 845=Edoras, 956=Minas Tirith, 1015=Cormallen, 1040=Black Gate)
        if (i <= 1) {
            gandalf[i] = 268; // Ch 1-2: Hobbiton with Frodo
        } else if (i === 2) {
            gandalf[i] = 46;  // Ch 3 (Sep 24): Escaped Orthanc -> Edoras (taming Shadowfax)
        } else if (i >= 3 && i <= 6) {
            gandalf[i] = lerpIdx(105, 238, (i - 3) / 3); // Sep 25-27: Racing north via Tharbad & Sarn Ford
        } else if (i === 7) {
            gandalf[i] = 268; // Ch 8 (Sep 28-29): Arrives in Hobbiton, finds Frodo gone
        } else if (i >= 8 && i <= 9) {
            gandalf[i] = 319; // Ch 9-10 (Sep 29-30): Bree (meets Butterbur)
        } else if (i === 10) {
            gandalf[i] = 348; // Ch 11 (Oct 3-6): Battles the Nine on Weathertop
        } else if (i === 11) {
            gandalf[i] = 432; // Ch 12 (Oct 18-20): Arrives in Rivendell 2 days before Frodo!
        } else if (i >= 12 && i <= 13) {
            gandalf[i] = 432; // Ch 13-14: Rivendell & Council of Elrond
        } else if (i === 14) {
            gandalf[i] = 475; // Ch 15: Caradhras
        } else if (i === 15) {
            gandalf[i] = 507; // Ch 16: Doors of Durin (Moria West-gate)
        } else if (i === 16) {
            gandalf[i] = 525; // Ch 17 (Jan 15): Bridge of Khazad-dum — Gandalf the Grey falls!
        } else if (i >= 17 && i <= 20) {
            gandalf[i] = null; // Fallen in Moria / Battle of the Peak (Jan 15 - Feb 14)
        } else if (i >= 21 && i <= 22) {
            gandalf[i] = 574; // Feb 17-26: Reborn as Gandalf the White -> Lothlorien via Gwaihir!
        } else if (i >= 23 && i <= 25) {
            gandalf[i] = lerpIdx(592, 662, (i - 23) / 2); // Heading south from Lothlorien into Fangorn
        } else if (i === 26) {
            gandalf[i] = 676; // Ch 27 The White Rider (Mar 1): Reunites with Aragorn in Fangorn!
        } else if (i === 27) {
            gandalf[i] = 709; // Ch 28 (Mar 2): Edoras — Heals King Theoden
        } else if (i === 28) {
            gandalf[i] = 745; // Ch 29 (Mar 4 dawn): Arrives at Helm's Deep with Erkenbrand
        } else if (i === 29) {
            gandalf[i] = 766; // Ch 30 (Mar 4-5): Road to Isengard
        } else if (i >= 30 && i <= 31) {
            gandalf[i] = 781; // Ch 31-32 (Mar 5): Orthanc — Breaks Saruman's staff
        } else if (i === 32) {
            gandalf[i] = 818; // Ch 33 (Mar 5 night): Dol Baran — Rides east with Pippin on Shadowfax
        } else if (i === 33) {
            gandalf[i] = 665; // Book IV overlap (Feb 29): Entering Fangorn
        } else if (i === 34) {
            gandalf[i] = 709; // Book IV overlap (Mar 2): Edoras
        } else if (i === 35) {
            gandalf[i] = 781; // Book IV overlap (Mar 5): Isengard
        } else if (i >= 36 && i <= 38) {
            gandalf[i] = 898; // Book IV overlap (Mar 7): Galloping east on Shadowfax toward Gondor
        } else if (i >= 39 && i <= 51) {
            gandalf[i] = 956; // Mar 9-16: Minas Tirith / Pelennor Fields
        } else if (i === 52) {
            gandalf[i] = 1040; // Ch 53 The Black Gate Opens (Mar 25)
        } else if (i === 53) {
            gandalf[i] = 956; // Ch 54 (Mar 14): Minas Tirith
        } else if (i === 54) {
            gandalf[i] = 995; // Ch 55 (Mar 20): Host of the West in Ithilien
        } else if (i === 55) {
            gandalf[i] = 1040; // Ch 56 Mount Doom (Mar 25): Battle of the Morannon!
        } else if (i === 56) {
            gandalf[i] = 1015; // Ch 57 Field of Cormallen (Apr 8): All 4 reunited!
        } else if (i === 57) {
            gandalf[i] = 956; // Ch 58 Minas Tirith Coronation (May 1)
        } else if (i === 58) {
            gandalf[i] = 432; // Ch 59 Many Partings: Rivendell
        } else if (i === 59) {
            gandalf[i] = 319; // Ch 60 Homeward Bound: Bree
        } else if (i === 60) {
            gandalf[i] = 295; // Ch 61: Visiting Tom Bombadil near the Old Forest
        } else {
            gandalf[i] = 268; // Ch 62: Riding west to the Grey Havens
        }
    }

    return { frodo, aragorn, mp, gandalf };
}

function loadIndexTimelines() {
    const defaults = buildDefaultIndexTimelines();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (
            Array.isArray(parsed.aragorn) && parsed.aragorn.length === journeyData.length &&
            Array.isArray(parsed.mp) && parsed.mp.length === journeyData.length &&
            Array.isArray(parsed.gandalf) && parsed.gandalf.length === journeyData.length
        ) {
            return { frodo: defaults.frodo, aragorn: parsed.aragorn, mp: parsed.mp, gandalf: parsed.gandalf };
        }
    } catch {
        // Ignore corrupted localStorage
    }
    return defaults;
}

function persistTimelines() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            aragorn: indexTimelines.aragorn,
            mp: indexTimelines.mp,
            gandalf: indexTimelines.gandalf
        }));
    } catch {
        // Ignore quota errors
    }
}

function indexToCoord(charKey, idx) {
    if (idx === null || idx === undefined) return null;
    const pathArr = CHARACTERS[charKey].path;
    const clamped = Math.max(0, Math.min(pathArr.length - 1, idx));
    return [...pathArr[clamped]];
}

let indexTimelines = loadIndexTimelines();

// App State
let currentIndex = 0;
let activeChar = 'frodo';
let is3DMode = true;
let reliefPresets = [
    { label: 'Relief: Epic', scale: 36.0 },
    { label: 'Relief: Normal', scale: 22.0 },
    { label: 'Relief: Flat', scale: 0.0 }
];
let reliefPresetIdx = 0;
const mapStyles = [
    { id: 'hybrid', label: 'Hybrid' },
    { id: 'biomes', label: 'Biomes' },
    { id: 'parchment', label: 'Parchment' }
];
let mapStyleIdx = 0;
let showPaths = false; // Paths switched OFF by default
let orbitDragMode = false; // false = left-drag pans (Shift+drag orbits); true = left-drag orbits (Shift+drag pans)
let curatorOpen = false;
let expandedClusterKey = null;

// Live character indices & coordinates (may be temporarily scrubbed in curator mode)
const liveIndices = {
    frodo: indexTimelines.frodo[0],
    aragorn: indexTimelines.aragorn[0],
    mp: indexTimelines.mp[0],
    gandalf: indexTimelines.gandalf[0]
};

const liveCoords = {
    frodo: journeyData[0].coords,
    aragorn: indexToCoord('aragorn', liveIndices.aragorn),
    mp: indexToCoord('mp', liveIndices.mp),
    gandalf: indexToCoord('gandalf', liveIndices.gandalf)
};

// ============================================================================
// 2. THREE.JS 3D SCENE, TERRAIN, LIGHTING & ATMOSPHERE
// ============================================================================

const viewportEl = document.getElementById('map-viewport');
const landmarkLayerEl = document.getElementById('landmark-layer');
const markerLayerEl = document.getElementById('marker-layer');
const loadingOverlayEl = document.getElementById('loading-overlay');
const loadingStatusEl = document.getElementById('loading-status');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0a08);
scene.fog = new THREE.FogExp2(0x0e0b09, 0.00145);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 1, 2200);
camera.position.set(-70, 210, 140);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewportEl.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.screenSpacePanning = false; // Pan parallel to Middle-earth ground plane
controls.minDistance = 42;
controls.maxDistance = 560;
controls.maxPolarAngle = 1.24; // ~71 deg max tilt so we never clip beneath terrain
controls.minPolarAngle = 0.02;
controls.mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE
};

// Lighting & Real-Time Dynamic Shadows (PCFSoftShadowMap 2048x2048)
// Positioned far enough so the entire continent & Belegaer sit cleanly inside the shadow frustum!
const SUN_PRESETS = [
    { label: 'Sun: Golden',  pos: [-520, 310, -280], color: 0xffe6ba, intensity: 1.78, hemi: 1.28 },
    { label: 'Sun: Morning', pos: [520,  295, -240], color: 0xfff2da, intensity: 1.74, hemi: 1.28 },
    { label: 'Sun: Noon',    pos: [-110, 620, -140], color: 0xfffcf5, intensity: 1.52, hemi: 1.34 },
    { label: 'Sun: Dusk',    pos: [-560, 195,  180], color: 0xffb174, intensity: 1.85, hemi: 1.08 }
];
let sunPresetIdx = 0;

const hemiLight = new THREE.HemisphereLight(0xf0f7ff, 0x42566e, 1.28);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffe6ba, 1.78);
sunLight.position.set(-520, 310, -280);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -380;
sunLight.shadow.camera.right = 380;
sunLight.shadow.camera.top = 340;
sunLight.shadow.camera.bottom = -340;
sunLight.shadow.camera.near = 120;
sunLight.shadow.camera.far = 1450;
sunLight.shadow.bias = -0.00018;
sunLight.shadow.normalBias = 0.72;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xb0d2f5, 0.52);
fillLight.position.set(260, 210, 220);
scene.add(fillLight);

// Mount Doom volcanic glow light (synced to exact Orodruin summit on map.webp)
const mountDoomXZ = mapToWorldXZ(1772, 3626);
const doomLight = new THREE.PointLight(0xff4214, 18, 56, 1.6);
doomLight.position.set(mountDoomXZ.x, 26, mountDoomXZ.z);
scene.add(doomLight);

// Terrain (480x416 high-res mesh for crisp hydraulic-eroded DEM ridges & valleys)
const terrainModel = new TerrainModel(480, 416);
let terrainGeometry = null;
let terrainMesh = null;
let terrainMat = null;
const mapTextures = { biomes: null, parchment: null, roughness: null };
const terrainShaderUniforms = {
    uParchmentMap: { value: null },
    uWaterMaskMap: { value: null },
    uInkBlend: { value: 1.0 },
    uReliefBoost: { value: 0.25 },
    uCoastWaves: { value: 1.0 },
    uTime: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(-520, 310, -280).normalize() }
};
let forestData = [];
let forestInstancedMesh = null;
let vectorRoadsGroup = new THREE.Group();
scene.add(vectorRoadsGroup);
let landmarkTowers = null;

let dirtRoadTexture = null;
let biomeColorSampler = null; // { data: Uint8ClampedArray, w: number, h: number }
let sharedRoadMat = null;

function sampleLocalRoadColor(lat, lng) {
    // Default natural earth fallback
    let lr = 138, lg = 132, lb = 94;
    if (biomeColorSampler) {
        const { data, w, h } = biomeColorSampler;
        const cx = Math.max(2, Math.min(w - 3, Math.round((lng / 5000) * (w - 1))));
        const cy = Math.max(2, Math.min(h - 3, Math.round((1 - lat / 4334) * (h - 1))));
        // Average a 5-point cross around the road shoulder so blue river crossings don't tint the road blue!
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        const offsets = [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]];
        for (const [ox, oy] of offsets) {
            const p = ((cy + oy) * w + (cx + ox)) * 4;
            const r = data[p], g = data[p + 1], b = data[p + 2];
            // Skip bright water-blue pixels when sampling local soil color
            if (b > r + 28 && b > 140) continue;
            sr += r; sg += g; sb += b; cnt++;
        }
        if (cnt > 0) {
            lr = sr / cnt; lg = sg / cnt; lb = sb / cnt;
        }
    }

    // Harmoniously blend local land color (60%) with a weathered dusty-earth road tint scaled to local brightness!
    const lum = (lr * 0.299 + lg * 0.587 + lb * 0.114) / 255; // 0..1
    // Dark lands (Mordor ash) -> dark volcanic earth; green/tan lands -> subtle warm dusty dirt
    const earthR = 72 + lum * 135;
    const earthG = 60 + lum * 108;
    const earthB = 46 + lum * 76;

    const rr = (lr * 0.58 + earthR * 0.42) / 255;
    const rg = (lg * 0.58 + earthG * 0.42) / 255;
    const rb = (lb * 0.58 + earthB * 0.42) / 255;
    return [rr, rg, rb];
}

function getDirtRoadTexture() {
    if (dirtRoadTexture) return dirtRoadTexture;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(128, 128);
    const d = img.data;

    // Neutral-tinted soil & rut texture (multiplied by per-vertex local biome color!)
    let seed = 918273;
    const rnd = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
    };

    for (let y = 0; y < 128; y++) {
        const vWave = Math.sin((y / 128) * Math.PI * 4) * 0.028;
        for (let x = 0; x < 128; x++) {
            const u = x / 127; // 0 = left edge, 0.5 = road center, 1 = right edge
            const distFromCenter = Math.abs(u - 0.5 + vWave) * 2.0; // 0..1

            // Ultra-soft feathered dirt-into-terrain shoulders
            let alpha = 1.0 - Math.pow(Math.max(0, (distFromCenter - 0.28) / 0.72), 1.45);
            alpha = Math.max(0, Math.min(1, alpha));

            // Subtle twin wagon-wheel ruts & fine organic soil grain
            const rutL = Math.exp(-Math.pow((u - 0.36) / 0.09, 2));
            const rutR = Math.exp(-Math.pow((u - 0.64) / 0.09, 2));
            const rutFactor = Math.min(1, rutL + rutR);
            const grain = (rnd() - 0.5) * 26;

            // Neutral warm-white shading (vertexColors supplies the exact local terrain-blended dirt hue!)
            const shade = 236 - rutFactor * 44 - distFromCenter * 30 + grain;
            const idx = (y * 128 + x) * 4;
            d[idx]     = Math.max(0, Math.min(255, Math.round(shade * 1.02)));
            d[idx + 1] = Math.max(0, Math.min(255, Math.round(shade * 0.99)));
            d[idx + 2] = Math.max(0, Math.min(255, Math.round(shade * 0.93)));
            d[idx + 3] = Math.round(alpha * 225);
        }
    }
    ctx.putImageData(img, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    dirtRoadTexture = tex;
    return tex;
}

/**
 * Renders CANONICAL_ROADS as smooth, continuous, terrain-blended earthen dirt roads draped flush
 * across the 3D terrain (per-vertex local biome color + feathered soil edges + real-time shadows!).
 */
function buildVectorDottedRoads() {
    while (vectorRoadsGroup.children.length > 0) {
        const ch = vectorRoadsGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
    }
    if (sharedRoadMat) {
        sharedRoadMat.dispose();
        sharedRoadMat = null;
    }

    const styleId = mapStyles[mapStyleIdx].id;
    sharedRoadMat = new THREE.MeshStandardMaterial({
        map: getDirtRoadTexture(),
        vertexColors: true,
        transparent: true,
        opacity: styleId === 'biomes' ? 0.84 : 0.52,
        roughness: 0.95,
        metalness: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
    });

    const halfWidth = 0.88; // Natural worn country-road width with soft feathered shoulders

    for (const road of CANONICAL_ROADS) {
        if (!road.points || road.points.length < 2) continue;

        // Smooth Catmull-Rom spline in XZ so every turn flows like a real-world landscape trail
        const ctrlPts = road.points.map(([lat, lng]) => {
            const { x, z } = mapToWorldXZ(lat, lng);
            return new THREE.Vector3(x, 0, z);
        });
        const curve = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.5);
        const totalLen = curve.getLength();
        const segs = Math.max(10, Math.ceil(totalLen / 0.85));
        const sampled = curve.getSpacedPoints(segs);

        const positions = new Float32Array((segs + 1) * 2 * 3);
        const colors = new Float32Array((segs + 1) * 2 * 3);
        const uvs = new Float32Array((segs + 1) * 2 * 2);
        const indices = [];
        const tmpColor = new THREE.Color();

        let accumDist = 0;
        for (let i = 0; i <= segs; i++) {
            const p = sampled[i];
            if (i > 0) accumDist += p.distanceTo(sampled[i - 1]);

            const prev = sampled[Math.max(0, i - 1)];
            const next = sampled[Math.min(segs, i + 1)];
            let tx = next.x - prev.x;
            let tz = next.z - prev.z;
            const tLen = Math.hypot(tx, tz) || 1;
            tx /= tLen;
            tz /= tLen;

            // Right-hand perpendicular vector in XZ
            const rx = -tz * halfWidth;
            const rz = tx * halfWidth;

            const lx = p.x - rx, lz = p.z - rz;
            const rxp = p.x + rx, rzp = p.z + rz;

            // Sample exact terrain height & local biome soil color at road shoulders
            const mC = worldXZToMap(p.x, p.z);
            const mL = worldXZToMap(lx, lz);
            const mR = worldXZToMap(rxp, rzp);
            const yL = terrainModel.sampleWorldY(mL.lat, mL.lng) + 0.17;
            const yR = terrainModel.sampleWorldY(mR.lat, mR.lng) + 0.17;

            const [cr, cg, cb] = sampleLocalRoadColor(mC.lat, mC.lng);
            tmpColor.setRGB(cr, cg, cb, THREE.SRGBColorSpace);

            const vBase = i * 6;
            positions[vBase]     = lx;  positions[vBase + 1] = yL; positions[vBase + 2] = lz;
            positions[vBase + 3] = rxp; positions[vBase + 4] = yR; positions[vBase + 5] = rzp;

            colors[vBase]     = tmpColor.r; colors[vBase + 1] = tmpColor.g; colors[vBase + 2] = tmpColor.b;
            colors[vBase + 3] = tmpColor.r; colors[vBase + 4] = tmpColor.g; colors[vBase + 5] = tmpColor.b;

            const uvBase = i * 4;
            const vCoord = accumDist * 0.22;
            uvs[uvBase]     = 0; uvs[uvBase + 1] = vCoord;
            uvs[uvBase + 2] = 1; uvs[uvBase + 3] = vCoord;

            if (i < segs) {
                const a = i * 2;
                const b = a + 1;
                const c = a + 2;
                const d = a + 3;
                // Counter-clockwise upward-facing (+Y) winding so sunlight & shadows light the road surface!
                indices.push(a, b, c, b, d, c);
            }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();

        const mesh = new THREE.Mesh(geo, sharedRoadMat);
        mesh.receiveShadow = true;
        mesh.renderOrder = 2;
        vectorRoadsGroup.add(mesh);
    }

    // Show natural earthen roads in both Biomes and Hybrid modes (pure Parchment stays classic ink)
    vectorRoadsGroup.visible = styleId !== 'parchment';
}

function buildInstancedForest() {
    if (forestInstancedMesh) {
        scene.remove(forestInstancedMesh);
        forestInstancedMesh.geometry.dispose();
        forestInstancedMesh.material.dispose();
        forestInstancedMesh = null;
    }
    if (!forestData.length) return;

    // Stylized faceted pine/canopy cone anchored at its base
    const treeGeo = new THREE.ConeGeometry(0.95, 2.75, 6);
    treeGeo.translate(0, 1.35, 0);

    const treeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: true
    });

    const mesh = new THREE.InstancedMesh(treeGeo, treeMat, forestData.length);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const palette = {
        mallorn: new THREE.Color(0xe0b13a),   // Lothlorien Golden Wood!
        mirkwood: new THREE.Color(0x213d25),  // Dark brooding Mirkwood
        fangorn: new THREE.Color(0x2d522f),   // Ancient deep mossy Fangorn
        temperate: new THREE.Color(0x3f6e38)  // Old Forest, Trollshaws, Ithilien, Lindon
    };

    for (let i = 0; i < forestData.length; i++) {
        const t = forestData[i];
        const { x, z } = mapToWorldXZ(t.lat, t.lng);
        const y = terrainModel.sampleWorldY(t.lat, t.lng);
        const hScale = t.type === 'fangorn' ? 1.25 : (t.type === 'mallorn' ? 1.15 : 1.0);

        dummy.position.set(x, y - 0.12, z);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.scale.set(t.scale, t.scale * hScale, t.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        color.copy(palette[t.type] || palette.temperate);
        color.offsetHSL(t.tint * 0.15, t.tint * 0.25, t.tint * 0.35);
        mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.visible = mapStyles[mapStyleIdx].id !== 'parchment';
    scene.add(mesh);
    forestInstancedMesh = mesh;
}

function updateInstancedForestHeights() {
    if (!forestInstancedMesh || !forestData.length) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < forestData.length; i++) {
        const t = forestData[i];
        const { x, z } = mapToWorldXZ(t.lat, t.lng);
        const y = terrainModel.sampleWorldY(t.lat, t.lng);
        const hScale = t.type === 'fangorn' ? 1.25 : (t.type === 'mallorn' ? 1.15 : 1.0);
        dummy.position.set(x, y - 0.12, z);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.scale.set(t.scale, t.scale * hScale, t.scale);
        dummy.updateMatrix();
        forestInstancedMesh.setMatrixAt(i, dummy.matrix);
    }
    forestInstancedMesh.instanceMatrix.needsUpdate = true;
}

// Carved dark-walnut & antique-gold relief plinth beneath the map
function createMapPlinth() {
    const group = new THREE.Group();

    const slabGeo = new THREE.BoxGeometry(WORLD_WIDTH + 10, 10, WORLD_HEIGHT + 10);
    const slabMat = new THREE.MeshStandardMaterial({
        color: 0x18120d,
        roughness: 0.85,
        metalness: 0.12
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    // Keep top of plinth safely at y = -6.5 so deep oceans never sink into the dark slab!
    slab.position.y = -11.5;
    group.add(slab);

    // Subtle antique gold brass border trim around map edges
    const trimPts = [
        new THREE.Vector3(-WORLD_WIDTH / 2 - 2.2, -1.8, -WORLD_HEIGHT / 2 - 2.2),
        new THREE.Vector3(WORLD_WIDTH / 2 + 2.2, -1.8, -WORLD_HEIGHT / 2 - 2.2),
        new THREE.Vector3(WORLD_WIDTH / 2 + 2.2, -1.8, WORLD_HEIGHT / 2 + 2.2),
        new THREE.Vector3(-WORLD_WIDTH / 2 - 2.2, -1.8, WORLD_HEIGHT / 2 + 2.2),
        new THREE.Vector3(-WORLD_WIDTH / 2 - 2.2, -1.8, -WORLD_HEIGHT / 2 - 2.2)
    ];
    const trimGeo = new THREE.BufferGeometry().setFromPoints(trimPts);
    const trimMat = new THREE.LineBasicMaterial({ color: 0xc9a24b, transparent: true, opacity: 0.55 });
    group.add(new THREE.Line(trimGeo, trimMat));

    return group;
}
scene.add(createMapPlinth());

// ============================================================================
// 3. MOUNT DOOM VOLCANIC EMBERS PARTICLE SYSTEM
// ============================================================================

function createEmberTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 220, 130, 1)');
    grad.addColorStop(0.35, 'rgba(255, 95, 25, 0.85)');
    grad.addColorStop(1, 'rgba(180, 20, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

const EMBER_COUNT = 55;
const emberPositions = new Float32Array(EMBER_COUNT * 3);
const emberSeeds = new Float32Array(EMBER_COUNT * 3);

for (let i = 0; i < EMBER_COUNT; i++) {
    emberSeeds[i * 3] = Math.random(); // phase
    emberSeeds[i * 3 + 1] = 0.6 + Math.random() * 1.1; // speed
    emberSeeds[i * 3 + 2] = Math.random() * Math.PI * 2; // angle
}

const emberGeo = new THREE.BufferGeometry();
emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
const emberMat = new THREE.PointsMaterial({
    size: 3.4,
    map: createEmberTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});
const emberPoints = new THREE.Points(emberGeo, emberMat);
scene.add(emberPoints);

function updateMountDoomEffects(timeSec) {
    const baseH = terrainModel.sampleWorldY(1772, 3626);
    doomLight.position.set(mountDoomXZ.x, baseH + 3.2, mountDoomXZ.z);
    doomLight.intensity = 15 + Math.sin(timeSec * 3.7) * 3.5 + Math.cos(timeSec * 7.3) * 1.8;

    const pos = emberGeo.attributes.position.array;
    for (let i = 0; i < EMBER_COUNT; i++) {
        const phase = (emberSeeds[i * 3] + timeSec * 0.16 * emberSeeds[i * 3 + 1]) % 1;
        const angle = emberSeeds[i * 3 + 2] + timeSec * 0.45;
        const spread = 1.2 + phase * 6.5;
        pos[i * 3] = mountDoomXZ.x + Math.cos(angle) * spread;
        pos[i * 3 + 1] = baseH + 0.8 + phase * 18.0;
        pos[i * 3 + 2] = mountDoomXZ.z + Math.sin(angle) * spread;
    }
    emberGeo.attributes.position.needsUpdate = true;
}

// ============================================================================
// 4. 3D TERRAIN-DRAPED STATIC PATH RIBBONS & TRAVELED HIGHLIGHT
// ============================================================================

function dedupePath(rawPoints, minStep = 2.0) {
    const out = [];
    for (let i = 0; i < rawPoints.length; i++) {
        const pt = rawPoints[i];
        if (!out.length) {
            out.push(pt);
        } else {
            const prev = out[out.length - 1];
            if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= minStep) {
                out.push(pt);
            }
        }
    }
    return out;
}

/**
 * Builds a clean, twist-free 3D terrain-draped ribbon using independent segment quads.
 * Completely eliminates bowtie twists and spikes at 180° hairpin turns (Isengard, Edoras, Helm's Deep).
 */
function buildRibbonGeometry(points, halfWidth, yOffset) {
    const clean = dedupePath(points, 1.5);
    if (clean.length < 2) return new THREE.BufferGeometry();

    const worldPts = clean.map(([lat, lng]) => {
        const { x, z } = mapToWorldXZ(lat, lng);
        const y = terrainModel.sampleWorldY(lat, lng) + yOffset;
        return new THREE.Vector3(x, y, z);
    });

    const segCount = worldPts.length - 1;
    const positions = new Float32Array(segCount * 4 * 3);
    const indices = [];

    const dir = new THREE.Vector3();
    const perp = new THREE.Vector3();

    let vCursor = 0;
    let qCount = 0;

    for (let i = 0; i < segCount; i++) {
        const p0 = worldPts[i];
        const p1 = worldPts[i + 1];

        dir.subVectors(p1, p0);
        dir.y = 0;
        if (dir.lengthSq() < 1e-6) continue;
        dir.normalize();

        // Slight longitudinal overlap so corners join seamlessly without hairline gaps
        const extX = dir.x * halfWidth * 0.45;
        const extZ = dir.z * halfWidth * 0.45;
        perp.set(-dir.z, 0, dir.x).multiplyScalar(halfWidth);

        const s0x = p0.x - extX, s0z = p0.z - extZ;
        const s1x = p1.x + extX, s1z = p1.z + extZ;

        const m0L = worldXZToMap(s0x - perp.x, s0z - perp.z);
        const m0R = worldXZToMap(s0x + perp.x, s0z + perp.z);
        const m1L = worldXZToMap(s1x - perp.x, s1z - perp.z);
        const m1R = worldXZToMap(s1x + perp.x, s1z + perp.z);

        const y0L = Math.max(p0.y, terrainModel.sampleWorldY(m0L.lat, m0L.lng) + yOffset);
        const y0R = Math.max(p0.y, terrainModel.sampleWorldY(m0R.lat, m0R.lng) + yOffset);
        const y1L = Math.max(p1.y, terrainModel.sampleWorldY(m1L.lat, m1L.lng) + yOffset);
        const y1R = Math.max(p1.y, terrainModel.sampleWorldY(m1R.lat, m1R.lng) + yOffset);

        const baseV = qCount * 4;
        positions[vCursor++] = s0x - perp.x; positions[vCursor++] = y0L; positions[vCursor++] = s0z - perp.z;
        positions[vCursor++] = s0x + perp.x; positions[vCursor++] = y0R; positions[vCursor++] = s0z + perp.z;
        positions[vCursor++] = s1x - perp.x; positions[vCursor++] = y1L; positions[vCursor++] = s1z - perp.z;
        positions[vCursor++] = s1x + perp.x; positions[vCursor++] = y1R; positions[vCursor++] = s1z + perp.z;

        indices.push(baseV, baseV + 2, baseV + 1, baseV + 1, baseV + 2, baseV + 3);
        qCount++;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, vCursor), 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
}

const pathMeshes = {};
const pathGroup = new THREE.Group();
pathGroup.visible = showPaths;
scene.add(pathGroup);

let progressRibbonMesh = null;

function buildAllStaticPathRibbons() {
    // Clear existing ribbons cleanly (used on startup and when relief scale changes)
    while (pathGroup.children.length > 0) {
        const child = pathGroup.children.pop();
        child.geometry.dispose();
        child.material.dispose();
    }

    const offsets = { frodo: 0.72, aragorn: 0.62, mp: 0.54, gandalf: 0.66 };
    for (const key of Object.keys(CHARACTERS)) {
        const cfg = CHARACTERS[key];
        const geo = buildRibbonGeometry(cfg.path, 0.26, offsets[key]);
        const mat = new THREE.MeshBasicMaterial({
            color: cfg.hex,
            transparent: true,
            opacity: key === activeChar ? 0.85 : 0.24,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = key === activeChar ? 4 : 2;
        pathGroup.add(mesh);
        pathMeshes[key] = mesh;
    }

    updateProgressRibbon();
}

function updateProgressRibbon() {
    if (progressRibbonMesh) {
        scene.remove(progressRibbonMesh);
        progressRibbonMesh.geometry.dispose();
        progressRibbonMesh.material.dispose();
        progressRibbonMesh = null;
    }

    const cfg = CHARACTERS[activeChar];
    const endIdx = liveIndices[activeChar];
    if (endIdx === null || endIdx === undefined || endIdx < 2) return;
    // In Chapters 1-2 Gandalf is in Hobbiton before his Orthanc escape, so don't draw 0..268 yet
    if (activeChar === 'gandalf' && currentIndex <= 1) return;

    const slice = cfg.path.slice(0, Math.min(cfg.path.length, endIdx + 1));
    const geo = buildRibbonGeometry(slice, 0.40, 0.84);
    const mat = new THREE.MeshBasicMaterial({
        color: cfg.hex,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    progressRibbonMesh = new THREE.Mesh(geo, mat);
    progressRibbonMesh.renderOrder = 6;
    progressRibbonMesh.visible = showPaths;
    scene.add(progressRibbonMesh);
}

// ============================================================================
// 5. 3D CHARACTER BEACONS (INCLUDING SPINNING GOLDEN ONE RING FOR FRODO)
// ============================================================================

const beacons = {};

function createCharacterBeacon(key) {
    const cfg = CHARACTERS[key];
    const group = new THREE.Group();

    // Glowing ground halo
    const ringGeo = new THREE.RingGeometry(1.5, 2.35, 32);
    const ringMat = new THREE.MeshBasicMaterial({
        color: cfg.hex,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const halo = new THREE.Mesh(ringGeo, ringMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.25;
    group.add(halo);

    // Subtle vertical light pin
    const spireGeo = new THREE.CylinderGeometry(0.14, 0.28, 4.5, 12);
    const spireMat = new THREE.MeshBasicMaterial({
        color: cfg.hex,
        transparent: true,
        opacity: 0.7
    });
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = 2.4;
    group.add(spire);

    // Special 3D Spinning Golden One Ring for Frodo!
    let specialMesh = null;
    if (key === 'frodo') {
        const torusGeo = new THREE.TorusGeometry(1.45, 0.32, 16, 36);
        const torusMat = new THREE.MeshStandardMaterial({
            color: 0xffd15c,
            emissive: 0x9c5508,
            emissiveIntensity: 0.65,
            metalness: 0.92,
            roughness: 0.18
        });
        specialMesh = new THREE.Mesh(torusGeo, torusMat);
        specialMesh.position.y = 4.2;
        group.add(specialMesh);
    } else {
        const orbGeo = new THREE.OctahedronGeometry(0.85, 0);
        const orbMat = new THREE.MeshStandardMaterial({
            color: cfg.hex,
            emissive: cfg.hex,
            emissiveIntensity: 0.6,
            metalness: 0.4,
            roughness: 0.25
        });
        specialMesh = new THREE.Mesh(orbGeo, orbMat);
        specialMesh.position.y = 4.6;
        group.add(specialMesh);
    }

    group.userData = { halo, spire, specialMesh };
    scene.add(group);
    return group;
}

for (const key of Object.keys(CHARACTERS)) {
    beacons[key] = createCharacterBeacon(key);
}

function syncBeaconWorldPositions() {
    for (const key of Object.keys(CHARACTERS)) {
        const coord = liveCoords[key];
        const beacon = beacons[key];
        if (!coord) {
            beacon.visible = false;
            continue;
        }
        beacon.visible = true;
        const { x, z } = mapToWorldXZ(coord[0], coord[1]);
        const y = terrainModel.sampleWorldY(coord[0], coord[1]) + 0.55;
        beacon.position.set(x, y, z);
    }
}

// ============================================================================
// 6. PROJECTED SVG MEDALLIONS & SMART CO-LOCATION CLUSTERING
// ============================================================================

const medallionEls = {};
for (const key of Object.keys(CHARACTERS)) {
    const cfg = CHARACTERS[key];
    const el = document.createElement('div');
    el.className = 'map-medallion';
    el.style.setProperty('--m-color', cfg.color);
    el.innerHTML = `
        <div class="medallion-tag">${cfg.name}</div>
        <div class="medallion-disc">${cfg.svg}</div>
        <div class="medallion-stem"></div>
    `;
    el.addEventListener('click', (e) => {
        e.stopPropagation();
        expandedClusterKey = null;
        focusCharacter(key, true);
    });
    markerLayerEl.appendChild(el);
    medallionEls[key] = el;
}

// Pool of cluster badges (at most 2 clusters possible with 4 characters)
const clusterPool = [];
for (let i = 0; i < 2; i++) {
    const el = document.createElement('div');
    el.className = 'cluster-medallion';
    el.style.display = 'none';
    el.innerHTML = `
        <div class="cluster-fan"></div>
        <div class="cluster-disc">
            <span class="cluster-count"></span>
            <div class="cluster-dots"></div>
        </div>
        <div class="medallion-stem" style="--m-color: #f3d689;"></div>
    `;
    el.querySelector('.cluster-disc').addEventListener('click', (e) => {
        e.stopPropagation();
        const k = el.dataset.clusterKey;
        expandedClusterKey = expandedClusterKey === k ? null : k;
    });
    markerLayerEl.appendChild(el);
    clusterPool.push(el);
}

viewportEl.addEventListener('click', () => {
    expandedClusterKey = null;
});

function getGandalfState() {
    if (currentIndex <= 16) return 'grey';
    if (currentIndex <= 20) return 'fallen';
    return 'white';
}

function getCharacterDisplayName(key) {
    if (key === 'gandalf') {
        const st = getGandalfState();
        if (st === 'grey') return 'Gandalf the Grey';
        if (st === 'fallen') return 'Gandalf (Fallen)';
        return 'Gandalf the White';
    }
    return CHARACTERS[key].name;
}

function getCharacterRole(key) {
    if (key === 'gandalf') {
        const st = getGandalfState();
        if (st === 'grey') return 'Istari · Gandalf the Grey';
        if (st === 'fallen') return 'Fallen at Khazad-dûm · Zirakzigil';
        return 'Reborn · Gandalf the White';
    }
    return CHARACTERS[key].role;
}

function syncGandalfAppearance() {
    const isWhite = getGandalfState() === 'white';
    const b = beacons.gandalf;
    if (b) {
        const { halo, spire, specialMesh } = b.userData;
        const accentHex = isWhite ? 0xffe07d : 0xc26bf7;
        halo.material.color.setHex(accentHex);
        spire.material.color.setHex(accentHex);
        specialMesh.material.color.setHex(isWhite ? 0xfff8e6 : 0xc26bf7);
        specialMesh.material.emissive.setHex(isWhite ? 0xffd260 : 0xc26bf7);
        specialMesh.material.emissiveIntensity = isWhite ? 1.15 : 0.6;
    }
    if (medallionEls.gandalf) {
        medallionEls.gandalf.classList.toggle('gandalf-white', isWhite);
    }
}

// Floating Cartographic Atlas Labels (complete parchment names shown cleanly in Biomes mode)
const landmarkItems = LANDMARKS.map(lm => {
    const kind = lm.kind || 'place';
    const el = document.createElement('div');
    el.className = `landmark-label tier-${lm.tier} kind-${kind}`;
    el.innerHTML = `<span class="landmark-pip"></span><span class="landmark-name">${lm.name}</span>`;
    landmarkLayerEl.appendChild(el);
    const { x, z } = mapToWorldXZ(lm.lat, lm.lng);
    return { ...lm, kind, x, z, el };
});

// Ultra-fast heightfield ray-march (< 0.03 ms/frame) to check if a 3D mountain ridge blocks
// the camera's line of sight to a map label
function isOccludedByTerrain(tx, ty, tz) {
    if (!is3DMode || terrainModel.reliefScale < 0.5) return false;
    const cx = camera.position.x;
    const cy = camera.position.y;
    const cz = camera.position.z;
    const dx = tx - cx;
    const dy = ty - cy;
    const dz = tz - cz;

    // 14 samples along camera -> target ray (skipping camera near-end and target itself)
    const steps = 14;
    for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const px = cx + dx * t;
        const py = cy + dy * t;
        const pz = cz + dz * t;
        if (Math.abs(px) > WORLD_WIDTH * 0.5 || Math.abs(pz) > WORLD_HEIGHT * 0.5) continue;
        const { lat, lng } = worldXZToMap(px, pz);
        const groundY = terrainModel.sampleWorldY(lat, lng);
        if (groundY > py + 0.65) {
            return true;
        }
    }
    return false;
}

function updateProjectedLandmarks(markerScreenPts) {
    const showLandmarks = mapStyles[mapStyleIdx].id === 'biomes';
    landmarkLayerEl.classList.toggle('hidden', !showLandmarks);
    if (!showLandmarks) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const camDist = camera.position.distanceTo(controls.target);

    for (let i = 0; i < landmarkItems.length; i++) {
        const lm = landmarkItems[i];
        // Progressive zoom reveal: tier-1 always visible; tier-2 appears smoothly on zoom
        if (lm.tier === 2 && camDist > (lm.kind === 'place' ? 240 : 285)) {
            lm.el.style.display = 'none';
            continue;
        }
        const yLift = lm.kind === 'place' ? 2.4 : 1.0;
        const y = terrainModel.sampleWorldY(lm.lat, lm.lng) + yLift;
        projVec.set(lm.x, y, lm.z).project(camera);
        if (projVec.z > 1) {
            lm.el.style.display = 'none';
            continue;
        }
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;

        if (sx < -60 || sx > w + 60 || sy < -30 || sy > h + 30) {
            lm.el.style.display = 'none';
            continue;
        }

        // Hide places & labels physically blocked behind 3D mountain ridges in current camera POV!
        if (isOccludedByTerrain(lm.x, y, lm.z)) {
            lm.el.style.display = 'none';
            continue;
        }

        let crowded = false;
        for (let m = 0; m < markerScreenPts.length; m++) {
            if (Math.hypot(markerScreenPts[m].sx - sx, markerScreenPts[m].sy - sy) < 46) {
                crowded = true;
                break;
            }
        }
        lm.el.style.display = 'flex';
        lm.el.style.opacity = crowded ? '0.16' : '1';
        lm.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
}

const projVec = new THREE.Vector3();

function updateProjectedMarkers() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const screenPts = [];

    for (const key of Object.keys(CHARACTERS)) {
        const beacon = beacons[key];
        if (!beacon.visible) {
            medallionEls[key].style.display = 'none';
            continue;
        }
        projVec.copy(beacon.position);
        projVec.y += 5.4; // Float just above the 3D beacon
        projVec.project(camera);

        // Hide if behind camera
        if (projVec.z > 1) {
            medallionEls[key].style.display = 'none';
            continue;
        }

        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        screenPts.push({ key, sx, sy, depth: projVec.z });
    }

    // Greedy screen-space clustering (threshold 36px)
    const used = new Set();
    const clusters = [];
    const singles = [];

    for (let i = 0; i < screenPts.length; i++) {
        if (used.has(i)) continue;
        const group = [screenPts[i]];
        used.add(i);
        for (let j = i + 1; j < screenPts.length; j++) {
            if (used.has(j)) continue;
            const d = Math.hypot(screenPts[i].sx - screenPts[j].sx, screenPts[i].sy - screenPts[j].sy);
            if (d < 36) {
                group.push(screenPts[j]);
                used.add(j);
            }
        }
        if (group.length > 1) clusters.push(group);
        else singles.push(group[0]);
    }

    // Hide all medallions first, then show singles
    for (const key of Object.keys(CHARACTERS)) {
        medallionEls[key].style.display = 'none';
    }

    for (const s of singles) {
        const el = medallionEls[s.key];
        el.style.display = 'flex';
        el.style.transform = `translate3d(${s.sx.toFixed(1)}px, ${s.sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.zIndex = s.key === activeChar ? '45' : '30';
        el.classList.toggle('is-active', s.key === activeChar);
        const tag = el.querySelector('.medallion-tag');
        const label = getCharacterDisplayName(s.key);
        if (tag.textContent !== label) tag.textContent = label;
    }

    // Render cluster badges
    for (let i = 0; i < clusterPool.length; i++) {
        const el = clusterPool[i];
        if (i >= clusters.length) {
            el.style.display = 'none';
            continue;
        }
        const grp = clusters[i];
        const avgX = grp.reduce((acc, p) => acc + p.sx, 0) / grp.length;
        const avgY = grp.reduce((acc, p) => acc + p.sy, 0) / grp.length;
        const clusterKey = grp.map(p => p.key).sort().join('-');

        el.style.display = 'flex';
        el.style.transform = `translate3d(${avgX.toFixed(1)}px, ${avgY.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.zIndex = '50';
        el.classList.toggle('expanded', expandedClusterKey === clusterKey);

        if (el.dataset.clusterKey !== clusterKey || el.dataset.chapterIdx !== String(currentIndex)) {
            el.dataset.clusterKey = clusterKey;
            el.dataset.chapterIdx = String(currentIndex);
            el.querySelector('.cluster-count').textContent = String(grp.length);
            el.querySelector('.cluster-dots').innerHTML = grp
                .map(p => `<span class="cluster-dot" style="background:${CHARACTERS[p.key].color}; color:${CHARACTERS[p.key].color};"></span>`)
                .join('');

            const fan = el.querySelector('.cluster-fan');
            fan.innerHTML = '';
            for (const p of grp) {
                const btn = document.createElement('button');
                btn.className = 'fan-item';
                btn.innerHTML = `<span class="char-dot" style="background:${CHARACTERS[p.key].color}; box-shadow:0 0 8px ${CHARACTERS[p.key].color};"></span><span>${getCharacterDisplayName(p.key)}</span>`;
                btn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    expandedClusterKey = null;
                    focusCharacter(p.key, true);
                });
                fan.appendChild(btn);
            }
        }
    }

    updateProjectedLandmarks(screenPts);
}

// ============================================================================
// 7. SMOOTH 3D / 2D CAMERA FLY-TO ENGINE
// ============================================================================

let cameraAnim = null;

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function flyToMapCoord(lat, lng, options = {}) {
    const {
        distance = is3DMode ? 128 : 150,
        duration = 1150,
        polarAngle = is3DMode ? 0.84 : 0.02,
        azimuth = is3DMode ? -0.18 : 0.0
    } = options;

    const { x, z } = mapToWorldXZ(lat, lng);
    const y = terrainModel.sampleWorldY(lat, lng);
    const endTarget = new THREE.Vector3(x, y, z);

    const offset = new THREE.Vector3().setFromSphericalCoords(distance, polarAngle, azimuth);
    const endPos = endTarget.clone().add(offset);

    cameraAnim = {
        startTime: performance.now(),
        duration,
        startPos: camera.position.clone(),
        endPos,
        startTarget: controls.target.clone(),
        endTarget
    };
}

function flyToOverview() {
    const endTarget = new THREE.Vector3(0, 4, 0);
    const dist = is3DMode ? 430 : 495;
    const polar = is3DMode ? 0.72 : 0.02;
    const offset = new THREE.Vector3().setFromSphericalCoords(dist, polar, 0);
    cameraAnim = {
        startTime: performance.now(),
        duration: 1200,
        startPos: camera.position.clone(),
        endPos: endTarget.clone().add(offset),
        startTarget: controls.target.clone(),
        endTarget
    };
}

// Cancel flyTo if user manually grabs the camera
controls.addEventListener('start', () => {
    cameraAnim = null;
});

function updateCameraAnimation(now) {
    if (!cameraAnim) return;
    const elapsed = now - cameraAnim.startTime;
    const t = Math.min(1, elapsed / cameraAnim.duration);
    const e = easeInOutCubic(t);

    camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, e);
    controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, e);

    if (t >= 1) cameraAnim = null;
}

function clampPanBounds() {
    const maxX = WORLD_WIDTH * 0.48;
    const maxZ = WORLD_HEIGHT * 0.48;
    controls.target.x = Math.max(-maxX, Math.min(maxX, controls.target.x));
    controls.target.z = Math.max(-maxZ, Math.min(maxZ, controls.target.z));
    controls.target.y = Math.max(-5, Math.min(45, controls.target.y));
}

// ============================================================================
// 8. TERRAIN MESH BUILD & RELIEF UPDATES
// ============================================================================

function applyTerrainDisplacement() {
    if (!terrainGeometry) return;
    const pos = terrainGeometry.attributes.position;
    const scale = terrainModel.reliefScale;
    const heights = terrainModel.heights;
    for (let i = 0; i < pos.count; i++) {
        // PlaneGeometry rotated -PI/2 around X puts original Z into world Y
        pos.setY(i, heights[i] * scale);
    }
    pos.needsUpdate = true;
    terrainGeometry.computeVertexNormals();
}

function applyMapStyle() {
    if (!terrainMat) return;
    const style = mapStyles[mapStyleIdx];
    mapStyleLabel.textContent = style.label;
    btnMapStyle.classList.toggle('active', style.id !== 'parchment');

    if (style.id === 'parchment') {
        terrainMat.map = mapTextures.parchment;
        terrainMat.roughnessMap = null;
        terrainMat.roughness = 0.88;
        terrainShaderUniforms.uInkBlend.value = 0.0;
        terrainShaderUniforms.uReliefBoost.value = 0.42; // Crisp embossed relief shading on pale parchment!
        terrainShaderUniforms.uCoastWaves.value = 0.0;
    } else if (style.id === 'hybrid') {
        terrainMat.map = mapTextures.biomes;
        terrainMat.roughnessMap = mapTextures.roughness;
        terrainMat.roughness = 1.0;
        terrainShaderUniforms.uInkBlend.value = 1.0;
        terrainShaderUniforms.uReliefBoost.value = 0.22;
        terrainShaderUniforms.uCoastWaves.value = 1.0;
    } else {
        // Pure Biomes
        terrainMat.map = mapTextures.biomes;
        terrainMat.roughnessMap = mapTextures.roughness;
        terrainMat.roughness = 1.0;
        terrainShaderUniforms.uInkBlend.value = 0.0;
        terrainShaderUniforms.uReliefBoost.value = 0.20;
        terrainShaderUniforms.uCoastWaves.value = 1.0;
    }
    terrainMat.metalness = 0.0;
    terrainMat.needsUpdate = true;

    if (forestInstancedMesh) {
        forestInstancedMesh.visible = style.id !== 'parchment';
    }
    vectorRoadsGroup.visible = style.id !== 'parchment';
    if (sharedRoadMat) {
        sharedRoadMat.opacity = style.id === 'biomes' ? 0.84 : 0.52;
    }
}

function initTerrainWithImages(img, demImg, hydroRoadsImg, forestImg) {
    loadingStatusEl.textContent = 'Sculpting Hydraulic-Eroded Middle-earth DEM…';
    terrainModel.buildFromImages(img, demImg, forestImg);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

    // Keep parchmentTex at full native 5000x4334 resolution for razor-sharp 5K labels!
    const parchmentTex = new THREE.Texture(img);
    parchmentTex.colorSpace = THREE.SRGBColorSpace;
    parchmentTex.generateMipmaps = true;
    parchmentTex.minFilter = THREE.LinearMipmapLinearFilter;
    parchmentTex.magFilter = THREE.LinearFilter;
    parchmentTex.anisotropy = maxAniso;
    parchmentTex.needsUpdate = true;

    const { biomeCanvas, roughnessCanvas } = terrainModel.buildBiomeTextures(hydroRoadsImg);
    // Capture biome pixels once so roads blend seamlessly into the exact local soil/grass/ash color!
    const bReadCtx = biomeCanvas.getContext('2d', { willReadFrequently: true });
    biomeColorSampler = {
        data: bReadCtx.getImageData(0, 0, biomeCanvas.width, biomeCanvas.height).data,
        w: biomeCanvas.width,
        h: biomeCanvas.height
    };

    const biomeTex = new THREE.CanvasTexture(biomeCanvas);
    biomeTex.colorSpace = THREE.SRGBColorSpace;
    biomeTex.anisotropy = maxAniso;

    const roughTex = new THREE.CanvasTexture(roughnessCanvas);
    roughTex.anisotropy = maxAniso;

    mapTextures.biomes = biomeTex;
    mapTextures.parchment = parchmentTex;
    mapTextures.roughness = roughTex;
    terrainShaderUniforms.uParchmentMap.value = parchmentTex;
    terrainShaderUniforms.uWaterMaskMap.value = roughTex;

    terrainGeometry = new THREE.PlaneGeometry(
        WORLD_WIDTH,
        WORLD_HEIGHT,
        terrainModel.gridW,
        terrainModel.gridH
    );
    terrainGeometry.rotateX(-Math.PI / 2);
    applyTerrainDisplacement();

    terrainMat = new THREE.MeshStandardMaterial({
        map: mapTextures.biomes,
        roughnessMap: mapTextures.roughness,
        roughness: 1.0,
        metalness: 0.0
    });

    // GPU-native 5K crisp ink overlay + coastal shoreline surf waves (seas & lakes) + embossed slope hillshading
    terrainMat.onBeforeCompile = (shader) => {
        shader.uniforms.uParchmentMap = terrainShaderUniforms.uParchmentMap;
        shader.uniforms.uWaterMaskMap = terrainShaderUniforms.uWaterMaskMap;
        shader.uniforms.uInkBlend = terrainShaderUniforms.uInkBlend;
        shader.uniforms.uReliefBoost = terrainShaderUniforms.uReliefBoost;
        shader.uniforms.uCoastWaves = terrainShaderUniforms.uCoastWaves;
        shader.uniforms.uTime = terrainShaderUniforms.uTime;
        shader.uniforms.uSunDir = terrainShaderUniforms.uSunDir;

        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <common>',
                `#include <common>
                varying vec3 vTerrainWorldNormal;`
            )
            .replace(
                '#include <beginnormal_vertex>',
                `#include <beginnormal_vertex>
                vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
            );

        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                `#include <common>
                uniform sampler2D uParchmentMap;
                uniform sampler2D uWaterMaskMap;
                uniform float uInkBlend;
                uniform float uReliefBoost;
                uniform float uCoastWaves;
                uniform float uTime;
                uniform vec3 uSunDir;
                varying vec3 vTerrainWorldNormal;`
            )
            .replace(
                '#include <map_fragment>',
                `#include <map_fragment>
                // Gentle animated shoreline waves along all seas & lakes (deep open water stays calm!)
                if (uCoastWaves > 0.5) {
                    vec3 wm = texture2D(uWaterMaskMap, vMapUv).rgb;
                    if (wm.r > 0.72 && wm.b < 0.24) {
                        float shoreD = wm.b;
                        float along = sin(vMapUv.x * 52.0 + vMapUv.y * 41.0) * 0.55
                                    + sin(vMapUv.x * 89.0 - vMapUv.y * 67.0) * 0.30;
                        float nearCoast = smoothstep(0.22, 0.012, shoreD);
                        float surfWave = 0.5 + 0.5 * sin(shoreD * 46.0 - uTime * 1.55 + along);
                        float foamLine = smoothstep(0.70, 0.96, surfWave) * nearCoast * 0.28;
                        float shoreEdge = smoothstep(0.052, 0.008, shoreD) * 0.20;
                        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.94, 0.99), clamp(foamLine + shoreEdge, 0.0, 0.40));
                    }
                }
                if (uInkBlend > 0.01) {
                    vec3 parchLinear = texture2D(uParchmentMap, vMapUv).rgb;
                    float parchLum = dot(parchLinear, vec3(0.299, 0.587, 0.114));
                    float inkMask = smoothstep(0.54, 0.09, parchLum);
                    vec3 crispInk = vec3(0.022, 0.016, 0.012);
                    diffuseColor.rgb = mix(diffuseColor.rgb, crispInk, inkMask * 0.90 * uInkBlend);
                }
                // Embossed cartographic hillshading synced dynamically with sunLight
                vec3 nW = normalize(vTerrainWorldNormal);
                float slope = 1.0 - clamp(nW.y, 0.0, 1.0);
                float shade = dot(nW, normalize(uSunDir));
                float emboss = 1.0 + clamp(shade - 0.35, -0.65, 0.45) * uReliefBoost * (0.4 + slope * 2.2);
                diffuseColor.rgb *= emboss;`
            );
    };

    terrainMesh = new THREE.Mesh(terrainGeometry, terrainMat);
    terrainMesh.castShadow = true;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    loadingStatusEl.textContent = 'Raising Towers, Settlements, Roads & Forests…';
    forestData = terrainModel.generateForestTrees(3200);
    buildInstancedForest();
    buildVectorDottedRoads();
    landmarkTowers = new LandmarkTowers(scene, terrainModel);
    applyMapStyle();

    buildAllStaticPathRibbons();
    rebuildCustomRiverMeshes();
    updateChapterUI(true);

    setTimeout(() => {
        loadingOverlayEl.classList.add('fade-out');
    }, 220);
}

// Load map.webp, hydraulic-eroded DEM, fine streams mask, and pixel-exact forest canopy mask in parallel
function loadImageAsset(src) {
    return new Promise((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error(`Failed to load ${src}`));
        im.src = src;
    });
}

Promise.all([
    loadImageAsset('map.webp'),
    loadImageAsset('dem_aligned.png?v=2'),
    loadImageAsset('hydro_roads_mask.png'),
    loadImageAsset('forest_mask.png?v=2')
])
    .then(([img, demImg, hydroRoadsImg, forestImg]) => {
        requestAnimationFrame(() => initTerrainWithImages(img, demImg, hydroRoadsImg, forestImg));
    })
    .catch((err) => {
        loadingStatusEl.textContent = `${err.message} — run via local web server (python3 -m http.server 8080).`;
    });

// ============================================================================
// 9. UI WIRING: CHAPTERS, CHARACTERS, 2D/3D, RELIEF & PATH CURATOR + CSV
// ============================================================================

const bookBadgeEl = document.getElementById('book-badge');
const chapterTitleEl = document.getElementById('chapter-title');
const chapterDescEl = document.getElementById('chapter-desc');
const chapterSelectEl = document.getElementById('chapter-select');
const chapterScrubberEl = document.getElementById('chapter-scrubber');
const progressBarEl = document.getElementById('progress-bar');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

const statFocusEl = document.getElementById('stat-focus');
const statFocusDescEl = document.getElementById('stat-focus-desc');
const statTimeEl = document.getElementById('stat-time');
const statDateEl = document.getElementById('stat-date');
const statDistEl = document.getElementById('stat-distance');
const pillGandalfNameEl = document.getElementById('pill-gandalf-name');
const focusCardDockEl = document.getElementById('focus-card-dock');
const toolbarShellEl = document.getElementById('toolbar-shell');
const btnToolbarToggle = document.getElementById('btn-toolbar-toggle');

// Auto-hide bottom-right Focus / Telemetry card (flashes on journey navigation & pauses on hover)
let focusCardTimer = null;
let focusCardHovered = false;

function flashFocusCard(durationMs = 4500) {
    if (!focusCardDockEl) return;
    focusCardDockEl.classList.remove('auto-hidden');
    clearTimeout(focusCardTimer);
    if (!focusCardHovered) {
        focusCardTimer = setTimeout(() => {
            focusCardDockEl.classList.add('auto-hidden');
        }, durationMs);
    }
}

if (focusCardDockEl) {
    focusCardDockEl.addEventListener('mouseenter', () => {
        focusCardHovered = true;
        clearTimeout(focusCardTimer);
    });
    focusCardDockEl.addEventListener('mouseleave', () => {
        focusCardHovered = false;
        focusCardTimer = setTimeout(() => {
            focusCardDockEl.classList.add('auto-hidden');
        }, 1600);
    });
}

// Collapsible & hover-reveal Top-Right Toolbar Menu
let toolbarPinned = false;
let toolbarHoverTimer = null;

function setToolbarExpanded(expanded) {
    if (!toolbarShellEl) return;
    toolbarShellEl.classList.toggle('expanded', expanded);
    if (btnToolbarToggle) btnToolbarToggle.setAttribute('aria-expanded', String(expanded));
}

if (toolbarShellEl && btnToolbarToggle) {
    btnToolbarToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toolbarPinned = !toolbarPinned;
        toolbarShellEl.classList.toggle('pinned', toolbarPinned);
        setToolbarExpanded(toolbarPinned);
    });
    toolbarShellEl.addEventListener('mouseenter', () => {
        clearTimeout(toolbarHoverTimer);
        setToolbarExpanded(true);
    });
    toolbarShellEl.addEventListener('mouseleave', () => {
        if (toolbarPinned) return;
        clearTimeout(toolbarHoverTimer);
        toolbarHoverTimer = setTimeout(() => {
            if (!toolbarPinned) setToolbarExpanded(false);
        }, 1200);
    });
}

const btnMapStyle = document.getElementById('btn-map-style');
const mapStyleLabel = document.getElementById('map-style-label');
const btnViewMode = document.getElementById('btn-view-mode');
const viewModeLabel = document.getElementById('view-mode-label');
const btnDragMode = document.getElementById('btn-drag-mode');
const dragModeLabel = document.getElementById('drag-mode-label');
const btnPaths = document.getElementById('btn-paths');
const pathsLabel = document.getElementById('paths-label');
const btnRelief = document.getElementById('btn-relief');
const reliefLabel = document.getElementById('relief-label');
const btnSun = document.getElementById('btn-sun');
const sunLabel = document.getElementById('sun-label');
const btnOverview = document.getElementById('btn-overview');
const btnCurator = document.getElementById('btn-curator');
const btnCloseCurator = document.getElementById('btn-close-curator');
const curatorDrawer = document.getElementById('curator-drawer');

const aSlider = document.getElementById('a-slider');
const mpSlider = document.getElementById('mp-slider');
const gSlider = document.getElementById('g-slider');
const aValEl = document.getElementById('a-val');
const mpValEl = document.getElementById('mp-val');
const gValEl = document.getElementById('g-val');
const aVisibleEl = document.getElementById('a-visible');
const mpVisibleEl = document.getElementById('mp-visible');
const gVisibleEl = document.getElementById('g-visible');
const btnSaveChapter = document.getElementById('btn-save-chapter');
const btnResetCurator = document.getElementById('btn-reset-curator');
const btnDownloadCsv = document.getElementById('btn-download-csv');
const btnImportCsv = document.getElementById('btn-import-csv');
const csvFileInput = document.getElementById('csv-file-input');
const btnExportJs = document.getElementById('btn-export-js');
const curatorToastEl = document.getElementById('curator-toast');

// Populate chapter select dropdown
journeyData.forEach((step, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${idx + 1}. ${step.title}`;
    chapterSelectEl.appendChild(opt);
});

aSlider.max = String(aragornPath.length - 1);
mpSlider.max = String(merryPippinPath.length - 1);
gSlider.max = String(gandalfPath.length - 1);

function parseBookAndDesc(rawDesc) {
    const match = rawDesc.match(/^\((Book\s+[IVX]+)\)\s*(.*)$/i);
    if (match) return { book: match[1], cleanDesc: match[2] };
    return { book: 'LOTR', cleanDesc: rawDesc };
}

function showToast(msg) {
    curatorToastEl.textContent = msg;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
        curatorToastEl.textContent = '';
    }, 3200);
}

function updatePathStyles() {
    for (const key of Object.keys(pathMeshes)) {
        const mesh = pathMeshes[key];
        const isActive = key === activeChar;
        mesh.material.opacity = isActive ? 0.85 : 0.24;
        mesh.renderOrder = isActive ? 4 : 2;
    }
    updateProgressRibbon();
}

function focusCharacter(charKey, shouldFly = true) {
    activeChar = charKey;

    document.querySelectorAll('.char-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.char === charKey);
    });

    const displayName = getCharacterDisplayName(charKey);
    statFocusEl.textContent = displayName;
    statFocusDescEl.textContent = getCharacterRole(charKey);

    updatePathStyles();
    flashFocusCard(4500);

    if (shouldFly) {
        const targetCoord = liveCoords[charKey] || liveCoords.frodo;
        if (targetCoord) flyToMapCoord(targetCoord[0], targetCoord[1]);
    }
}

function syncCuratorInputs() {
    const syncOne = (idxVal, slider, valEl, checkEl) => {
        if (idxVal === null || idxVal === undefined) {
            checkEl.checked = false;
            slider.disabled = true;
            valEl.textContent = 'Off';
        } else {
            checkEl.checked = true;
            slider.disabled = false;
            slider.value = String(idxVal);
            valEl.textContent = String(idxVal);
        }
    };
    syncOne(liveIndices.aragorn, aSlider, aValEl, aVisibleEl);
    syncOne(liveIndices.mp, mpSlider, mpValEl, mpVisibleEl);
    syncOne(liveIndices.gandalf, gSlider, gValEl, gVisibleEl);
}

function updateChapterUI(shouldFly = true) {
    const step = journeyData[currentIndex];
    const { book, cleanDesc } = parseBookAndDesc(step.desc);

    bookBadgeEl.textContent = book;
    chapterTitleEl.textContent = `${currentIndex + 1}. ${step.title}`;
    chapterDescEl.textContent = cleanDesc;
    chapterSelectEl.value = String(currentIndex);
    chapterScrubberEl.value = String(currentIndex);

    const pct = (currentIndex / (journeyData.length - 1)) * 100;
    progressBarEl.style.width = `${pct}%`;

    btnPrev.disabled = currentIndex === 0;
    btnNext.disabled = currentIndex === journeyData.length - 1;

    statTimeEl.textContent = `Day ${step.daysElapsed}`;
    statDateEl.textContent = step.dateStr;
    statDistEl.textContent = `${step.distanceMiles.toLocaleString()} mi`;

    // Update Gandalf Grey / Fallen / White reincarnation state dynamically!
    const gState = getGandalfState();
    const gLabel = gState === 'grey' ? 'Gandalf (Grey)' : (gState === 'fallen' ? 'Gandalf (Fallen)' : 'Gandalf (White)');
    pillGandalfNameEl.textContent = gLabel;
    const gPill = document.querySelector('.char-pill[data-char="gandalf"]');
    if (gPill) {
        gPill.style.setProperty('--char-color', gState === 'white' ? '#ffe07d' : '#c26bf7');
    }
    syncGandalfAppearance();

    // Update live chronological path indices & coordinates
    liveIndices.frodo = indexTimelines.frodo[currentIndex];
    liveIndices.aragorn = indexTimelines.aragorn[currentIndex];
    liveIndices.mp = indexTimelines.mp[currentIndex];
    liveIndices.gandalf = indexTimelines.gandalf[currentIndex];

    liveCoords.frodo = step.coords;
    liveCoords.aragorn = indexToCoord('aragorn', liveIndices.aragorn);
    liveCoords.mp = indexToCoord('mp', liveIndices.mp);
    liveCoords.gandalf = indexToCoord('gandalf', liveIndices.gandalf);

    // Ch 62 ("The Grey Havens"): Gandalf sails West with Frodo, and Merry & Pippin ride to Mithlond to bid farewell!
    if (currentIndex === journeyData.length - 1) {
        liveCoords.gandalf = [3155, 1020];
        liveCoords.mp = [3155, 1020];
    }

    // Dim pills for characters not yet on the map in this chapter
    document.querySelectorAll('.char-pill').forEach(btn => {
        const k = btn.dataset.char;
        btn.classList.toggle('dimmed', !liveCoords[k]);
    });

    if (activeChar === 'gandalf') {
        statFocusEl.textContent = getCharacterDisplayName('gandalf');
        statFocusDescEl.textContent = getCharacterRole('gandalf');
    }

    expandedClusterKey = null;
    syncBeaconWorldPositions();
    updateProgressRibbon();
    syncCuratorInputs();

    if (shouldFly) {
        const focusCoord = liveCoords[activeChar] || liveCoords.frodo;
        flyToMapCoord(focusCoord[0], focusCoord[1]);
    }
}

// Character pill click handlers
document.querySelectorAll('.char-pill').forEach(btn => {
    btn.addEventListener('click', () => {
        focusCharacter(btn.dataset.char, true);
    });
});

// Chapter navigation handlers
btnPrev.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        updateChapterUI(true);
        flashFocusCard(4500);
    }
});

btnNext.addEventListener('click', () => {
    if (currentIndex < journeyData.length - 1) {
        currentIndex++;
        updateChapterUI(true);
        flashFocusCard(4500);
    }
});

chapterSelectEl.addEventListener('change', (e) => {
    currentIndex = Number(e.target.value);
    updateChapterUI(true);
    flashFocusCard(4500);
});

chapterScrubberEl.addEventListener('input', (e) => {
    currentIndex = Number(e.target.value);
    updateChapterUI(false);
    flashFocusCard(4500);
});
chapterScrubberEl.addEventListener('change', () => {
    const focusCoord = liveCoords[activeChar] || liveCoords.frodo;
    flyToMapCoord(focusCoord[0], focusCoord[1]);
});

// Map Style Cycle (Biomes -> Hybrid -> Parchment)
function cycleMapStyle() {
    mapStyleIdx = (mapStyleIdx + 1) % mapStyles.length;
    applyMapStyle();
}
btnMapStyle.addEventListener('click', cycleMapStyle);

// 2D / 3D Toggle
function toggle3DMode() {
    is3DMode = !is3DMode;
    btnViewMode.classList.toggle('active', is3DMode);
    viewModeLabel.textContent = is3DMode ? '3D' : '2D';
    controls.maxPolarAngle = is3DMode ? 1.24 : 0.04;
    controls.enableRotate = is3DMode;
    scene.fog.density = is3DMode ? 0.00145 : 0.00035;

    const focusCoord = liveCoords[activeChar] || liveCoords.frodo;
    flyToMapCoord(focusCoord[0], focusCoord[1], {
        polarAngle: is3DMode ? 0.84 : 0.02,
        azimuth: is3DMode ? -0.18 : 0,
        distance: is3DMode ? 128 : 165,
        duration: 950
    });
}
btnViewMode.addEventListener('click', toggle3DMode);

// Touchpad Drag Mode Toggle (Pan <-> 3D Orbit for effortless Mac trackpad navigation!)
function toggleDragMode() {
    orbitDragMode = !orbitDragMode;
    controls.mouseButtons = orbitDragMode
        ? { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }
        : { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
    btnDragMode.classList.toggle('active', orbitDragMode);
    dragModeLabel.textContent = orbitDragMode ? 'Drag: Orbit' : 'Drag: Pan';
}
btnDragMode.addEventListener('click', toggleDragMode);

// Nudge camera orbit/tilt cleanly via Q/E/W/S keys
function nudgeCameraAngles(deltaAzimuth, deltaPolar) {
    if (!is3DMode) return;
    cameraAnim = null;
    const offset = camera.position.clone().sub(controls.target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    sph.theta += deltaAzimuth;
    sph.phi = Math.max(0.08, Math.min(1.24, sph.phi + deltaPolar));
    offset.setFromSpherical(sph);
    camera.position.copy(controls.target).add(offset);
    controls.update();
}

// Paths Toggle (OFF by default)
function togglePaths() {
    showPaths = !showPaths;
    pathGroup.visible = showPaths;
    if (progressRibbonMesh) progressRibbonMesh.visible = showPaths;
    btnPaths.classList.toggle('active', showPaths);
    pathsLabel.textContent = showPaths ? 'Paths: On' : 'Paths: Off';
}
btnPaths.addEventListener('click', togglePaths);

// Relief Height Cycle
btnRelief.addEventListener('click', () => {
    reliefPresetIdx = (reliefPresetIdx + 1) % reliefPresets.length;
    const preset = reliefPresets[reliefPresetIdx];
    terrainModel.reliefScale = preset.scale;
    reliefLabel.textContent = preset.label;
    applyTerrainDisplacement();
    updateInstancedForestHeights();
    buildVectorDottedRoads();
    if (landmarkTowers) landmarkTowers.syncHeights();
    buildAllStaticPathRibbons();
    rebuildCustomRiverMeshes();
    syncBeaconWorldPositions();
});

// Sun Angle & Dynamic Shadow Cycle (Golden Hour -> Morning -> Noon -> Dusk)
function cycleSunPreset() {
    sunPresetIdx = (sunPresetIdx + 1) % SUN_PRESETS.length;
    const p = SUN_PRESETS[sunPresetIdx];
    sunLight.position.set(p.pos[0], p.pos[1], p.pos[2]);
    sunLight.color.setHex(p.color);
    sunLight.intensity = p.intensity;
    hemiLight.intensity = p.hemi;
    terrainShaderUniforms.uSunDir.value.set(p.pos[0], p.pos[1], p.pos[2]).normalize();
    sunLabel.textContent = p.label;
}
btnSun.addEventListener('click', cycleSunPreset);

// Overview Button
btnOverview.addEventListener('click', flyToOverview);

// Curator Drawer Toggle
function setCuratorOpen(open) {
    curatorOpen = open;
    curatorDrawer.classList.toggle('hidden', !open);
    btnCurator.classList.toggle('active', open);
    if (open) {
        closeLoreCard();
        syncCuratorInputs();
    } else if (isDrawingRiver) {
        setDrawingRiver(false);
    }
}
btnCurator.addEventListener('click', () => setCuratorOpen(!curatorOpen));
btnCloseCurator.addEventListener('click', () => setCuratorOpen(false));

// Curator Live Sliders & Visibility Checkboxes
function wireCuratorControl(charKey, pathArr, slider, valEl, checkEl) {
    slider.addEventListener('input', (e) => {
        const idx = Number(e.target.value);
        valEl.textContent = String(idx);
        liveIndices[charKey] = idx;
        liveCoords[charKey] = [...pathArr[idx]];
        syncBeaconWorldPositions();
        if (activeChar === charKey) updateProgressRibbon();
    });

    checkEl.addEventListener('change', (e) => {
        if (e.target.checked) {
            slider.disabled = false;
            const idx = Number(slider.value);
            valEl.textContent = String(idx);
            liveIndices[charKey] = idx;
            liveCoords[charKey] = [...pathArr[idx]];
        } else {
            slider.disabled = true;
            valEl.textContent = 'Off';
            liveIndices[charKey] = null;
            liveCoords[charKey] = null;
        }
        syncBeaconWorldPositions();
        if (activeChar === charKey) updateProgressRibbon();
    });
}

wireCuratorControl('aragorn', aragornPath, aSlider, aValEl, aVisibleEl);
wireCuratorControl('mp', merryPippinPath, mpSlider, mpValEl, mpVisibleEl);
wireCuratorControl('gandalf', gandalfPath, gSlider, gValEl, gVisibleEl);

btnSaveChapter.addEventListener('click', () => {
    indexTimelines.aragorn[currentIndex] = liveIndices.aragorn;
    indexTimelines.mp[currentIndex] = liveIndices.mp;
    indexTimelines.gandalf[currentIndex] = liveIndices.gandalf;
    persistTimelines();
    showToast(`Saved Chapter ${currentIndex + 1} locally.`);
});

btnResetCurator.addEventListener('click', () => {
    indexTimelines = buildDefaultIndexTimelines();
    localStorage.removeItem(STORAGE_KEY);
    updateChapterUI(false);
    showToast('Restored default timelines.');
});

// CSV / Excel Export
function csvEscape(val) {
    const s = String(val ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
}

btnDownloadCsv.addEventListener('click', () => {
    const headers = [
        'Chapter', 'Book', 'Title',
        'Frodo_Lat', 'Frodo_Lng',
        'Aragorn_Index', 'Aragorn_Lat', 'Aragorn_Lng',
        'MP_Index', 'MP_Lat', 'MP_Lng',
        'Gandalf_Index', 'Gandalf_Lat', 'Gandalf_Lng'
    ];
    const rows = [headers.join(',')];

    for (let i = 0; i < journeyData.length; i++) {
        const step = journeyData[i];
        const { book } = parseBookAndDesc(step.desc);
        const aI = indexTimelines.aragorn[i];
        const mI = indexTimelines.mp[i];
        const gI = indexTimelines.gandalf[i];
        const aC = indexToCoord('aragorn', aI);
        const mC = indexToCoord('mp', mI);
        const gC = indexToCoord('gandalf', gI);

        const row = [
            i + 1, book, step.title,
            step.coords[0], step.coords[1],
            aI ?? '', aC ? aC[0] : '', aC ? aC[1] : '',
            mI ?? '', mC ? mC[0] : '', mC ? mC[1] : '',
            gI ?? '', gC ? gC[0] : '', gC ? gC[1] : ''
        ];
        rows.push(row.map(csvEscape).join(','));
    }

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'middle_earth_character_positions.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded Excel-ready CSV.');
});

// CSV / Excel Import
btnImportCsv.addEventListener('click', () => csvFileInput.click());

function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
            else if (ch === '"') inQuotes = false;
            else cur += ch;
        } else {
            if (ch === '"') inQuotes = true;
            else if (ch === ',') { out.push(cur.trim()); cur = ''; }
            else cur += ch;
        }
    }
    out.push(cur.trim());
    return out;
}

csvFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length < 2) throw new Error('Empty CSV');

        const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());
        const idxOf = (name) => headers.indexOf(name.toLowerCase());

        const chCol = idxOf('Chapter');
        const aIdxCol = idxOf('Aragorn_Index');
        const aLatCol = idxOf('Aragorn_Lat');
        const aLngCol = idxOf('Aragorn_Lng');
        const mIdxCol = idxOf('MP_Index');
        const mLatCol = idxOf('MP_Lat');
        const mLngCol = idxOf('MP_Lng');
        const gIdxCol = idxOf('Gandalf_Index');
        const gLatCol = idxOf('Gandalf_Lat');
        const gLngCol = idxOf('Gandalf_Lng');

        let updatedCount = 0;
        const resolveIndex = (cols, idxC, latC, lngC, pathArr) => {
            const rawIdx = idxC >= 0 ? cols[idxC] : '';
            if (rawIdx !== '' && !Number.isNaN(Number(rawIdx))) {
                return Math.max(0, Math.min(pathArr.length - 1, Math.round(Number(rawIdx))));
            }
            const rawLat = latC >= 0 ? cols[latC] : '';
            const rawLng = lngC >= 0 ? cols[lngC] : '';
            if (rawLat !== '' && rawLng !== '' && !Number.isNaN(Number(rawLat)) && !Number.isNaN(Number(rawLng))) {
                return findClosestIndexInRange(pathArr, [Number(rawLat), Number(rawLng)]);
            }
            return null;
        };

        for (let r = 1; r < lines.length; r++) {
            const cols = parseCsvLine(lines[r]);
            const chNum = chCol >= 0 ? parseInt(cols[chCol], 10) - 1 : r - 1;
            if (Number.isNaN(chNum) || chNum < 0 || chNum >= journeyData.length) continue;

            indexTimelines.aragorn[chNum] = resolveIndex(cols, aIdxCol, aLatCol, aLngCol, aragornPath);
            indexTimelines.mp[chNum] = resolveIndex(cols, mIdxCol, mLatCol, mLngCol, merryPippinPath);
            indexTimelines.gandalf[chNum] = resolveIndex(cols, gIdxCol, gLatCol, gLngCol, gandalfPath);
            updatedCount++;
        }

        persistTimelines();
        updateChapterUI(false);
        showToast(`Imported ${updatedCount} chapters from CSV!`);
    } catch {
        showToast('Could not parse CSV. Check columns.');
    } finally {
        csvFileInput.value = '';
    }
});

// Copy JS Export
btnExportJs.addEventListener('click', async () => {
    const outStr =
        `const customAIndices = ${JSON.stringify(indexTimelines.aragorn)};\n` +
        `const customMPIndices = ${JSON.stringify(indexTimelines.mp)};\n` +
        `const customGIndices = ${JSON.stringify(indexTimelines.gandalf)};`;
    try {
        await navigator.clipboard.writeText(outStr);
        showToast('Copied JS timelines to clipboard!');
    } catch {
        showToast('Clipboard blocked — use Download CSV.');
    }
});

// ============================================================================
// 9B. INTERACTIVE 3D LANDMARK CLICK-TO-INSPECT & TOLKIEN LORE CARDS
// ============================================================================

const loreCardEl = document.getElementById('lore-card');
const loreRealmEl = document.getElementById('lore-realm');
const loreTitleEl = document.getElementById('lore-title');
const loreAltEl = document.getElementById('lore-alt');
const loreMetaEl = document.getElementById('lore-meta');
const loreDescEl = document.getElementById('lore-desc');
const btnCloseLore = document.getElementById('btn-close-lore');

const landmarkRaycaster = new THREE.Raycaster();
const landmarkPointer = new THREE.Vector2();
let clickDownPos = null;
let lastHoverCheck = 0;

function closeLoreCard() {
    loreCardEl.classList.add('hidden');
}
btnCloseLore.addEventListener('click', closeLoreCard);

/**
 * Evaluates minimum vertical clearance along the 3D sightline from candidate camera position
 * to a landmark target, ensuring mountains or ridges NEVER block the clicked ruin/tower!
 */
function measureSightlineClearance(cx, cy, cz, tx, ty, tz) {
    const steps = 18;
    let minClear = Infinity;
    for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const px = cx + (tx - cx) * t;
        const py = cy + (ty - cy) * t;
        const pz = cz + (tz - cz) * t;
        if (Math.abs(px) > WORLD_WIDTH * 0.5 || Math.abs(pz) > WORLD_HEIGHT * 0.5) continue;
        const { lat, lng } = worldXZToMap(px, pz);
        const groundY = terrainModel.sampleWorldY(lat, lng);
        const clearance = py - groundY;
        if (clearance < minClear) minClear = clearance;
    }
    return minClear;
}

function flyToLandmarkShowcase(lat, lng) {
    const { x, z } = mapToWorldXZ(lat, lng);
    const y = terrainModel.sampleWorldY(lat, lng);
    const endTarget = new THREE.Vector3(x, y + 1.5, z);

    let endPos;
    if (!is3DMode) {
        endPos = endTarget.clone().add(new THREE.Vector3(0, 72, 1.0));
    } else {
        // Test 16 azimuths at scenic low-angle, then elevated fallback if nestled in a tight mountain pass
        const prefAngle = 0.26; // Classic south-southeast view (keeps North upward when unobstructed)
        const tiers = [
            { dist: 48, elev: 30 },
            { dist: 46, elev: 44 },
            { dist: 42, elev: 60 }
        ];
        let bestPos = null;
        let bestScore = -Infinity;

        for (let ti = 0; ti < tiers.length; ti++) {
            const { dist, elev } = tiers[ti];
            for (let k = 0; k < 16; k++) {
                const ang = prefAngle + (k / 16) * Math.PI * 2;
                const cx = x + Math.sin(ang) * dist;
                const cz = z + Math.cos(ang) * dist;
                const mCam = worldXZToMap(cx, cz);
                const groundAtCam = terrainModel.sampleWorldY(mCam.lat, mCam.lng);
                const cy = Math.max(y + elev, groundAtCam + 16);

                const clearance = measureSightlineClearance(cx, cy, cz, x, y + 1.6, z);
                // Shortest angular distance from preferred southern viewing angle
                let dAng = Math.abs(Math.atan2(Math.sin(ang - prefAngle), Math.cos(ang - prefAngle)));
                const unobstructed = clearance >= 3.5;

                // Strongly prefer unobstructed low-angle views close to southern orientation
                const score = (unobstructed ? 1000 : clearance * 25) - ti * 140 - dAng * 18 + Math.min(clearance, 18) * 1.5;
                if (score > bestScore) {
                    bestScore = score;
                    bestPos = new THREE.Vector3(cx, cy, cz);
                }
            }
            if (bestScore >= 850) break; // Found a crystal-clear low-angle sightline!
        }

        endPos = bestPos || endTarget.clone().add(new THREE.Vector3(14, 42, 48));
    }

    cameraAnim = {
        startTime: performance.now(),
        duration: 1050,
        startPos: camera.position.clone(),
        endPos,
        startTarget: controls.target.clone(),
        endTarget
    };
}

function openLandmarkLore(id, spec) {
    const entry = LORE_ENTRIES[id];
    if (!entry) return;
    if (curatorOpen) setCuratorOpen(false);
    // Position dynamically right below the top-right toolbar & stats panel so it NEVER overlaps!
    const topRightHud = document.querySelector('.top-right-hud');
    if (topRightHud) {
        const rect = topRightHud.getBoundingClientRect();
        const safeTop = Math.round(rect.bottom + 12);
        loreCardEl.style.top = `${safeTop}px`;
        loreCardEl.style.maxHeight = `${Math.max(180, window.innerHeight - safeTop - 195)}px`;
    }
    loreRealmEl.textContent = entry.realm;
    loreTitleEl.textContent = entry.name;
    loreAltEl.textContent = entry.altName;
    loreMetaEl.textContent = entry.meta;
    loreDescEl.textContent = entry.desc;
    loreCardEl.classList.remove('hidden');
    flyToLandmarkShowcase(spec.lat, spec.lng);
}

function updateRayPointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    landmarkPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    landmarkPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    landmarkRaycaster.setFromCamera(landmarkPointer, camera);
}

renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.button === 0) clickDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
    if (e.button !== 0 || !clickDownPos) return;
    const moved = Math.hypot(e.clientX - clickDownPos.x, e.clientY - clickDownPos.y);
    clickDownPos = null;
    if (moved > 5) return; // Ignore pan/orbit drags
    updateRayPointer(e);

    // If tracing a missing river, drop a waypoint onto the 3D terrain instead of opening lore cards
    if (isDrawingRiver && terrainMesh) {
        const hits = landmarkRaycaster.intersectObject(terrainMesh, false);
        if (hits.length > 0) {
            const pt = hits[0].point;
            const { lat, lng } = worldXZToMap(pt.x, pt.z);
            draftRiverPoints.push([
                Math.max(0, Math.min(4334, Math.round(lat))),
                Math.max(0, Math.min(5000, Math.round(lng)))
            ]);
            renderDrawnRiversList();
            rebuildCustomRiverMeshes();
        }
        return;
    }

    if (!landmarkTowers) return;
    const hit = landmarkTowers.getInteractiveHit(landmarkRaycaster);
    if (hit && LORE_ENTRIES[hit.id]) {
        openLandmarkLore(hit.id, hit.spec);
    }
});

// ============================================================================
// 9C. INTERACTIVE MISSING RIVER / STREAM DRAWING TOOL (IN CURATE DRAWER)
// ============================================================================

const drawPtCountEl = document.getElementById('draw-pt-count');
const riverNameInput = document.getElementById('river-name-input');
const btnDrawToggle = document.getElementById('btn-draw-toggle');
const btnDrawUndo = document.getElementById('btn-draw-undo');
const btnDrawFinish = document.getElementById('btn-draw-finish');
const drawnRiversListEl = document.getElementById('drawn-rivers-list');
const btnDownloadRivers = document.getElementById('btn-download-rivers');
const btnCopyRivers = document.getElementById('btn-copy-rivers');

let isDrawingRiver = false;
let draftRiverPoints = [];
let savedCustomRivers = (() => {
    try {
        const raw = localStorage.getItem(RIVERS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
})();

const customRiversGroup = new THREE.Group();
scene.add(customRiversGroup);

function persistCustomRivers() {
    try {
        localStorage.setItem(RIVERS_STORAGE_KEY, JSON.stringify(savedCustomRivers));
    } catch {
        // Ignore quota errors
    }
}

function rebuildCustomRiverMeshes() {
    while (customRiversGroup.children.length > 0) {
        const ch = customRiversGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
    }
    if (!terrainMesh) return;

    for (const river of savedCustomRivers) {
        if (!river.points || river.points.length < 2) continue;
        const geo = buildRibbonGeometry(river.points, 0.28, 0.42);
        const mat = new THREE.MeshBasicMaterial({
            color: 0x42b4f5,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = 4;
        customRiversGroup.add(mesh);
    }

    if (draftRiverPoints.length >= 2) {
        const geo = buildRibbonGeometry(draftRiverPoints, 0.34, 0.65);
        const mat = new THREE.MeshBasicMaterial({
            color: 0x72dcff,
            transparent: true,
            opacity: 0.98,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = 7;
        customRiversGroup.add(mesh);
    }
    if (draftRiverPoints.length >= 1) {
        const beadGeo = new THREE.SphereGeometry(0.55, 8, 8);
        const beadMat = new THREE.MeshBasicMaterial({ color: 0x9ce8ff });
        for (const [lat, lng] of draftRiverPoints) {
            const { x, z } = mapToWorldXZ(lat, lng);
            const y = terrainModel.sampleWorldY(lat, lng) + 0.75;
            const dot = new THREE.Mesh(beadGeo, beadMat);
            dot.position.set(x, y, z);
            customRiversGroup.add(dot);
        }
    }
}

function renderDrawnRiversList() {
    drawPtCountEl.textContent = `${draftRiverPoints.length} pts`;
    btnDrawUndo.disabled = draftRiverPoints.length === 0;
    btnDrawFinish.disabled = draftRiverPoints.length < 2;

    drawnRiversListEl.innerHTML = '';
    savedCustomRivers.forEach((river, idx) => {
        const row = document.createElement('div');
        row.className = 'road-list-item';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = river.name;
        const metaSpan = document.createElement('span');
        metaSpan.className = 'road-list-meta';
        metaSpan.textContent = `${river.points.length} pts`;
        const delBtn = document.createElement('button');
        delBtn.className = 'road-del-btn';
        delBtn.title = 'Delete river';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
            savedCustomRivers.splice(idx, 1);
            persistCustomRivers();
            renderDrawnRiversList();
            rebuildCustomRiverMeshes();
        });
        row.append(nameSpan, metaSpan, delBtn);
        drawnRiversListEl.appendChild(row);
    });
}

function setDrawingRiver(active) {
    isDrawingRiver = active;
    viewportEl.classList.toggle('drawing-cursor', active);
    btnDrawToggle.textContent = active ? 'Stop Drawing' : 'Start Drawing';
    btnDrawToggle.classList.toggle('primary', !active);
    if (active) showToast('Click map to drop river points. Drag still pans!');
}

btnDrawToggle.addEventListener('click', () => setDrawingRiver(!isDrawingRiver));

btnDrawUndo.addEventListener('click', () => {
    if (draftRiverPoints.length > 0) {
        draftRiverPoints.pop();
        renderDrawnRiversList();
        rebuildCustomRiverMeshes();
    }
});

btnDrawFinish.addEventListener('click', () => {
    if (draftRiverPoints.length < 2) return;
    const name = riverNameInput.value.trim() || `River ${savedCustomRivers.length + 1}`;
    savedCustomRivers.push({ name, points: [...draftRiverPoints] });
    draftRiverPoints = [];
    riverNameInput.value = '';
    persistCustomRivers();
    renderDrawnRiversList();
    rebuildCustomRiverMeshes();
    showToast(`Saved "${name}"!`);
});

function buildRiversExportJson() {
    const all = [...savedCustomRivers];
    if (draftRiverPoints.length >= 2) {
        all.push({ name: riverNameInput.value.trim() || 'Draft River', points: [...draftRiverPoints] });
    }
    return JSON.stringify(all, null, 2);
}

btnDownloadRivers.addEventListener('click', () => {
    const blob = new Blob([buildRiversExportJson()], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'middle_earth_missing_rivers.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded missing rivers JSON!');
});

btnCopyRivers.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(buildRiversExportJson());
        showToast('Copied missing rivers JSON!');
    } catch {
        showToast('Clipboard blocked — use Download Rivers JSON.');
    }
});

renderDrawnRiversList();

// Lightweight throttled hover cursor (max ~12 Hz, ~45 tiny spheres -> < 0.05 ms)
renderer.domElement.addEventListener('pointermove', (e) => {
    if (!landmarkTowers) return;
    const now = performance.now();
    if (now - lastHoverCheck < 80) return;
    lastHoverCheck = now;
    updateRayPointer(e);
    const hit = landmarkTowers.getInteractiveHit(landmarkRaycaster);
    viewportEl.classList.toggle('landmark-hover', Boolean(hit && LORE_ENTRIES[hit.id]));
});

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLoreCard();
        return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') {
        if (currentIndex < journeyData.length - 1) { currentIndex++; updateChapterUI(true); flashFocusCard(4500); }
    } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) { currentIndex--; updateChapterUI(true); flashFocusCard(4500); }
    } else if (e.code === 'Space') {
        e.preventDefault();
        toggle3DMode();
    } else if (e.key === 'r' || e.key === 'R') {
        flyToOverview();
    } else if (e.key === 'm' || e.key === 'M') {
        cycleMapStyle();
    } else if (e.key === 'p' || e.key === 'P') {
        togglePaths();
    } else if (e.key === 'o' || e.key === 'O') {
        toggleDragMode();
    } else if (e.key === 'l' || e.key === 'L') {
        cycleSunPreset();
    } else if (e.key === 'q' || e.key === 'Q') {
        nudgeCameraAngles(-0.18, 0);
    } else if (e.key === 'e' || e.key === 'E') {
        nudgeCameraAngles(0.18, 0);
    } else if (e.key === 'w' || e.key === 'W') {
        nudgeCameraAngles(0, -0.10);
    } else if (e.key === 's' || e.key === 'S') {
        nudgeCameraAngles(0, 0.10);
    } else if (e.key === '1') {
        focusCharacter('frodo', true);
    } else if (e.key === '2') {
        focusCharacter('aragorn', true);
    } else if (e.key === '3') {
        focusCharacter('mp', true);
    } else if (e.key === '4') {
        focusCharacter('gandalf', true);
    }
});

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================================
// 10. ANIMATION LOOP
// ============================================================================

const clock = new THREE.Clock();

function animate(now) {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    updateCameraAnimation(now);
    controls.update();
    clampPanBounds();

    // Animate 3D character beacons
    for (const key of Object.keys(beacons)) {
        const b = beacons[key];
        if (!b.visible) continue;
        const { halo, specialMesh } = b.userData;
        const pulse = 1 + Math.sin(t * 2.8 + (key === 'frodo' ? 0 : 1.5)) * 0.14;
        halo.scale.set(pulse, pulse, 1);
        if (key === 'frodo') {
            specialMesh.rotation.y = t * 1.4;
            specialMesh.rotation.x = Math.sin(t * 1.1) * 0.35 + 0.45;
            specialMesh.position.y = 4.2 + Math.sin(t * 2.2) * 0.35;
        } else {
            specialMesh.rotation.y = t * 1.1;
            specialMesh.position.y = 4.6 + Math.sin(t * 2.0 + 1.0) * 0.25;
        }
    }

    if (terrainMesh) {
        terrainShaderUniforms.uTime.value = t;
        updateMountDoomEffects(t);
    }
    if (landmarkTowers) {
        landmarkTowers.animate(t);
    }

    renderer.render(scene, camera);
    updateProjectedMarkers();
}

requestAnimationFrame(animate);
