import React, {useEffect, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {GearPip, PedalPip, S1, S10, S11, S12, S13, S2, S3, S4, S5, S6, S7, S8, S9, TCPip} from './Shots';
import caps from '../public/caps.json';
// Optional photoreal replacements: {"S1": "clips/S1.mp4", ...} (see flow_prompts.md). Empty = all procedural 3D.
import clips from '../public/clips.json';
const CLIPS = clips as Record<string, string>;

const FPS = 30;
const XF = 0.4; // cross-dissolve length (s)

// Shot list (absolute seconds), measured on the reference.
const SHOTS: {from: number; to: number; C: React.FC<{from: number}>; id: string}[] = [
  {from: 0, to: 7.3, C: S1, id: 'S1'},
  {from: 7.3, to: 12.3, C: S2, id: 'S2'},
  {from: 12.3, to: 20.1, C: S3, id: 'S3'},
  {from: 20.1, to: 32.3, C: S4, id: 'S4'},
  {from: 32.3, to: 42.6, C: S5, id: 'S5'},
  {from: 42.6, to: 44.6, C: S6, id: 'S6'},
  {from: 44.6, to: 49.7, C: S7, id: 'S7'},
  {from: 49.7, to: 55.2, C: S8, id: 'S8'},
  {from: 55.2, to: 58.0, C: S9, id: 'S9'},
  {from: 58.0, to: 67.8, C: S10, id: 'S10'},
  {from: 67.8, to: 73.3, C: S11, id: 'S11'},
  {from: 73.3, to: 77.5, C: S12, id: 'S12'},
  {from: 77.5, to: 85.2, C: S13, id: 'S13'},
];

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const faces = [
      new FontFace('InterL', `url(${staticFile('fonts/Inter-SemiBold.otf')})`, {weight: '600'}),
      new FontFace('InterL', `url(${staticFile('fonts/Inter-Bold.otf')})`, {weight: '700'}),
      new FontFace('InterL', `url(${staticFile('fonts/Inter-ExtraBold.otf')})`, {weight: '800'}),
    ];
    Promise.all(faces.map((f) => f.load())).then((l) => {
      l.forEach((f) => document.fonts.add(f));
      continueRender(h);
    });
  }, [h]);
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

// Cross-dissolve with a blur ramp, like the reference transitions.
const Shot: React.FC<{from: number; to: number; first: boolean; last: boolean; id: string; C: React.FC<{from: number}>}> = ({from, to, first, last, id, C}) => {
  const start = first ? 0 : from - XF / 2;
  const end = last ? to : to + XF / 2;
  return (
    <Sequence from={Math.round(start * FPS)} durationInFrames={Math.round((end - start) * FPS)}>
      <Fade start={start} end={end} first={first} last={last}>
        {CLIPS[id] ? (
          <OffthreadVideo src={staticFile(CLIPS[id])} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <C from={start} />
        )}
      </Fade>
    </Sequence>
  );
};
const Fade: React.FC<{start: number; end: number; first: boolean; last: boolean; children: React.ReactNode}> = ({start, end, first, last, children}) => {
  const t = start + useCurrentFrame() / FPS;
  const inK = first ? 1 : ease((t - start) / XF);
  const outK = last ? 1 : ease((end - t) / XF);
  const k = Math.min(inK, outK);
  return <AbsoluteFill style={{opacity: inK, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined}}>{children}</AbsoluteFill>;
};

// ---------- overlay numbers ----------
type Ov = {text: string; at: number; out: number; x: number; y: number; size: number; color?: string; dim?: boolean; grow?: number};
const OVS: Ov[] = [
  {text: 'MEXANIKA', at: 9.75, out: 12.3, x: 780, y: 712, size: 76},
  {text: 'AVTOMAT', at: 10.55, out: 12.3, x: 300, y: 708, size: 76},
  {text: '100 km', at: 12.95, out: 17.3, x: 560, y: 228, size: 84, dim: true},
  {text: '5 L', at: 14.15, out: 17.3, x: 300, y: 785, size: 122},
  {text: '5,5 L', at: 15.25, out: 17.3, x: 790, y: 785, size: 122, grow: 0.6},
  {text: '10 L', at: 17.55, out: 20.1, x: 335, y: 420, size: 132},
  {text: '+1 L', at: 18.5, out: 20.1, x: 770, y: 420, size: 132, color: '#ff2d2d'},
  {text: '100 km', at: 46.6, out: 49.7, x: 540, y: 228, size: 84, dim: true},
  {text: '< 1/3 L', at: 47.7, out: 49.7, x: 545, y: 460, size: 128},
  {text: '12 000 km', at: 52.0, out: 54.95, x: 540, y: 285, size: 112},
  {text: '≈ 1 000 000 so‘m', at: 54.0, out: 56.35, x: 540, y: 400, size: 92},
  {text: 'kuniga', at: 55.4, out: 58.0, x: 540, y: 280, size: 50, dim: true},
  {text: '< 3 000 so‘m', at: 56.4, out: 58.0, x: 540, y: 398, size: 108},
  {text: '1 L', at: 75.0, out: 77.4, x: 540, y: 420, size: 132},
];
const Overlay: React.FC<{o: Ov; t: number}> = ({o, t}) => {
  if (t < o.at - 0.01 || t > o.out + 0.35) return null;
  const inK = ease((t - o.at) / 0.3);
  const outK = ease((o.out + 0.35 - t) / 0.35);
  const whiten = o.grow ? ease((t - o.at) / o.grow) : 1;
  const col = o.color ?? (o.dim ? 'rgba(205,205,205,0.72)' : `rgba(255,255,255,${0.55 + 0.45 * whiten})`);
  return (
    <div
      style={{
        position: 'absolute',
        left: o.x,
        top: o.y,
        transform: `translate(-50%,-50%) scale(${0.92 + 0.08 * inK})`,
        opacity: Math.min(inK, outK),
        fontFamily: 'InterL',
        fontWeight: 800,
        fontSize: o.size,
        letterSpacing: o.size > 60 ? 1 : 0.5,
        color: col,
        whiteSpace: 'nowrap',
        textShadow: o.dim ? 'none' : '0 2px 10px rgba(0,0,0,0.35)',
      }}
    >
      {o.text}
    </div>
  );
};

// ---------- karaoke captions (spoken = white, upcoming = grey) ----------
type Cap = {s: number; e: number; words: {w: string; s: number}[]};
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = (caps as Cap[]).find((x) => t >= x.s - 0.05 && t < x.e - 0.03);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1622, textAlign: 'center', fontFamily: 'InterL', fontWeight: 600, fontSize: 40, lineHeight: 1.2}}>
      {c.words.map((w, i) => (
        <span
          key={i}
          style={{
            color: t >= w.s - 0.04 ? '#ffffff' : 'rgba(225,225,225,0.62)',
            textShadow: '0 1px 6px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.6)',
          }}
        >
          {w.w}
          {i < c.words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </div>
  );
};

// ---------- picture-in-picture inset ----------
const PW = 475,
  PH = 355;
const Pip: React.FC<{from: number; to: number; kind: 'tc' | 'gear' | 'pedal'}> = ({from, to, kind}) => (
  <Sequence from={Math.round(from * FPS)} durationInFrames={Math.round((to - from) * FPS)}>
    <PipFrame from={from} to={to}>
      {kind === 'tc' ? <TCPip from={from} w={PW} h={PH} /> : kind === 'gear' ? <GearPip from={from} w={PW} h={PH} /> : <PedalPip from={from} w={PW} h={PH} />}
    </PipFrame>
  </Sequence>
);
const PipFrame: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const t = from + useCurrentFrame() / FPS;
  const k = Math.min(ease((t - from) / 0.35), ease((to - t) / 0.3));
  return (
    <div
      style={{
        position: 'absolute',
        left: 565,
        top: 132,
        width: PW,
        height: PH,
        borderRadius: 26,
        overflow: 'hidden',
        background: '#0b0b0c',
        border: '3px solid rgba(255,255,255,0.75)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.45)',
        opacity: k,
        transform: `scale(${0.9 + 0.1 * k})`,
        transformOrigin: '100% 0%',
        filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const CTA: React.FC<{t: number}> = ({t}) => {
  if (t < 77.35) return null;
  const k = ease((t - 77.35) / 0.35);
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: 252,
        textAlign: 'center',
        fontFamily: 'InterL',
        fontWeight: 700,
        fontSize: 76,
        lineHeight: 1.12,
        color: '#fff',
        opacity: k,
        filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined,
        textShadow: '0 3px 14px rgba(0,0,0,0.45)',
      }}
    >
      Siz uchun avtomatmi yoki mexanikami? Ushbu bahs bo‘yicha fikringizni izohda yozing!
    </div>
  );
};

export const Reel: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => (
        <Shot key={i} {...s} first={i === 0} last={i === SHOTS.length - 1} />
      ))}
      <Pip from={32.35} to={44.6} kind="tc" />
      <Pip from={62.4} to={65.1} kind="gear" />
      <Pip from={65.1} to={67.75} kind="pedal" />
      {OVS.map((o, i) => (
        <Overlay key={i} o={o} t={t} />
      ))}
      <Captions t={t} />
      <CTA t={t} />
    </AbsoluteFill>
  );
};
