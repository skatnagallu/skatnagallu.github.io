// Middle-earth Lore-Accurate 3D Relief, Pixel-Exact Waters, Biomes, Rivers & Forests
// Coordinate system matches data.js: lat in [0, 4334] (South -> North), lng in [0, 5000] (West -> East)

import { TRACED_RIVERS, USER_STREAMS } from './rivers.js';
import { CANONICAL_ROADS } from './roads.js';

export const MAP_WIDTH = 5000;
export const MAP_HEIGHT = 4334;
export const WORLD_WIDTH = 500;
export const WORLD_HEIGHT = (MAP_HEIGHT / MAP_WIDTH) * WORLD_WIDTH; // 433.4

export function mapToWorldXZ(lat, lng) {
    const x = (lng / MAP_WIDTH - 0.5) * WORLD_WIDTH;
    const z = -(lat / MAP_HEIGHT - 0.5) * WORLD_HEIGHT;
    return { x, z };
}

export function worldXZToMap(x, z) {
    const lng = (x / WORLD_WIDTH + 0.5) * MAP_WIDTH;
    const lat = (-z / WORLD_HEIGHT + 0.5) * MAP_HEIGHT;
    return { lat, lng };
}

// ============================================================================
// COMPLETE CANONICAL TOLKIEN ATLAS LABELS (aligned to map.webp & data.js)
// kind: 'region' (wide subtle realm text), 'sea' (italic ocean/bay text),
//       'range' (mountain range/forest text), 'place' (settlements & landmarks)
// ============================================================================

export const LANDMARKS = [
    // Major Seas, Bays & Inland Waters
    { name: 'Belegaer (The Great Sea)', lat: 1890, lng: 680, tier: 1, kind: 'sea' },
    { name: 'The Bay of Belfalas', lat: 985, lng: 2265, tier: 1, kind: 'sea' },
    { name: 'Gulf of Lune', lat: 3115, lng: 745, tier: 2, kind: 'sea' },
    { name: 'Ice Bay of Forochel', lat: 4005, lng: 1380, tier: 2, kind: 'sea' },
    { name: 'The Sea of Rhûn', lat: 2600, lng: 4520, tier: 1, kind: 'sea' },
    { name: 'The Sea of Núrnen', lat: 1320, lng: 4160, tier: 2, kind: 'sea' },
    { name: 'Lake Evendim', lat: 3465, lng: 1485, tier: 2, kind: 'sea' },

    // Major Realms & Regions
    { name: 'Northern Waste', lat: 4110, lng: 2860, tier: 1, kind: 'region' },
    { name: 'Forodwaith', lat: 3960, lng: 2310, tier: 2, kind: 'region' },
    { name: 'Eriador', lat: 2735, lng: 1650, tier: 1, kind: 'region' },
    { name: 'Arnor', lat: 3440, lng: 2120, tier: 1, kind: 'region' },
    { name: 'Rhovanion', lat: 2945, lng: 3220, tier: 1, kind: 'region' },
    { name: 'Rhûn', lat: 3060, lng: 4460, tier: 1, kind: 'region' },
    { name: 'Rohan', lat: 2125, lng: 2660, tier: 1, kind: 'region' },
    { name: 'Gondor', lat: 1665, lng: 2375, tier: 1, kind: 'region' },
    { name: 'Mordor', lat: 1525, lng: 3860, tier: 1, kind: 'region' },
    { name: 'Haradwaith', lat: 455, lng: 3240, tier: 1, kind: 'region' },
    { name: 'Near Harad', lat: 685, lng: 3995, tier: 1, kind: 'region' },
    { name: 'Far Harad', lat: 235, lng: 3250, tier: 2, kind: 'region' },
    { name: 'Khand', lat: 1125, lng: 4695, tier: 1, kind: 'region' },
    { name: 'South Gondor', lat: 950, lng: 3070, tier: 2, kind: 'region' },
    { name: 'Forlindon', lat: 3375, lng: 510, tier: 2, kind: 'region' },
    { name: 'Harlindon', lat: 2890, lng: 755, tier: 2, kind: 'region' },
    { name: 'The Shire', lat: 3035, lng: 1555, tier: 1, kind: 'region' },
    { name: 'Arthedain', lat: 3535, lng: 1620, tier: 2, kind: 'region' },
    { name: 'Cardolan', lat: 2960, lng: 2015, tier: 2, kind: 'region' },
    { name: 'Rhudaur', lat: 3380, lng: 2445, tier: 2, kind: 'region' },
    { name: 'Minhiriath', lat: 2560, lng: 1475, tier: 2, kind: 'region' },
    { name: 'Enedwaith', lat: 2255, lng: 1850, tier: 2, kind: 'region' },
    { name: 'Dunland', lat: 2450, lng: 2215, tier: 2, kind: 'region' },
    { name: 'Eregion', lat: 2815, lng: 2235, tier: 2, kind: 'region' },
    { name: 'The Wold', lat: 2310, lng: 2830, tier: 2, kind: 'region' },
    { name: 'The Brown Lands', lat: 2365, lng: 3130, tier: 2, kind: 'region' },
    { name: 'Anfalas', lat: 1495, lng: 1995, tier: 2, kind: 'region' },
    { name: 'Lebennin', lat: 1325, lng: 3025, tier: 2, kind: 'region' },
    { name: 'Ithilien', lat: 1795, lng: 3395, tier: 2, kind: 'region' },
    { name: 'Plateau of Gorgoroth', lat: 1690, lng: 3770, tier: 2, kind: 'region' },
    { name: 'Núrn', lat: 1455, lng: 3765, tier: 2, kind: 'region' },
    { name: 'Withered Heath', lat: 3725, lng: 3485, tier: 2, kind: 'region' },

    // Mountain Ranges, Forests & Notable Natural Features
    { name: 'The Misty Mountains', lat: 3055, lng: 2545, tier: 1, kind: 'range' },
    { name: 'Ered Luin', lat: 3630, lng: 960, tier: 1, kind: 'range' },
    { name: 'Ered Mithrim', lat: 3795, lng: 2990, tier: 1, kind: 'range' },
    { name: 'Ered Nimrais', lat: 1875, lng: 2075, tier: 1, kind: 'range' },
    { name: 'Ered Lithui', lat: 2015, lng: 4000, tier: 1, kind: 'range' },
    { name: 'Ephel Dúath', lat: 1365, lng: 3495, tier: 1, kind: 'range' },
    { name: 'Mirkwood', lat: 3165, lng: 3185, tier: 1, kind: 'range' },
    { name: 'Fangorn', lat: 2335, lng: 2560, tier: 1, kind: 'range' },
    { name: 'Iron Hills', lat: 3530, lng: 3920, tier: 1, kind: 'range' },
    { name: 'Emyn Uial', lat: 3655, lng: 1625, tier: 2, kind: 'range' },
    { name: 'North Downs', lat: 3535, lng: 1885, tier: 2, kind: 'range' },
    { name: 'Weather Hills', lat: 3340, lng: 1935, tier: 2, kind: 'range' },
    { name: 'Barrow-downs', lat: 3100, lng: 1710, tier: 2, kind: 'range' },
    { name: 'South Downs', lat: 3020, lng: 1925, tier: 2, kind: 'range' },
    { name: 'Tower Hills', lat: 3085, lng: 1215, tier: 2, kind: 'range' },
    { name: 'Old Forest', lat: 3130, lng: 1675, tier: 2, kind: 'range' },
    { name: 'Ettenmoors', lat: 3555, lng: 2375, tier: 2, kind: 'range' },
    { name: 'Emyn Muil', lat: 2150, lng: 3260, tier: 2, kind: 'range' },
    { name: 'Dead Marshes', lat: 2070, lng: 3325, tier: 2, kind: 'range' },
    { name: 'Dagorlad', lat: 2100, lng: 3495, tier: 2, kind: 'range' },
    { name: 'Pinnath Gelin', lat: 1585, lng: 2165, tier: 2, kind: 'range' },
    { name: 'Gap of Rohan', lat: 2095, lng: 2425, tier: 2, kind: 'range' },
    { name: 'Gladden Fields', lat: 2995, lng: 2825, tier: 2, kind: 'range' },
    { name: 'Eryn Vorn', lat: 2480, lng: 1255, tier: 2, kind: 'range' },

    // Tier 1 Iconic Settlements & Strongholds
    { name: 'Hobbiton', lat: 3172, lng: 1484, tier: 1, kind: 'place' },
    { name: 'Grey Havens', lat: 3155, lng: 1020, tier: 1, kind: 'place' },
    { name: 'Bree', lat: 3164, lng: 1790, tier: 1, kind: 'place' },
    { name: 'Rivendell', lat: 3201, lng: 2514, tier: 1, kind: 'place' },
    { name: 'Moria', lat: 2800, lng: 2477, tier: 1, kind: 'place' },
    { name: 'Lothlórien', lat: 2650, lng: 2735, tier: 1, kind: 'place' },
    { name: 'Erebor', lat: 3538, lng: 3421, tier: 1, kind: 'place' },
    { name: 'Isengard', lat: 2217, lng: 2335, tier: 1, kind: 'place' },
    { name: "Helm's Deep", lat: 2013, lng: 2423, tier: 1, kind: 'place' },
    { name: 'Edoras', lat: 1951, lng: 2589, tier: 1, kind: 'place' },
    { name: 'Minas Tirith', lat: 1627, lng: 3279, tier: 1, kind: 'place' },
    { name: 'The Black Gate', lat: 1965, lng: 3402, tier: 1, kind: 'place' },
    { name: 'Mount Doom', lat: 1772, lng: 3626, tier: 1, kind: 'place' },
    { name: 'Barad-dûr', lat: 1786, lng: 3738, tier: 1, kind: 'place' },
    { name: 'Dol Amroth', lat: 1370, lng: 2498, tier: 1, kind: 'place' },
    { name: 'Pelargir', lat: 1308, lng: 3158, tier: 1, kind: 'place' },
    { name: 'Umbar', lat: 245, lng: 2510, tier: 1, kind: 'place' },

    // Tier 2 Towns, Forts, Ruins & Landmarks (appear on zoom)
    { name: 'Michel Delving', lat: 3156, lng: 1394, tier: 2, kind: 'place' },
    { name: 'Bywater', lat: 3148, lng: 1510, tier: 2, kind: 'place' },
    { name: 'Buckland', lat: 3126, lng: 1608, tier: 2, kind: 'place' },
    { name: 'Forlond', lat: 3425, lng: 620, tier: 2, kind: 'place' },
    { name: 'Harlond', lat: 2990, lng: 740, tier: 2, kind: 'place' },
    { name: 'Himling', lat: 3845, lng: 430, tier: 2, kind: 'place' },
    { name: 'Annúminas', lat: 3382, lng: 1438, tier: 2, kind: 'place' },
    { name: 'Fornost', lat: 3415, lng: 1740, tier: 2, kind: 'place' },
    { name: 'Weathertop', lat: 3198, lng: 1965, tier: 2, kind: 'place' },
    { name: 'Tharbad', lat: 2722, lng: 1978, tier: 2, kind: 'place' },
    { name: 'Ost-in-Edhil', lat: 2742, lng: 2158, tier: 2, kind: 'place' },
    { name: 'Doors of Durin', lat: 2810, lng: 2394, tier: 2, kind: 'place' },
    { name: 'Lond Daer', lat: 2325, lng: 1618, tier: 2, kind: 'place' },
    { name: 'Carn Dûm', lat: 3825, lng: 2110, tier: 2, kind: 'place' },
    { name: 'Mount Gundabad', lat: 3770, lng: 2610, tier: 2, kind: 'place' },
    { name: 'Framsburg', lat: 3578, lng: 2782, tier: 2, kind: 'place' },
    { name: 'The Carrock', lat: 3340, lng: 2835, tier: 2, kind: 'place' },
    { name: "Thranduil's Halls", lat: 3448, lng: 3260, tier: 2, kind: 'place' },
    { name: 'Dale', lat: 3478, lng: 3440, tier: 2, kind: 'place' },
    { name: 'Esgaroth', lat: 3445, lng: 3432, tier: 2, kind: 'place' },
    { name: 'Dol Guldur', lat: 2685, lng: 3035, tier: 2, kind: 'place' },
    { name: 'Amon Hen', lat: 2506, lng: 2837, tier: 2, kind: 'place' },
    { name: 'Cair Andros', lat: 1738, lng: 3285, tier: 2, kind: 'place' },
    { name: 'Osgiliath', lat: 1635, lng: 3338, tier: 2, kind: 'place' },
    { name: 'Minas Morgul', lat: 1642, lng: 3425, tier: 2, kind: 'place' },
    { name: 'Erech', lat: 1749, lng: 2587, tier: 2, kind: 'place' },
    { name: 'Calembel', lat: 1586, lng: 2696, tier: 2, kind: 'place' },
    { name: 'Ethring', lat: 1578, lng: 2766, tier: 2, kind: 'place' },
    { name: 'Edhellond', lat: 1466, lng: 2576, tier: 2, kind: 'place' },
    { name: 'Linhir', lat: 1342, lng: 2884, tier: 2, kind: 'place' },
    { name: 'Tolfalas', lat: 1150, lng: 2780, tier: 2, kind: 'place' },
    { name: 'Andrast', lat: 1320, lng: 1515, tier: 2, kind: 'place' }
];

// ============================================================================
// MOUNTAIN RANGES & GEOLOGY
// ============================================================================

const MOUNTAIN_RIDGES = [
    // The Misty Mountains (Hithaeglir)
    {
        height: 1.0, radius: 155, rockType: 'alpine',
        points: [
            [3770, 2610], [3620, 2665], [3440, 2650], [3260, 2600],
            [3080, 2555], [2900, 2505], [2720, 2430], [2540, 2365],
            [2360, 2325], [2210, 2310]
        ]
    },
    // Mountains of Angmar
    {
        height: 0.76, radius: 120, rockType: 'alpine',
        points: [[3840, 2170], [3810, 2360], [3770, 2610]]
    },
    // Ered Mithrim (Grey Mountains)
    {
        height: 0.80, radius: 118, rockType: 'alpine',
        points: [[3770, 2610], [3715, 2860], [3725, 3120], [3755, 3360]]
    },
    // Ered Luin (Blue Mountains - North)
    {
        height: 0.72, radius: 130, rockType: 'blue',
        points: [[3980, 1140], [3860, 960], [3640, 895], [3400, 895], [3200, 910]]
    },
    // Ered Luin (Blue Mountains - South)
    {
        height: 0.58, radius: 120, rockType: 'blue',
        points: [[2930, 995], [2760, 1085], [2620, 1145]]
    },
    // Ered Nimrais (White Mountains)
    {
        height: 0.94, radius: 152, rockType: 'white',
        points: [
            [1540, 1730], [1740, 1950], [1865, 2200], [1900, 2410],
            [1850, 2630], [1770, 2870], [1710, 3090], [1665, 3255]
        ]
    },
    // Pinnath Gelin & Anfalas Foothills
    {
        height: 0.44, radius: 105, rockType: 'white',
        points: [[1540, 2040], [1565, 2240], [1540, 2430]]
    },
    // Ephel Duath (Mountains of Shadow - Mordor West & South)
    {
        height: 0.92, radius: 132, rockType: 'volcanic',
        points: [
            [1960, 3430], [1790, 3455], [1620, 3465], [1420, 3480],
            [1220, 3530], [1120, 3660], [1095, 3920], [1125, 4200],
            [1220, 4430]
        ]
    },
    // Ered Lithui (Ash Mountains - Mordor North)
    {
        height: 0.86, radius: 120, rockType: 'volcanic',
        points: [[1960, 3430], [1925, 3680], [1925, 3960], [1945, 4240], [1980, 4520]]
    },
    // Iron Hills
    {
        height: 0.58, radius: 105, rockType: 'alpine',
        points: [[3520, 3810], [3515, 4050], [3485, 4270]]
    },
    // Hills of Rhun
    {
        height: 0.44, radius: 95, rockType: 'alpine',
        points: [[2680, 4250], [2510, 4235], [2330, 4220]]
    },
    // Emyn Uial (Hills of Evendim)
    {
        height: 0.40, radius: 105, rockType: 'alpine',
        points: [[3640, 1460], [3510, 1400], [3380, 1370]]
    },
    // North Downs, Weather Hills, Barrow-downs, South Downs & Tower Hills
    { height: 0.34, radius: 95, rockType: 'alpine', points: [[3530, 1750], [3480, 1950]] },
    { height: 0.38, radius: 85, rockType: 'alpine', points: [[3360, 1915], [3220, 1970]] },
    { height: 0.26, radius: 70, rockType: 'alpine', points: [[3120, 1690], [3060, 1745]] }, // Barrow-downs
    { height: 0.24, radius: 80, rockType: 'alpine', points: [[3015, 1825], [2975, 1965]] }, // South Downs
    { height: 0.26, radius: 75, rockType: 'alpine', points: [[3125, 1185], [3125, 1345]] }, // Tower Hills & White Downs
    // Emyn Muil
    { height: 0.42, radius: 108, rockType: 'alpine', points: [[2310, 3140], [2180, 3260]] },
    // Northern Waste mountains
    { height: 0.56, radius: 112, rockType: 'alpine', points: [[3960, 1730], [3950, 1930], [3960, 2080]] },
    // Ettenmoors / Coldfells
    { height: 0.46, radius: 100, rockType: 'alpine', points: [[3610, 2320], [3540, 2490]] }
];

const PEAKS = [
    { lat: 1772, lng: 3626, radius: 98, height: 1.15, volcano: true },  // Mount Doom (Orodruin)
    { lat: 3538, lng: 3421, radius: 98, height: 0.94, volcano: false }, // Erebor (Lonely Mountain)
    { lat: 3770, lng: 2610, radius: 95, height: 1.08, volcano: false }, // Mount Gundabad
    { lat: 2860, lng: 2495, radius: 85, height: 1.10, volcano: false }, // Caradhras / Celebdil (above Moria)
    { lat: 1685, lng: 3240, radius: 82, height: 0.92, volcano: false }, // Mount Mindolluin (behind Minas Tirith)
    { lat: 2685, lng: 3035, radius: 72, height: 0.38, volcano: false }, // Amon Lanc / Dol Guldur hill
    { lat: 3198, lng: 1965, radius: 55, height: 0.36, volcano: false }  // Weathertop (Amon Sul)
];

const PLATEAUS = [
    { lat: 1550, lng: 3900, rx: 450, ry: 340, height: 0.14 }, // Gorgoroth
    { lat: 3000, lng: 3180, rx: 320, ry: 480, height: 0.06 }  // Mirkwood upland
];

// Small inland lakes not flooded from the sea
const SMALL_LAKES = [
    { lat: 3452, lng: 3425, rx: 22, ry: 44 }, // Long Lake (Esgaroth)
    { lat: 2004, lng: 3050, rx: 24, ry: 40 }  // Nen Hithoel (below Argonath, above Rauros)
];

// ============================================================================
// LORE-ACCURATE CANONICAL FOREST ZONES (used for Biome Map & 3D Instanced Trees)
// ============================================================================

export const FOREST_ZONES = [
    // Lothlorien (The Golden Wood!)
    {
        name: 'Lothlorien', type: 'mallorn', density: 1.0,
        poly: [[2795, 2610], [2785, 2745], [2690, 2775], [2640, 2685], [2695, 2595]]
    },
    // Mirkwood (Greenwood the Great)
    {
        name: 'Mirkwood', type: 'mirkwood', density: 1.0,
        poly: [
            [3595, 2925], [3605, 3240], [3440, 3365], [3260, 3375],
            [3165, 3315], [3075, 3445], [2835, 3435], [2620, 3285],
            [2565, 3075], [2685, 2945], [2965, 2965], [3125, 3045],
            [3285, 2945], [3445, 2885]
        ]
    },
    // Fangorn Forest
    {
        name: 'Fangorn', type: 'fangorn', density: 0.95,
        poly: [
            [2475, 2440], [2485, 2665], [2340, 2715], [2215, 2645],
            [2175, 2480], [2255, 2395]
        ]
    },
    // The Old Forest
    {
        name: 'Old Forest', type: 'temperate', density: 0.9,
        poly: [[3190, 1630], [3185, 1745], [3055, 1735], [3045, 1625]]
    },
    // Chetwood
    {
        name: 'Chetwood', type: 'temperate', density: 0.75,
        poly: [[3290, 1800], [3285, 1915], [3175, 1910], [3175, 1800]]
    },
    // Trollshaws
    {
        name: 'Trollshaws', type: 'temperate', density: 0.75,
        poly: [[3320, 2245], [3325, 2455], [3170, 2450], [3160, 2245]]
    },
    // Eryn Vorn
    {
        name: 'Eryn Vorn', type: 'temperate', density: 0.85,
        poly: [[2575, 1185], [2555, 1315], [2410, 1295], [2425, 1175]]
    },
    // Ithilien Woods (ends cleanly south of Dagorlad & the barren Black Gate pass!)
    {
        name: 'Ithilien', type: 'temperate', density: 0.85,
        poly: [[1865, 3330], [1855, 3405], [1665, 3415], [1665, 3355]]
    },
    // Druadan Forest
    {
        name: 'Druadan', type: 'temperate', density: 0.85,
        poly: [[1870, 3145], [1865, 3275], [1740, 3275], [1745, 3145]]
    },
    // Harlindon Woods
    {
        name: 'Harlindon Woods', type: 'temperate', density: 0.8,
        poly: [[2995, 865], [2970, 1110], [2745, 1145], [2755, 920]]
    },
    // Forlindon Woods
    {
        name: 'Forlindon Woods', type: 'temperate', density: 0.75,
        poly: [[3555, 735], [3540, 865], [3245, 865], [3255, 735]]
    }
];

// ============================================================================
// REGIONAL BIOME ENVELOPES (calibrated to Tolkien's late Third Age)
// ============================================================================

const BIOME_REGIONS = [
    { id: 'shire', lat: 3150, lng: 1470, rx: 195, ry: 145, rgb: [118, 162, 78] },
    { id: 'rohan', lat: 2140, lng: 2680, rx: 390, ry: 310, rgb: [168, 162, 98] },
    { id: 'brownlands', lat: 2450, lng: 3150, rx: 245, ry: 255, rgb: [142, 116, 82] },
    { id: 'deadmarshes', lat: 1995, lng: 3295, rx: 145, ry: 95, rgb: [78, 108, 96] },
    { id: 'gondor', lat: 1520, lng: 2880, rx: 540, ry: 310, rgb: [116, 146, 84] },
    { id: 'ithilien', lat: 1800, lng: 3380, rx: 110, ry: 220, rgb: [100, 142, 76] },
    { id: 'gorgoroth', lat: 1715, lng: 3950, rx: 495, ry: 260, rgb: [74, 66, 64] },
    { id: 'nurn', lat: 1335, lng: 3980, rx: 465, ry: 215, rgb: [98, 90, 70] },
    { id: 'rhun', lat: 2950, lng: 4320, rx: 680, ry: 720, rgb: [176, 162, 114] },
    { id: 'harad', lat: 620, lng: 3680, rx: 1250, ry: 680, rgb: [198, 172, 122] },
    { id: 'haradwaith', lat: 460, lng: 2920, rx: 650, ry: 520, rgb: [192, 166, 116] },
    { id: 'lindon', lat: 3360, lng: 680, rx: 320, ry: 560, rgb: [104, 140, 86] }
];

// ============================================================================
// MATH, BOUNDS & NOISE UTILITIES
// ============================================================================

function computeBounds(pts, pad = 0) {
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    for (let i = 0; i < pts.length; i++) {
        const la = pts[i][0], ln = pts[i][1];
        if (la < minLat) minLat = la;
        if (la > maxLat) maxLat = la;
        if (ln < minLng) minLng = ln;
        if (ln > maxLng) maxLng = ln;
    }
    return { minLat: minLat - pad, maxLat: maxLat + pad, minLng: minLng - pad, maxLng: maxLng + pad };
}

function inBounds(lat, lng, b) {
    return lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng;
}

MOUNTAIN_RIDGES.forEach(r => { r._bounds = computeBounds(r.points, r.radius); });
FOREST_ZONES.forEach(f => { f._bounds = computeBounds(f.poly, 0); });

function distToSegment(py, px, ay, ax, by, bx) {
    const dy = by - ay;
    const dx = bx - ax;
    const lenSq = dy * dy + dx * dx;
    if (lenSq === 0) return Math.hypot(py - ay, px - ax);
    let t = ((py - ay) * dy + (px - ax) * dx) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(py - (ay + t * dy), px - (ax + t * dx));
}

function pointInPolygon(lat, lng, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const yi = poly[i][0], xi = poly[i][1];
        const yj = poly[j][0], xj = poly[j][1];
        const intersect = ((yi > lat) !== (yj > lat)) &&
            (lng < (xj - xi) * (lat - yi) / (yj - yi + 1e-9) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

function distToPolygonEdge(lat, lng, poly) {
    let minD = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const d = distToSegment(lat, lng, poly[j][0], poly[j][1], poly[i][0], poly[i][1]);
        if (d < minD) minD = d;
    }
    return minD;
}

function hash2(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
}

function valueNoise(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi);
    const b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1);
    const d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, octaves = 4) {
    let sum = 0;
    let amp = 0.5;
    let freq = 1.0;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
        sum += valueNoise(x * freq, y * freq) * amp;
        norm += amp;
        freq *= 2.05;
        amp *= 0.5;
    }
    return sum / norm;
}

function ridgedFbm(x, y) {
    let sum = 0;
    let amp = 0.55;
    let freq = 1.0;
    for (let i = 0; i < 4; i++) {
        const n = valueNoise(x * freq, y * freq);
        const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
        sum += ridge * ridge * amp;
        freq *= 2.1;
        amp *= 0.48;
    }
    return sum;
}

function mixRgb(a, b, t) {
    const k = Math.max(0, Math.min(1, t));
    return [
        a[0] + (b[0] - a[0]) * k,
        a[1] + (b[1] - a[1]) * k,
        a[2] + (b[2] - a[2]) * k
    ];
}

function sampleMountainMeta(lat, lng) {
    let mEnv = 0;
    let rockType = 'alpine';
    for (let m = 0; m < MOUNTAIN_RIDGES.length; m++) {
        const ridge = MOUNTAIN_RIDGES[m];
        if (!inBounds(lat, lng, ridge._bounds)) continue;
        const pts = ridge.points;
        let minD = Infinity;
        for (let k = 0; k < pts.length - 1; k++) {
            const d = distToSegment(lat, lng, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
            if (d < minD) minD = d;
        }
        if (minD < ridge.radius) {
            const t = 1 - minD / ridge.radius;
            const contrib = ridge.height * (t * t * (3 - 2 * t)) * Math.pow(t, 0.45);
            if (contrib > mEnv) {
                mEnv = contrib;
                rockType = ridge.rockType;
            }
        }
    }
    return { mEnv, rockType };
}

// ============================================================================
// TERRAIN MODEL CLASS WITH PIXEL-EXACT FLOOD-FILLED WATER MASK
// ============================================================================

export class TerrainModel {
    constructor(gridW = 360, gridH = 312) {
        this.gridW = gridW;
        this.gridH = gridH;
        this.heights = new Float32Array((gridW + 1) * (gridH + 1));
        this.reliefScale = 36.0;

        // Pixel-exact water mask derived directly from map.webp ink coastlines
        this.maskW = 1250;
        this.maskH = 1084;
        this.waterType = null;  // Uint8Array: 0=land, 1=Belegaer, 3=Rhun, 4=Nurnen, 5=Evendim/lakes
        this.shoreDist = null;  // Float32Array: distance in mask pixels from shoreline
        this.forestType = null; // Uint8Array: 0=none, 1=mallorn, 2=mirkwood, 3=fangorn, 4=temperate
    }

    /**
     * Flood-fills the exact oceans, seas, and lakes bounded by map.webp's drawn ink coastlines,
     * closes tiny text gaps inside the seas (e.g. "BELEGAER"), and computes shoreline depth.
     */
    _extractExactWaterMask(lum, w, h) {
        const mask = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        const thresh = 174; // Ink borders are < 140; parchment/sea interior is ~210-235

        const flood = (seeds, val) => {
            let head = 0, tail = 0;
            for (const [lat, lng] of seeds) {
                const x = Math.max(0, Math.min(w - 1, Math.floor((lng / MAP_WIDTH) * w)));
                const y = Math.max(0, Math.min(h - 1, Math.floor((1 - lat / MAP_HEIGHT) * h)));
                const i = y * w + x;
                if (mask[i] === 0 && lum[i] >= thresh) {
                    mask[i] = val;
                    queue[tail++] = i;
                }
            }
            while (head < tail) {
                const cur = queue[head++];
                const x = cur % w;
                const y = (cur - x) / w;

                if (x > 0) {
                    const ni = cur - 1;
                    if (mask[ni] === 0 && lum[ni] >= thresh) { mask[ni] = val; queue[tail++] = ni; }
                }
                if (x < w - 1) {
                    const ni = cur + 1;
                    if (mask[ni] === 0 && lum[ni] >= thresh) { mask[ni] = val; queue[tail++] = ni; }
                }
                if (y > 0) {
                    const ni = cur - w;
                    if (mask[ni] === 0 && lum[ni] >= thresh) { mask[ni] = val; queue[tail++] = ni; }
                }
                if (y < h - 1) {
                    const ni = cur + w;
                    if (mask[ni] === 0 && lum[ni] >= thresh) { mask[ni] = val; queue[tail++] = ni; }
                }
            }
        };

        // Verified seeds directly on map.webp
        flood([[1800, 600], [4200, 1450], [3135, 760], [260, 2480]], 1); // Belegaer, Forochel, Gulf of Lune, Bay of Belfalas
        flood([[2590, 4520]], 3);                                         // Sea of Rhun
        flood([[1315, 4150]], 4);                                         // Sea of Nurnen
        flood([[3440, 1470]], 5);                                         // Lake Evendim (Nenuial)

        // Small morphological dilate-by-2px to smoothly cover double-line shore & ocean text ("BELEGAER")
        const dilated = new Uint8Array(mask);
        for (let pass = 0; pass < 3; pass++) {
            const src = pass === 0 ? mask : new Uint8Array(dilated);
            for (let y = 1; y < h - 1; y++) {
                const row = y * w;
                for (let x = 1; x < w - 1; x++) {
                    const i = row + x;
                    if (src[i] !== 0) continue;
                    // Fill if surrounded by water on 2+ sides (fills ink text inside seas without creeping onto land)
                    let waterNeighbors = 0;
                    let wType = 0;
                    const n1 = src[i - 1], n2 = src[i + 1], n3 = src[i - w], n4 = src[i + w];
                    if (n1) { waterNeighbors++; wType = n1; }
                    if (n2) { waterNeighbors++; wType = n2; }
                    if (n3) { waterNeighbors++; wType = n3; }
                    if (n4) { waterNeighbors++; wType = n4; }
                    if (waterNeighbors >= 2 || (pass === 0 && waterNeighbors >= 1 && lum[i] < 185)) {
                        dilated[i] = wType;
                    }
                }
            }
        }

        // Fill enclosed tiny holes inside water (e.g. inside letters 'O', 'A', 'B' of BELEGAER / SEA OF RHUN)
        // by filling any non-water region completely surrounded inside bounding zones of ocean labels
        const labelBoxes = [
            [1700, 2150, 350, 1050],   // BELEGAER label
            [820, 1150, 1950, 2600],   // The BAY of BELFALAS label
            [2450, 2720, 4350, 4700],  // The SEA of RHUN label
            [1250, 1420, 3980, 4340]   // The SEA of NURNEN label
        ];
        for (const [minLat, maxLat, minLng, maxLng] of labelBoxes) {
            const x0 = Math.floor((minLng / MAP_WIDTH) * w);
            const x1 = Math.ceil((maxLng / MAP_WIDTH) * w);
            const y0 = Math.floor((1 - maxLat / MAP_HEIGHT) * h);
            const y1 = Math.ceil((1 - minLat / MAP_HEIGHT) * h);
            const fillType = minLng > 4300 ? 3 : (minLng > 3900 ? 4 : 1);
            for (let y = Math.max(2, y0); y < Math.min(h - 2, y1); y++) {
                for (let x = Math.max(2, x0); x < Math.min(w - 2, x1); x++) {
                    const i = y * w + x;
                    if (dilated[i] === 0) {
                        // Only fill if water exists nearby on both left & right within 22px
                        let hasL = false, hasR = false;
                        for (let k = 1; k <= 22 && x - k >= 0; k++) { if (dilated[i - k] === fillType) { hasL = true; break; } }
                        for (let k = 1; k <= 22 && x + k < w; k++) { if (dilated[i + k] === fillType) { hasR = true; break; } }
                        if (hasL && hasR) dilated[i] = fillType;
                    }
                }
            }
        }

        // Fast 2-pass Chamfer distance transform from land (0) into water
        const dist = new Float32Array(w * h);
        const INF = 1e6;
        for (let i = 0; i < w * h; i++) {
            dist[i] = dilated[i] === 0 ? 0 : INF;
        }
        // Forward pass
        for (let y = 1; y < h; y++) {
            const row = y * w;
            for (let x = 1; x < w - 1; x++) {
                const i = row + x;
                if (dist[i] === 0) continue;
                let d = dist[i];
                const d1 = dist[i - 1] + 1;
                const d2 = dist[i - w] + 1;
                const d3 = dist[i - w - 1] + 1.414;
                const d4 = dist[i - w + 1] + 1.414;
                if (d1 < d) d = d1;
                if (d2 < d) d = d2;
                if (d3 < d) d = d3;
                if (d4 < d) d = d4;
                dist[i] = d;
            }
        }
        // Backward pass
        for (let y = h - 2; y >= 0; y--) {
            const row = y * w;
            for (let x = w - 2; x >= 1; x--) {
                const i = row + x;
                if (dist[i] === 0) continue;
                let d = dist[i];
                const d1 = dist[i + 1] + 1;
                const d2 = dist[i + w] + 1;
                const d3 = dist[i + w + 1] + 1.414;
                const d4 = dist[i + w - 1] + 1.414;
                if (d1 < d) d = d1;
                if (d2 < d) d = d2;
                if (d3 < d) d = d3;
                if (d4 < d) d = d4;
                dist[i] = d;
            }
        }

        this.waterType = dilated;
        this.shoreDist = dist;
    }

    sampleExactWater(lat, lng) {
        if (!this.waterType) return { type: 0, depth: 0 };
        const mx = Math.max(0, Math.min(this.maskW - 1, Math.floor((lng / MAP_WIDTH) * this.maskW)));
        const my = Math.max(0, Math.min(this.maskH - 1, Math.floor((1 - lat / MAP_HEIGHT) * this.maskH)));
        const idx = my * this.maskW + mx;
        const type = this.waterType[idx];
        if (type > 0) {
            return { type, depth: Math.min(1, this.shoreDist[idx] / 44) };
        }
        // Check small inland lakes (Long Lake, Nen Hithoel)
        for (let i = 0; i < SMALL_LAKES.length; i++) {
            const lk = SMALL_LAKES[i];
            const nd = Math.hypot((lng - lk.lng) / lk.rx, (lat - lk.lat) / lk.ry);
            if (nd < 1) return { type: 5, depth: 1 - nd };
        }
        return { type: 0, depth: 0 };
    }

    buildFromImages(mapImg, demImg, forestImg) {
        const w = this.maskW;
        const h = this.maskH;

        // 0. Decode pixel-exact forest canopy mask (extracted directly from map.webp!)
        if (forestImg) {
            const fCanvas = document.createElement('canvas');
            fCanvas.width = w;
            fCanvas.height = h;
            const fCtx = fCanvas.getContext('2d', { willReadFrequently: true });
            fCtx.drawImage(forestImg, 0, 0, w, h);
            const fData = fCtx.getImageData(0, 0, w, h).data;
            const fMask = new Uint8Array(w * h);
            for (let i = 0; i < w * h; i++) {
                const r = fData[i * 4];
                const g = fData[i * 4 + 1];
                const b = fData[i * 4 + 2];
                if (r > 150 && g > 100 && b < 80) fMask[i] = 1;       // Mallorn (Lothlorien)
                else if (b > 160 && g < 120) fMask[i] = 2;            // Mirkwood
                else if (b > 150 && g >= 120) fMask[i] = 3;           // Fangorn
                else if (g > 150 && r < 100 && b < 120) fMask[i] = 4; // Temperate woods
            }
            this.forestType = fMask;
        }

        // 1. Sample map.webp for pixel-exact flood-filled ocean/sea/lake mask
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(mapImg, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h).data;

        const lum = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) {
            lum[i] = (imgData[i * 4] * 77 + imgData[i * 4 + 1] * 150 + imgData[i * 4 + 2] * 29) >> 8;
        }
        this._extractExactWaterMask(lum, w, h);

        // 2. Sample true hydraulic-eroded Middle-earth DEM (dem_aligned.png)
        const demCanvas = document.createElement('canvas');
        demCanvas.width = w;
        demCanvas.height = h;
        const dCtx = demCanvas.getContext('2d', { willReadFrequently: true });
        dCtx.drawImage(demImg, 0, 0, w, h);
        const demData = dCtx.getImageData(0, 0, w, h).data;

        const demRaw = new Float32Array(w * h);
        for (let i = 0; i < w * h; i++) {
            demRaw[i] = demData[i * 4] / 255.0;
        }

        const cols = this.gridW + 1;
        const rows = this.gridH + 1;

        for (let r = 0; r < rows; r++) {
            const v = r / this.gridH;
            const lat = (1 - v) * MAP_HEIGHT;
            const fy = v * (h - 1);
            const y0 = Math.min(h - 2, Math.floor(fy));
            const ty = fy - y0;

            for (let c = 0; c < cols; c++) {
                const u = c / this.gridW;
                const lng = u * MAP_WIDTH;
                const fx = u * (w - 1);
                const x0 = Math.min(w - 2, Math.floor(fx));
                const tx = fx - x0;

                const water = this.sampleExactWater(lat, lng);
                const idx = r * cols + c;

                if (water.type > 0) {
                    // Gently recessed ocean/lake floor (stays safely above the map table plinth at all relief scales!)
                    this.heights[idx] = -0.025 * water.depth - 0.008;
                } else {
                    // Bilinear sample from hydraulic-eroded DEM
                    const r0 = y0 * w;
                    const r1 = (y0 + 1) * w;
                    const d0 = demRaw[r0 + x0] * (1 - tx) + demRaw[r0 + x0 + 1] * tx;
                    const d1 = demRaw[r1 + x0] * (1 - tx) + demRaw[r1 + x0 + 1] * tx;
                    const demVal = d0 * (1 - ty) + d1 * ty;

                    // Pure hydraulic-eroded ME-DEM land elevation (organic natural peaks, zero manmade cones!)
                    const landBase = Math.max(0.0, demVal - 0.08);
                    let hVal = 0.015 + Math.pow(landBase / 0.92, 1.18) * 1.18;

                    // Gentle organic elevation boost right on Mount Doom & Erebor's exact parchment summits
                    const doomD = Math.hypot(lat - 1772, lng - 3626);
                    if (doomD < 90) {
                        const dt = 1 - doomD / 90;
                        const organic = 0.72 + 0.35 * ridgedFbm(u * 32, v * 28);
                        hVal += dt * dt * 0.30 * organic;
                    }
                    const ereborD = Math.hypot(lat - 3542, lng - 3421);
                    if (ereborD < 75) {
                        const et = 1 - ereborD / 75;
                        const organicE = 0.75 + 0.30 * ridgedFbm(u * 30, v * 26);
                        hVal += et * et * 0.24 * organicE;
                    }

                    this.heights[idx] = hVal;
                }
            }
        }

        // 3. Hydrological valley carving ("stream burning") + mountain pass & roadbed leveling
        // so rivers flow naturally downhill and roads/paths never climb over misplaced DEM flanks!
        this._carveRiverValleys();
        this._carveRoadPasses();
    }

    /**
     * Gently pushes back spilled DEM mountain flanks along the user's exact canonical roads
     * (Gap of Rohan, Great West Road along Ered Nimrais, Ithilien Road beside Ephel Duath,
     * East Road into Rivendell, Morannon/Mordor passes) so roads and character paths sit naturally
     * in passes and valleys while preserving 100% of every map coordinate!
     */
    _carveRoadPasses() {
        const cols = this.gridW + 1;
        const passRadius = 32;

        for (const road of CANONICAL_ROADS) {
            const pts = road.points;
            if (!pts || pts.length < 2) continue;

            // Allow Mordor's interior Gorgoroth plateau roads to sit slightly higher than lowland roads
            const isMordorRoad = road.name === 'Mordor Road';
            const maxRoadHeight = isMordorRoad ? 0.24 : 0.13;

            const bounds = computeBounds(pts, passRadius);
            const c0 = Math.max(0, Math.floor((bounds.minLng / MAP_WIDTH) * this.gridW));
            const c1 = Math.min(this.gridW, Math.ceil((bounds.maxLng / MAP_WIDTH) * this.gridW));
            const r0 = Math.max(0, Math.floor((1 - bounds.maxLat / MAP_HEIGHT) * this.gridH));
            const r1 = Math.min(this.gridH, Math.ceil((1 - bounds.minLat / MAP_HEIGHT) * this.gridH));

            for (let r = r0; r <= r1; r++) {
                const lat = (1 - r / this.gridH) * MAP_HEIGHT;
                for (let c = c0; c <= c1; c++) {
                    const lng = (c / this.gridW) * MAP_WIDTH;
                    const idx = r * cols + c;
                    const curH = this.heights[idx];
                    if (curH <= maxRoadHeight) continue;

                    let minD = Infinity;
                    for (let k = 0; k < pts.length - 1; k++) {
                        const d = distToSegment(lat, lng, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
                        if (d < minD) minD = d;
                    }

                    if (minD < passRadius) {
                        const u = 1 - minD / passRadius;
                        const weight = u * u * (3 - 2 * u);
                        this.heights[idx] = curH * (1 - weight) + maxRoadHeight * weight;
                    }
                }
            }
        }
    }

    _carveRiverValleys() {
        const cols = this.gridW + 1;
        const rows = this.gridH + 1;

        for (const river of TRACED_RIVERS) {
            const pts = river.points;
            if (pts.length < 2) continue;

            // Compute strictly non-increasing downstream riverbed elevation profile (source -> mouth)
            const rawElev = pts.map(([lat, lng]) => Math.max(0.008, this.sampleNormalizedHeight(lat, lng)));
            const riverElev = new Float32Array(pts.length);
            riverElev[0] = Math.min(rawElev[0], 0.24);
            for (let k = 1; k < pts.length; k++) {
                riverElev[k] = Math.min(riverElev[k - 1], rawElev[k]);
            }
            // Gently taper the final approach into sea/lake level
            const endTarget = Math.min(riverElev[pts.length - 1], 0.014);
            for (let k = 0; k < pts.length; k++) {
                const frac = k / (pts.length - 1);
                riverElev[k] = Math.min(riverElev[k], riverElev[0] * (1 - frac) + endTarget * frac + 0.04 * (1 - frac));
            }

            const valleyRadius = Math.max(38, river.width * 5.2);
            const bounds = computeBounds(pts, valleyRadius);

            const c0 = Math.max(0, Math.floor((bounds.minLng / MAP_WIDTH) * this.gridW));
            const c1 = Math.min(this.gridW, Math.ceil((bounds.maxLng / MAP_WIDTH) * this.gridW));
            const r0 = Math.max(0, Math.floor((1 - bounds.maxLat / MAP_HEIGHT) * this.gridH));
            const r1 = Math.min(this.gridH, Math.ceil((1 - bounds.minLat / MAP_HEIGHT) * this.gridH));

            for (let r = r0; r <= r1; r++) {
                const lat = (1 - r / this.gridH) * MAP_HEIGHT;
                for (let c = c0; c <= c1; c++) {
                    const lng = (c / this.gridW) * MAP_WIDTH;
                    const idx = r * cols + c;
                    if (this.heights[idx] <= 0) continue; // Leave ocean/lakes untouched

                    // Find closest point & interpolated riverbed elevation along this river
                    let minD = Infinity;
                    let targetH = this.heights[idx];
                    for (let k = 0; k < pts.length - 1; k++) {
                        const ay = pts[k][0], ax = pts[k][1];
                        const by = pts[k + 1][0], bx = pts[k + 1][1];
                        const dy = by - ay, dx = bx - ax;
                        const lenSq = dy * dy + dx * dx;
                        let segT = lenSq === 0 ? 0 : ((lat - ay) * dy + (lng - ax) * dx) / lenSq;
                        segT = Math.max(0, Math.min(1, segT));
                        const d = Math.hypot(lat - (ay + segT * dy), lng - (ax + segT * dx));
                        if (d < minD) {
                            minD = d;
                            targetH = riverElev[k] + (riverElev[k + 1] - riverElev[k]) * segT;
                        }
                    }

                    if (minD < valleyRadius) {
                        const u = 1 - minD / valleyRadius;
                        const carveWeight = u * u * (3 - 2 * u); // Smooth U-shaped valley profile
                        const channelDip = minD < river.width * 1.1 ? 0.012 * (1 - minD / (river.width * 1.1)) : 0;
                        const desired = Math.max(0.004, targetH - channelDip);
                        if (this.heights[idx] > desired) {
                            this.heights[idx] = this.heights[idx] * (1 - carveWeight) + desired * carveWeight;
                        }
                    }
                }
            }
        }
        // Gently level small terrain bumps under user-traced streams & delta braids
        for (const stream of USER_STREAMS) {
            const pts = stream.points;
            if (!pts || pts.length < 2) continue;
            const radius = 16;
            const bounds = computeBounds(pts, radius);
            const c0 = Math.max(0, Math.floor((bounds.minLng / MAP_WIDTH) * this.gridW));
            const c1 = Math.min(this.gridW, Math.ceil((bounds.maxLng / MAP_WIDTH) * this.gridW));
            const r0 = Math.max(0, Math.floor((1 - bounds.maxLat / MAP_HEIGHT) * this.gridH));
            const r1 = Math.min(this.gridH, Math.ceil((1 - bounds.minLat / MAP_HEIGHT) * this.gridH));
            for (let r = r0; r <= r1; r++) {
                const lat = (1 - r / this.gridH) * MAP_HEIGHT;
                for (let c = c0; c <= c1; c++) {
                    const lng = (c / this.gridW) * MAP_WIDTH;
                    const idx = r * cols + c;
                    if (this.heights[idx] < 0) continue;
                    let minD = Infinity;
                    for (let k = 0; k < pts.length - 1; k++) {
                        const d = distToSegment(lat, lng, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
                        if (d < minD) minD = d;
                    }
                    if (minD < radius) {
                        const u = 1 - minD / radius;
                        const wBlend = u * u * (3 - 2 * u);
                        const targetH = Math.min(this.heights[idx], 0.06);
                        this.heights[idx] = this.heights[idx] * (1 - wBlend * 0.72) + targetH * (wBlend * 0.72);
                    }
                }
            }
        }
    }

    /**
     * Generates the lore-accurate biome color canvas (including ALL fine streams & dotted roads
     * extracted directly from map.webp) and the water-roughness canvas.
     */
    buildBiomeTextures(hydroRoadsImg) {
        const texW = this.maskW; // 1250 x 1084 — 1:1 with exact water & hydro_roads masks!
        const texH = this.maskH;

        let hrData = null;
        if (hydroRoadsImg) {
            const hrCanvas = document.createElement('canvas');
            hrCanvas.width = texW;
            hrCanvas.height = texH;
            const hrCtx = hrCanvas.getContext('2d', { willReadFrequently: true });
            hrCtx.drawImage(hydroRoadsImg, 0, 0, texW, texH);
            hrData = hrCtx.getImageData(0, 0, texW, texH).data;
        }

        const biomeCanvas = document.createElement('canvas');
        biomeCanvas.width = texW;
        biomeCanvas.height = texH;
        const bCtx = biomeCanvas.getContext('2d');
        const bImg = bCtx.createImageData(texW, texH);
        const bData = bImg.data;

        const roughCanvas = document.createElement('canvas');
        roughCanvas.width = texW;
        roughCanvas.height = texH;
        const rCtx = roughCanvas.getContext('2d');
        const rImg = rCtx.createImageData(texW, texH);
        const rData = rImg.data;

        for (let py = 0; py < texH; py++) {
            const v = py / (texH - 1);
            const lat = (1 - v) * MAP_HEIGHT;

            for (let px = 0; px < texW; px++) {
                const u = px / (texW - 1);
                const lng = u * MAP_WIDTH;
                const pixIdx = py * texW + px;
                const idx = pixIdx * 4;

                const micro = fbm(u * 40, v * 35, 3);
                const macro = fbm(u * 10, v * 9, 3);
                const hNorm = this.sampleNormalizedHeight(lat, lng);

                let wType = this.waterType[pixIdx];
                let wDepth = wType > 0 ? Math.min(1, this.shoreDist[pixIdx] / 44) : 0;
                if (wType === 0) {
                    for (let k = 0; k < SMALL_LAKES.length; k++) {
                        const lk = SMALL_LAKES[k];
                        const nd = Math.hypot((lng - lk.lng) / lk.rx, (lat - lk.lat) / lk.ry);
                        if (nd < 1) { wType = 5; wDepth = 1 - nd; break; }
                    }
                }

                let rgb;
                let rough = 232; // Rich matte terrain

                if (wType > 0) {
                    // Luminous, true-blue cartographic oceans & lakes (stays vivid blue under dynamic shadows!)
                    if (wType === 1 && lat > 3910 && lng > 1050) {
                        // Ice Bay of Forochel — glacial pale turquoise-blue
                        rgb = mixRgb([164, 218, 236], [110, 178, 216], wDepth);
                    } else if (wType === 4) {
                        // Sea of Nurnen — slate-teal inland sea in Mordor
                        rgb = mixRgb([84, 146, 158], [56, 114, 134], wDepth);
                    } else if (wType === 3 || wType === 5) {
                        // Sea of Rhun, Lake Evendim, Long Lake, Nen Hithoel — vibrant sapphire-teal
                        rgb = mixRgb([104, 184, 214], [58, 138, 192], wDepth);
                    } else {
                        // Belegaer (The Great Sea) & Bay of Belfalas
                        const coastal = [132, 206, 226]; // Luminous turquoise shallows
                        const midSea = [68, 154, 212];   // Vivid cerulean blue
                        const deepSea = [44, 118, 184];  // Rich luminous sapphire (never turns black!)
                        if (wDepth < 0.28) {
                            rgb = mixRgb(coastal, midSea, wDepth / 0.28);
                        } else {
                            rgb = mixRgb(midSea, deepSea, (wDepth - 0.28) / 0.72);
                        }
                    }
                    const shimmer = (micro - 0.5) * 14 + (macro - 0.5) * 10;
                    rgb = [rgb[0] + shimmer * 0.5, rgb[1] + shimmer * 0.75, rgb[2] + shimmer];
                    rough = 168; // Balanced sheen without losing diffuse light without envMap
                } else {
                    // Temperate Eriador / Middle-earth base land
                    rgb = [134, 146, 96];

                    if (lat > 3680) {
                        const northT = Math.min(1, (lat - 3680) / 480 + (macro - 0.5) * 0.28);
                        rgb = mixRgb(rgb, [196, 206, 212], northT * 0.86);
                    } else if (lat < 1150) {
                        const southT = Math.min(1, (1150 - lat) / 680 + (macro - 0.5) * 0.24);
                        rgb = mixRgb(rgb, [194, 168, 120], southT * 0.76);
                    }

                    // Regional Middle-earth biomes
                    for (let i = 0; i < BIOME_REGIONS.length; i++) {
                        const reg = BIOME_REGIONS[i];
                        const nd = Math.hypot((lng - reg.lng) / reg.rx, (lat - reg.lat) / reg.ry);
                        if (nd < 1.15) {
                            const t = Math.max(0, 1 - nd / 1.15);
                            const w = t * t * (3 - 2 * t);
                            rgb = mixRgb(rgb, reg.rgb, w * 0.90);
                        }
                    }

                    // Pixel-exact canonical forest ground tinting (follows exact map.webp canopy shapes!)
                    if (this.forestType) {
                        const ft = this.forestType[pixIdx];
                        if (ft > 0) {
                            let fCol;
                            if (ft === 1) fCol = [216, 170, 62];      // Mallorn (Lothlorien)
                            else if (ft === 2) fCol = [48, 76, 50];   // Mirkwood
                            else if (ft === 3) fCol = [56, 88, 54];   // Fangorn
                            else fCol = [74, 112, 62];                // Temperate woodland
                            rgb = mixRgb(rgb, fCol, 0.80);
                            rough = 244;
                        }
                    } else {
                        for (let f = 0; f < FOREST_ZONES.length; f++) {
                            const fz = FOREST_ZONES[f];
                            if (!inBounds(lat, lng, fz._bounds)) continue;
                            if (pointInPolygon(lat, lng, fz.poly)) {
                                const edgeD = distToPolygonEdge(lat, lng, fz.poly);
                                const edgeFade = Math.min(1, edgeD / 34);
                                let fCol;
                                if (fz.type === 'mallorn') fCol = [216, 170, 62];
                                else if (fz.type === 'mirkwood') fCol = [48, 76, 50];
                                else if (fz.type === 'fangorn') fCol = [56, 88, 54];
                                else fCol = [74, 112, 62];
                                rgb = mixRgb(rgb, fCol, edgeFade * 0.82);
                                rough = 244;
                                break;
                            }
                        }
                    }

                    // Mountain rock strata & lore-accurate snowlines driven by TRUE DEM elevation!
                    // (Valleys like Isengard & Pelennor/Minas Tirith stay lush lowland green!)
                    const { rockType } = sampleMountainMeta(lat, lng);
                    const doomDist = Math.hypot(lat - 1772, lng - 3626);
                    const isMordorRock = rockType === 'volcanic' || doomDist < 115 || (lng > 3390 && lat > 1060 && lat < 2040);

                    if (hNorm > 0.26) {
                        const rockFactor = Math.min(1, Math.max(0, (hNorm - 0.26) / 0.24));
                        let rockCol;
                        if (isMordorRock) rockCol = [62, 54, 56];
                        else if (rockType === 'white') rockCol = [178, 174, 166];
                        else if (rockType === 'blue') rockCol = [114, 126, 138];
                        else rockCol = [128, 124, 118];

                        rgb = mixRgb(rgb, rockCol, rockFactor * 0.90);
                        rough = 216;

                        const snowLine = rockType === 'white' ? 0.50 : 0.54;
                        if (!isMordorRock && hNorm > snowLine - (micro - 0.5) * 0.08) {
                            const snowT = Math.min(1, (hNorm - (snowLine - 0.04)) / 0.18);
                            rgb = mixRgb(rgb, [242, 245, 248], snowT * 0.94);
                            rough = 180;
                        }
                    }

                    // Mount Doom volcanic cone slopes & glowing magma crater core
                    if (doomDist < 105) {
                        const t = 1 - doomDist / 105;
                        rgb = mixRgb(rgb, [36, 26, 25], t * 0.94);
                        if (doomDist < 32) {
                            const lavaT = Math.pow(1 - doomDist / 32, 1.25);
                            rgb = mixRgb(rgb, [255, 108, 22], lavaT);
                            rough = 110;
                        }
                    }

                    const detail = (micro - 0.5) * 24 + (macro - 0.5) * 14;
                    rgb = [rgb[0] + detail, rgb[1] + detail, rgb[2] + detail * 0.85];
                }

                bData[idx] = Math.max(0, Math.min(255, rgb[0]));
                bData[idx + 1] = Math.max(0, Math.min(255, rgb[1]));
                bData[idx + 2] = Math.max(0, Math.min(255, rgb[2]));
                bData[idx + 3] = 255;

                // Pack water metadata into unused R & B channels of roughnessMap (Three.js reads G only!)
                // R = water mask (255=ocean/lake), G = PBR roughness, B = shore distance (0=coast, 255=deep)
                rData[idx]     = wType > 0 ? 255 : 0;
                rData[idx + 1] = rough;
                rData[idx + 2] = wType > 0 ? Math.max(1, Math.min(255, Math.round(wDepth * 255))) : 0;
                rData[idx + 3] = 255;
            }
        }

        bCtx.putImageData(bImg, 0, 0);
        rCtx.putImageData(rImg, 0, 0);

        // Paint major traced rivers & fine extracted streams (canonical roads are rendered as
        // razor-sharp 3D vector dashes in script.js so they never pixelate on zoom!)
        this._drawTracedRivers(bCtx, rCtx, texW, texH);
        if (hrData) {
            this._overlayExtractedStreamsAndRoads(bCtx, rCtx, hrData, texW, texH);
        }

        return { biomeCanvas, roughnessCanvas: roughCanvas };
    }

    _overlayExtractedStreamsAndRoads(bCtx, rCtx, hrData, texW, texH) {
        const bImg = bCtx.getImageData(0, 0, texW, texH);
        const bData = bImg.data;
        const rImg = rCtx.getImageData(0, 0, texW, texH);
        const rData = rImg.data;

        for (let y = 1; y < texH - 1; y++) {
            const row = y * texW;
            for (let x = 1; x < texW - 1; x++) {
                const p = row + x;
                const i = p * 4;

                const isStream = hrData[i + 2] > 110;

                if (isStream) {
                    // Crisp luminous stream-blue for every fine creek (Gate-stream near Moria,
                    // Hobbiton Water, Withywindle, Gondor's 5 rivers, Carnen, Nurn streams)
                    bData[i]     = Math.round(bData[i] * 0.15 + 64 * 0.85);
                    bData[i + 1] = Math.round(bData[i + 1] * 0.15 + 152 * 0.85);
                    bData[i + 2] = Math.round(bData[i + 2] * 0.15 + 206 * 0.85);
                    rData[i] = rData[i + 1] = rData[i + 2] = 112;

                    // Soft 1px antialiased bank halo on adjacent land pixels
                    for (const np of [p - 1, p + 1, p - texW, p + texW]) {
                        const ni = np * 4;
                        if (hrData[ni + 2] <= 110 && this.waterType[np] === 0) {
                            bData[ni]     = Math.round(bData[ni] * 0.62 + 64 * 0.38);
                            bData[ni + 1] = Math.round(bData[ni + 1] * 0.62 + 148 * 0.38);
                            bData[ni + 2] = Math.round(bData[ni + 2] * 0.62 + 196 * 0.38);
                        }
                    }
                }
            }
        }

        bCtx.putImageData(bImg, 0, 0);
        rCtx.putImageData(rImg, 0, 0);
    }

    _drawTracedRivers(bCtx, rCtx, texW, texH) {
        const toPx = ([lat, lng]) => [
            (lng / MAP_WIDTH) * texW,
            (1 - lat / MAP_HEIGHT) * texH
        ];

        const allWaterways = [...TRACED_RIVERS, ...USER_STREAMS];
        for (const river of allWaterways) {
            const pts = river.points.map(toPx);
            if (pts.length < 2) continue;

            const strokeCurve = (ctx) => {
                ctx.beginPath();
                ctx.moveTo(pts[0][0], pts[0][1]);
                for (let i = 1; i < pts.length - 1; i++) {
                    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
                    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
                    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
                }
                const last = pts[pts.length - 1];
                ctx.lineTo(last[0], last[1]);
                ctx.stroke();
            };

            const isStream = river.width <= 4.2;
            const baseW = Math.max(isStream ? 1.15 : 1.5, (river.width / MAP_WIDTH) * texW);

            bCtx.save();
            bCtx.lineCap = 'round';
            bCtx.lineJoin = 'round';

            // Subtle verdant riverbank border
            bCtx.strokeStyle = 'rgba(78, 128, 86, 0.34)';
            bCtx.lineWidth = baseW * (isStream ? 2.0 : 2.3);
            strokeCurve(bCtx);

            // Vibrant luminous river blue matching the exact parchment ink path
            bCtx.strokeStyle = 'rgba(64, 150, 204, 0.96)';
            bCtx.lineWidth = baseW * 1.1;
            strokeCurve(bCtx);
            bCtx.restore();

            rCtx.save();
            rCtx.lineCap = 'round';
            rCtx.lineJoin = 'round';
            rCtx.strokeStyle = 'rgb(112, 112, 112)';
            rCtx.lineWidth = baseW * 1.25;
            strokeCurve(rCtx);
            rCtx.restore();
        }
    }

    generateForestTrees(targetCount = 3200) {
        const trees = [];
        let seed = 30183019;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        // Prefer pixel-exact forest_mask.png so every 3D tree strictly follows the drawn Tolkien forest shapes!
        if (this.forestType) {
            const w = this.maskW;
            const h = this.maskH;
            const typeMap = ['', 'mallorn', 'mirkwood', 'fangorn', 'temperate'];
            // Collect interior forest pixels (skip 1px outer fringe so tree crowns never overhang edges!)
            const buckets = { 1: [], 2: [], 3: [], 4: [] };
            for (let y = 2; y < h - 2; y++) {
                const row = y * w;
                for (let x = 2; x < w - 2; x++) {
                    const idx = row + x;
                    const ft = this.forestType[idx];
                    if (ft === 0) continue;
                    // Require at least 3 of 4 orthogonal neighbors to also be forest so crowns stay neatly inside border
                    let nSame = 0;
                    if (this.forestType[idx - 1] === ft) nSame++;
                    if (this.forestType[idx + 1] === ft) nSame++;
                    if (this.forestType[idx - w] === ft) nSame++;
                    if (this.forestType[idx + w] === ft) nSame++;
                    if (nSame < 3) continue;
                    buckets[ft].push(idx);
                }
            }

            // Spatial grid for organic even tree spacing (cell = 3.2 mask pixels -> ~12.8 map units)
            const cellSize = 3.0;
            const occupied = new Set();

            // Allocate trees proportionally by exact forest area, with extra lushness in Mallorn & small woods
            const weights = {
                1: buckets[1].length * 1.65,
                2: buckets[2].length * 0.92,
                3: buckets[3].length * 1.15,
                4: buckets[4].length * 1.25
            };
            const totalW = weights[1] + weights[2] + weights[3] + weights[4];

            for (const ft of [1, 2, 3, 4]) {
                const pixels = buckets[ft];
                if (!pixels.length) continue;
                const quota = Math.max(ft === 1 ? 150 : 100, Math.round((weights[ft] / totalW) * targetCount));
                let placed = 0;
                let attempts = 0;
                const maxAttempts = Math.max(quota * 10, 4000);
                while (placed < quota && attempts < maxAttempts) {
                    attempts++;
                    const pix = pixels[Math.floor(rand() * pixels.length)];
                    const px = (pix % w) + (rand() - 0.5) * 0.85;
                    const py = Math.floor(pix / w) + (rand() - 0.5) * 0.85;
                    const gx = Math.floor(px / cellSize);
                    const gy = Math.floor(py / cellSize);
                    const cellKey = (gy << 12) | gx;
                    if (occupied.has(cellKey)) continue;

                    const lng = (px / w) * MAP_WIDTH;
                    const lat = (1 - py / h) * MAP_HEIGHT;
                    if (this.sampleExactWater(lat, lng).type > 0) continue;
                    const hNorm = this.sampleNormalizedHeight(lat, lng);
                    if (hNorm < 0.0 || hNorm > 0.46) continue;

                    occupied.add(cellKey);
                    trees.push({
                        lat, lng,
                        type: typeMap[ft],
                        scale: 0.68 + rand() * 0.62,
                        rotY: rand() * Math.PI * 2,
                        tint: (rand() - 0.5) * 0.14
                    });
                    placed++;
                }
            }
            return trees;
        }

        // Fallback to polygon zones if forest_mask.png is unavailable
        const zoneBoxes = FOREST_ZONES.map(fz => ({
            fz,
            ...fz._bounds,
            weight: (fz._bounds.maxLat - fz._bounds.minLat) * (fz._bounds.maxLng - fz._bounds.minLng) * fz.density
        }));

        const totalWeight = zoneBoxes.reduce((s, z) => s + z.weight, 0);

        for (const zb of zoneBoxes) {
            const proportional = Math.round((zb.weight / totalWeight) * targetCount);
            const count = Math.max(zb.fz.type === 'mallorn' ? 140 : 85, proportional);
            let placed = 0;
            let attempts = 0;
            while (placed < count && attempts < count * 8) {
                attempts++;
                const lat = zb.minLat + rand() * (zb.maxLat - zb.minLat);
                const lng = zb.minLng + rand() * (zb.maxLng - zb.minLng);
                if (!pointInPolygon(lat, lng, zb.fz.poly)) continue;
                if (this.sampleExactWater(lat, lng).type > 0) continue;
                const hNorm = this.sampleNormalizedHeight(lat, lng);
                if (hNorm < 0.0 || hNorm > 0.44) continue;
                trees.push({
                    lat, lng,
                    type: zb.fz.type,
                    scale: 0.72 + rand() * 0.65,
                    rotY: rand() * Math.PI * 2,
                    tint: (rand() - 0.5) * 0.14
                });
                placed++;
            }
        }
        return trees;
    }

    _blurField(src, w, h, passes) {
        let cur = new Float32Array(src);
        let tmp = new Float32Array(src.length);
        for (let p = 0; p < passes; p++) {
            for (let y = 0; y < h; y++) {
                const row = y * w;
                for (let x = 0; x < w; x++) {
                    const x0 = Math.max(0, x - 1);
                    const x2 = Math.min(w - 1, x + 1);
                    tmp[row + x] = (cur[row + x0] + cur[row + x] * 2 + cur[row + x2]) * 0.25;
                }
            }
            for (let y = 0; y < h; y++) {
                const y0 = Math.max(0, y - 1) * w;
                const y1 = y * w;
                const y2 = Math.min(h - 1, y + 1) * w;
                for (let x = 0; x < w; x++) {
                    cur[y1 + x] = (tmp[y0 + x] + tmp[y1 + x] * 2 + tmp[y2 + x]) * 0.25;
                }
            }
        }
        return cur;
    }

    sampleNormalizedHeight(lat, lng) {
        const u = Math.max(0, Math.min(1, lng / MAP_WIDTH));
        const v = Math.max(0, Math.min(1, 1 - lat / MAP_HEIGHT));
        const fx = u * this.gridW;
        const fy = v * this.gridH;
        const x0 = Math.min(this.gridW - 1, Math.floor(fx));
        const y0 = Math.min(this.gridH - 1, Math.floor(fy));
        const tx = fx - x0;
        const ty = fy - y0;
        const cols = this.gridW + 1;

        const h00 = this.heights[y0 * cols + x0];
        const h10 = this.heights[y0 * cols + x0 + 1];
        const h01 = this.heights[(y0 + 1) * cols + x0];
        const h11 = this.heights[(y0 + 1) * cols + x0 + 1];

        const h0 = h00 + (h10 - h00) * tx;
        const h1 = h01 + (h11 - h01) * tx;
        return h0 + (h1 - h0) * ty;
    }

    sampleWorldY(lat, lng, scale = this.reliefScale) {
        return this.sampleNormalizedHeight(lat, lng) * scale;
    }
}
