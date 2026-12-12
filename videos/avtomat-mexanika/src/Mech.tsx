import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {glowTex, rng} from './textures';

const GREY = new THREE.Color('#7a7a77');
const ORANGE = new THREE.Color('#dca13f');
const RED = new THREE.Color('#e0412f');

// colour state: 0 grey, 1 orange, 2 red; `c` may be fractional between keyed states
export const mix = (from: THREE.Color, to: THREE.Color, k: number) => from.clone().lerp(to, Math.max(0, Math.min(1, k)));
export const stateColor = (a: 'g' | 'o' | 'r', b: 'g' | 'o' | 'r', k: number) => {
  const m = {g: GREY, o: ORANGE, r: RED};
  return mix(m[a], m[b], k);
};

const envByGl = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
export const StudioEnv: React.FC = () => {
  const {gl, scene} = useThree();
  useLayoutEffect(() => {
    let env = envByGl.get(gl);
    if (!env) {
      env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
      envByGl.set(gl, env);
    }
    scene.environment = env;
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <directionalLight position={[-5, 2, -4]} intensity={0.8} color="#cfd8ff" />
    </>
  );
};

export const LookCam: React.FC<{pos: [number, number, number]; look?: [number, number, number]; fov?: number}> = ({pos, look = [0, 0, 0], fov = 35}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...pos);
    c.up.set(0, 1, 0);
    c.lookAt(...look);
    c.fov = fov;
    c.near = 0.05;
    c.far = 100;
    c.updateProjectionMatrix();
  });
  return null;
};

// ---- Torque converter -----------------------------------------------------------------------
// One half (pump or turbine): a translucent toroidal half-shell with ~30 radial vanes. Axis = +X.
const shellGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      pts.push(new THREE.Vector2(1.08 - Math.cos(a) * 0.5, Math.sin(a) * 0.42));
    }
    g = new THREE.LatheGeometry(pts, 64);
    g.rotateZ(-Math.PI / 2); // lathe axis Y -> X
    return g;
  };
})();
const vaneGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    // a flat curved vane filling the torus cross-section (radial r 0.6..1.6, axial 0..0.4)
    const s = new THREE.Shape();
    s.moveTo(0.58, 0);
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      s.lineTo(1.08 - Math.cos(a) * 0.5, Math.sin(a) * 0.4);
    }
    s.lineTo(0.58, 0);
    const e = new THREE.ExtrudeGeometry(s, {depth: 0.025, bevelEnabled: false});
    // shape x = radial, y = axial -> map to (axial X, radial Y)
    e.rotateZ(Math.PI / 2);
    e.scale(-1, 1, 1);
    g = e;
    return g;
  };
})();

const Half: React.FC<{color: THREE.Color; spin: number; flip?: boolean; opacity?: number}> = ({color, spin, flip, opacity = 0.42}) => {
  const shellMat = useMemo(() => new THREE.MeshPhysicalMaterial({transparent: true, roughness: 0.5, metalness: 0.45, side: THREE.DoubleSide, depthWrite: false}), []);
  const vaneMat = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.45, metalness: 0.55, side: THREE.DoubleSide}), []);
  shellMat.color.copy(color);
  shellMat.opacity = opacity;
  vaneMat.color.copy(color);
  const N = 30;
  return (
    <group rotation={[spin, 0, 0]} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh geometry={shellGeo()} material={shellMat} />
      {Array.from({length: N}).map((_, i) => (
        <group key={i} rotation={[(i / N) * Math.PI * 2, 0, 0]}>
          <mesh geometry={vaneGeo()} material={vaneMat} rotation={[0, 0.25, 0]} />
        </group>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.02, 0, 0]} material={vaneMat}>
        <cylinderGeometry args={[0.6, 0.6, 0.06, 48, 1, true]} />
      </mesh>
    </group>
  );
};

const Stator: React.FC<{spin: number; color: THREE.Color}> = ({spin, color}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.4, metalness: 0.5}), []);
  mat.color.copy(color);
  return (
    <group rotation={[spin, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mat}>
        <cylinderGeometry args={[0.36, 0.36, 0.22, 32]} />
      </mesh>
      {Array.from({length: 14}).map((_, i) => (
        <group key={i} rotation={[(i / 14) * Math.PI * 2, 0, 0]}>
          <mesh position={[0, 0.5, 0]} rotation={[0.5, 0, 0]} material={mat}>
            <boxGeometry args={[0.18, 0.32, 0.05]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Oil particles: born on the pump vanes, thrown outward and across to the turbine, then back via the stator.
const OilParticles: React.FC<{t: number; amount: number; gap: number; color?: string}> = ({t, amount, gap, color = '#ffd34a'}) => {
  const ref = useRef<THREE.Points>(null);
  const N = 900;
  const seeds = useMemo(() => {
    const r = rng(42);
    return Array.from({length: N}, () => [r(), r(), r(), r()]);
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({size: 0.05, map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true}),
    [],
  );
  mat.color.set(color);
  mat.opacity = Math.min(1, amount);
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const live = Math.floor(N * Math.min(1, amount));
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = seeds[i];
      if (i >= live) {
        p.setXYZ(i, 0, 999, 0);
        continue;
      }
      // phase around the torus loop (0..1): pump outer -> across gap -> turbine -> inner -> back
      const ph = (b + t * (0.35 + c * 0.25)) % 1;
      const ang = a * Math.PI * 2 + t * (1.5 + d) ;
      const loop = ph * Math.PI * 2;
      const rad = 1.08 + Math.sin(loop) * 0.55 + (c - 0.5) * 0.15;
      const ax = Math.cos(loop) * (0.35 + gap / 2) * -1 + (d - 0.5) * 0.12;
      p.setXYZ(i, ax, Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    p.needsUpdate = true;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
};

export type TCState = {
  t: number; // seconds (local animation time)
  pump: THREE.Color;
  turb: THREE.Color;
  pumpSpin: number;
  turbSpin: number;
  oil: number; // 0..1 particle amount
  gap: number; // separation between halves
  oilColor?: string;
};

export const TorqueConverter: React.FC<TCState> = ({t, pump, turb, pumpSpin, turbSpin, oil, gap, oilColor}) => {
  const shaftMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#f2f2f0', roughness: 0.35, metalness: 0.1}), []);
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} material={shaftMat} position={[-1.2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 7, 32]} />
      </mesh>
      <group position={[-gap / 2 - 0.05, 0, 0]}>
        <Half color={pump} spin={pumpSpin} flip />
      </group>
      <group position={[gap / 2 + 0.05, 0, 0]}>
        <Half color={turb} spin={turbSpin} />
      </group>
      <Stator spin={turbSpin * 0.2} color={GREY} />
      {oil > 0 && <OilParticles t={t} amount={oil} gap={gap} color={oilColor} />}
    </group>
  );
};

// ---- Clutch disc (half cut-away) -----------------------------------------------------------------
const Spring: React.FC<{r: number; a: number; mat: THREE.Material}> = ({r, a, mat}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const th = u * Math.PI * 2 * 7;
      pts.push(new THREE.Vector3(Math.cos(th) * 0.07, (u - 0.5) * 0.42, Math.sin(th) * 0.07));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.014, 6, false);
  }, []);
  return (
    <group rotation={[a, 0, 0]}>
      <mesh geometry={geo} material={mat} position={[0.02, r, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

export const ClutchDisc: React.FC<{heat: number; spin: number; wear: number; t: number}> = ({heat, spin, wear, t}) => {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({color: '#bfc2c4', metalness: 0.75, roughness: 0.35, side: THREE.DoubleSide}), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({color: '#8b8f93', metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide}), []);
  const pad = useMemo(() => new THREE.MeshStandardMaterial({color: '#e98a5a', roughness: 0.8, emissive: '#ff5a1a', side: THREE.DoubleSide}), []);
  pad.emissiveIntensity = 0.15 + heat * 1.6;
  const half = Math.PI; // cut-away: show 180°
  const teeth = 70;
  return (
    <group rotation={[spin, 0, 0]}>
      {/* flywheel ring gear */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={metal}>
        <cylinderGeometry args={[1.62, 1.62, 0.12, 96, 1, false, -Math.PI / 2, half]} />
      </mesh>
      {Array.from({length: teeth / 2}).map((_, i) => {
        const a = (i / teeth) * Math.PI * 2 + 0.045;
        return (
          <mesh key={i} position={[0, Math.cos(a) * 1.655, Math.sin(a) * 1.655]} rotation={[a, 0, 0]} material={metal}>
            <boxGeometry args={[0.12, 0.1, 0.075]} />
          </mesh>
        );
      })}
      {/* flywheel face */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.12, 0, 0]} material={dark}>
        <cylinderGeometry args={[1.5, 1.5, 0.14, 96, 1, false, -Math.PI / 2, half]} />
      </mesh>
      {/* clutch disc plate */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.12, 0, 0]} material={metal}>
        <cylinderGeometry args={[1.18, 1.18, 0.04, 96, 1, false, -Math.PI / 2, half]} />
      </mesh>
      {/* friction pads (two segments visible, like the reference) */}
      {[0.55, 2.35].map((a) => (
        <group key={a} rotation={[a, 0, 0]}>
          <mesh position={[0.12, 1.0, 0]} material={pad}>
            <boxGeometry args={[0.16 - wear * 0.05, 0.32, 0.42]} />
          </mesh>
        </group>
      ))}
      {/* damper springs */}
      {[0.75, 1.55, 2.4].map((a) => (
        <Spring key={a} r={0.62} a={a} mat={dark} />
      ))}
      {/* hub with splines */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.3, 0, 0]} material={metal}>
        <cylinderGeometry args={[0.3, 0.3, 0.5, 48]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.58, 0, 0]} material={dark}>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 18]} />
      </mesh>
      {/* wear dust */}
      {wear > 0 && <Dust t={t} amount={wear} />}
    </group>
  );
};

const Dust: React.FC<{t: number; amount: number}> = ({t, amount}) => {
  const N = 260;
  const seeds = useMemo(() => {
    const r = rng(9);
    return Array.from({length: N}, () => [r(), r(), r()]);
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({size: 0.04, map: glowTex(), color: '#ff9a55', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), []);
  mat.opacity = Math.min(1, amount);
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const [a, b, c] = seeds[i];
      const life = (b + t * 0.6) % 1;
      const ang = [0.55, 2.35][i % 2] + (a - 0.5) * 0.4;
      const r = 1.0 + life * 0.9 * (0.5 + c);
      p.setXYZ(i, 0.2 + life * 0.6 * (c - 0.3), Math.cos(ang) * r, Math.sin(ang) * r);
    }
    p.needsUpdate = true;
  });
  return <points geometry={geo} material={mat} />;
};

// ---- PIP props: gear lever with hand, clutch pedal with foot ----------------------------------------
export const GearHand: React.FC<{t: number}> = ({t}) => {
  // H-pattern moves: 1 -> N -> 2 -> N -> 1 ... every ~0.9 s
  const seq: [number, number][] = [
    [-0.25, 0.25],
    [0, 0],
    [-0.25, -0.25],
    [0, 0],
    [-0.25, 0.25],
  ];
  const k = (t / 0.85) % (seq.length - 1);
  const i = Math.floor(k);
  const e = (x: number) => x * x * (3 - 2 * x);
  const u = e(Math.min(1, (k - i) * 1.6));
  const x = seq[i][0] + (seq[i + 1][0] - seq[i][0]) * u;
  const z = seq[i][1] + (seq[i + 1][1] - seq[i][1]) * u;
  const skin = useMemo(() => new THREE.MeshStandardMaterial({color: '#e2b394', roughness: 0.6}), []);
  const black = useMemo(() => new THREE.MeshStandardMaterial({color: '#1a1b1d', roughness: 0.5}), []);
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({color: '#cfd3d6', metalness: 1, roughness: 0.2}), []);
  const denim = useMemo(() => new THREE.MeshStandardMaterial({color: '#3d5b9a', roughness: 0.9}), []);
  return (
    <group>
      {/* console */}
      <mesh position={[0, -0.6, 0]} material={black}>
        <boxGeometry args={[3, 0.4, 3]} />
      </mesh>
      <group position={[0, -0.4, 0]} rotation={[z, 0, -x]}>
        <mesh position={[0, 0.55, 0]} material={chrome}>
          <cylinderGeometry args={[0.04, 0.05, 1.1, 12]} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={black}>
          <sphereGeometry args={[0.2, 24, 16]} />
        </mesh>
        {/* hand: palm over knob + fingers + wrist */}
        <mesh position={[0.02, 1.32, 0]} scale={[1.3, 0.55, 1.1]} material={skin}>
          <sphereGeometry args={[0.22, 24, 16]} />
        </mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((zz) => (
          <mesh key={zz} position={[-0.18, 1.12, zz]} rotation={[0, 0, 0.2]} material={skin}>
            <capsuleGeometry args={[0.045, 0.2, 4, 8]} />
          </mesh>
        ))}
        <mesh position={[0.45, 1.45, 0.05]} rotation={[0, 0, -1.1]} material={skin}>
          <capsuleGeometry args={[0.13, 0.6, 6, 12]} />
        </mesh>
      </group>
      <mesh position={[0, -0.39, 0]} material={black} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 32]} />
      </mesh>
    </group>
  );
};

export const PedalFoot: React.FC<{t: number}> = ({t}) => {
  const press = 0.5 - 0.5 * Math.cos(t * 4.2);
  const black = useMemo(() => new THREE.MeshStandardMaterial({color: '#202124', roughness: 0.6}), []);
  const shoe = useMemo(() => new THREE.MeshStandardMaterial({color: '#2a2422', roughness: 0.5}), []);
  const sole = useMemo(() => new THREE.MeshStandardMaterial({color: '#d8d2c8', roughness: 0.8}), []);
  const denim = useMemo(() => new THREE.MeshStandardMaterial({color: '#2f4f8f', roughness: 0.9}), []);
  const glow = useMemo(() => new THREE.MeshBasicMaterial({color: '#ff8a1a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}), []);
  glow.opacity = 0.35 + press * 0.55;
  return (
    <group rotation={[0, -0.5, 0]}>
      <mesh position={[0, -1.3, -0.5]} material={black}>
        <boxGeometry args={[4, 0.1, 4]} />
      </mesh>
      <group position={[0, 0.4, 0]} rotation={[-0.35 - press * 0.35, 0, 0]}>
        <mesh position={[0, -0.6, 0]} material={black}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />
        </mesh>
        <mesh position={[0, -1.2, 0.05]} material={black}>
          <boxGeometry args={[0.55, 0.35, 0.06]} />
        </mesh>
        <mesh position={[0, -1.2, 0.09]} material={glow}>
          <planeGeometry args={[0.8, 0.6]} />
        </mesh>
        {/* foot */}
        <group position={[0, -1.15, 0.25]} rotation={[0.1, 0, 0]}>
          <mesh scale={[0.32, 0.55, 0.22]} material={shoe}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
          <mesh position={[0, 0, -0.18]} scale={[0.3, 0.52, 0.04]} material={sole}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
          <mesh position={[0, 0.6, 0.35]} rotation={[0.9, 0, 0]} material={denim}>
            <cylinderGeometry args={[0.2, 0.24, 1.3, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
