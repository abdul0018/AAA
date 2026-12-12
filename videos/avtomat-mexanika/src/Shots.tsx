import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Car} from './Car';
import {Buildings, Cam, Env, LANE, Street, TrafficLight} from './Street';
import {ClutchDisc, GearHand, LookCam, PedalFoot, StudioEnv, TorqueConverter, stateColor} from './Mech';
import {rng} from './textures';

const WHITE = '#f1f1ee';
const RED = '#b3141c';
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));

// Distance travelled from a standstill at t0 with acceleration acc, capped at vmax.
export const drive = (t: number, t0: number, acc: number, vmax: number) => {
  const dt = Math.max(0, t - t0);
  const tc = vmax / acc;
  return dt < tc ? 0.5 * acc * dt * dt : 0.5 * acc * tc * tc + vmax * (dt - tc);
};

// Absolute time inside a <Sequence from={from*30}>
export const useT = (from: number) => {
  const f = useCurrentFrame();
  return from + f / 30;
};

const CLOUDS: number[][] = (() => {
  const r = rng(31);
  const out: number[][] = [];
  const centers = [[150, 260, 1], [560, 170, 1.3], [930, 300, 1], [380, 470, 0.7], [1000, 520, 0.6], [-40, 520, 0.8]];
  for (const [cx, cy, s] of centers)
    for (let k = 0; k < 7; k++) out.push([cx + (r() - 0.5) * 300 * s, cy + (r() - 0.6) * 90 * s, (120 + r() * 160) * s, (90 + r() * 90) * s]);
  return out;
})();

export const Sky: React.FC<{clouds?: boolean; t?: number}> = ({clouds, t = 0}) => (
  <AbsoluteFill style={{background: clouds ? 'linear-gradient(180deg,#3f86d6 0%,#7fb2e6 30%,#d6e3ee 52%)' : 'linear-gradient(180deg,#8fb7dc 0%,#c4d7e8 26%,#e3e9ee 46%)'}}>
    {clouds &&
      CLOUDS.map(([x, y, w, h], i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - w / 2 + t * 5,
            top: y - h / 2,
            width: w,
            height: h,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at 45% 40%, #ffffff 0%, #f7f9fb 40%, rgba(225,232,240,0.9) 58%, rgba(255,255,255,0) 71%)',
            filter: 'blur(2px)',
          }}
        />
      ))}
  </AbsoluteFill>
);

export const W3: React.FC<{children: React.ReactNode; w?: number; h?: number}> = ({children, w, h}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={w ?? width} height={h ?? height} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}} shadows="percentage">
      {children}
    </ThreeCanvas>
  );
};

const SUN: [number, number, number] = [42, 30, -38];

// ---------- traffic jam fillers ----------
const JAM_COLORS = ['#e9e9e6', '#c9cbcd', '#9a9ea2', '#5d6166', '#2b2d30', '#d8d2c4', '#e9e9e6', '#b8bcc0', '#3c4a5c'];
export const Jam: React.FC<{z0: number; rows: number; creep: number; skip?: [number, number][]}> = ({z0, rows, creep, skip = []}) => {
  const cars = useMemo(() => {
    const r = rng(77);
    const a: {x: number; z: number; c: string; b: boolean; s: number}[] = [];
    for (let row = 0; row < rows; row++)
      for (let li = 0; li < 4; li++) {
        if (skip.some(([sl, sr]) => sl === li && sr === row)) continue;
        a.push({
          x: LANE[li] + (r() - 0.5) * 0.5,
          z: z0 - row * 6.4 + (r() - 0.5) * 1.6,
          c: JAM_COLORS[Math.floor(r() * JAM_COLORS.length)],
          b: r() > 0.45,
          s: 0.95 + r() * 0.12,
        });
      }
    return a;
  }, [z0, rows, JSON.stringify(skip)]);
  return (
    <>
      {cars.map((c, i) => (
        <Car key={i} color={c.c} position={[c.x, 0, c.z - creep]} brake={c.b} low scale={[c.s, 1, c.s]} dist={creep} />
      ))}
    </>
  );
};

// ---------- S1: rear view at the red light ----------
export const S1: React.FC<{from: number}> = ({from}) => {
  const t = useT(from);
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} />
        <Cam pos={[-0.1, 8.2 - t * 0.08, 15 - t * 0.35]} look={[0.5, 0, -4 - t * 0.3]} fov={52} />
        <Street stopZ={-2.6} />
        <TrafficLight z={-16} state="red" />
        <Car color={WHITE} position={[LANE[1], 0, 0]} brake />
        <Car color={RED} position={[LANE[2], 0, 0.4]} brake />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S2: front view at the stop line ----------
export const S2: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 7.3;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} />
        <Cam pos={[0, 2.4 + t * 0.04, -9.5 + t * 0.25]} look={[0, 1.7, 6]} fov={54} />
        <Street stopZ={-2.6} />
        <TrafficLight z={-14} x={9.5} flip state="red" />
        <Car color={WHITE} position={[LANE[1], 0, 0]} />
        <Car color={RED} position={[LANE[2], 0, 0.4]} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S3: rear view, green light, both drive off ----------
export const S3: React.FC<{from: number}> = ({from}) => {
  const t = useT(from);
  const dW = drive(t, 12.9, 2.6, 15);
  const dR = drive(t, 13.05, 2.55, 15);
  const camZ = 13 - (dW + dR) / 2 + Math.min(4, (dW + dR) * 0.04);
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, camZ - 13]} />
        <Cam pos={[-0.1, 7.6, camZ + 1.5]} look={[0.5, 0, camZ - 17]} fov={52} />
        <Street stopZ={-2.6} />
        <TrafficLight z={-16} state={t < 12.8 ? 'red' : 'green'} />
        <Car color={WHITE} position={[LANE[1], 0, -dW]} dist={dW} />
        <Car color={RED} position={[LANE[2], 0, 0.4 - dR]} dist={dR} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- torque converter timeline (shared by full-screen shot and PIP) ----------
export const tcAt = (t: number) => {
  // colours
  let pump = stateColor('g', 'g', 0),
    turb = stateColor('g', 'g', 0);
  if (t < 32.2) {
    pump = stateColor('g', 'o', ramp(t, 25.6, 26.6));
    turb = stateColor('g', 'o', ramp(t, 31.3, 31.9));
  } else if (t < 36.4) {
    pump = turb = stateColor('g', 'g', 0);
  } else if (t < 39) {
    pump = turb = stateColor('g', 'r', ramp(t, 36.4, 36.9));
  } else if (t < 40.8) {
    pump = turb = stateColor('r', 'g', ramp(t, 39, 39.4));
  } else if (t < 42.7) {
    pump = turb = stateColor('g', 'o', ramp(t, 40.8, 41.3));
  } else {
    pump = turb = stateColor('o', 'r', ramp(t, 42.7, 43.1));
  }
  const pumpSpin = t < 26 ? (t - 20) * 0.4 : (t - 20) * 0.4 + (t - 26) ** 1.5 * 0.9;
  const turbSpin = t < 31.2 ? (t - 20) * 0.15 : (t - 20) * 0.15 + (t - 31.2) ** 1.5 * 0.7;
  const oil = t < 32.2 ? ramp(t, 24.4, 25.6) : 1;
  const gap = t < 32.2 ? lerp(1.6, 0.8, ramp(t, 20.6, 23.5)) : t > 40.8 && t < 42.7 ? lerp(0.8, 0.1, ramp(t, 40.8, 41.4))   : 0.8;
  return {t, pump, turb, pumpSpin, turbSpin, oil, gap};
};

// ---------- S4: torque converter full screen ----------
export const S4: React.FC<{from: number}> = ({from}) => {
  const t = useT(from);
  const k = ramp(t, 20, 32.2);
  const az = lerp(-0.62, 0.62, ease(ramp(t, 29.3, 31.0)));
  const r = lerp(12.8, 11.0, k);
  return (
    <AbsoluteFill style={{background: '#0c0c0c'}}>
      <W3>
        <StudioEnv />
        <LookCam pos={[Math.sin(az) * r, 2.2 + k * 0.6, Math.cos(az) * r]} look={[0, -0.25, 0]} fov={36} />
        <group rotation={[0, 0, 0.22]}>
          <TorqueConverter {...tcAt(t)} />
        </group>
      </W3>
    </AbsoluteFill>
  );
};

export const TCPip: React.FC<{from: number; w: number; h: number}> = ({from, w, h}) => {
  const t = useT(from);
  return (
    <W3 w={w} h={h}>
      <StudioEnv />
      <LookCam pos={[-5.6, 1.6, 7.6]} look={[0.15, 0, 0]} fov={32} />
      <group rotation={[0, 0, 0.18]}>
        <TorqueConverter {...tcAt(t)} />
      </group>
    </W3>
  );
};

// ---------- S5: front view of the red car driving, white behind ----------
export const S5: React.FC<{from: number}> = ({from}) => {
  const t = useT(from);
  const v = 12;
  const z = -60 - (t - 32) * v;
  return (
    <AbsoluteFill>
      <Sky clouds t={t - 32} />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, z]} />
        <Cam pos={[0.6, 2.4, z - 12.5 + (t - 32) * 0.1]} look={[1.0, 1.0, z + 4]} fov={48} />
        <Street />
        <TrafficLight z={-150} x={9.5} state="green" />
        <Car color={RED} position={[LANE[2], 0, z]} dist={-z} />
        <Car color={WHITE} position={[LANE[1] - 0.2, 0, z + 5.5]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S6: traffic jam, high angle, red car inside ----------
export const S6: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 42.6;
  const creep = t * 0.6;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, -30]} />
        <Cam pos={[3.2, 9.5 - t * 0.3, 13 - t * 0.6]} look={[0.2, 0, -26]} fov={52} />
        <Street />
        <Jam z0={0} rows={12} creep={creep} skip={[[2, 1], [1, 0]]} />
        <Car color={RED} position={[LANE[2], 0, -6.4 - creep]} brake dist={creep} />
        <Car color={WHITE} position={[LANE[1], 0, 2 - creep]} brake dist={creep} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S7: rear view of the red car on the open highway ----------
export const S7: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 44.6;
  const v = 18;
  const z = -40 - t * v;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, z]} />
        <Cam pos={[LANE[2] - 1.6, 3.4, z + 15 - t * 0.3]} look={[LANE[2] - 0.3, 1.0, z - 14]} fov={48} />
        <Street />
        <Car color={RED} position={[LANE[2], 0, z]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S8: red car side view by the apartment blocks ----------
export const S8: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 49.6;
  const z = -200 - t * 1.2;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={[-30, 40, -35]} follow={[0, 0, z]} />
        <Cam pos={[LANE[2] - 16.5, 1.7, z - 4.5 + t * 0.25]} look={[LANE[2] + 2, 2.4, z - 0.4]} fov={40} />
        <Street buildings={false} />
        <Buildings side={1} x={17} seed={13} zFrom={-170} zTo={-260} />
        <Car color={RED} position={[LANE[2], 0, z]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S9: front 3/4 high view of the red car ----------
export const S9: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 55.2;
  const v = 11;
  const z = -300 - t * v;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, z]} />
        <Cam pos={[LANE[2] - 4.2, 6.5 - t * 0.2, z - 13 + t * 0.9]} look={[LANE[2] + 0.3, 0.4, z + 1.5]} fov={46} />
        <Street />
        <Car color={RED} position={[LANE[2], 0, z]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S10: traffic jam, rear high, white car (manual) ----------
export const S10: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 58;
  const creep = t * 0.35;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, -20]} />
        <Cam pos={[LANE[1] + 2.0, 6.8, 13.5 - t * 0.12]} look={[LANE[1] + 0.4, 0, -10]} fov={50} />
        <Street />
        <Jam z0={6.4} rows={14} creep={creep} skip={[[1, 1], [1, 0], [2, 0]]} />
        <Car color={WHITE} position={[LANE[1], 0, 0 - creep]} brake dist={creep} />
      </W3>
    </AbsoluteFill>
  );
};

export const GearPip: React.FC<{from: number; w: number; h: number}> = ({from, w, h}) => {
  const t = useT(from);
  return (
    <W3 w={w} h={h}>
      <StudioEnv />
      <LookCam pos={[1.25, 1.55, 1.45]} look={[0, 0.75, 0]} fov={46} />
      <GearHand t={t} />
    </W3>
  );
};
export const PedalPip: React.FC<{from: number; w: number; h: number}> = ({from, w, h}) => {
  const t = useT(from);
  return (
    <W3 w={w} h={h}>
      <StudioEnv />
      <LookCam pos={[1.5, -0.35, 1.7]} look={[0, -0.75, 0.3]} fov={42} />
      <PedalFoot t={t} />
    </W3>
  );
};

// ---------- S11: clutch disc cut-away ----------
export const S11: React.FC<{from: number}> = ({from}) => {
  const t = useT(from);
  const k = ramp(t, 67.6, 73.5);
  const az = lerp(0.2, 0.08, k);
  const R = lerp(10.0, 7.2, ease(k * 1.4));
  const heat = ramp(t, 68.9, 69.6) * (0.75 + 0.25 * Math.sin(t * 9));
  const wear = ramp(t, 70.4, 71.0);
  return (
    <AbsoluteFill style={{background: '#0c0c0c'}}>
      <W3>
        <StudioEnv />
        <LookCam pos={[Math.cos(az) * R, 0.7, Math.sin(az) * R]} look={[0, 0, -0.75]} fov={34} />
        <group rotation={[Math.PI, 0, 0]}>
          <ClutchDisc heat={heat} spin={-0.12 + (t - 67.6) * 0.035} wear={wear} t={t} />
        </group>
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S12: front view, red and white side by side, apartment blocks ----------
export const S12: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 73.3;
  const z = -420 - t * 1.5;
  return (
    <AbsoluteFill>
      <Sky clouds t={t} />
      <W3>
        <Env sunAt={[38, 34, 30]} follow={[0, 0, z]} />
        <Cam pos={[0.6, 1.9 + t * 0.03, z - 22 + t * 0.5]} look={[-0.6, 2.2, z + 10]} fov={44} />
        <Street buildings={false} />
        <Buildings side={1} x={18} seed={21} zFrom={-380} zTo={-500} />
        <Car color={RED} position={[LANE[2], 0, z]} dist={-z} />
        <Car color={WHITE} position={[LANE[1], 0, z + 0.3]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};

// ---------- S13: rear high view, both driving (CTA) ----------
export const S13: React.FC<{from: number}> = ({from}) => {
  const t = useT(from) - 77.4;
  const v = 9;
  const z = -100 - t * v;
  return (
    <AbsoluteFill>
      <Sky />
      <W3>
        <Env sunAt={SUN} follow={[0, 0, z]} />
        <Cam pos={[0.0, 7.2 + t * 0.1, z + 12.5 + t * 0.45]} look={[0.3, 0, z - 8]} fov={50} />
        <Street />
        <Car color={WHITE} position={[LANE[1], 0, z]} dist={-z} />
        <Car color={RED} position={[LANE[2], 0, z - 0.8]} dist={-z} />
      </W3>
    </AbsoluteFill>
  );
};
