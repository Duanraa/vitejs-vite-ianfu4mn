import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildCollisionWalls, resolveCollision } from './collision';
import { SITE, WAREHOUSE_DEPTH } from './data';

export type CameraMode = 'walk' | 'fly' | 'orbit';

// Pas de Pointer Lock API : si ce composant est un jour embarqué dans une
// iframe restreinte, l'API peut être bloquée silencieusement. Le regard se
// pilote donc au clic-glissé (Pointer Events), ce qui marche partout.
const EYE_HEIGHT = 1.75;
const WALK_SPEED = 5.5;
const FLY_SPEED = 14;
const RUN_MULT = 2.2;
const LOOK_SENSITIVITY = 0.0035;
const PITCH_LIMIT = Math.PI / 2 - 0.05;

export default function PlayerControls({ mode, onStart }: { mode: CameraMode; onStart?: () => void }) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const walls = useRef(buildCollisionWalls());
  const yaw = useRef(0);
  const pitch = useRef(0);
  const dragging = useRef(false);
  const dragMode = useRef<'look' | 'orbit' | 'pan' | null>(null);
  const last = useRef({ x: 0, y: 0 });
  const modeRef = useRef(mode);

  const orbitTarget = useRef(new THREE.Vector3(SITE.width / 2, 9, SITE.buildingOffsetZ + WAREHOUSE_DEPTH / 2));
  const orbitRadius = useRef(230);
  const orbitTheta = useRef(Math.PI * 0.25);
  const orbitPhi = useRef(Math.PI * 0.32);

  const applyOrbitCamera = () => {
    const sinPhi = Math.sin(orbitPhi.current);
    camera.position.set(
      orbitTarget.current.x + orbitRadius.current * sinPhi * Math.sin(orbitTheta.current),
      orbitTarget.current.y + orbitRadius.current * Math.cos(orbitPhi.current),
      orbitTarget.current.z + orbitRadius.current * sinPhi * Math.cos(orbitTheta.current)
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(orbitTarget.current);
  };

  // Transition entre modes : on démarre en marche ; au moment du switch on
  // réinitialise l'orbite, ou on ré-extrait yaw/pitch de la direction
  // regardée en quittant l'orbite pour repartir sans à-coup.
  const prevMode = useRef<CameraMode>(mode);
  useEffect(() => {
    modeRef.current = mode;
    if (prevMode.current === mode) return;
    if (mode === 'orbit') {
      orbitTarget.current.set(SITE.width / 2, 9, SITE.buildingOffsetZ + WAREHOUSE_DEPTH / 2);
      orbitRadius.current = 230;
      orbitTheta.current = Math.PI * 0.25;
      orbitPhi.current = Math.PI * 0.32;
      applyOrbitCamera();
    } else if (prevMode.current === 'orbit') {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      yaw.current = Math.atan2(dir.x, -dir.z);
      pitch.current = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)), -PITCH_LIMIT, PITCH_LIMIT);
      if (mode === 'walk') camera.position.y = EYE_HEIGHT;
    }
    prevMode.current = mode;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    camera.position.set(SITE.buildingOffsetX + 40, EYE_HEIGHT, SITE.buildingOffsetZ + WAREHOUSE_DEPTH + 60);
    camera.rotation.order = 'YXZ';

    const dom = gl.domElement;

    const onContextMenu = (e: Event) => e.preventDefault();

    const onPointerDown = (e: PointerEvent) => {
      dragging.current = true;
      last.current = { x: e.clientX, y: e.clientY };
      dragMode.current = modeRef.current === 'orbit' ? (e.button === 2 || e.shiftKey ? 'pan' : 'orbit') : 'look';
      onStart?.();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      if (dragMode.current === 'look') {
        yaw.current -= dx * LOOK_SENSITIVITY;
        pitch.current = THREE.MathUtils.clamp(pitch.current - dy * LOOK_SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
      } else if (dragMode.current === 'orbit') {
        orbitTheta.current -= dx * 0.0065;
        orbitPhi.current = THREE.MathUtils.clamp(orbitPhi.current - dy * 0.0065, 0.06, Math.PI - 0.06);
      } else if (dragMode.current === 'pan') {
        const panScale = orbitRadius.current * 0.0016;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
        orbitTarget.current.addScaledVector(right, -dx * panScale);
        orbitTarget.current.addScaledVector(up, dy * panScale);
      }
    };
    const onPointerUp = () => {
      dragging.current = false;
      dragMode.current = null;
    };
    const onWheel = (e: WheelEvent) => {
      if (modeRef.current !== 'orbit') return;
      e.preventDefault();
      orbitRadius.current = THREE.MathUtils.clamp(orbitRadius.current * Math.pow(1.0015, e.deltaY), 25, 480);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (e.code === 'Space') e.preventDefault();
      onStart?.();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      dom.removeEventListener('contextmenu', onContextMenu);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [camera, gl, onStart]);

  useFrame((_, delta) => {
    const m = modeRef.current;
    if (m === 'orbit') {
      applyOrbitCamera();
      return;
    }

    camera.rotation.set(pitch.current, yaw.current, 0);
    const running = keys.current['ShiftLeft'] || keys.current['ShiftRight'];
    const forwardInput =
      Number(!!(keys.current['KeyW'] || keys.current['KeyZ'] || keys.current['ArrowUp'])) -
      Number(!!(keys.current['KeyS'] || keys.current['ArrowDown']));
    const strafeInput =
      Number(!!(keys.current['KeyD'] || keys.current['ArrowRight'])) -
      Number(!!(keys.current['KeyA'] || keys.current['KeyQ'] || keys.current['ArrowLeft']));
    const fx = Math.sin(yaw.current);
    const fz = -Math.cos(yaw.current);
    const rx = Math.cos(yaw.current);
    const rz = Math.sin(yaw.current);

    if (m === 'fly') {
      const speed = FLY_SPEED * (running ? RUN_MULT : 1) * Math.min(delta, 0.1);
      const upInput = Number(!!keys.current['Space']) - Number(!!(keys.current['ControlLeft'] || keys.current['ControlRight'] || keys.current['KeyC']));
      camera.position.x += (fx * forwardInput + rx * strafeInput) * speed;
      camera.position.z += (fz * forwardInput + rz * strafeInput) * speed;
      camera.position.y += upInput * speed;
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -50, SITE.width + 50);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -50, SITE.depth + 50);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.4, 260);
      return;
    }

    // walk
    const speed = WALK_SPEED * (running ? RUN_MULT : 1) * Math.min(delta, 0.1);
    if (forwardInput !== 0 || strafeInput !== 0) {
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
