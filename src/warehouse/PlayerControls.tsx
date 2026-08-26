import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls as PointerLockControlsImpl } from 'three/examples/jsm/controls/PointerLockControls.js';
import * as THREE from 'three';
import { buildCollisionWalls, resolveCollision } from './collision';
import { SITE } from './data';

const EYE_HEIGHT = 1.75;
const WALK_SPEED = 5.5;
const RUN_MULT = 2.1;

export default function PlayerControls({ onLockChange }: { onLockChange?: (locked: boolean) => void }) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<PointerLockControlsImpl | null>(null);
  const keys = useRef<Record<string, boolean>>({});
  const walls = useRef(buildCollisionWalls());

  useEffect(() => {
    const controls = new PointerLockControlsImpl(camera, gl.domElement);
    controlsRef.current = controls;

    // Point de départ : sur le parvis, face à la façade sud de l'entrepôt.
    camera.position.set(SITE.buildingOffsetX + 40, EYE_HEIGHT, SITE.buildingOffsetZ + 127 + 60);
    camera.lookAt(SITE.buildingOffsetX + 40, EYE_HEIGHT, SITE.buildingOffsetZ);

    const handleLockChange = () => onLockChange?.(controls.isLocked);
    document.addEventListener('pointerlockchange', handleLockChange);

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onClick = () => {
      if (!controls.isLocked) controls.lock();
    };
    gl.domElement.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      gl.domElement.removeEventListener('click', onClick);
      controls.dispose();
    };
  }, [camera, gl, onLockChange]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !controls.isLocked) return;

    const running = keys.current['ShiftLeft'] || keys.current['ShiftRight'];
    const speed = WALK_SPEED * (running ? RUN_MULT : 1) * Math.min(delta, 0.1);

    const forward =
      Number(!!(keys.current['KeyW'] || keys.current['KeyZ'] || keys.current['ArrowUp'])) -
      Number(!!(keys.current['KeyS'] || keys.current['ArrowDown']));
    const strafe =
      Number(!!(keys.current['KeyD'] || keys.current['ArrowRight'])) -
      Number(!!(keys.current['KeyA'] || keys.current['KeyQ'] || keys.current['ArrowLeft']));

    if (forward !== 0) controls.moveForward(forward * speed);
    if (strafe !== 0) controls.moveRight(strafe * speed);

    const resolved = resolveCollision(camera.position.x, camera.position.z, walls.current);
    camera.position.x = THREE.MathUtils.clamp(resolved.x, 1, SITE.width - 1);
    camera.position.z = THREE.MathUtils.clamp(resolved.z, 1, SITE.depth - 1);
    camera.position.y = EYE_HEIGHT;
  });

  return null;
}
