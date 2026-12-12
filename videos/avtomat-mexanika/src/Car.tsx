import React, {useMemo} from 'react';
import * as THREE from 'three';
import {plateTex} from './textures';

// Compact crossover (Chevrolet Tracker-like proportions: 4.27 x 1.79 x 1.63 m). Front faces -Z.
const geo: Record<string, THREE.BufferGeometry> = {};
const extrude = (key: string, pts: (s: THREE.Shape) => void, width: number, bevel = 0.05, warp?: (g: THREE.BufferGeometry) => void) => {
  if (geo[key]) return geo[key];
  const s = new THREE.Shape();
  pts(s);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 18,
  });
  g.translate(0, 0, -width / 2);
  g.rotateY(-Math.PI / 2);
  warp?.(g);
  g.computeVertexNormals();
  geo[key] = g;
  return g;
};

// Plan-view rounding + tumblehome so it doesn't read as a box.
const shape3d = (top: number, k: number) => (g: THREE.BufferGeometry) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const corner = Math.max(0, Math.abs(z) - 1.55);
    let f = 1 - 0.55 * corner * corner;
    f *= 1 - Math.max(0, y - top) * k;
    p.setX(i, x * f);
  }
};
const bodyGeo = () =>
  extrude(
    'body',
    (s) => {
      s.moveTo(-2.08, 0.36);
      s.lineTo(-2.14, 0.52);
      s.quadraticCurveTo(-2.17, 0.8, -2.05, 0.9);
      s.quadraticCurveTo(-1.65, 0.99, -1.05, 1.03);
      s.lineTo(1.55, 1.1);
      s.quadraticCurveTo(1.9, 1.13, 2.0, 1.22);
      s.lineTo(2.08, 1.16);
      s.quadraticCurveTo(2.14, 0.9, 2.13, 0.62);
      s.lineTo(2.08, 0.38);
      s.lineTo(1.82, 0.32);
      s.absarc(1.3, 0.36, 0.5, 0, Math.PI, false);
      s.lineTo(-0.8, 0.32);
      s.absarc(-1.3, 0.36, 0.5, 0, Math.PI, false);
      s.lineTo(-2.08, 0.36);
    },
    1.7,
    0.06,
    shape3d(0.78, 0.42),
  );

const glassGeo = () =>
  extrude(
    'glass',
    (s) => {
      s.moveTo(-1.04, 1.0);
      s.quadraticCurveTo(-0.55, 1.36, -0.22, 1.5);
      s.lineTo(1.42, 1.53);
      s.quadraticCurveTo(1.72, 1.46, 1.99, 1.17);
      s.lineTo(1.55, 1.07);
      s.lineTo(-1.04, 1.0);
    },
    1.52,
    0.04,
    shape3d(0.95, 0.62),
  );

const roofGeo = () =>
  extrude(
    'roof',
    (s) => {
      s.moveTo(-0.24, 1.49);
      s.quadraticCurveTo(-0.12, 1.555, 0.05, 1.56);
      s.lineTo(1.36, 1.575);
      s.quadraticCurveTo(1.5, 1.565, 1.56, 1.5);
      s.lineTo(1.36, 1.515);
      s.lineTo(-0.24, 1.49);
    },
    1.0,
    0.05,
    shape3d(1.45, 0.25),
  );

const archGeo = () =>
  extrude(
    'arch',
    (s) => {
      s.absarc(0, 0, 0.6, -0.15, Math.PI + 0.15, false);
      s.absarc(0, 0, 0.5, Math.PI + 0.15, -0.15, true);
    },
    1.86,
    0.02,
  );

const box = (k: string, w: number, h: number, d: number) => (geo[k] ??= new THREE.BoxGeometry(w, h, d));
const cyl = (k: string, r: number, h: number, seg = 28) => {
  if (!geo[k]) {
    const g = new THREE.CylinderGeometry(r, r, h, seg);
    g.rotateZ(Math.PI / 2);
    geo[k] = g;
  }
  return geo[k];
};

const mats: Record<string, THREE.Material> = {};
export const paint = (color: string) =>
  (mats['p' + color] ??= new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.35,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  }));
const M = {
  glass: () => (mats.glass ??= new THREE.MeshPhysicalMaterial({color: '#1e262e', metalness: 0.55, roughness: 0.06, clearcoat: 1})),
  black: () => (mats.black ??= new THREE.MeshStandardMaterial({color: '#1b1c1e', roughness: 0.75})),
  tire: () => (mats.tire ??= new THREE.MeshStandardMaterial({color: '#161616', roughness: 0.9})),
  rim: () => (mats.rim ??= new THREE.MeshStandardMaterial({color: '#9aa0a6', metalness: 0.9, roughness: 0.3})),
  chrome: () => (mats.chrome ??= new THREE.MeshStandardMaterial({color: '#cfd3d6', metalness: 1, roughness: 0.15})),
  gold: () => (mats.gold ??= new THREE.MeshStandardMaterial({color: '#c9a246', metalness: 0.9, roughness: 0.3})),
  drl: () => (mats.drl ??= new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 2.2})),
  tail: () => (mats.tail ??= new THREE.MeshStandardMaterial({color: '#7a0d0d', emissive: '#ff1a10', emissiveIntensity: 0.6})),
  brake: () => (mats.brake ??= new THREE.MeshStandardMaterial({color: '#ff2a1a', emissive: '#ff1a10', emissiveIntensity: 3.5})),
  plate: () => (mats.plate ??= new THREE.MeshStandardMaterial({map: plateTex(), roughness: 0.5})),
};

export type CarProps = {
  color: string;
  position?: [number, number, number];
  rotY?: number;
  brake?: boolean;
  dist?: number; // distance travelled, spins the wheels
  low?: boolean; // fewer meshes (traffic jam fillers)
  scale?: [number, number, number];
};

const Wheel: React.FC<{p: [number, number, number]; spin: number; low?: boolean}> = ({p, spin, low}) => (
  <group position={p} rotation={[spin, 0, 0]}>
    <mesh geometry={cyl('tire', 0.35, 0.25)} material={M.tire()} castShadow />
    {!low && (
      <>
        <mesh geometry={cyl('rim', 0.235, 0.255)} material={M.rim()} />
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} geometry={box('spoke', 0.262, 0.05, 0.42)} material={M.black()} rotation={[(i * Math.PI * 2) / 5, 0, 0]} />
        ))}
      </>
    )}
  </group>
);

export const Car: React.FC<CarProps> = ({color, position = [0, 0, 0], rotY = 0, brake, dist = 0, low, scale}) => {
  const spin = -dist / 0.35;
  const body = useMemo(() => paint(color), [color]);
  const W = 0.8;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <mesh geometry={bodyGeo()} material={body} castShadow receiveShadow />
      <mesh geometry={glassGeo()} material={M.glass()} castShadow />
      <mesh geometry={roofGeo()} material={body} castShadow />
      {/* sunroof */}
      <mesh geometry={box('sun', 0.78, 0.02, 0.8)} material={M.glass()} position={[0, 1.6, 0.25]} />
      {[-1.3, 1.3].map((z) => (
        <mesh key={z} geometry={archGeo()} material={M.black()} position={[0, 0.36, z]} />
      ))}
      <mesh geometry={box('sill', 1.86, 0.14, 1.62)} material={M.black()} position={[0, 0.4, 0]} />
      <mesh geometry={box('bumpF', 1.74, 0.2, 0.2)} material={M.black()} position={[0, 0.42, -2.06]} />
      <mesh geometry={box('bumpR', 1.74, 0.18, 0.2)} material={M.black()} position={[0, 0.44, 2.06]} />
      {/* Wheels */}
      {[-W, W].map((x) => [-1.3, 1.3].map((z) => <Wheel key={`${x}${z}`} p={[x, 0.35, z]} spin={spin} low={low} />))}
      {/* Rear lights */}
      {[-0.6, 0.6].map((x) => (
        <mesh key={'t' + x} geometry={box('tl', 0.4, 0.12, 0.08)} material={brake ? M.brake() : M.tail()} position={[x, 1.06, 2.07]} rotation={[0, 0, x > 0 ? 0.12 : -0.12]} />
      ))}
      <mesh geometry={box('plateR', 0.52, 0.12, 0.02)} material={M.plate()} position={[0, 0.58, 2.16]} />
      <mesh geometry={box('badgeR', 0.18, 0.06, 0.02)} material={M.gold()} position={[0, 0.95, 2.13]} />
      {!low && (
        <>
          {/* Front: DRL slits, lamps, grille, badge */}
          {[-0.58, 0.58].map((x) => (
            <mesh key={'d' + x} geometry={box('drl', 0.42, 0.04, 0.04)} material={M.drl()} position={[x, 0.9, -2.08]} />
          ))}
          {[-0.62, 0.62].map((x) => (
            <mesh key={'h' + x} geometry={box('hl', 0.3, 0.13, 0.04)} material={M.chrome()} position={[x, 0.68, -2.14]} />
          ))}
          <mesh geometry={box('grille', 0.95, 0.28, 0.05)} material={M.black()} position={[0, 0.66, -2.15]} />
          <mesh geometry={box('badge', 0.2, 0.07, 0.02)} material={M.gold()} position={[0, 0.84, -2.11]} />
          <mesh geometry={box('plateF', 0.52, 0.12, 0.02)} material={M.plate()} position={[0, 0.47, -2.18]} />
          {[-0.94, 0.94].map((x) => (
            <mesh key={'m' + x} geometry={box('mir', 0.14, 0.12, 0.2)} material={body} position={[x, 1.08, -0.86]} />
          ))}
          {[-0.62, 0.62].map((x) => (
            <mesh key={'r' + x} geometry={box('rail', 0.04, 0.05, 1.5)} material={M.black()} position={[x * 0.85, 1.6, 0.62]} />
          ))}

        </>
      )}
    </group>
  );
};
