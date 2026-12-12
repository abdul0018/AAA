import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {asphaltTex, facadeTex, grassTex, leafTex, paveTex, rng} from './textures';

// World layout (metres). Traffic drives toward -Z. Road x ∈ [-7, 7], 4 lanes of 3.5 m.
export const LANE = [-5.25, -1.75, 1.75, 5.25];
const Z0 = 120,
  Z1 = -1400; // road extent
const LEN = Z0 - Z1,
  ZC = (Z0 + Z1) / 2;

// PMREM output lives in ONE WebGL context: cache it per renderer (every shot has its own canvas).
const envByGl = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
export const Env: React.FC<{sunAt: [number, number, number]; follow?: [number, number, number]}> = ({sunAt, follow = [0, 0, 0]}) => {
  const {gl, scene} = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    let envTex = envByGl.get(gl);
    if (!envTex) {
      envTex = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
      envByGl.set(gl, envTex);
    }
    scene.environment = envTex;
    (scene as any).environmentIntensity = 0.4;
  }, [gl, scene]);
  useLayoutEffect(() => {
    const s = sun.current!;
    s.position.set(follow[0] + sunAt[0], sunAt[1], follow[2] + sunAt[2]);
    s.target.position.set(follow[0], 0, follow[2]);
    s.target.updateMatrixWorld();
  });
  return (
    <>
      <hemisphereLight args={['#cfe3ff', '#6b5a48', 0.5]} />
      <directionalLight
        ref={sun}
        intensity={3.4}
        color="#fff3e2"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />
      <fog attach="fog" args={['#dfe7ee', 60, 520]} />
    </>
  );
};

export const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number}> = ({pos, look, fov = 50, roll = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...pos);
    c.up.set(Math.sin(roll), Math.cos(roll), 0);
    c.lookAt(...look);
    c.fov = fov;
    c.near = 0.1;
    c.far = 1600;
    c.updateProjectionMatrix();
  });
  return null;
};

const Strip: React.FC<{x: number; w: number; y?: number; tex: THREE.Texture; rep: [number, number]; color?: string}> = ({x, w, y = 0, tex, rep, color = '#ffffff'}) => {
  const t = useMemo(() => {
    const c = tex.clone();
    c.repeat.set(...rep);
    c.needsUpdate = true;
    return c;
  }, [tex, rep[0], rep[1]]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y, ZC]} receiveShadow>
      <planeGeometry args={[w, LEN]} />
      <meshStandardMaterial map={t} color={color} roughness={0.95} />
    </mesh>
  );
};

// Lane markings as one instanced mesh.
const Markings: React.FC<{stopZ?: number | null}> = ({stopZ}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const a: [number, number, number, number][] = []; // x, z, w, len
    for (const x of [-3.5, 0, 3.5]) for (let z = Z0; z > Z1; z -= 12) a.push([x, z, 0.15, 6]);
    for (const x of [-6.8, 6.8]) a.push([x, ZC, 0.2, LEN]);
    if (stopZ != null) a.push([0, stopZ, 13.6, 0.5]);
    return a;
  }, [stopZ]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    items.forEach(([x, z, w, l], i) => {
      m.compose(new THREE.Vector3(x, 0.012, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), new THREE.Vector3(w, l, 1));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color="#e9e7e1" roughness={0.8} />
    </instancedMesh>
  );
};

// Pyramidal poplars (the reference boulevard look), instanced.
const foliageGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const ico = mergeVertices(new THREE.IcosahedronGeometry(1, 5));
    const p = ico.attributes.position;
    const r = rng(3);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const taper = (1 - Math.max(0, v.y) * 0.45) * (1 - Math.max(0, -v.y - 0.6) * 0.8);
      const n = 0.9 + 0.1 * Math.sin(v.y * 23 + Math.atan2(v.z, v.x) * 5) + (r() - 0.5) * 0.06;
      v.set(v.x * taper * n, v.y, v.z * taper * n);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    ico.computeVertexNormals();
    g = ico;
    return g;
  };
})();

const Trees: React.FC<{rows: number[]; spacing?: number; seed?: number; zFrom?: number; zTo?: number}> = ({rows, spacing = 7, seed = 1, zFrom = Z0, zTo = -900}) => {
  const fol = useRef<THREE.InstancedMesh>(null);
  const trk = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(seed);
    const a: [number, number, number, number][] = [];
    for (const x of rows) for (let z = zFrom; z > zTo; z -= spacing) a.push([x + (r() - 0.5) * 0.8, z + (r() - 0.5) * 2, 0.85 + r() * 0.3, r()]);
    return a;
  }, [rows.join(','), spacing, seed, zFrom, zTo]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    items.forEach(([x, z, s, c], i) => {
      const h = 5.6 * s;
      q.setFromEuler(new THREE.Euler(0, c * 6, 0));
      m.compose(new THREE.Vector3(x, 2.4 + h, z), q, new THREE.Vector3(1.35 * s, h, 1.35 * s));
      fol.current!.setMatrixAt(i, m);
      col.setHSL(0.3 + c * 0.06, 0.22, 0.36 + c * 0.14);
      fol.current!.setColorAt(i, col);
      m.compose(new THREE.Vector3(x, 1.5, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
      trk.current!.setMatrixAt(i, m);
    });
    fol.current!.instanceMatrix.needsUpdate = true;
    fol.current!.instanceColor!.needsUpdate = true;
    trk.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <>
      <instancedMesh ref={fol} args={[foliageGeo(), undefined, items.length]} castShadow receiveShadow>
        <meshStandardMaterial roughness={1} map={leafTex()} />
      </instancedMesh>
      <instancedMesh ref={trk} args={[undefined, undefined, items.length]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 3, 6]} />
        <meshStandardMaterial color="#e8e4da" roughness={0.9} />
      </instancedMesh>
    </>
  );
};

const Lamps: React.FC<{x: number; side: 1 | -1}> = ({x, side}) => {
  const zs = useMemo(() => {
    const a: number[] = [];
    for (let z = Z0; z > -700; z -= 36) a.push(z);
    return a;
  }, []);
  return (
    <>
      {zs.map((z) => (
        <group key={z} position={[x, 0, z]}>
          <mesh position={[0, 4.5, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 9, 8]} />
            <meshStandardMaterial color="#8d939a" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[-side * 1.1, 8.9, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
            <meshStandardMaterial color="#8d939a" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[-side * 2.1, 8.8, 0]}>
            <boxGeometry args={[0.6, 0.12, 0.25]} />
            <meshStandardMaterial color="#5f646a" />
          </mesh>
        </group>
      ))}
    </>
  );
};

export const Buildings: React.FC<{side: 1 | -1; x: number; seed?: number; zFrom?: number; zTo?: number}> = ({side, x, seed = 2, zFrom = 60, zTo = -600}) => {
  const items = useMemo(() => {
    const r = rng(seed);
    const a: {z: number; len: number; floors: number; tone: number; dx: number}[] = [];
    let z = zFrom;
    while (z > zTo) {
      const len = 40 + r() * 30;
      a.push({z: z - len / 2, len, floors: r() > 0.4 ? 9 : 5, tone: Math.floor(r() * 4), dx: r() * 8});
      z -= len + 14 + r() * 20;
    }
    return a;
  }, [seed, zFrom, zTo]);
  return (
    <>
      {items.map((b, i) => {
        const h = b.floors * 3;
        const tex = facadeTex(b.tone).clone();
        tex.repeat.set(b.len / 12, b.floors / 4);
        tex.needsUpdate = true;
        return (
          <mesh key={i} position={[x + side * (b.dx + 6), h / 2, b.z]} castShadow receiveShadow>
            <boxGeometry args={[12, h, b.len]} />
            <meshStandardMaterial map={tex} roughness={0.9} />
          </mesh>
        );
      })}
    </>
  );
};

export const TrafficLight: React.FC<{z: number; x?: number; flip?: boolean; state: 'red' | 'green' | 'yellow'}> = ({z, x = -9.5, flip, state}) => {
  const lamp = (c: string, on: boolean, y: number) => (
    <mesh position={[0, y, 0.16]}>
      <circleGeometry args={[0.13, 20]} />
      <meshStandardMaterial color={on ? c : '#202020'} emissive={on ? c : '#000000'} emissiveIntensity={on ? 4 : 0} />
    </mesh>
  );
  return (
    <group position={[x, 0, z]} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh position={[0, 3.6, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 7.2, 10]} />
        <meshStandardMaterial color="#9aa0a5" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[4.5, 7.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 9, 8]} />
        <meshStandardMaterial color="#9aa0a5" metalness={0.6} roughness={0.4} />
      </mesh>
      <group position={[6.2, 6.25, 0]} rotation={[0, Math.PI, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 1.25, 0.3]} />
          <meshStandardMaterial color="#141414" roughness={0.6} />
        </mesh>
        {lamp('#ff2b1c', state === 'red', 0.38)}
        {lamp('#ffb21c', state === 'yellow', 0)}
        {lamp('#2bff6a', state === 'green', -0.38)}
      </group>
      {/* Back face toward oncoming camera (front-view shots) */}
      <group position={[6.2, 6.25, 0]}>
        {lamp('#ff2b1c', state === 'red', 0.38)}
        {lamp('#2bff6a', state === 'green', -0.38)}
      </group>
    </group>
  );
};

export const Street: React.FC<{stopZ?: number | null; buildings?: boolean; treeRowsL?: number[]; treeRowsR?: number[]}> = ({
  stopZ = null,
  buildings = true,
  treeRowsL = [-10.5, -19],
  treeRowsR = [10.5, 19],
}) => (
  <>
    <Strip x={0} w={14} tex={asphaltTex()} rep={[1, LEN / 14]} />
    <Markings stopZ={stopZ} />
    {/* curbs */}
    {[-7.1, 7.1].map((x) => (
      <mesh key={x} position={[x, 0.08, ZC]} receiveShadow castShadow>
        <boxGeometry args={[0.25, 0.16, LEN]} />
        <meshStandardMaterial color="#cfccc4" roughness={0.9} />
      </mesh>
    ))}
    <Strip x={-11} w={8} y={0.01} tex={grassTex()} rep={[2, LEN / 8]} color="#c9d4b4" />
    <Strip x={11} w={8} y={0.01} tex={grassTex()} rep={[2, LEN / 8]} color="#c9d4b4" />
    <Strip x={-16.5} w={3} y={0.02} tex={paveTex()} rep={[1, LEN / 3]} />
    <Strip x={16.5} w={3} y={0.02} tex={paveTex()} rep={[1, LEN / 3]} />
    <Strip x={-60} w={84} y={0} tex={grassTex()} rep={[10, LEN / 8]} color="#c8d6b4" />
    <Strip x={60} w={84} y={0} tex={grassTex()} rep={[10, LEN / 8]} color="#c8d6b4" />
    <Trees rows={[...treeRowsL, ...treeRowsR]} />
    <Lamps x={8} side={1} />
    <Lamps x={-8} side={-1} />
    {buildings && (
      <>
        <Buildings side={1} x={24} seed={4} />
        <Buildings side={-1} x={-24} seed={9} />
      </>
    )}
  </>
);
