import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE } from './data';

export interface ClipState {
  xOn: boolean;
  xVal: number;
  yOn: boolean;
  yVal: number;
  zOn: boolean;
  zVal: number;
}

// Bornes des curseurs de coupe (X/Z couvrent le terrain, Y couvre la hauteur
// du bâtiment le plus haut avec un peu de marge).
export const CLIP_MAX = { x: SITE.width, y: 60, z: SITE.depth };

export const DEFAULT_CLIP: ClipState = {
  xOn: false,
  xVal: CLIP_MAX.x,
  yOn: false,
  yVal: CLIP_MAX.y,
  zOn: false,
  zVal: CLIP_MAX.z,
};

/** Coupes façon logiciel BIM : plans de clipping globaux du renderer. */
export default function ClippingPlanes({ clip }: { clip: ClipState }) {
  const { gl } = useThree();
  const planes = useMemo(
    () => ({
      x: new THREE.Plane(new THREE.Vector3(-1, 0, 0), CLIP_MAX.x),
      y: new THREE.Plane(new THREE.Vector3(0, -1, 0), CLIP_MAX.y),
      z: new THREE.Plane(new THREE.Vector3(0, 0, -1), CLIP_MAX.z),
    }),
    []
  );

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  useEffect(() => {
    planes.x.constant = clip.xVal;
    planes.y.constant = clip.yVal;
    planes.z.constant = clip.zVal;
    const active: THREE.Plane[] = [];
    if (clip.xOn) active.push(planes.x);
    if (clip.yOn) active.push(planes.y);
    if (clip.zOn) active.push(planes.z);
    gl.clippingPlanes = active;
  }, [gl, planes, clip.xOn, clip.xVal, clip.yOn, clip.yVal, clip.zOn, clip.zVal]);

  return null;
}
