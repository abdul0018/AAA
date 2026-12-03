/* "Bashar" style: calm illustrated parable reel.
   Full-bleed watercolour storybook stills with slow camera moves (pan / zoom / drift), hard cuts,
   a word-by-word caption that builds a clause in dark green over a soft white glow (key words in amber),
   a small site line under it, an Instagram watermark that hops between corners, and a dark outro card. */
import React from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2212';
  const EXT = 'U+0100-02AF,U+02B0-02BA,U+02BD-02FF,U+1E00-1EFF,U+20A0-20C0,U+2C60-2C7F,U+A720-A7FF';
  const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
  const faces: Array<[string, string, string, string]> = [
    ['Inter', 'fonts/inter-latin-700-normal.woff2', '700', LAT], ['Inter', 'fonts/inter-latin-ext-700-normal.woff2', '700', EXT], ['Inter', 'fonts/inter-cyrillic-700-normal.woff2', '700', CYR],
    ['Inter', 'fonts/inter-latin-600-normal.woff2', '600', LAT], ['Inter', 'fonts/inter-latin-ext-600-normal.woff2', '600', EXT], ['Inter', 'fonts/inter-cyrillic-600-normal.woff2', '600', CYR],
    ['Oswald', 'fonts/oswald-latin-600-normal.woff2', '600', LAT],
  ];
  Promise.all(faces.map(([fam, f, w, r]) => { const ff = new FontFace(fam, `url(${staticFile(f)}) format('woff2')`, {weight: w, unicodeRange: r}); document.fonts.add(ff); return ff.load(); }))
    .catch((e) => console.warn(e)).finally(() => continueRender(h));
}
const CAP = "Inter, 'Helvetica Neue', Arial, sans-serif";
const WM = "Oswald, 'Arial Narrow', sans-serif";
const INK = '#1F2E1D'; // caption dark green
const DIM = 'rgba(31,46,29,0.28)'; // a word that is just arriving
const AMBER = '#B0702C'; // highlighted key words
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Word = {w: string; s: number; e: number};
/** Camera key: s = scale, x/y = focus point (0..1 of the image) kept at the frame centre. */
export type Cam = {s: number; x: number; y: number};
export type Scene = {from: number; to: number; img: string; cam?: {start: Cam; end: Cam}; wm?: 'tr' | 'ml' | 'none'; tint?: string};
export type BasharProps = {words: Word[]; scenes: Scene[]; handle: string; site: string; highlight?: string[]; voiceover?: string; music?: string; musicVolume?: number; end: number; outro?: number};

/* ------------------------------------------------------------------ image with a slow camera move */
const Still: React.FC<{sc: Scene; t: number}> = ({sc, t}) => {
  const k = interpolate(t, [sc.from, sc.to], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)});
  const a = sc.cam?.start ?? {s: 1.06, x: 0.5, y: 0.5}, b = sc.cam?.end ?? {s: 1.14, x: 0.5, y: 0.48};
  const s = a.s + (b.s - a.s) * k, fx = a.x + (b.x - a.x) * k, fy = a.y + (b.y - a.y) * k;
  // image is laid out "cover" in 1080x1920; translate so focus point sits at the centre, clamped to the edges
  const W = 1080 * s, H = 1920 * s;
  const tx = Math.min(0, Math.max(1080 - W, 540 - fx * W)), ty = Math.min(0, Math.max(1920 - H, 960 - fy * H));
  return (
    <AbsoluteFill>
      <Img src={staticFile(sc.img)} style={{position: 'absolute', left: tx, top: ty, width: W, height: H, objectFit: 'cover'}} />
      {sc.tint && <AbsoluteFill style={{background: sc.tint}} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the building caption */
const chunkWords = (words: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.w).join(' ').length;
    const gap = i + 1 < words.length ? words[i + 1].s - w.e : 1;
    if (/[.!?:;»"]$/.test(w.w) || (/,$/.test(w.w) && (len > 14 || gap > 0.25)) || len > 26) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
};
const Caption: React.FC<{t: number; words: Word[]; highlight: string[]; site: string}> = ({t, words, highlight, site}) => {
  const chunks = React.useMemo(() => chunkWords(words), [words]);
  let ci = -1; chunks.forEach((c, i) => { if (t >= c[0].s - 0.05) ci = i; });
  const siteEl = <div style={{position: 'absolute', left: 0, right: 0, top: 1588, textAlign: 'center', fontFamily: CAP, fontWeight: 600, fontSize: 25, color: INK, opacity: 0.85}}>{site}</div>;
  if (ci < 0) return siteEl;
  const c = chunks[ci];
  const endT = ci + 1 < chunks.length ? chunks[ci + 1][0].s - 0.05 : c[c.length - 1].e + 0.8;
  const fade = interpolate(t, [endT - 0.18, endT], [1, 0], cl);
  const text = c.map((w) => w.w).join(' ');
  const glowW = Math.min(1040, 120 + text.length * 25);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - glowW / 2, top: 1468, width: glowW, height: 88, borderRadius: 44, background: 'rgba(255,253,245,0.78)', filter: 'blur(14px)', opacity: Math.min(fade, interpolate(t, [c[0].s - 0.05, c[0].s + 0.15], [0, 1], cl))}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: 1485, textAlign: 'center', fontFamily: CAP, fontWeight: 700, fontSize: 46, letterSpacing: -0.3, lineHeight: 1.1, opacity: fade}}>
        {c.map((w, i) => {
          const k = interpolate(t, [w.s - 0.06, w.s + 0.16], [0, 1], cl);
          if (k <= 0 && i > 0) return <span key={i} style={{color: 'transparent'}}>{w.w} </span>;
          const hot = highlight.some((h) => w.w.toLowerCase().replace(/[«»"“”.,!?:;]/g, '').startsWith(h.toLowerCase()));
          return <span key={i} style={{color: k < 1 ? DIM : hot ? AMBER : INK, transition: 'none', opacity: 0.35 + 0.65 * k}}>{w.w}{i < c.length - 1 ? ' ' : ''}</span>;
        })}
      </div>
      {siteEl}
    </>
  );
};

/* ------------------------------------------------------------------ Instagram watermark */
const IG: React.FC<{size: number; colorful: number}> = ({size, colorful}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset="0.35" stopColor="#FA7E1E" /><stop offset="0.6" stopColor="#D62976" /><stop offset="1" stopColor="#962FBF" /></linearGradient></defs>
    {[0, 1].map((layer) => (
      <g key={layer} opacity={layer === 0 ? 1 - colorful : colorful} stroke={layer === 0 ? '#FFFFFF' : 'url(#igg)'} fill="none" strokeWidth={4}>
        <rect x="5" y="5" width="38" height="38" rx="11" /><circle cx="24" cy="24" r="8.5" /><circle cx="34.5" cy="13.5" r="1.6" fill={layer === 0 ? '#fff' : '#D62976'} stroke="none" />
      </g>
    ))}
  </svg>
);
const Watermark: React.FC<{t: number; sc: Scene; handle: string}> = ({t, sc, handle}) => {
  const pos = sc.wm ?? 'tr';
  if (pos === 'none') return null;
  const local = t - sc.from;
  const colorful = interpolate(local, [0, 0.3, 1.4, 1.9], [0, 1, 1, 0], cl);
  const op = interpolate(local, [0, 0.25], [0, 0.95], cl);
  const style: React.CSSProperties = pos === 'tr' ? {right: 58, top: 452} : {left: 58, top: 1262};
  return (
    <div style={{position: 'absolute', ...style, textAlign: pos === 'tr' ? 'right' : 'left', whiteSpace: 'nowrap', opacity: op, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.35))'}}>
      <div style={{display: 'inline-block'}}><IG size={50} colorful={colorful} /></div>
      <div style={{fontFamily: WM, fontWeight: 600, fontSize: 25, color: '#fff', letterSpacing: 0.5, marginTop: 6}}>{handle.toUpperCase()}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ root */
export const BasharReel: React.FC<BasharProps> = (p) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const sc = p.scenes.find((s) => t >= s.from && t < s.to) ?? p.scenes[p.scenes.length - 1];
  const outroAt = p.end - (p.outro ?? 2.6);
  const dark = interpolate(t, [outroAt, outroAt + 0.6], [0, 0.78], cl);
  return (
    <AbsoluteFill style={{background: '#E8DCC2', overflow: 'hidden'}}>
      <Still sc={sc} t={t} />
      {t < outroAt + 0.4 && <Watermark t={t} sc={sc} handle={p.handle} />}
      <Caption t={t} words={p.words} highlight={p.highlight ?? []} site={p.site} />
      {dark > 0 && (
        <AbsoluteFill style={{background: `rgba(18,18,16,${dark})`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: interpolate(t, [outroAt + 0.3, outroAt + 0.8], [0, 1], cl)}}>
            <IG size={140} colorful={interpolate(t, [outroAt + 0.3, p.end - 0.6, p.end], [1, 1, 0], cl)} />
            <div style={{fontFamily: WM, fontWeight: 600, fontSize: 44, color: '#fff', letterSpacing: 1, marginTop: 22}}>{p.handle.toUpperCase()}</div>
          </div>
        </AbsoluteFill>
      )}
      {p.voiceover && <Audio src={staticFile(p.voiceover)} />}
      {p.music && <Audio src={staticFile(p.music)} volume={p.musicVolume ?? 0.08} loop />}
    </AbsoluteFill>
  );
};
