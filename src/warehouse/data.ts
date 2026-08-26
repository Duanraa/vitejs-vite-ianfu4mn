// Géométrie de l'entrepôt PRIMELOG - ZAC Barrois, Pecquencourt (59)
// Dimensions dérivées des plans DCE (DT100 plan de masse, DT200 plan entrepôt,
// DT500 façades, DT900 toiture) et du tableau des surfaces fourni.
//
// Convention de repère : X = longueur du bâtiment (axes structurels 01->17,
// travées de 24,00 m), Z = profondeur (axes A->J), Y = hauteur. 1 unité = 1 m.

// Teintes de bardage relevées sur DT500 (façades) : panneaux sandwich
// RAL 7016 (gris anthracite, partie haute), RAL 7037 (gris poussière,
// soubassement + portes), bandeau rouge brique (référence panneau coloré
// Arcelor "Baxlt 4838" utilisée en soubassement haut et sur les bureaux),
// et bandeau translucide en polycarbonate.
export const COLORS = {
  ral7016: '#383e42',
  ral7037: '#7d7f7d',
  bardageRed: '#8a3a30',
  polycarbonate: '#dff1f5',
  hazard: '#d98a3d',
  hazardStripe: '#f2c14e',
  localCharge: '#8f9295',
  technical: '#7c8a93',
  accentRed: '#8a3a30',
  officeGrey: '#383e42',
  officeRed: '#8a3a30',
  roofRacking: '#4a5054',
  ground: '#cfd6da',
  roadHeavy: '#4a4f54',
  roadLight: '#6b7378',
  concrete: '#b9bcb8',
  greenSpace: '#6f9a53',
  greenSpaceDark: '#5c8344',
  water: '#4a7f95',
  parkingLine: '#f4f4f0',
} as const;

// Découpage vertical du bardage (relevé sur la façade DT500 : soubassement
// gris RAL 7037 jusqu'à +6,00, bandeau rouge jusqu'à +7,20, bandeau
// polycarbonate translucide jusqu'à +7,60, puis panneaux RAL 7016 gris
// anthracite jusqu'à l'acrotère).
export interface FacadeBand {
  yFrom: number;
  yTo: number;
  color: string;
  translucent?: boolean;
}

export function facadeBands(height: number): FacadeBand[] {
  const stops = [0, 6.0, 7.2, 7.6, height].filter((v, i, arr) => i === 0 || v > arr[i - 1]);
  const colors = [COLORS.ral7037, COLORS.bardageRed, COLORS.polycarbonate, COLORS.ral7016];
  const bands: FacadeBand[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    bands.push({ yFrom: stops[i], yTo: stops[i + 1], color: colors[i], translucent: colors[i] === COLORS.polycarbonate });
  }
  return bands;
}

export interface Cell {
  id: string;
  label: string;
  area: number;
  x: number;
  width: number;
  z: number;
  depth: number;
  height: number;
  color: string;
  hazardous?: boolean;
  /** Bardage multi-teintes (RAL 7016 / RAL 7037 / bandeau rouge / polycarbonate). */
  banded?: boolean;
}

export interface Box3D {
  id: string;
  label?: string;
  x: number;
  width: number;
  z: number;
  depth: number;
  height: number;
  baseY?: number;
  color: string;
}

export interface WallSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  // Portions le long du segment (0..1) qui sont des ouvertures (portes)
  gaps?: [number, number][];
}

// Profondeur utile de l'entrepôt (axes A -> J), constante sur toute la longueur.
export const WAREHOUSE_DEPTH = 127;
export const EAVE_HEIGHT = 14.5;

// Cellules de stockage, disposées d'ouest en est le long de la façade,
// largeurs calculées à partir des surfaces réelles du tableau / profondeur commune.
export const CELLS: Cell[] = [
  { id: 'c1', label: 'Cellule 01\nStockage produits combustibles', area: 11993, x: 12, width: 94.4, z: 0, depth: WAREHOUSE_DEPTH, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true },
  { id: 'c2', label: 'Cellule 02\nStockage produits combustibles', area: 11964, x: 106.4, width: 94.2, z: 0, depth: WAREHOUSE_DEPTH, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true },
  { id: 'c3', label: 'Cellule 03\nStockage produits combustibles', area: 11964, x: 200.6, width: 94.2, z: 0, depth: WAREHOUSE_DEPTH, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true },
  { id: 'c4a', label: 'Cellule 04a\nProduits dangereux', area: 2991, x: 294.8, width: 47.1, z: 0, depth: WAREHOUSE_DEPTH / 2 - 1.5, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true, hazardous: true },
  { id: 'c4b', label: 'Cellule 04b\nProduits dangereux', area: 2991, x: 294.8, width: 47.1, z: WAREHOUSE_DEPTH / 2 + 1.5, depth: WAREHOUSE_DEPTH / 2 - 1.5, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true, hazardous: true },
  { id: 'c5', label: 'Cellule 05\nStockage produits combustibles', area: 6009, x: 341.9, width: 47.3, z: 0, depth: WAREHOUSE_DEPTH, height: EAVE_HEIGHT, color: COLORS.ral7016, banded: true },
];

export const BUILDING_X0 = 0;
export const BUILDING_X1 = 399.2; // extrémité est (inclut local de charge C5)

// Locaux de charge : petits volumes en saillie sud, aux deux extrémités.
export const LOCAL_CHARGE: Box3D[] = [
  { id: 'lc1', label: 'Local de charge C1 (439 m²)', x: 9, width: 10, z: WAREHOUSE_DEPTH, depth: 44, height: 7.2, color: COLORS.localCharge },
  { id: 'lc5', label: 'Local de charge C5 (438 m²)', x: 389.2, width: 10, z: WAREHOUSE_DEPTH, depth: 44, height: 7.2, color: COLORS.localCharge },
];

// Locaux techniques (hors surface de plancher), à l'angle ouest, contre la Cellule 01.
export const TECH_ROOMS: Box3D[] = [
  { id: 'sprinkler', label: 'Local Sprinkler (76 m²)', x: 0, width: 8, z: 127, depth: 9.5, height: 6.0, color: COLORS.technical },
  { id: 'transfo', label: 'Local TGBT / Transfo (52 m²)', x: 0, width: 8, z: 136.5, depth: 6.5, height: 6.0, color: COLORS.technical },
  { id: 'chaufferie', label: 'Chaufferie (57 m²)', x: 0, width: 8, z: 143, depth: 7.1, height: 6.0, color: COLORS.technical },
];

// Bâches à eau (réserves sprinkler + incendie), cuves circulaires visibles
// sur le plan de masse et sur le rendu du projet (deux cuves accolées).
export const SPRINKLER_TANK = { x: 20, z: 143, radius: 8.7, height: 4 };
export const INCENDIE_TANK = { x: 38, z: 143, radius: 7.5, height: 4 };

// Bâtiment bureaux R+1, en saillie sud entre Cellule 03 et Cellule 04,
// façade bicolore (RAL 7016 gris anthracite / rouge brique) vue sur DT500.
export const OFFICE: Box3D = {
  id: 'office',
  label: 'Bureaux (RDC 680 m² + étage 665 m²)',
  x: 260,
  width: 48,
  z: WAREHOUSE_DEPTH,
  depth: 14,
  height: 8.5,
  color: COLORS.officeGrey,
};

// Voile / mur de refend entre chaque cellule (avec portes de communication).
export const PARTITION_WALLS: WallSegment[] = [
  { x1: 106.4, z1: 0, x2: 106.4, z2: WAREHOUSE_DEPTH, gaps: [[0.15, 0.22], [0.55, 0.62], [0.85, 0.92]] },
  { x1: 200.6, z1: 0, x2: 200.6, z2: WAREHOUSE_DEPTH, gaps: [[0.15, 0.22], [0.55, 0.62], [0.85, 0.92]] },
  { x1: 294.8, z1: 0, x2: 294.8, z2: WAREHOUSE_DEPTH, gaps: [[0.2, 0.3], [0.7, 0.8]] },
  { x1: 341.9, z1: 0, x2: 341.9, z2: WAREHOUSE_DEPTH, gaps: [[0.15, 0.22], [0.55, 0.62], [0.85, 0.92]] },
  // Séparation coupe-feu horizontale entre C4a et C4b
  { x1: 294.8, z1: WAREHOUSE_DEPTH / 2, x2: 294.8 + 47.1, z2: WAREHOUSE_DEPTH / 2, gaps: [[0.4, 0.55]] },
];

// Portes piétonnes de la façade sud (fractions le long de la façade, west->east)
// utilisées à la fois pour l'ouverture de collision et pour le repère visuel.
export const SOUTH_ENTRANCE_GAPS: [number, number][] = [
  [0.08, 0.11],
  [0.3, 0.33],
  [0.5, 0.53],
  [0.7, 0.73],
  [0.9, 0.93],
];

export function southEntranceDoors(): { x: number }[] {
  const xEnd = CELLS[CELLS.length - 1].x + CELLS[CELLS.length - 1].width;
  return SOUTH_ENTRANCE_GAPS.map(([a, b]) => ({ x: ((a + b) / 2) * xEnd }));
}

export const RACK_SPACING = 3.2;
export const RACK_MARGIN = 3;

/** Centres X des rangées de racks d'une cellule, en dégageant une allée libre
 * face à chaque porte piétonne de la façade sud pour qu'on puisse y entrer. */
export function cellRackCenters(cell: Cell): number[] {
  const doorXs = southEntranceDoors().map((d) => d.x);
  const usable = cell.width - RACK_MARGIN * 2;
  const rows = Math.max(0, Math.floor(usable / RACK_SPACING));
  const centers: number[] = [];
  for (let i = 0; i < rows; i++) {
    const rx = cell.x + RACK_MARGIN + i * RACK_SPACING + RACK_SPACING / 2;
    const blocksEntry = doorXs.some((dx) => Math.abs(dx - rx) < RACK_SPACING * 0.6);
    if (!blocksEntry) centers.push(rx);
  }
  return centers;
}

/** Segments de collision pour les rangées de racks, pour éviter que le
 * joueur ne s'y encastre (les allées entre racks restent franchissables). */
export function rackWallSegments(): WallSegment[] {
  const segs: WallSegment[] = [];
  for (const cell of CELLS) {
    for (const rx of cellRackCenters(cell)) {
      segs.push({ x1: rx, z1: cell.z + RACK_MARGIN, x2: rx, z2: cell.z + cell.depth - RACK_MARGIN });
    }
  }
  return segs;
}

// Portes de quai (façade sud), simples repères visuels espacés régulièrement.
export function dockDoors(): { x: number; z: number; cellId: string }[] {
  const doors: { x: number; z: number; cellId: string }[] = [];
  for (const cell of CELLS) {
    if (cell.z !== 0 && cell.depth !== WAREHOUSE_DEPTH) continue; // pas de quai pour C4b (intérieur)
    const count = Math.max(2, Math.round(cell.width / 12));
    for (let i = 0; i < count; i++) {
      const x = cell.x + (cell.width / count) * (i + 0.5);
      doors.push({ x, z: WAREHOUSE_DEPTH, cellId: cell.id });
    }
  }
  return doors;
}

// ---- Site (plan de masse) ----
// Terrain total 122 803 m². On approxime par un rectangle englobant, avec le
// bâtiment décalé au nord, et au sud : voiries, parkings, bassins, espaces verts.
export const SITE = {
  width: 500,
  depth: 300,
  buildingOffsetX: 45,
  buildingOffsetZ: 45,
};

export const SITE_ZONES: Box3D[] = [
  // Espace vert périphérique (nord, est, ouest)
  { id: 'green-north', x: 0, z: 0, width: SITE.width, depth: SITE.buildingOffsetZ - 8, height: 0, color: COLORS.greenSpace },
  { id: 'green-west', x: 0, z: 0, width: SITE.buildingOffsetX - 8, depth: SITE.depth, height: 0, color: COLORS.greenSpaceDark },
  { id: 'green-east', x: SITE.buildingOffsetX + BUILDING_X1 + 8, z: 0, width: SITE.width - (SITE.buildingOffsetX + BUILDING_X1 + 8), depth: SITE.depth, height: 0, color: COLORS.greenSpaceDark },
  // Voie pompiers (ceinture autour du bâtiment)
  { id: 'fire-lane', x: SITE.buildingOffsetX - 8, z: SITE.buildingOffsetZ - 8, width: BUILDING_X1 + 16, depth: WAREHOUSE_DEPTH + 16 + 44, height: 0.02, color: COLORS.roadLight },
  // Voirie lourde / quais (bande sud immédiate)
  { id: 'apron', x: 0, z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 8, width: SITE.width, depth: 42, height: 0, color: COLORS.roadHeavy },
  // Parking VL (160 places)
  { id: 'parking-vl', x: SITE.buildingOffsetX, z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 52, width: 340, depth: 26, height: 0, color: COLORS.roadLight },
  // Cheminement béton désactivé + espace vert
  { id: 'green-south', x: 0, z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 80, width: SITE.width, depth: 40, height: 0, color: COLORS.greenSpace },
  // Parking PL (10 places), près de l'entrée sud-ouest
  { id: 'parking-pl', x: 30, z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 84, width: 90, depth: 30, height: 0, color: COLORS.roadLight },
];

export const RETENTION_BASIN = {
  x: SITE.width - 130,
  z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 100,
  radiusX: 55,
  radiusZ: 22,
};

// Rond-point paysager à l'entrée du site (accès depuis la voie publique, sud-ouest).
export const ROUNDABOUT = {
  x: 55,
  z: SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 44 + 128,
  radius: 16,
  islandRadius: 9,
};

export function generateParkingSpots(count: number, originX: number, originZ: number, rows: number, spotWidth = 2.5, spotDepth = 5) {
  const spots: { x: number; z: number }[] = [];
  const perRow = Math.ceil(count / rows);
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < perRow && spots.length < count; i++) {
      spots.push({ x: originX + i * spotWidth, z: originZ + r * (spotDepth + 3) });
    }
  }
  return spots;
}

export function generateTrees(zone: Box3D, count: number, seed = 1) {
  const trees: { x: number; z: number; scale: number }[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    trees.push({
      x: zone.x + rand() * zone.width,
      z: zone.z + rand() * zone.depth,
      scale: 0.7 + rand() * 0.6,
    });
  }
  return trees;
}
