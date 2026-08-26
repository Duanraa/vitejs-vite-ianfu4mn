import { useMemo } from 'react';
import * as THREE from 'three';
import {
  COLORS,
  RETENTION_BASIN,
  ROUNDABOUT,
  SITE,
  SITE_ZONES,
  generateParkingSpots,
  generateTrees,
} from './data';

const stallEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 0.001, 4.8));

function Zone({ x, z, width, depth, color }: { x: number; z: number; width: number; depth: number; color: string }) {
  return (
    <mesh position={[x + width / 2, 0.01, z + depth / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

function ParkingLot({ x, z, width, depth, count, rows }: { x: number; z: number; width: number; depth: number; count: number; rows: number }) {
  const spots = useMemo(() => generateParkingSpots(count, x + 2, z + 2, rows), [x, z, count, rows]);
  return (
    <group>
      <Zone x={x} z={z} width={width} depth={depth} color={COLORS.roadLight} />
      {spots.map((s, i) => (
        <lineSegments key={i} geometry={stallEdges} position={[s.x, 0.03, s.z]}>
          <lineBasicMaterial color={COLORS.parkingLine} />
        </lineSegments>
      ))}
    </group>
  );
}

function Tree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 2, 6]} />
        <meshStandardMaterial color="#5b4632" />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <coneGeometry args={[1.4, 3, 8]} />
        <meshStandardMaterial color="#3f6b34" roughness={1} />
      </mesh>
    </group>
  );
}

function RetentionBasin() {
  const { x, z, radiusX, radiusZ } = RETENTION_BASIN;
  return (
    <group position={[x, 0, z]}>
      {/* Ceinture végétalisée (roselière) */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[radiusX * 1.18, radiusZ * 1.28, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color={COLORS.greenSpaceDark} roughness={1} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[radiusX, radiusZ, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color={COLORS.water} roughness={0.15} metalness={0.1} />
      </mesh>
    </group>
  );
}

function Roundabout() {
  const { x, z, radius, islandRadius } = ROUNDABOUT;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[radius, radius, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshStandardMaterial color={COLORS.roadLight} roughness={1} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[islandRadius, islandRadius, 1]}>
        <circleGeometry args={[1, 32]} />
        <meshStandardMaterial color={COLORS.greenSpace} roughness={1} />
      </mesh>
      <Tree x={0} z={0} scale={1.1} />
      <Tree x={islandRadius * 0.5} z={islandRadius * 0.4} scale={0.8} />
      <Tree x={-islandRadius * 0.4} z={-islandRadius * 0.5} scale={0.85} />
    </group>
  );
}

export default function Site() {
  const greenZones = useMemo(() => SITE_ZONES.filter((z) => z.id.startsWith('green')), []);
  const trees = useMemo(() => greenZones.flatMap((z, i) => generateTrees(z, 70, i + 3)), [greenZones]);

  return (
    <group>
      {/* Sol général */}
      <mesh position={[SITE.width / 2, 0, SITE.depth / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[SITE.width, SITE.depth]} />
        <meshStandardMaterial color={COLORS.ground} roughness={1} />
      </mesh>

      {SITE_ZONES.map((z) => (
        <Zone key={z.id} x={z.x} z={z.z} width={z.width} depth={z.depth} color={z.color} />
      ))}

      <ParkingLot x={SITE.buildingOffsetX} z={SITE.buildingOffsetZ + 127 + 44 + 52} width={340} depth={26} count={160} rows={2} />
      <ParkingLot x={30} z={SITE.buildingOffsetZ + 127 + 44 + 84} width={90} depth={30} count={10} rows={1} />

      <RetentionBasin />
      <Roundabout />

      {trees.map((t, i) => (
        <Tree key={i} x={t.x} z={t.z} scale={t.scale} />
      ))}
    </group>
  );
}
