/* "Notebook" style: a student's lined notebook page. Hand-drawn marker doodles that draw themselves on
   (with a gentle line "boil"), handwriting that writes on, sticky notes and tape, red-pen circles and crosses,
   highlighter swipes, and marker-font captions with a highlighter on the spoken word. */
import React from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces: Array<[string, string, string, string?]> = [
    ['Caveat', 'fonts/caveat-latin-700-normal.woff2', '700', 'U+0000-00FF,U+2000-206F'], ['Caveat', 'fonts/caveat-latin-ext-700-normal.woff2', '700', 'U+0100-02FF,U+1E00-1EFF'],
    ['Marker', 'fonts/permanent-marker-latin-400-normal.woff2', '400'],
    ['Manrope', 'fonts/Manrope-latin.woff2', '200 800', 'U+0000-00FF,U+2000-206F'], ['Manrope', 'fonts/Manrope-latin-ext.woff2', '200 800', 'U+0100-02FF,U+1E00-1EFF'],
  ];
  Promise.all(faces.map(([fam, f, w, r]) => { const ff = new FontFace(fam, `url(${staticFile(f)}) format('woff2')`, r ? {weight: w, unicodeRange: r} : {weight: w}); document.fonts.add(ff); return ff.load(); }))
    .catch((e) => console.warn(e)).finally(() => continueRender(h));
}
const HAND = "Caveat, 'Comic Sans MS', cursive";
const MARK = "Marker, Caveat, 'Comic Sans MS', cursive";
const PRINT = "'JetBrains Mono', 'Courier New', monospace";
const INK = '#23252B', BLUE = '#1E4FA8', RED = '#E0322C', GREEN = '#1E9E55', HL = 'rgba(255,226,58,0.75)';
const PAPER = '#FBF8EE', LINE = 'rgba(70,120,200,0.22)';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number, a: number, b: number, f = 0, to = 1, e: (x: number) => number = Easing.inOut(Easing.cubic)) => interpolate(t, [a, Math.max(a + 0.001, b)], [f, to], {...cl, easing: e});

export type Word = {w: string; d: string; s: number; e: number};
export type NotebookProps = {words: Word[]; end: number};

/* ================================================================== drawing toolkit */
const Ctx = React.createContext({t: 0, fps: 30, f: 0});
const usePop = () => {
  const {t, fps} = React.useContext(Ctx);
  return (at: number, damping = 11, stiffness = 170) => (t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping, stiffness, mass: 0.8}}));
};
const useBoil = () => `url(#boil${Math.floor(React.useContext(Ctx).f / 4) % 3})`;

/** A stroke that draws itself on (k: 0..1). */
const Stroke: React.FC<{d: string; k: number; c?: string; w?: number; fill?: string}> = ({d, k, c = INK, w = 7, fill = 'none'}) =>
  k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, k)} stroke={c} strokeWidth={w} fill={fill} strokeLinecap="round" strokeLinejoin="round" />;
/** Full-frame doodle layer with the line boil. */
const Doodle: React.FC<{children: React.ReactNode}> = ({children}) => {
  const boil = useBoil();
  return <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: boil}}>{children}</svg>;
};
/** Hand-drawn loop around a box centred on (cx,cy). */
const loop = (cx: number, cy: number, rx: number, ry: number, seed = 1) => {
  const pts: string[] = [];
  for (let i = 0; i <= 44; i++) {
    const a = -2.2 + (i / 40) * Math.PI * 2;
    const j = 1 + 0.05 * Math.sin(i * 1.7 + seed) + (i / 44) * 0.08;
    pts.push(`${(cx + Math.cos(a) * rx * j).toFixed(1)} ${(cy + Math.sin(a) * ry * j).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};
const scribbleX = (cx: number, cy: number, w: number, h: number) => `M${cx - w / 2} ${cy - h / 2} L${cx + w / 2} ${cy + h / 2} M${cx + w / 2} ${cy - h / 2} L${cx - w / 2} ${cy + h / 2}`;
const strike = (x: number, y: number, w: number) => { let d = `M${x} ${y}`; for (let i = 1; i <= 6; i++) d += ` L${x + (w * i) / 6} ${y + (i % 2 ? -10 : 10)}`; return d; };
const wavy = (x: number, y: number, w: number) => { let d = `M${x} ${y}`; for (let i = 1; i <= 8; i++) d += ` Q${x + (w * (i - 0.5)) / 8} ${y + (i % 2 ? 12 : -12)} ${x + (w * i) / 8} ${y}`; return d; };
const arrow = (x1: number, y1: number, x2: number, y2: number, bend = 60) => {
  const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2 - bend;
  const a = Math.atan2(y2 - my, x2 - mx), h = 34;
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`;
};
const tick = (x: number, y: number, s = 1) => `M${x} ${y} l${14 * s} ${16 * s} l${34 * s} ${-44 * s}`;
const star = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)} `; } return d; };
/** Stick figure: head at (x,y). arm: 'down' | 'point' | 'up' */
const stick = (x: number, y: number, s = 1, arm: 'down' | 'point' | 'up' = 'down') => {
  const r = 34 * s, n = y + r, hip = n + 120 * s;
  const arms = arm === 'point' ? `M${x} ${n + 35 * s} L${x + 80 * s} ${n + 5 * s} M${x} ${n + 35 * s} L${x - 55 * s} ${n + 90 * s}` : arm === 'up' ? `M${x} ${n + 35 * s} L${x + 60 * s} ${n - 30 * s} M${x} ${n + 35 * s} L${x - 60 * s} ${n - 30 * s}` : `M${x} ${n + 35 * s} L${x + 55 * s} ${n + 95 * s} M${x} ${n + 35 * s} L${x - 55 * s} ${n + 95 * s}`;
  return `${loop(x, y, r, r, x)} M${x} ${n} L${x} ${hip} ${arms} M${x} ${hip} L${x + 45 * s} ${hip + 100 * s} M${x} ${hip} L${x - 45 * s} ${hip + 100 * s}`;
};

/** Handwriting that writes on left to right. */
const Hand: React.FC<{x: number; y: number; k: number; size?: number; c?: string; font?: string; rot?: number; anchor?: 'l' | 'c'; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, k, size = 80, c = INK, font = HAND, rot = 0, anchor = 'c', children, style}) =>
  k <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'c' ? '-50%' : '0'},-50%) rotate(${rot}deg)`, fontFamily: font, fontWeight: 700, fontSize: size, color: c, lineHeight: 1.05, whiteSpace: 'nowrap', clipPath: `inset(-20% ${100 - 100 * Math.min(1, k)}% -20% -5%)`, ...style}}>{children}</div>
  );
const Tape: React.FC<{x: number; y: number; rot?: number; w?: number}> = ({x, y, rot = 0, w = 170}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - 24, width: w, height: 48, transform: `rotate(${rot}deg)`, background: 'rgba(236,226,196,0.78)', boxShadow: '0 1px 3px rgba(0,0,0,0.12)', clipPath: 'polygon(2% 0, 98% 6%, 100% 50%, 97% 100%, 3% 94%, 0 50%)'}} />
);
const Sticky: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; k: number; color?: string; children: React.ReactNode}> = ({x, y, w = 340, h = 300, rot = 0, k, color = '#FFE873', children}) =>
  k <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${k > 0 ? 1.35 - 0.35 * Math.min(1, k) : 0})`, opacity: Math.min(1, k * 2), background: color, boxShadow: '0 14px 26px rgba(0,0,0,0.16), inset 0 -18px 30px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {children}
      <Tape x={w / 2} y={0} rot={-3} w={150} />
    </div>
  );
const Highlight: React.FC<{x: number; y: number; w: number; h?: number; k: number; c?: string}> = ({x, y, w, h = 70, k, c = HL}) =>
  k <= 0 ? null : <div style={{position: 'absolute', left: x, top: y - h / 2, width: w * Math.min(1, k), height: h, background: c, mixBlendMode: 'multiply', borderRadius: '6px 14px 8px 12px', transform: 'rotate(-1.2deg)'}} />;

/* ================================================================== scenes */
type SP = {t: number; I: (i: number) => number; from: number};
const D = (t: number, a: number, dur = 0.45) => lin(t, a, a + dur, 0, 1, Easing.out(Easing.quad));

// 0: certificate taped into the notebook, "IELTS 8.0" circled, "qiyin emas!"
const S0: React.FC<SP> = ({t, I}) => {
  const pop = usePop();
  const push = lin(t, 0, I(7), 1, 1.07, Easing.inOut(Easing.sin));
  const k = pop(0, 14, 130);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - 380, top: 230, width: 760, height: 1013, transform: `rotate(-3.5deg) scale(${(0.85 + 0.15 * k) * push})`, boxShadow: '0 24px 50px rgba(0,0,0,0.25)', border: '12px solid #fff', background: '#fff'}}>
        <Img src={staticFile('img/cert.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <Tape x={110} y={0} rot={-28} w={200} /><Tape x={650} y={0} rot={24} w={200} />
      </div>
      <Hand x={800} y={140} k={D(t, I(0), 0.5)} size={120} c={RED} font={MARK} rot={8}>8.0</Hand>
      <Doodle><Stroke d={loop(805, 140, 135, 85, 2)} k={D(t, I(1), 0.5)} c={RED} w={8} /></Doodle>
      <Hand x={540} y={1340} k={D(t, I(5) - 0.05, 0.55)} size={120} c={BLUE} rot={-3}>qiyin emas!</Hand>
      <Doodle><Stroke d={wavy(330, 1410, 420)} k={D(t, I(6), 0.4)} c={BLUE} w={7} /></Doodle>
    </>
  );
};

// 1: "+1-2 ball ... uchta sir"
const S1: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  return (
    <>
      <Hand x={540} y={330} k={D(t, from + 0.05, 0.6)} size={110} c={INK}>Ballingiz:</Hand>
      <Hand x={330} y={560} k={D(t, from + 0.6, 0.4)} size={170} c={INK} font={MARK}>6.5</Hand>
      <Doodle><Stroke d={arrow(450, 590, 640, 560, -50)} k={D(t, I(9), 0.4)} c={INK} w={8} /></Doodle>
      <Hand x={790} y={540} k={D(t, I(10), 0.45)} size={190} c={GREEN} font={MARK}>8.0</Hand>
      <Hand x={790} y={390} k={D(t, I(10) + 0.2, 0.4)} size={80} c={GREEN} rot={-6}>+1–2 ball!</Hand>
      {[1, 2, 3].map((n) => (
        <Sticky key={n} x={250 + (n - 1) * 290} y={1000 + (n % 2) * 40} w={260} h={260} rot={(n - 2) * 6} k={pop(I(13) + (n - 1) * 0.17, 10, 200)} color={['#FFE873', '#FFB3C7', '#A8E6FF'][n - 1]}>
          <div style={{fontFamily: MARK, fontSize: 52, color: INK}}>SIR #{n}</div>
          <div style={{fontFamily: MARK, fontSize: 96, color: RED, lineHeight: 1}}>?</div>
        </Sticky>
      ))}
    </>
  );
};

// heading used by the three secrets
const Head: React.FC<{t: number; at: number; n: number; title: string}> = ({t, at, n, title}) => (
  <>
    <Hand x={170} y={250} k={D(t, at, 0.5)} size={92} c={RED} font={MARK} anchor="l">{n}. {title}</Hand>
    <Doodle><Stroke d={wavy(170, 315, 560)} k={D(t, at + 0.35, 0.4)} c={RED} w={6} /></Doodle>
  </>
);

const Circled: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    {children}
    <svg viewBox="-8 -8 116 116" preserveAspectRatio="none" style={{position: 'absolute', left: -18, top: -10, width: 'calc(100% + 36px)', height: 'calc(100% + 20px)', overflow: 'visible'}}>
      <Stroke d={loop(50, 50, 50, 50, 2)} k={k} c={RED} w={6} />
    </svg>
  </span>
);
// 2: reading slip with ALWAYS / ONLY / NEVER circled
const S2: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const slip = pop(I(18) - 0.2, 14, 140);
  const box = (lab: string, at: number, x: number) => (
    <div key={lab} style={{position: 'absolute', left: x, top: 545, display: 'flex', alignItems: 'center', gap: 12, opacity: lin(t, at - 0.05, at + 0.1)}}>
      <div style={{width: 40, height: 40, border: `4px solid ${INK}`, borderRadius: 4}} /><span style={{fontFamily: PRINT, fontWeight: 700, fontSize: 32, color: INK}}>{lab}</span>
    </div>
  );
  return (
    <>
      <Head t={t} at={from} n={1} title="READING" />
      <div style={{position: 'absolute', left: 110, top: 400, width: 860, height: 660, transform: `rotate(1.5deg) translateY(${(1 - slip) * 900}px)`, background: '#fff', boxShadow: '0 16px 34px rgba(0,0,0,0.15)'}}>
        <Tape x={430} y={0} rot={2} w={220} />
        <div style={{position: 'absolute', left: 50, top: 50, fontFamily: PRINT, fontWeight: 700, fontSize: 28, color: '#666'}}>Questions 1–5 · TRUE / FALSE / NOT GIVEN</div>
        {box('TRUE', I(19), 50)}{box('FALSE', I(20), 270)}{box('NOT GIVEN', I(21), 510)}
        <div style={{position: 'absolute', left: 50, top: 150, right: 50, fontFamily: PRINT, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.75}}>
          3. Students <Circled k={D(t, I(24), 0.4)}>always</Circled> learn faster when they <Circled k={D(t, I(25), 0.4)}>only</Circled> study alone and <Circled k={D(t, I(26), 0.4)}>never</Circled> use apps.
        </div>
      </div>
      <Doodle>
        <Stroke d={arrow(420, 1150, 330, 1000, -40)} k={D(t, I(28), 0.4)} c={RED} w={7} />
      </Doodle>
      <Hand x={560} y={1200} k={D(t, I(27), 0.6)} size={96} c={RED}>qat'iy so'zlar!</Hand>
    </>
  );
};

// 3: 95% + TRUE scribbled out
const S3: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  return (
    <>
      <Hand x={540} y={290} k={D(t, from, 0.5)} size={90} c={INK}>Bilingki...</Hand>
      <Hand x={540} y={590} k={D(t, I(32) - 0.1, 0.7)} size={330} c={RED} font={MARK}>95%</Hand>
      <Doodle><Stroke d={wavy(260, 780, 560)} k={D(t, I(34) + 0.3, 0.4)} c={RED} w={9} /></Doodle>
      <div style={{position: 'absolute', left: 540 - 260, top: 900, width: 520, height: 210, border: `7px solid ${INK}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, transform: `scale(${pop(I(36), 10, 200)}) rotate(-2deg)`, background: '#fff'}}>
        <div style={{width: 90, height: 90, border: `7px solid ${INK}`, borderRadius: 8}} />
        <span style={{fontFamily: PRINT, fontWeight: 800, fontSize: 110, color: INK}}>TRUE</span>
      </div>
      <Doodle><Stroke d={scribbleX(540, 1005, 470, 190)} k={D(t, I(38), 0.35)} c={RED} w={16} /></Doodle>
      <Hand x={540} y={1260} k={D(t, I(38) + 0.25, 0.5)} size={90} c={RED} rot={-2}>TRUE emas!</Hand>
    </>
  );
};

// 4: listening — headphones doodle, number/name gaps, warning sticky
const S4: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const hp = D(t, I(41) - 0.3, 0.8);
  return (
    <>
      <Head t={t} at={from} n={2} title="LISTENING" />
      <Doodle>
        <Stroke d="M380 700 L380 620 A160 160 0 0 1 700 620 L700 700" k={hp} c={INK} w={12} />
        <Stroke d="M335 640 h70 v140 h-70 z" k={hp} c={BLUE} w={12} fill={hp > 0.95 ? 'rgba(30,79,168,0.25)' : 'none'} />
        <Stroke d="M675 640 h70 v140 h-70 z" k={hp} c={BLUE} w={12} fill={hp > 0.95 ? 'rgba(30,79,168,0.25)' : 'none'} />
        {[0, 1, 2].map((i) => <Stroke key={i} d={`M${790 + i * 34} ${650 - i * 15} q30 60 0 ${120 + i * 30}`} k={D(t, I(41) + 0.3 + i * 0.12, 0.25)} c={INK} w={6} />)}
      </Doodle>
      <Hand x={170} y={930} k={D(t, I(42), 0.6)} size={84} c={INK} anchor="l">Phone: 07_______</Hand>
      <Highlight x={160} y={930} w={300} k={D(t, I(42) + 0.4, 0.3)} />
      <Hand x={170} y={1060} k={D(t, I(44), 0.5)} size={84} c={INK} anchor="l">Name: _________</Hand>
      <Highlight x={160} y={1060} w={250} k={D(t, I(45), 0.3)} />
      <Sticky x={700} y={1250} w={560} h={170} rot={4} k={pop(I(47) - 0.05, 9, 230)} color="#FFB3C7">
        <div style={{fontFamily: MARK, fontSize: 52, color: RED, whiteSpace: 'nowrap'}}>EHTIYOT BO'LING!</div>
      </Sticky>
    </>
  );
};

// 5: the speaker changes his mind -> 2nd option
const S5: React.FC<SP> = ({t, I, from}) => {
  const fig = D(t, from, 0.7);
  const bubble = (x: number, y: number, w: number, at: number, txt: string, c = INK) => (
    <>
      <Doodle><Stroke d={`M${x} ${y} h${w} a20 20 0 0 1 20 20 v70 a20 20 0 0 1 -20 20 h${-w + 60} l-50 40 l10 -40 h-20 a20 20 0 0 1 -20 -20 v-70 a20 20 0 0 1 20 -20 z`} k={D(t, at - 0.1, 0.35)} c={INK} w={6} fill={D(t, at - 0.1, 0.35) > 0.95 ? '#fff' : 'none'} /></Doodle>
      <Hand x={x + 10} y={y + 56} k={D(t, at + 0.1, 0.45)} size={66} c={c} anchor="l">{txt}</Hand>
    </>
  );
  const v = (at: number) => D(t, at, 0.35);
  return (
    <>
      <Doodle><Stroke d={stick(220, 640, 1.3, 'point')} k={fig} c={INK} w={9} /></Doodle>
      {bubble(360, 330, 520, from + 0.25, 'The number is 15.')}
      {bubble(420, 520, 380, I(52) - 0.05, 'Oh, sorry...', BLUE)}
      {bubble(360, 710, 560, I(55) - 0.05, 'Wait, actually... 50!', RED)}
      <Hand x={330} y={1140} k={D(t, I(60), 0.3)} size={200} c="#888" font={MARK}>15</Hand>
      <Hand x={750} y={1140} k={D(t, I(60) + 0.25, 0.3)} size={200} c={INK} font={MARK}>50</Hand>
      <Doodle>
        <Stroke d={scribbleX(330, 1140, 220, 170)} k={v(I(61))} c={RED} w={12} />
        <Stroke d={loop(750, 1140, 170, 120, 4)} k={v(I(62))} c={GREEN} w={10} />
        <Stroke d={tick(890, 1010, 1.6)} k={v(I(63))} c={GREEN} w={12} />
      </Doodle>
      <Hand x={750} y={1310} k={D(t, I(63), 0.5)} size={70} c={GREEN}>2-variant ✓</Hand>
    </>
  );
};

// 6: speaking — mic doodle, teacher crossed out
const S6: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const mic = D(t, I(69) - 0.2, 0.7);
  return (
    <>
      <Head t={t} at={from} n={3} title="SPEAKING" />
      <Sticky x={830} y={420} w={330} h={130} rot={-6} k={pop(I(66), 9, 230)} color="#FFE873"><div style={{fontFamily: MARK, fontSize: 40, color: INK}}>ENG ZO'R SIR</div></Sticky>
      <Doodle>
        {[[150, 430], [500, 440]].map(([x, y], i) => <Stroke key={i} d={star(x, y, 34)} k={D(t, I(67) + i * 0.15, 0.35)} c="#E8A300" w={6} />)}
        <Stroke d="M230 600 a70 70 0 0 1 140 0 v170 a70 70 0 0 1 -140 0 z" k={mic} c={INK} w={10} fill={mic > 0.95 ? 'rgba(224,50,44,0.18)' : 'none'} />
        <Stroke d="M190 760 a110 110 0 0 0 220 0 M300 880 v80 M240 960 h120" k={mic} c={INK} w={10} />
        <Stroke d={stick(760, 680, 1.3, 'down')} k={D(t, I(74) - 0.2, 0.6)} c={INK} w={9} />
        <Stroke d={scribbleX(760, 840, 330, 420)} k={D(t, I(75), 0.35)} c={RED} w={14} />
      </Doodle>
      <Hand x={760} y={1080} k={D(t, I(74), 0.4)} size={80} c={INK}>ustoz</Hand>
      <Hand x={540} y={1250} k={D(t, I(75) + 0.25, 0.6)} size={96} c={RED}>shart emas!</Hand>
    </>
  );
};

// 7: laptop doodle with goprep.gg + mock test checklist
const S7: React.FC<SP> = ({t, I, from}) => {
  const lap = D(t, from + 0.05, 0.7);
  return (
    <>
      <Hand x={540} y={250} k={D(t, from, 0.5)} size={90} c={INK}>Shunchaki:</Hand>
      <Doodle>
        <Stroke d="M220 380 h640 v400 h-640 z" k={lap} c={INK} w={10} />
        <Stroke d="M140 820 h800 l-60 50 h-680 z" k={lap} c={INK} w={10} />
      </Doodle>
      <Highlight x={310} y={590} w={460} h={80} k={D(t, I(79), 0.35)} />
      <Hand x={540} y={570} k={D(t, I(77) - 0.1, 0.7)} size={150} c={BLUE}>goprep.gg</Hand>
      {[1, 2, 3].map((n) => {
        const at = I(81) + (n - 1) * 0.25;
        return (
          <React.Fragment key={n}>
            <div style={{position: 'absolute', left: 260, top: 940 + n * 120, width: 56, height: 56, border: `5px solid ${INK}`, borderRadius: 6, opacity: lin(t, at - 0.3, at - 0.1)}} />
            <Hand x={350} y={968 + n * 120} k={D(t, at - 0.25, 0.4)} size={80} c={INK} anchor="l">Mock test {n}</Hand>
          </React.Fragment>
        );
      })}
      <Doodle>{[1, 2, 3].map((n) => <Stroke key={n} d={tick(262, 975 + n * 120, 1.1)} k={D(t, I(82) + n * 0.15, 0.25)} c={GREEN} w={10} />)}</Doodle>
    </>
  );
};

// 8: people don't trust AI
const S8: React.FC<SP> = ({t, I, from}) => (
  <>
    <Hand x={540} y={280} k={D(t, from, 0.6)} size={96} c={INK}>Ko'pchilik:</Hand>
    <Hand x={300} y={470} k={D(t, I(85), 0.4)} size={92} c={BLUE}>Insho</Hand>
    <Hand x={540} y={470} k={D(t, I(86), 0.2)} size={92} c={INK}>+</Hand>
    <Hand x={790} y={470} k={D(t, I(87), 0.45)} size={92} c={BLUE}>Speaking</Hand>
    <Doodle><Stroke d={arrow(540, 540, 540, 680, 0)} k={D(t, I(88) - 0.2, 0.3)} c={INK} w={8} /></Doodle>
    <Hand x={540} y={780} k={D(t, I(88), 0.4)} size={170} c={RED} font={MARK}>AI ?!</Hand>
    <Doodle>{[0, 1, 2, 3, 4].map((i) => <Stroke key={i} d={stick(190 + i * 175, 1000, 0.75, i === 2 ? 'up' : 'down')} k={D(t, from + 0.2 + i * 0.1, 0.5)} c={INK} w={7} />)}</Doodle>
    {[0, 1, 2, 3, 4].map((i) => <Hand key={i} x={190 + i * 175} y={930} k={D(t, I(90) + i * 0.08, 0.2)} size={80} c={RED} font={MARK}>?</Hand>)}
  </>
);

// 9: official band descriptors ticked
const S9: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const rows = ['Fluency & Coherence', 'Lexical Resource', 'Grammar Range', 'Pronunciation'];
  return (
    <>
      <Hand x={540} y={260} k={D(t, from, 0.4)} size={96} c={RED} font={MARK}>LEKIN!</Hand>
      <Sticky x={540} y={860} w={860} h={760} rot={-1.5} k={pop(I(93) - 0.1, 12, 160)} color="#FFF1A8">
        <div style={{position: 'absolute', left: 50, top: 50, fontFamily: MARK, fontSize: 54, color: INK}}>IELTS Band Descriptors</div>
        <div style={{position: 'absolute', left: 50, top: 130, fontFamily: HAND, fontWeight: 700, fontSize: 48, color: BLUE}}>rasmiy mezonlar bo'yicha:</div>
        {rows.map((r, i) => (
          <div key={r} style={{position: 'absolute', left: 50, top: 240 + i * 120, display: 'flex', alignItems: 'center', gap: 26}}>
            <div style={{width: 60, height: 60, border: `5px solid ${INK}`, borderRadius: 6}} />
            <span style={{fontFamily: HAND, fontWeight: 700, fontSize: 64, color: INK}}>{r}</span>
          </div>
        ))}
      </Sticky>
      <Doodle>{rows.map((_, i) => <Stroke key={i} d={tick(160, 735 + i * 120, 1.25)} k={D(t, I(97) + i * 0.22, 0.25)} c={GREEN} w={11} />)}</Doodle>
      <Hand x={540} y={1330} k={D(t, I(94), 0.5)} size={84} c={INK}>AI = imtihon mezoni</Hand>
    </>
  );
};

// 10: no flattery
const S10: React.FC<SP> = ({t, I, from}) => (
  <>
    <Hand x={540} y={560} k={D(t, from, 0.5)} size={150} c="#C27BD6" rot={-4}>Zo'r! Barakalla!</Hand>
    <Hand x={540} y={760} k={D(t, from + 0.2, 0.4)} size={120} c="#E8A300" rot={-4}>★★★★★ 9.0</Hand>
    <Doodle>
      <Stroke d={strike(110, 560, 860)} k={D(t, I(103), 0.3)} c={RED} w={16} />
      <Stroke d={strike(200, 770, 680)} k={D(t, I(103) + 0.15, 0.3)} c={RED} w={16} />
    </Doodle>
    <Hand x={540} y={1060} k={D(t, I(103) + 0.25, 0.4)} size={100} c={RED} font={MARK}>MAQTAMAYDI</Hand>
  </>
);

// 11: red-pen corrections on an essay + exact score
const S11: React.FC<SP> = ({t, I, from}) => {
  const L = (y: number, at: number, txt: string) => <Hand x={170} y={y} k={D(t, at, 0.6)} size={70} c={BLUE} anchor="l">{txt}</Hand>;
  return (
    <>
      <Hand x={170} y={250} k={D(t, from, 0.4)} size={64} c={INK} anchor="l">Writing Task 2:</Hand>
      <Hand x={790} y={250} k={D(t, I(106) - 0.1, 0.3)} size={130} c={RED} font={MARK}>6.5</Hand>
      <Doodle><Stroke d={loop(790, 250, 120, 80, 6)} k={D(t, I(106), 0.35)} c={RED} w={8} /></Doodle>
      {L(448, from + 0.05, 'Nowadays, many people thinks')}
      {L(576, from + 0.3, 'that technology do our life')}
      {L(704, from + 0.55, 'better. In my opinion this is')}
      {L(832, from + 0.8, 'true in some extent.')}
      <Doodle>
        <Stroke d={wavy(810, 480, 190)} k={D(t, I(109), 0.3)} c={RED} w={6} />
        <Stroke d={wavy(570, 608, 80)} k={D(t, I(111), 0.3)} c={RED} w={6} />
        <Stroke d={`M${640} 700 q6 30 -10 40`} k={D(t, I(112), 0.2)} c={RED} w={7} />
        <Stroke d={wavy(170, 864, 70)} k={D(t, I(112) + 0.3, 0.3)} c={RED} w={6} />
      </Doodle>
      <Hand x={905} y={392} k={D(t, I(109) + 0.15, 0.3)} size={58} c={RED}>think</Hand>
      <Hand x={610} y={520} k={D(t, I(111) + 0.15, 0.3)} size={58} c={RED}>make</Hand>
      <Hand x={680} y={650} k={D(t, I(112) + 0.1, 0.3)} size={58} c={RED}>,</Hand>
      <Hand x={205} y={782} k={D(t, I(112) + 0.45, 0.3)} size={58} c={RED}>to</Hand>
      <Hand x={540} y={1100} k={D(t, I(112) + 0.5, 0.6)} size={84} c={RED} rot={-3}>har bir xato tushuntiriladi!</Hand>
    </>
  );
};

/* ================================================================== captions: marker font + highlighter */
const chunk = (words: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  words.forEach((w) => {
    if (!w.d) return;
    const len = [...cur, w].map((x) => x.d).join(' ').length;
    if (cur.length && len > 18) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?:,"]$/.test(w.d)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
};
const Captions: React.FC<{t: number; words: Word[]}> = ({t, words}) => {
  const chunks = React.useMemo(() => chunk(words), [words]);
  let ci = -1; chunks.forEach((c, i) => { if (t >= c[0].s - 0.04) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  const endT = ci + 1 < chunks.length ? chunks[ci + 1][0].s - 0.04 : c[c.length - 1].e + 1.2;
  if (t > endT) return null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1470, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 22px'}}>
      {c.map((w, i) => {
        const said = t >= w.s - 0.04;
        const on = said && (i + 1 >= c.length || t < c[i + 1].s - 0.04);
        const hk = lin(t, w.s - 0.04, w.s + 0.1);
        return (
          <span key={i} style={{position: 'relative', zIndex: 0, fontFamily: MARK, fontSize: 74, lineHeight: 1.2, color: said ? INK : 'rgba(35,37,43,0.25)'}}>
            {on && <span style={{position: 'absolute', left: -10, right: -10 + 0 * hk, top: '18%', bottom: '8%', background: HL, transform: `scaleX(${hk}) rotate(-1.5deg)`, transformOrigin: '0 50%', borderRadius: '8px 16px 10px 14px', zIndex: -1}} />}
            <span style={{position: 'relative'}}>{w.d}</span>
          </span>
        );
      })}
    </div>
  );
};

/* ================================================================== root */
export const NotebookReel: React.FC<NotebookProps> = ({words, end}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const I = React.useCallback((i: number) => words[i]?.s ?? 0, [words]);
  const cuts: Array<[number, React.FC<SP>]> = [[0, S0], [I(7), S1], [I(16), S2], [I(31), S3], [I(39), S4], [I(49), S5], [I(65), S6], [I(76), S7], [I(84), S8], [I(91), S9], [I(100), S10], [I(104), S11]];
  let si = 0; cuts.forEach(([at], i) => { if (t >= at - 0.12) si = i; });
  const [from, Scene] = cuts[si];
  // page turn: the new page slides up over the old one
  const turn = interpolate(t, [from - 0.12, from + 0.18], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const prev = si > 0 && turn < 1 ? cuts[si - 1] : null;
  const page = (children: React.ReactNode, style: React.CSSProperties = {}) => (
    <AbsoluteFill style={{background: PAPER, ...style}}>
      <AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(180deg, transparent 0 63px, ${LINE} 63px 66px)`, backgroundPosition: '0 30px'}} />
      <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 4, background: 'rgba(224,50,44,0.45)'}} />
      {[300, 960, 1620].map((y) => <div key={y} style={{position: 'absolute', left: 36, top: y, width: 44, height: 44, borderRadius: 22, background: '#E8E2D2', boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.25)'}} />)}
      {children}
    </AbsoluteFill>
  );
  const sway = Math.sin(t * 0.7) * 0.4;
  return (
    <Ctx.Provider value={{t, fps, f}}>
      <AbsoluteFill style={{background: '#D9D2C0', overflow: 'hidden'}}>
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <defs>{[0, 1, 2].map((i) => (
            <filter key={i} id={`boil${i}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={2} seed={i * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}</defs>
        </svg>
        <AbsoluteFill style={{transform: `rotate(${sway}deg) scale(1.02)`}}>
          {prev && page(React.createElement(prev[1], {t, I, from: prev[0]}))}
          {page(<Scene t={t} I={I} from={from} />, si > 0 ? {transform: `translateY(${(1 - turn) * 1920}px) rotate(${(1 - turn) * 4}deg)`, boxShadow: '0 -20px 50px rgba(0,0,0,0.25)'} : {})}
        </AbsoluteFill>
        <Captions t={t} words={words} />
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
