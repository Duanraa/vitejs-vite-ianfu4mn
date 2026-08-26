import { CELLS, PARTITION_WALLS, SITE, SOUTH_ENTRANCE_GAPS, WAREHOUSE_DEPTH, WallSegment, rackWallSegments } from './data';

// Segments de collision (coquille extérieure de l'entrepôt + refends entre
// cellules) exprimés en coordonnées MONDE (offset du bâtiment déjà appliqué).
// Les petites annexes (bureaux, locaux de charge, locaux techniques) ne sont
// volontairement pas incluses dans la collision pour rester simple.
export function buildCollisionWalls(): WallSegment[] {
  const ox = SITE.buildingOffsetX;
  const oz = SITE.buildingOffsetZ;
  const xEnd = CELLS[CELLS.length - 1].x + CELLS[CELLS.length - 1].width;

  const shell: WallSegment[] = [
    { x1: ox, z1: oz, x2: ox + xEnd, z2: oz }, // façade nord (aveugle)
    { x1: ox, z1: oz, x2: ox, z2: oz + WAREHOUSE_DEPTH }, // pignon ouest
    { x1: ox + xEnd, z1: oz, x2: ox + xEnd, z2: oz + WAREHOUSE_DEPTH }, // pignon est
    {
      x1: ox,
      z1: oz + WAREHOUSE_DEPTH,
      x2: ox + xEnd,
      z2: oz + WAREHOUSE_DEPTH,
      // portes piétonnes pour entrer depuis le parvis sud
      gaps: SOUTH_ENTRANCE_GAPS,
    },
  ];

  const partitions: WallSegment[] = PARTITION_WALLS.map((w) => ({
    x1: w.x1 + ox,
    z1: w.z1 + oz,
    x2: w.x2 + ox,
    z2: w.z2 + oz,
    gaps: w.gaps,
  }));

  const racks: WallSegment[] = rackWallSegments().map((w) => ({
    x1: w.x1 + ox,
    z1: w.z1 + oz,
    x2: w.x2 + ox,
    z2: w.z2 + oz,
  }));

  return [...shell, ...partitions, ...racks];
}

/** Distance d'un point à un segment, + position paramétrique t (0..1). */
function pointSegmentDistance(px: number, pz: number, seg: WallSegment) {
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const lenSq = dx * dx + dz * dz || 1e-6;
  let t = ((px - seg.x1) * dx + (pz - seg.z1) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = seg.x1 + t * dx;
  const cz = seg.z1 + t * dz;
  const distX = px - cx;
  const distZ = pz - cz;
  return { dist: Math.hypot(distX, distZ), t, nx: distX, nz: distZ, cx, cz };
}

function inGap(t: number, seg: WallSegment) {
  if (!seg.gaps) return false;
  return seg.gaps.some(([a, b]) => t >= a && t <= b);
}

/**
 * Résout la collision joueur (cercle de rayon `radius`) contre les murs.
 * Retourne la position corrigée.
 */
export function resolveCollision(
  x: number,
  z: number,
  walls: WallSegment[],
  radius = 0.45
): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (const seg of walls) {
    const { dist, t, nx, nz } = pointSegmentDistance(px, pz, seg);
    if (dist < radius && !inGap(t, seg)) {
      const push = radius - dist;
      const len = Math.hypot(nx, nz) || 1;
      px += (nx / len) * push;
      pz += (nz / len) * push;
    }
  }
  return { x: px, z: pz };
}
