import { useMemo } from 'react';
import * as THREE from 'three';
import {
  CELLS,
  COLORS,
  Cell,
  INCENDIE_TANK,
  LOCAL_CHARGE,
  OFFICE,
  PARTITION_WALLS,
  SPRINKLER_TANK,
  TECH_ROOMS,
  WAREHOUSE_DEPTH,
  cellRackCenters,
  dockDoors,
  facadeBands,
  southEntranceDoors,
} from './data';

// Toiture couverte de panneaux photovoltaïques (cf. rendu du projet) : une
// texture canevas générée une fois, clonée avec un `repeat` par cellule.
let solarTextureBase: THREE.CanvasTexture | null = null;
function getSolarTexture() {
  if (solarTextureBase) return solarTextureBase;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#182430';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= size; x += 13) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += 13) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  // Allées de désenfumage / accès en diagonale (motif en losange vu sur le rendu du projet)
  ctx.strokeStyle = '#9aa1a6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, size);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(0, size);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  solarTextureBase = tex;
  return tex;
}

function Building({ x, width, z, depth, height, color, label, banded }: { x: number; width: number; z: number; depth: number; height: number; color: string; label?: string; banded?: boolean }) {
  const cx = x + width / 2;
  const cz = z + depth / 2;
  const bands = useMemo(() => (banded ? facadeBands(height) : null), [banded, height]);
  const solarMap = useMemo(() => {
    if (!banded) return null;
    const tex = getSolarTexture().clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round(width / 24)), Math.max(1, Math.round(depth / 24)));
    return tex;
  }, [banded, width, depth]);
  return (
    <group position={[cx, 0, cz]} userData={{ label }}>
      {/* Bardage : uni, ou multi-teintes (RAL 7037 soubassement / bandeau rouge / polycarbonate / RAL 7016) */}
      {bands ? (
        bands.map((b, i) => (
          <mesh key={i} position={[0, (b.yFrom + b.yTo) / 2, 0]} castShadow={!b.translucent} receiveShadow>
            <boxGeometry args={[width, b.yTo - b.yFrom, depth]} />
            {b.translucent ? (
              <meshStandardMaterial color={b.color} transparent opacity={0.55} emissive={b.color} emissiveIntensity={0.25} side={THREE.DoubleSide} />
            ) : (
              <meshStandardMaterial color={b.color} roughness={0.8} metalness={0.08} side={THREE.DoubleSide} />
            )}
          </mesh>
        ))
      ) : (
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial color={color} roughness={0.85} metalness={0.05} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Arêtes pour la lisibilité des volumes */}
      <lineSegments position={[0, height / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, height, depth)]} />
        <lineBasicMaterial color="#1c2023" transparent opacity={0.4} />
      </lineSegments>
      {/* Toiture légèrement en saillie, couverte de panneaux photovoltaïques
          sur les cellules principales (cf. rendu du projet) */}
      <mesh position={[0, height + 0.15, 0]} receiveShadow>
        <boxGeometry args={[width + 0.6, 0.3, depth + 0.6]} />
        <meshStandardMaterial attach="material-0" color={COLORS.roofRacking} roughness={0.9} />
        <meshStandardMaterial attach="material-1" color={COLORS.roofRacking} roughness={0.9} />
        {solarMap ? (
          <meshStandardMaterial attach="material-2" map={solarMap} roughness={0.4} metalness={0.2} />
        ) : (
          <meshStandardMaterial attach="material-2" color={COLORS.roofRacking} roughness={0.9} />
        )}
        <meshStandardMaterial attach="material-3" color={COLORS.roofRacking} roughness={0.9} />
        <meshStandardMaterial attach="material-4" color={COLORS.roofRacking} roughness={0.9} />
        <meshStandardMaterial attach="material-5" color={COLORS.roofRacking} roughness={0.9} />
      </mesh>
      {/* Dalle intérieure (au-dessus du sol du site pour éviter le z-fighting) */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width - 0.1, depth - 0.1]} />
        <meshStandardMaterial color={COLORS.concrete} roughness={1} />
      </mesh>
    </group>
  );
}

function SkylightBands({ x, width, z, depth, height }: { x: number; width: number; z: number; depth: number; height: number }) {
  // Lanterneaux de toiture : volume (curb + verrière translucide) pour rester
  // visibles en silhouette depuis l'extérieur, pas seulement vus de dessus.
  const count = Math.max(2, Math.floor(width / 24));
  const bands = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < count; i++) arr.push(x + (width / count) * (i + 0.5));
    return arr;
  }, [count, x, width]);
  return (
    <>
      {bands.map((bx, i) => (
        <group key={i} position={[bx, height + 0.3, z + depth / 2]}>
          {/* Costière (rehausse) */}
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[5, 0.4, depth - 4]} />
            <meshStandardMaterial color={COLORS.roofRacking} roughness={0.9} />
          </mesh>
          {/* Verrière translucide */}
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[5.1, 0.18, depth - 3.9]} />
            <meshStandardMaterial color="#bfe3ee" transparent opacity={0.6} emissive="#bfe3ee" emissiveIntensity={0.35} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function HazardStripe({ x, width, z, depth, height }: { x: number; width: number; z: number; depth: number; height: number }) {
  return (
    <mesh position={[x + width / 2, height - 0.6, z + depth / 2]}>
      <boxGeometry args={[width + 0.05, 1.1, depth + 0.05]} />
      <meshStandardMaterial color={COLORS.hazardStripe} transparent opacity={0.18} />
    </mesh>
  );
}

function RackRows({ cell }: { cell: Cell }) {
  // Rangées de racks de stockage (représentation simplifiée) le long de la profondeur,
  // avec une allée dégagée face à chaque porte piétonne (cf. cellRackCenters).
  const centers = useMemo(() => cellRackCenters(cell), [cell]);
  const rackDepth = cell.depth - 6;
  const rackHeight = Math.min(cell.height - 3, 9);

  if (centers.length === 0 || rackDepth <= 0) return null;

  return (
    <group>
      {centers.map((rx, i) => (
        <mesh key={i} position={[rx, rackHeight / 2 + 0.3, cell.z + cell.depth / 2]} castShadow>
          <boxGeometry args={[0.9, rackHeight, rackDepth]} />
          <meshStandardMaterial color="#5f6a72" roughness={0.6} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function PartitionWalls() {
  return (
    <>
      {PARTITION_WALLS.map((w, i) => {
        const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
        const cx = (w.x1 + w.x2) / 2;
        const cz = (w.z1 + w.z2) / 2;
        const angle = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
        const gaps = w.gaps ?? [];
        // Découpe la cloison en segments pleins entre les portes.
        const cuts = [0, ...gaps.flatMap(([a, b]) => [a, b]), 1].sort((a, b) => a - b);
        return (
          <group key={i} position={[cx, 0, cz]} rotation={[0, -angle, 0]}>
            {Array.from({ length: cuts.length - 1 }).map((_, j) => {
              const t0 = cuts[j];
              const t1 = cuts[j + 1];
              const isGap = gaps.some(([a, b]) => Math.abs(a - t0) < 1e-6 && Math.abs(b - t1) < 1e-6);
              if (isGap) return null;
              const segLen = (t1 - t0) * len;
              const segCenter = (t0 + t1) / 2 - 0.5;
              return (
                <mesh key={j} position={[segCenter * len, 7, 0]} castShadow>
                  <boxGeometry args={[segLen, 14, 0.35]} />
                  <meshStandardMaterial color="#c7cdd1" roughness={0.9} side={THREE.DoubleSide} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </>
  );
}

function DockDoors() {
  const doors = useMemo(() => dockDoors(), []);
  return (
    <>
      {doors.map((d, i) => (
        <mesh key={i} position={[d.x, 2.1, WAREHOUSE_DEPTH + 0.05]}>
          <planeGeometry args={[3.75, 4.2]} />
          <meshStandardMaterial color="#2b2f33" roughness={0.6} />
        </mesh>
      ))}
    </>
  );
}

function EntranceDoors() {
  // Portes piétonnes réellement franchissables (alignées sur les ouvertures de collision).
  const doors = useMemo(() => southEntranceDoors(), []);
  return (
    <>
      {doors.map((d, i) => (
        <group key={i}>
          <mesh position={[d.x, 1.05, WAREHOUSE_DEPTH + 0.03]}>
            <planeGeometry args={[1, 2.1]} />
            <meshStandardMaterial color="#e7ecef" roughness={0.5} />
          </mesh>
          <mesh position={[d.x, 2.3, WAREHOUSE_DEPTH + 0.04]}>
            <planeGeometry args={[1.3, 0.35]} />
            <meshStandardMaterial color="#3fae5c" emissive="#3fae5c" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function OfficeBlock() {
  // Bardage bicolore relevé sur DT500 (façade Sud) : bandeaux verticaux
  // rouge / gris anthracite / rouge, sur toute la hauteur R+1, avec auvent
  // d'entrée central — pas un matériau brique, du panneau sandwich coloré.
  const { x, width, z, depth, height } = OFFICE;
  const cx = x + width / 2;
  const cz = z + depth / 2;
  const bands: { xFrom: number; xTo: number; color: string }[] = [
    { xFrom: 0, xTo: 0.28, color: COLORS.officeRed },
    { xFrom: 0.28, xTo: 0.72, color: COLORS.officeGrey },
    { xFrom: 0.72, xTo: 1, color: COLORS.officeRed },
  ];
  return (
    <group position={[cx, 0, cz]}>
      {bands.map((b, i) => {
        const w = (b.xTo - b.xFrom) * width;
        const bx = (b.xFrom + b.xTo) / 2 * width - width / 2;
        return (
          <mesh key={i} position={[bx, height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, height, depth]} />
            <meshStandardMaterial color={b.color} roughness={0.75} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <lineSegments position={[0, height / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, height, depth)]} />
        <lineBasicMaterial color="#1c2126" transparent opacity={0.4} />
      </lineSegments>
      {/* Bandeaux de fenêtres (RDC + étage), sur toute la largeur */}
      {[1.9, 1.9 + 3.6].map((y, i) => (
        <mesh key={i} position={[0, y, depth / 2 + 0.02]}>
          <planeGeometry args={[width * 0.85, 1.5]} />
          <meshStandardMaterial color="#9fd0e6" transparent opacity={0.6} emissive="#9fd0e6" emissiveIntensity={0.15} />
        </mesh>
      ))}
      {/* Auvent d'entrée, centré sur le bandeau gris */}
      <mesh position={[0, 3.7, depth / 2 + 1.6]}>
        <boxGeometry args={[6, 0.2, 3.2]} />
        <meshStandardMaterial color="#8a8f93" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function Warehouse() {
  return (
    <group>
      {CELLS.map((cell) => (
        <group key={cell.id}>
          <Building {...cell} />
          <SkylightBands {...cell} />
          <RackRows cell={cell} />
          {cell.hazardous && <HazardStripe {...cell} />}
        </group>
      ))}
      <PartitionWalls />
      <DockDoors />
      <EntranceDoors />
      {LOCAL_CHARGE.map((b) => (
        <Building key={b.id} {...b} />
      ))}
      {TECH_ROOMS.map((b) => (
        <Building key={b.id} {...b} />
      ))}
      <Tank tank={SPRINKLER_TANK} />
      <Tank tank={INCENDIE_TANK} />
      <OfficeBlock />
    </group>
  );
}

function Tank({ tank }: { tank: { x: number; z: number; radius: number; height: number } }) {
  const { x, z, radius, height } = tank;
  return (
    <mesh position={[x, height / 2, z]} castShadow>
      <cylinderGeometry args={[radius, radius, height, 32]} />
      <meshStandardMaterial color="#6f7a82" metalness={0.3} roughness={0.6} />
    </mesh>
  );
}
