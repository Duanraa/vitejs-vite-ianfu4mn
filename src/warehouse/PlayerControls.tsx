import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildCollisionWalls, resolveCollision } from './collision';
import { SITE } from './data';

// Pas de Pointer Lock API : si ce composant est un jour embarqué dans une
// iframe restreinte, l'API peut être bloquée silencieusement. Le regard se
// pilote donc au clic-glissé (Pointer Events), ce qui marche partout.
const EYE_HEIGHT = 1.75;
const WALK_SPEED = 5.5;
const RUN_MULT = 2.1;
const LOOK_SENSITIVITY = 0.0035;
const PITCH_LIMIT = Math.PI / 2 - 0.05;

export default function PlayerControls({ onStart }: { onStart?: () => void }) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const walls = useRef(buildCollisionWalls());
  const yaw = useRef(0);
  const pitch = useRef(0);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Point de départ : sur le parvis, face à la façade sud de l'entrepôt.
    camera.position.set(SITE.buildingOffsetX + 40, EYE_HEIGHT, SITE.buildingOffsetZ + 127 + 60);
    camera.rotation.order = 'YXZ';
    yaw.current = 0;
    pitch.current = 0;

    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      dragging.current = true;
      last.current = { x: e.clientX, y: e.clientY };
      onStart?.();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      yaw.current -= dx * LOOK_SENSITIVITY;
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * LOOK_SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
    };
    const onPointerUp = () => {
      dragging.current = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      onStart?.();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [camera, gl, onStart]);

  useFrame((_, delta) => {
    camera.rotation.set(pitch.current, yaw.current, 0);

    const running = keys.current['ShiftLeft'] || keys.current['ShiftRight'];
    const speed = WALK_SPEED * (running ? RUN_MULT : 1) * Math.min(delta, 0.1);

    const forwardInput =
      Number(!!(keys.current['KeyW'] || keys.current['KeyZ'] || keys.current['ArrowUp'])) -
      Number(!!(keys.current['KeyS'] || keys.current['ArrowDown']));
    const strafeInput =
      Number(!!(keys.current['KeyD'] || keys.current['ArrowRight'])) -
      Number(!!(keys.current['KeyA'] || keys.current['KeyQ'] || keys.current['ArrowLeft']));

    if (forwardInput !== 0 || strafeInput !== 0) {
      const fx = Math.sin(yaw.current);
      const fz = -Math.cos(yaw.current);
      const rx = Math.cos(yaw.current);
      const rz = Math.sin(yaw.current);
      camera.position.x += (fx * forwardInput + rx * strafeInput) * speed;
      camera.position.z += (fz * forwardInput + rz * strafeInput) * speed;
    }

    const resolved = resolveCollision(camera.position.x, camera.position.z, walls.current);
    camera.position.x = THREE.MathUtils.clamp(resolved.x, 1, SITE.width - 1);
    camera.position.z = THREE.MathUtils.clamp(resolved.z, 1, SITE.depth - 1);
    camera.position.y = EYE_HEIGHT;
  });

  return null;
}
