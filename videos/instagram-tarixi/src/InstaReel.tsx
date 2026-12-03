/* "Instagram aslida rasm ilovasi bo'lmagan" — a 30 s kinetic motion-graphics reel, all drawn in code (free).
   Cream board + Instagram-gradient blobs, a phone as the stage, bold karaoke captions. */
import React from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces: Array<[string, string]> = [['fonts/Manrope-latin.woff2', 'U+0000-00FF,U+2000-206F,U+2212'], ['fonts/Manrope-latin-ext.woff2', 'U+0100-02FF,U+1E00-1EFF,U+20A0-20C0']];
  Promise.all(faces.map(([f, r]) => { const ff = new FontFace('Manrope', `url(${staticFile(f)}) format('woff2')`, {weight: '200 800', unicodeRange: r}); document.fonts.add(ff); return ff.load(); }))
    .catch((e) => console.warn(e)).finally(() => continueRender(h));
}
const F = 'Manrope, Arial, sans-serif';
const INK = '#1B1530';
const PINK = '#D62976', ORANGE = '#FA7E1E', YEL = '#FEDA75', PURP = '#962FBF', BLUE = '#4F5BD5';
const GRAD = `linear-gradient(45deg, ${YEL} 0%, ${ORANGE} 28%, ${PINK} 58%, ${PURP} 82%, ${BLUE} 100%)`;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number, a: number, b: number, f = 0, to = 1, e: (x: number) => number = Easing.inOut(Easing.cubic)) => interpolate(t, [a, Math.max(a + 0.001, b)], [f, to], {...cl, easing: e});

export type Word = {w: string; s: number; e: number};
export type InstaProps = {words: Word[]; handle: string; end: number};
const norm = (w: string) => w.toLowerCase().replace(/[«»"“”.,!?:;]/g, '');

/* ================================================================== small parts */
const Ctx = React.createContext({t: 0, fps: 30});
const usePop = () => {
  const {t, fps} = React.useContext(Ctx);
  return (at: number, damping = 11, stiffness = 170) => (t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping, stiffness, mass: 0.8}}));
};

const IGIcon: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${size * 0.06}px ${size * 0.16}px rgba(150,47,191,0.35)`, ...style}}>
    <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={4.2}>
      <rect x="4" y="4" width="40" height="40" rx="12" /><circle cx="24" cy="24" r="9" /><circle cx="35.5" cy="12.5" r="2.4" fill="#fff" stroke="none" />
    </svg>
  </div>
);
const FBIcon: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: '#1877F2', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 12px 30px rgba(24,119,242,0.35)'}}>
    <span style={{fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: size * 0.82, color: '#fff', lineHeight: 0.86, marginLeft: size * 0.12}}>f</span>
  </div>
);
const BurbnIcon: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: 'linear-gradient(160deg,#C8893F,#7A4A1E)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 34px rgba(122,74,30,0.35)'}}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 40 40"><path d="M20 3c-7 0-12.5 5.4-12.5 12.2C7.5 24 20 37 20 37s12.5-13 12.5-21.8C32.5 8.4 27 3 20 3z" fill="#FFF3E0" /><circle cx="20" cy="15.5" r="5" fill="#9B5E26" /></svg>
  </div>
);
/** Little illustrated "photos" for the feed. */
const Photo: React.FC<{k: number; w: number; h?: number; r?: number}> = ({k, w, h = w, r = 18}) => {
  const id = `ph${k}`;
  const art = [
    <g key={0}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9A62" /><stop offset="1" stopColor="#E8457C" /></linearGradient></defs><rect width="100" height="100" fill={`url(#${id})`} /><circle cx="50" cy="62" r="18" fill="#FFE3A0" /><rect y="64" width="100" height="36" fill="#3B2E6E" /><rect x="20" y="72" width="60" height="3" rx="1.5" fill="#FFE3A0" opacity=".6" /></g>,
    <g key={1}><rect width="100" height="100" fill="#9BD3F0" /><path d="M0 80 L30 38 L52 66 L70 44 L100 82 V100 H0Z" fill="#5A7F9E" /><path d="M24 46 L30 38 L36 46Z" fill="#fff" /><rect y="84" width="100" height="16" fill="#6FAE6A" /></g>,
    <g key={2}><rect width="100" height="100" fill="#F3E2C8" /><ellipse cx="50" cy="70" rx="32" ry="8" fill="#D8BE96" /><path d="M28 40 H70 L66 68 Q50 76 32 68Z" fill="#fff" /><ellipse cx="49" cy="41" rx="21" ry="5" fill="#7B4A2A" /><path d="M70 46 q12 2 4 14" stroke="#fff" strokeWidth="5" fill="none" /></g>,
    <g key={3}><rect width="100" height="100" fill="#2D2457" /><circle cx="78" cy="20" r="8" fill="#FFF1B8" />{[[8, 46, 16], [26, 30, 14], [42, 54, 18], [62, 38, 14], [78, 58, 16]].map(([x, y, ww], i) => <g key={i}><rect x={x} y={y} width={ww} height={100 - y} fill="#4C3F8A" />{[0, 1, 2, 3].map((j) => <rect key={j} x={x + 4} y={y + 6 + j * 10} width="4" height="4" fill="#FFD36E" opacity={(i + j) % 3 ? 0.9 : 0.25} />)}</g>)}</g>,
    <g key={4}><rect width="100" height="100" fill="#BFE3B4" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={50 + 15 * Math.cos((a * Math.PI) / 180)} cy={50 + 15 * Math.sin((a * Math.PI) / 180)} r="12" fill="#F46FA3" />)}<circle cx="50" cy="50" r="9" fill="#FFD23F" /></g>,
    <g key={5}><rect width="100" height="100" fill="#8FD8F2" /><rect y="66" width="100" height="34" fill="#F6DDA4" /><rect y="58" width="100" height="10" fill="#3BB3D6" /><path d="M70 66 Q66 40 72 26" stroke="#7A5530" strokeWidth="4" fill="none" /><path d="M72 26 q-16 -2 -22 8 M72 26 q14 -6 22 4 M72 26 q-6 -12 -18 -12 M72 26 q8 -12 20 -10" stroke="#2E9E58" strokeWidth="5" fill="none" strokeLinecap="round" /></g>,
  ][k % 6];
  return <svg width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{borderRadius: r, display: 'block'}}>{art}</svg>;
};
const Person: React.FC<{size: number; c: string}> = ({size, c}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 40 46"><circle cx="20" cy="12" r="9" fill={c} /><path d="M3 46 C3 30 10 24 20 24 C30 24 37 30 37 46Z" fill={c} /></svg>
);
const Pin: React.FC<{size: number; c: string}> = ({size, c}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 30 39"><path d="M15 1C7.3 1 1 7 1 14.5 1 25 15 38 15 38s14-13 14-23.5C29 7 22.7 1 15 1z" fill={c} stroke="#fff" strokeWidth="2.4" /><circle cx="15" cy="14.5" r="5" fill="#fff" /></svg>
);

/** The phone: everything inside `children` is laid out on a 464 x 944 screen. */
const Phone: React.FC<{children: React.ReactNode; x?: number; y?: number; s?: number; rot?: number}> = ({children, x = 540, y = 905, s = 1, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 250, top: y - 490, width: 500, height: 980, transform: `scale(${s}) rotate(${rot}deg)`, borderRadius: 74, background: '#16121F', boxShadow: '0 40px 80px rgba(40,20,60,0.28), inset 0 0 0 3px #3A3347'}}>
    <div style={{position: 'absolute', left: 18, top: 18, width: 464, height: 944, borderRadius: 58, overflow: 'hidden', background: '#fff'}}>
      {children}
      <div style={{position: 'absolute', left: 172, top: 14, width: 120, height: 34, borderRadius: 17, background: '#16121F'}} />
    </div>
  </div>
);
const Abs: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', ...style}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 44, color = INK, style}) => (
  <div style={{fontFamily: F, fontWeight: 800, fontSize: size, color, letterSpacing: -0.5, whiteSpace: 'nowrap', textAlign: 'center', ...style}}>{children}</div>
);
const GradText: React.FC<{children: React.ReactNode; size: number; style?: React.CSSProperties}> = ({children, size, style}) => (
  <span style={{fontFamily: F, fontWeight: 800, fontSize: size, letterSpacing: -2, lineHeight: 1, background: `linear-gradient(90deg, ${ORANGE}, ${PINK} 55%, ${PURP})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', whiteSpace: 'nowrap', ...style}}>{children}</span>
);

/* ================================================================== scenes */
type SP = {t: number; T: (w: string, n?: number) => number; from: number; to: number};

// A: "Instagram aslida rasm ilovasi bo'lmagan."  IG  =  photo  ->  ≠
const SceneA: React.FC<SP> = ({t, T}) => {
  const pop = usePop();
  const no = pop(T("bo'lmagan"), 9, 220);
  const shake = t > T("bo'lmagan") ? Math.sin((t - T("bo'lmagan")) * 60) * 10 * Math.max(0, 1 - (t - T("bo'lmagan")) * 3) : 0;
  return (
    <>
      <Abs x={540} y={330}><Label size={50} color="#6C6480" style={{opacity: lin(t, 0.1, 0.4)}}>Bilasizmi?</Label></Abs>
      <Abs x={290} y={860} style={{transform: `translate(-50%,-50%) scale(${pop(0.05)}) translateX(${shake}px)`}}><IGIcon size={300} /></Abs>
      <Abs x={540} y={860} style={{transform: `translate(-50%,-50%) scale(${pop(T('rasm') - 0.1)})`}}>
        <svg width={120} height={120} viewBox="0 0 120 120"><rect x="20" y="40" width="80" height="12" rx="6" fill={INK} /><rect x="20" y="68" width="80" height="12" rx="6" fill={INK} />
          <line x1="34" y1="104" x2="86" y2="16" stroke="#E5243B" strokeWidth="13" strokeLinecap="round" strokeDasharray="110" strokeDashoffset={110 * (1 - Math.min(1, no))} /></svg>
      </Abs>
      <Abs x={790} y={860} style={{transform: `translate(-50%,-50%) scale(${pop(T('rasm'))}) rotate(${6 - 10 * no}deg)`}}>
        <div style={{padding: 14, paddingBottom: 54, background: '#fff', borderRadius: 14, boxShadow: '0 20px 40px rgba(0,0,0,0.18)'}}><Photo k={0} w={230} r={6} /></div>
      </Abs>
      <Abs x={540} y={1170} style={{transform: `translate(-50%,-50%) scale(${no})`}}>
        <div style={{padding: '14px 34px', borderRadius: 40, background: '#E5243B', fontFamily: F, fontWeight: 800, fontSize: 46, color: '#fff'}}>rasm ilovasi EMAS</div>
      </Abs>
    </>
  );
};

// B: "Oh!  2010-yilda Kevin Sistrom «Burbn» degan ilova yasagan."  rewind -> 2010 -> profile card -> Burbn icon
const SceneB: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const roll = Math.round(lin(t, from + 0.05, T('2010-yilda') + 0.25, 2026, 2010, Easing.out(Easing.cubic)));
  const scan = lin(t, from, from + 0.55, 1, 0);
  return (
    <>
      {scan > 0 && <AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(27,21,48,${0.08 * scan}) 0 3px, transparent 3px 9px)`}} />}
      <Abs x={540} y={330} style={{transform: `translate(-50%,-50%) scale(${t > T('2010-yilda') ? 0.85 + 0.15 * pop(T('2010-yilda'), 8, 260) : 1})`}}>
        <GradText size={210}>{roll}</GradText>
      </Abs>
      {t < T('2010-yilda') && <Abs x={540} y={520}><Label size={44} color="#6C6480">{'◀◀ orqaga'}</Label></Abs>}
      <Abs x={540} y={780} style={{transform: `translate(-50%,-50%) translateY(${(1 - pop(T('kevin'))) * 120}px)`, opacity: Math.min(1, pop(T('kevin')) * 1.5)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, padding: '30px 44px', borderRadius: 40, background: '#fff', boxShadow: '0 24px 60px rgba(40,20,60,0.16)'}}>
          <div style={{width: 150, height: 150, borderRadius: '50%', background: '#EDE6F7', overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}><Person size={120} c="#5B4E7A" /></div>
          <div><Label size={54} style={{textAlign: 'left'}}>Kevin Systrom</Label><Label size={34} color="#8A8199" style={{textAlign: 'left', fontWeight: 700}}>dasturchi, 26 yosh</Label></div>
        </div>
      </Abs>
      <Abs x={540} y={1110} style={{transform: `translate(-50%,-50%) scale(${pop(T('burbn') - 0.05)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
          <BurbnIcon size={190} />
          <div><Label size={76} style={{textAlign: 'left'}}>Burbn</Label>
            <Label size={34} color="#9B5E26" style={{textAlign: 'left', opacity: lin(t, T('ilova') - 0.1, T('ilova') + 0.2)}}>check-in ilovasi</Label></div>
        </div>
      </Abs>
    </>
  );
};

// map screen shared by C
const MapScreen: React.FC<{t: number; T: SP['T']}> = ({t, T}) => {
  const pop = usePop();
  const pins: Array<[number, number, string, number]> = [[120, 330, PINK, T('odamlar')], [330, 250, ORANGE, T('qayerda')], [250, 520, PURP, T('ekanini')], [360, 640, BLUE, T('ekanini') + 0.2]];
  const press = t > T('belgilab') ? 1 : 0;
  const pressS = 1 - 0.08 * Math.max(0, 1 - Math.abs(t - T('belgilab') - 0.08) * 8);
  return (
    <AbsoluteFill style={{background: '#EAF0E2'}}>
      <svg width={464} height={944} style={{position: 'absolute'}}>
        <rect x="270" y="380" width="160" height="120" rx="14" fill="#CDE5BE" /><rect x="20" y="600" width="150" height="160" rx="14" fill="#CDE5BE" />
        <path d="M-10 460 C120 430 300 470 480 420" stroke="#B7DDF0" strokeWidth="38" fill="none" />
        {[[0, 200, 464, 230], [0, 700, 464, 650], [90, 0, 140, 944], [300, 0, 260, 944]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#fff" strokeWidth="22" strokeLinecap="round" />)}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: 'linear-gradient(160deg,#C8893F,#7A4A1E)', display: 'flex', alignItems: 'flex-end', padding: '0 0 16px 28px', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff'}}>Burbn</div>
      {pins.map(([x, y, c, at], i) => {
        const k = pop(at, 9, 200);
        return <div key={i} style={{position: 'absolute', left: x - 30, top: y - 78 - (1 - k) * 160, opacity: k > 0 ? 1 : 0}}><Pin size={60} c={c} /></div>;
      })}
      {[[120, 330], [330, 250], [250, 520]].map(([x, y], i) => {
        const k = pop(T("do'stlari") + i * 0.14);
        return <div key={i} style={{position: 'absolute', left: x + 22, top: y - 128, width: 66, height: 66, borderRadius: '50%', background: ['#FFD9C2', '#D7E4FF', '#F3D2F0'][i], border: '4px solid #fff', transform: `scale(${k})`, overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', boxShadow: '0 6px 14px rgba(0,0,0,0.15)'}}><Person size={50} c={['#C0603A', '#4E6BB8', '#9A4C95'][i]} /></div>;
      })}
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 60, height: 96, borderRadius: 48, background: press ? '#2EB872' : INK, transform: `scale(${pressS})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 800, fontSize: 40, color: '#fff', boxShadow: '0 10px 24px rgba(0,0,0,0.2)'}}>
        {press ? 'Belgilandi ✓' : 'CHECK-IN'}
      </div>
    </AbsoluteFill>
  );
};
const SceneC: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const k = pop(from - 0.05, 14, 140);
  return (
    <>
      <Abs x={540} y={250}><Label size={52}><span style={{color: '#9B5E26'}}>Burbn:</span> men shu yerdaman</Label></Abs>
      <Phone y={900 + (1 - k) * 500} rot={(1 - k) * 8}><MapScreen t={t} T={T} /></Phone>
    </>
  );
};

// D: "Lekin u bir narsani sezib qoldi: hamma faqat rasm joylayapti!"  magnifier + photos flood out of the phone
const SceneD: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const flood = T('hamma');
  const scroll = lin(t, flood, T('shunda'), 0, 1, Easing.in(Easing.quad)) * 1400;
  const mag = pop(T('sezib') - 0.1, 12, 120);
  const out: Array<[number, number, number]> = [[170, 520, -12], [910, 470, 10], [140, 930, 8], [940, 900, -8], [190, 1290, -6], [900, 1300, 12], [300, 300, 6], [780, 290, -10]];
  return (
    <>
      <Phone>
        <AbsoluteFill style={{background: '#F6F4F8'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: 'linear-gradient(160deg,#C8893F,#7A4A1E)', display: 'flex', alignItems: 'flex-end', padding: '0 0 16px 28px', fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff', zIndex: 2}}>Burbn</div>
          <div style={{position: 'absolute', left: 22, right: 22, top: 130 - scroll}}>
            {Array.from({length: 12}).map((_, i) => (
              <div key={i} style={{marginBottom: 22, background: '#fff', borderRadius: 24, padding: 14, boxShadow: '0 4px 12px rgba(0,0,0,0.06)'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12}}><div style={{width: 44, height: 44, borderRadius: '50%', background: ['#FFD9C2', '#D7E4FF', '#F3D2F0'][i % 3]}} /><div style={{width: 160, height: 14, borderRadius: 7, background: '#E4E0EA'}} /></div>
                <Photo k={i} w={392} h={300} r={16} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Phone>
      {out.map(([x, y, r], i) => {
        const at = flood + 0.15 + i * 0.2;
        const k = pop(at, 10, 160);
        if (k <= 0) return null;
        const px = 540 + (x - 540) * k, py = 900 + (y - 900) * k;
        return <Abs key={i} x={px} y={py} style={{transform: `translate(-50%,-50%) rotate(${r * k}deg) scale(${0.3 + 0.7 * k})`}}><div style={{padding: 10, paddingBottom: 30, background: '#fff', borderRadius: 10, boxShadow: '0 14px 30px rgba(0,0,0,0.18)'}}><Photo k={i + 2} w={180} r={4} /></div></Abs>;
      })}
      {mag > 0 && t < flood + 0.6 && (
        <Abs x={540 + 80 * Math.sin((t - from) * 2.2)} y={760 + 40 * Math.cos((t - from) * 1.7)} style={{transform: `translate(-50%,-50%) scale(${mag})`, opacity: lin(t, flood + 0.2, flood + 0.6, 1, 0)}}>
          <svg width={300} height={300} viewBox="0 0 100 100"><circle cx="40" cy="40" r="28" fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth="7" /><line x1="61" y1="61" x2="90" y2="90" stroke={INK} strokeWidth="11" strokeLinecap="round" /></svg>
        </Abs>
      )}
      <Abs x={540} y={210} style={{transform: `translate(-50%,-50%) scale(${pop(T('rasm', 2) - 0.1, 9, 220)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 36px', borderRadius: 50, background: INK}}>
          <svg width={54} height={54} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={4}><rect x="4" y="12" width="40" height="30" rx="7" /><circle cx="24" cy="27" r="8" /><path d="M16 12 l4 -6 h8 l4 6" /></svg>
          <Label size={48} color="#fff">faqat rasm!</Label>
        </div>
      </Abs>
    </>
  );
};

// E: "Shunda u hammasini olib tashlab, faqat rasmni qoldirdi."  feature tiles fly off, camera tile becomes the IG icon
const SceneE: React.FC<SP> = ({t, T}) => {
  const pop = usePop();
  const tiles: Array<[string, string]> = [['Xarita', '#7BC47F'], ['Check-in', '#C8893F'], ['Rejalar', '#5B8DEF'], ['Ballar', '#F2B33D'], ['Chat', '#A879E6'], ['Rasm', PINK]];
  const goT = T('olib'), keepT = T('rasmni') - 0.15, igT = T('qoldirdi');
  const shake = t > T('hammasini') && t < goT ? Math.sin(t * 70) * 5 : 0;
  return (
    <>
      <Abs x={540} y={250}><Label size={56}>Ortiqchasi <span style={{color: '#E5243B'}}>olib tashlandi</span></Label></Abs>
      <Phone>
        <AbsoluteFill style={{background: '#F6F4F8'}}>
          {tiles.map(([name, c], i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const bx = 40 + col * 200 + 92, by = 190 + row * 230 + 92;
            const isCam = i === 5;
            const go = isCam ? 0 : lin(t, goT + i * 0.13, goT + i * 0.13 + 0.45, 0, 1, Easing.in(Easing.cubic));
            const dir = col ? 1 : -1;
            const keep = isCam ? lin(t, keepT, keepT + 0.5) : 0;
            const x = bx + dir * go * 520 + (232 - bx) * keep, y = by - go * 120 + (430 - by) * keep;
            const s = 1 + keep * 0.8;
            const ig = isCam ? lin(t, igT - 0.05, igT + 0.3) : 0;
            return (
              <div key={i} style={{position: 'absolute', left: x - 92, top: y - 92, width: 184, height: 184, borderRadius: 44, background: c, transform: `translateX(${shake * (i % 2 ? 1 : -1)}px) scale(${s}) rotate(${dir * go * 40}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 10px 22px rgba(0,0,0,0.12)', opacity: 1 - go * 0.2}}>
                {ig > 0 && <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: GRAD, opacity: ig}} />}
                <svg width={84} height={84} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={4} style={{position: 'relative'}}>
                  {isCam ? (ig > 0.5 ? <><rect x="5" y="5" width="38" height="38" rx="11" /><circle cx="24" cy="24" r="8.5" /><circle cx="34.5" cy="13.5" r="2" fill="#fff" stroke="none" /></> : <><rect x="4" y="12" width="40" height="30" rx="7" /><circle cx="24" cy="27" r="8" /><path d="M16 12 l4 -6 h8 l4 6" /></>)
                    : i === 0 ? <path d="M6 12 l12 -5 12 5 12 -5 v30 l-12 5 -12 -5 -12 5z M18 7 v30 M30 12 v30" /> : i === 1 ? <path d="M24 4c-8 0-14 6-14 13.5C10 28 24 44 24 44s14-16 14-26.5C38 10 32 4 24 4z" /> : i === 2 ? <><rect x="6" y="9" width="36" height="33" rx="5" /><path d="M6 19 h36 M15 4 v9 M33 4 v9" /></> : i === 3 ? <path d="M24 5 l5.6 12 13 1.4 -9.8 8.8 2.8 12.8 -11.6 -6.8 -11.6 6.8 2.8 -12.8 -9.8 -8.8 13 -1.4z" /> : <path d="M6 10 h36 v22 h-20 l-10 8 v-8 h-6z" />}
                </svg>
                <span style={{position: 'relative', fontFamily: F, fontWeight: 800, fontSize: 28, color: '#fff'}}>{isCam && ig > 0.5 ? 'Instagram' : name}</span>
              </div>
            );
          })}
          {t > igT && <div style={{position: 'absolute', left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 34, color: '#6C6480', opacity: lin(t, igT + 0.15, igT + 0.45)}}>2010-yil, oktabr</div>}
        </AbsoluteFill>
      </Phone>
      {t > igT && Array.from({length: 10}).map((_, i) => {
        const k = lin(t, igT, igT + 0.7, 0, 1, Easing.out(Easing.cubic));
        const a = (i / 10) * Math.PI * 2;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * (200 + 260 * k) - 9, top: 880 + Math.sin(a) * (200 + 260 * k) - 9, width: 18, height: 18, borderRadius: 9, background: [YEL, ORANGE, PINK, PURP, BLUE][i % 5], opacity: 1 - k}} />;
      })}
    </>
  );
};

// F: "Atigi 18 oydan keyin,"  calendar pages flip Oct 2010 -> Apr 2012
const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const SceneF: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const n = Math.round(lin(t, from + 0.15, T('oydan') + 0.15, 0, 18, Easing.inOut(Easing.quad)));
  const m = 9 + n, mon = MONTHS[m % 12], yr = 2010 + Math.floor(m / 12);
  const k = pop(from - 0.05, 12, 180);
  return (
    <>
      <Abs x={540} y={300}><div style={{display: 'flex', alignItems: 'baseline', gap: 22}}><GradText size={230}>{n}</GradText><Label size={110}>oy</Label></div></Abs>
      <Abs x={540} y={900} style={{transform: `translate(-50%,-50%) scale(${k}) rotate(${-3 + 3 * k}deg)`}}>
        <div style={{width: 600, borderRadius: 44, background: '#fff', overflow: 'hidden', boxShadow: '0 30px 70px rgba(40,20,60,0.2)'}}>
          <div style={{height: 150, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 800, fontSize: 70, color: '#fff'}}>{yr}</div>
          <div style={{height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 800, fontSize: 104, color: INK, transform: `rotateX(${(((t - from) * 30) % 1) * 0}deg)`}}>{mon}</div>
        </div>
      </Abs>
      <Abs x={540} y={1240}><Label size={40} color="#6C6480">2010-yil oktabr → 2012-yil aprel</Label></Abs>
    </>
  );
};

// G: "Facebook uni 1 milliard dollarga sotib oldi."
const SceneG: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const fb = pop(from - 0.05, 13, 150), ig = pop(from + 0.15, 13, 150);
  const v = Math.round(lin(t, T('1') - 0.05, T('dollarga') + 0.1, 0, 1000, Easing.out(Easing.cubic)));
  const money = v >= 1000 ? '1 000 000 000' : `${v} 000 000`.replace(/^0 000 000$/, '0');
  const land = pop(T('dollarga') + 0.1, 8, 260);
  const stamp = pop(T('sotib'), 9, 240);
  return (
    <>
      <Abs x={540} y={280} style={{transform: `translate(-50%,-50%) scale(${t > T('1') - 0.05 ? 1 + 0.08 * Math.sin(Math.min(1, land) * Math.PI) : 0.001})`}}>
        <div style={{display: 'flex', alignItems: 'baseline'}}><Label size={150} color="#21A65A">$</Label><Label size={118} color="#21A65A">{money}</Label></div>
      </Abs>
      {t > T('milliard') && Array.from({length: 14}).map((_, i) => {
        const st = T('milliard') + (i % 7) * 0.12 + Math.floor(i / 7) * 0.45;
        const y = lin(t, st, st + 1.6, -160, 2000, Easing.in(Easing.quad));
        return <div key={i} style={{position: 'absolute', left: ((i * 137) % 980) + 10, top: y, width: 130, height: 62, borderRadius: 8, background: '#7CCB8A', border: '4px solid #3F9A55', transform: `rotate(${(i * 47) % 60 - 30 + (t - st) * 90}deg)`, opacity: 0.9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F, fontWeight: 800, fontSize: 34, color: '#2D7A41'}}>$</div>;
      })}
      <Abs x={290 - (1 - fb) * 600} y={880}><FBIcon size={290} /></Abs>
      <Abs x={790 + (1 - ig) * 600} y={880}><IGIcon size={290} /></Abs>
      <Abs x={540} y={880} style={{opacity: lin(t, from + 0.4, from + 0.7)}}>
        <svg width={120} height={80} viewBox="0 0 120 80"><path d="M10 40 H96 M74 16 L100 40 L74 64" stroke={INK} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Abs>
      <Abs x={790} y={890} style={{transform: `translate(-50%,-50%) rotate(-14deg) scale(${stamp > 0 ? 2.2 - 1.2 * stamp : 0})`, opacity: Math.min(1, stamp * 1.4)}}>
        <div style={{padding: '10px 30px', border: '9px solid #E5243B', borderRadius: 20, fontFamily: F, fontWeight: 800, fontSize: 66, color: '#E5243B', background: 'rgba(255,255,255,0.85)'}}>SOTILDI</div>
      </Abs>
      <Abs x={540} y={1180}><Label size={40} color="#6C6480" style={{opacity: lin(t, T('sotib'), T('sotib') + 0.3)}}>2012-yil aprel</Label></Abs>
    </>
  );
};

// H: "Va o'shanda Instagramda bor-yo'g'i 13 kishi ishlardi!"
const SceneH: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const a = T('instagramda'), b = T('13');
  const rows = [5, 4, 4];
  let idx = 0;
  return (
    <>
      <Abs x={540} y={300} style={{transform: `translate(-50%,-50%) scale(${pop(b - 0.05, 8, 240)})`}}><div style={{display: 'flex', alignItems: 'baseline', gap: 20}}><GradText size={250}>13</GradText><Label size={96}>kishi</Label></div></Abs>
      <Abs x={540} y={330} style={{opacity: lin(t, from, from + 0.3) * (t < b - 0.05 ? 1 : 0)}}><IGIcon size={170} /></Abs>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560}}>
        {rows.map((n, r) => (
          <div key={r} style={{display: 'flex', justifyContent: 'center', gap: 26, marginBottom: 26}}>
            {Array.from({length: n}).map((_, i) => {
              const j = idx++;
              const k = pop(a + j * ((b + 0.4 - a) / 13), 10, 200);
              return <div key={i} style={{width: 150, height: 160, borderRadius: 36, background: '#fff', boxShadow: '0 10px 24px rgba(40,20,60,0.1)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', transform: `scale(${k})`}}><Person size={110} c={[PINK, ORANGE, PURP, BLUE, '#E9A23B'][j % 5]} /></div>;
            })}
          </div>
        ))}
      </div>
      <Abs x={540} y={1250} style={{transform: `translate(-50%,-50%) scale(${pop(T('ishlardi') + 0.25, 11, 180)})`}}>
        <div style={{padding: '18px 34px', borderRadius: 30, background: INK, fontFamily: F, fontWeight: 800, fontSize: 42, color: '#fff'}}>har biriga ≈ <span style={{color: '#7CE39A'}}>$77 mln</span></div>
      </Abs>
    </>
  );
};

// I: "Siz-chi, Instagramda kuniga necha soat o'tirasiz?"  screen-time phone + spinning clock + comment CTA
const SceneI: React.FC<SP> = ({t, T, from}) => {
  const pop = usePop();
  const k = pop(from - 0.05, 14, 150);
  const spin = (t - from) * 520;
  const hrs = Math.min(6, Math.floor(lin(t, T('kuniga'), T("o'tirasiz") + 0.2, 0, 6.99, Easing.linear)));
  const q = t > T("o'tirasiz") + 0.25;
  const cta = pop(T("o'tirasiz") + 0.35, 10, 160);
  const bars = [0.35, 0.6, 0.45, 0.8, 0.55, 0.95, 0.7];
  return (
    <>
      <Abs x={540} y={240}><Label size={60}>Siz <GradText size={60} style={{letterSpacing: -0.5}}>kuniga</GradText> necha soat?</Label></Abs>
      <Phone y={900 + (1 - k) * 600}>
        <AbsoluteFill style={{background: '#F6F4F8', fontFamily: F}}>
          <div style={{position: 'absolute', top: 92, left: 0, right: 0, textAlign: 'center', fontWeight: 800, fontSize: 34, color: '#8A8199'}}>Ekran vaqti</div>
          <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <svg width={300} height={300} viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="#fff" stroke={INK} strokeWidth="5" />
              {Array.from({length: 12}).map((_, i) => <line key={i} x1="50" y1="10" x2="50" y2="15" stroke={INK} strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 30} 50 50)`} />)}
              <line x1="50" y1="50" x2="50" y2="28" stroke={INK} strokeWidth="5" strokeLinecap="round" transform={`rotate(${spin / 12} 50 50)`} />
              <line x1="50" y1="50" x2="50" y2="17" stroke={PINK} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${spin} 50 50)`} />
              <circle cx="50" cy="50" r="4" fill={INK} />
            </svg>
          </div>
          <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontWeight: 800, fontSize: 92, color: INK}}>{q ? '? soat' : `${hrs} soat`}</div>
          <div style={{position: 'absolute', left: 50, right: 50, top: 620, height: 200, display: 'flex', alignItems: 'flex-end', gap: 16}}>
            {bars.map((h, i) => <div key={i} style={{flex: 1, height: 200 * h * lin(t, from + 0.3 + i * 0.08, from + 0.8 + i * 0.08), borderRadius: 12, background: i === 6 ? GRAD : '#D9D2E6'}} />)}
          </div>
          <div style={{position: 'absolute', left: 50, right: 50, top: 830, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 24, color: '#8A8199'}}>{['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d) => <span key={d} style={{flex: 1, textAlign: 'center'}}>{d}</span>)}</div>
        </AbsoluteFill>
      </Phone>
      <Abs x={540} y={1270} style={{transform: `translate(-50%,-50%) scale(${cta})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '20px 40px', borderRadius: 50, background: GRAD, boxShadow: '0 16px 40px rgba(214,41,118,0.35)'}}>
          <svg width={52} height={52} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinejoin="round"><path d="M6 8 h36 v26 h-22 l-10 8 v-8 h-4z" /></svg>
          <Label size={48} color="#fff">Izohda yozing!</Label>
        </div>
      </Abs>
    </>
  );
};

/* ================================================================== captions */
const chunk = (words: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  words.forEach((w) => {
    const len = [...cur, w].map((x) => x.w).join(' ').length;
    if (cur.length && len > 20) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?:,]$/.test(w.w)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
};
const Captions: React.FC<{t: number; words: Word[]}> = ({t, words}) => {
  const pop = usePop();
  const chunks = React.useMemo(() => chunk(words), [words]);
  let ci = -1; chunks.forEach((c, i) => { if (t >= c[0].s - 0.04) ci = i; });
  if (ci < 0) return null;
  const c = chunks[ci];
  const endT = ci + 1 < chunks.length ? chunks[ci + 1][0].s - 0.04 : c[c.length - 1].e + 0.5;
  if (t > endT) return null;
  const k = pop(c[0].s - 0.04, 13, 260);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1455, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px', transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2)}}>
      {c.map((w, i) => {
        const on = t >= w.s - 0.04 && (i + 1 >= c.length || t < c[i + 1].s - 0.04);
        const said = t >= w.s - 0.04;
        return (
          <span key={i} style={{fontFamily: F, fontWeight: 800, fontSize: 76, letterSpacing: -1, lineHeight: 1.15, padding: '0 14px', borderRadius: 18, color: on ? '#fff' : said ? INK : 'rgba(27,21,48,0.35)', background: on ? `linear-gradient(90deg, ${ORANGE}, ${PINK})` : 'transparent', boxShadow: on ? '0 8px 20px rgba(214,41,118,0.3)' : 'none', transform: on ? 'rotate(-2deg) scale(1.04)' : 'none'}}>{w.w}</span>
        );
      })}
    </div>
  );
};

/* ================================================================== root */
export const InstaReel: React.FC<InstaProps> = ({words, handle, end}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const T = React.useCallback((w: string, n = 1) => { let k = 0; for (const x of words) if (norm(x.w) === w) { k++; if (k === n) return x.s; } throw new Error('word ' + w); }, [words]);
  const cuts: Array<[number, React.FC<SP>]> = [[0, SceneA], [T('oh'), SceneB], [T('unda'), SceneC], [T('lekin'), SceneD], [T('shunda'), SceneE], [T('atigi'), SceneF], [T('facebook'), SceneG], [T('va'), SceneH], [T('siz-chi'), SceneI]];
  let si = 0; cuts.forEach(([at], i) => { if (t >= at - 0.08) si = i; });
  const [from, Scene] = cuts[si];
  const to = si + 1 < cuts.length ? cuts[si + 1][0] : end;
  const enter = interpolate(t, [from - 0.08, from + 0.22], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const blob = (cx: number, cy: number, r: number, c: string, ph: number) => <div style={{position: 'absolute', left: cx + Math.sin(t * 0.5 + ph) * 60 - r, top: cy + Math.cos(t * 0.4 + ph) * 60 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, filter: 'blur(90px)', opacity: 0.35}} />;
  return (
    <Ctx.Provider value={{t, fps}}>
      <AbsoluteFill style={{background: '#FFF5EA', overflow: 'hidden'}}>
        {blob(120, 260, 300, YEL, 0)}{blob(980, 700, 320, PINK, 2)}{blob(150, 1500, 340, PURP, 4)}{blob(960, 1750, 260, ORANGE, 1)}
        <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(27,21,48,0.10) 2px, transparent 2px)', backgroundSize: '36px 36px'}} />
        <AbsoluteFill style={{transform: `translateY(${(1 - enter) * 70}px) scale(${0.96 + 0.04 * enter})`, opacity: 0.2 + 0.8 * enter}}>
          <Scene t={t} T={T} from={from} to={to} />
        </AbsoluteFill>
        <Captions t={t} words={words} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px 10px 12px', borderRadius: 40, background: 'rgba(255,255,255,0.75)', boxShadow: '0 4px 14px rgba(0,0,0,0.06)'}}>
            <IGIcon size={44} style={{boxShadow: 'none'}} /><span style={{fontFamily: F, fontWeight: 800, fontSize: 30, color: INK}}>{handle}</span>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${(t / end) * 100}%`, background: GRAD}} />
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
