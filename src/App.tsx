import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import Warehouse from './warehouse/Warehouse';
import Site from './warehouse/Site';
import PlayerControls from './warehouse/PlayerControls';
import Hud from './warehouse/Hud';
import { SITE } from './warehouse/data';
import './App.css';

export default function App() {
  const [started, setStarted] = useState(false);

  return (
    <div className="viewer-root">
      <Canvas shadows flat camera={{ fov: 70, near: 0.1, far: 2000 }}>
        <Suspense fallback={null}>
          <Sky sunPosition={[200, 150, -100]} turbidity={4} rayleigh={1.2} />
          <hemisphereLight args={['#cfe3ee', '#9aa1a6', 1.1]} />
          <ambientLight intensity={0.9} />
          <directionalLight
            position={[SITE.buildingOffsetX + 200, 220, SITE.buildingOffsetZ - 150]}
            intensity={1.4}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-300}
            shadow-camera-right={300}
            shadow-camera-top={300}
            shadow-camera-bottom={-300}
            shadow-camera-far={800}
          />
          <fog attach="fog" args={['#cfe3ee', 220, 900]} />

          <group position={[SITE.buildingOffsetX, 0, SITE.buildingOffsetZ]}>
            <Warehouse />
          </group>
          <Site />

          <PlayerControls onStart={() => setStarted(true)} />
        </Suspense>
      </Canvas>
      <Hud started={started} onReopen={() => setStarted(false)} />
    </div>
  );
}
