/* "IELTS 8.0: 3 ta sir" — the same voiceover, new visuals in the bright kinetic motion-graphics style
   (cream board, gradient blobs, phone/laptop mockups, karaoke captions). No channel handle. */
import React from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const faces: Array<[string, string]> = [['fonts/Manrope-latin.woff2', 'U+0000-00FF,U+2000-206F,U+2212'], ['fonts/Manrope-latin-ext.woff2', 'U+0100-02FF,U+1E00-1EFF,U+20A0-20C0']];
  Promise.all(faces.map(([f, r]) => { const ff = new FontFace('Manrope', `url(${staticFile(f)}) format('woff2')`, {weight: '200 800', unicodeRange: r}); document.fonts.add(ff); return ff.load(); }))
    .catch((e) => console.warn(e)).finally(() => continueRender(h));
}
const F = 'Manrope, Arial, sans-serif';
const INK = '#1B1530', MUTE = '#6C6480', RED = '#E5243B', GREEN = '#21A65A';
const PINK = '#D62976', ORANGE = '#FA7E1E', YEL = '#FEDA75', PURP = '#962FBF', BLUE = '#4F5BD5';
const GRAD = `linear-gradient(45deg, ${YEL} 0%, ${ORANGE} 28%, ${PINK} 58%, ${PURP} 82%, ${BLUE} 100%)`;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number, a: number, b: number, f = 0, to = 1, e: (x: number) => number = Easing.inOut(Easing.cubic)) => interpolate(t, [a, Math.max(a + 0.001, b)], [f, to], {...cl, easing: e});

export type Word = {w: string; d: string; s: number; e: number};
export type IeltsProps = {words: Word[]; end: number};

/* ================================================================== parts */
const Ctx = React.createContext({t: 0, fps: 30});
const usePop = () => {
  const {t, fps} = React.useContext(Ctx);
  return (at: number, damping = 11, stiffness = 170) => (t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping, stiffness, mass: 0.8}}));
};
const Abs: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', ...style}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 44, color = INK, style}) => (
  <div style={{fontFamily: F, fontWeight: 800, fontSize: size, color, letterSpacing: -0.5, whiteSpace: 'nowrap', textAlign: 'center', ...style}}>{children}</div>
);
const GradText: React.FC<{children: React.ReactNode; size: number; style?: React.CSSProperties}> = ({children, size, style}) => (
  <span style={{fontFamily: F, fontWeight: 800, fontSize: size, letterSpacing: -2, lineHeight: 1, background: `linear-gradient(90deg, ${ORANGE}, ${PINK} 55%, ${PURP})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', whiteSpace: 'nowrap', ...style}}>{children}</span>
);
const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number}> = ({children, bg = INK, color = '#fff', size = 40}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, padding: `${size * 0.32}px ${size * 0.8}px`, borderRadius: size, background: bg, fontFamily: F, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(40,20,60,0.14)'}}>{children}</div>
);
const Card: React.FC<{children: React.ReactNode; w?: number; style?: React.CSSProperties}> = ({children, w, style}) => (
  <div style={{width: w, borderRadius: 36, background: '#fff', boxShadow: '0 24px 60px rgba(40,20,60,0.15)', ...style}}>{children}</div>
);
const Person: React.FC<{size: number; c: string}> = ({size, c}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 40 46"><circle cx="20" cy="12" r="9" fill={c} /><path d="M3 46 C3 30 10 24 20 24 C30 24 37 30 37 46Z" fill={c} /></svg>
);
const Cross: React.FC<{k: number; w: number; h: number}> = ({k, w, h}) => (
  <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <line x1={w * 0.08} y1={h * 0.5 + h * 0.08} x2={w * 0.92} y2={h * 0.5 - h * 0.08} stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray={w * 1.1} strokeDashoffset={w * 1.1 * (1 - Math.min(1, k))} />
  </svg>
);
const Check: React.FC<{size: number; c?: string}> = ({size, c = GREEN}) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill={c} /><path d="M11 20.5 l6 6 12-13" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const XMark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill={RED} /><path d="M13 13 L27 27 M27 13 L13 27" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" /></svg>
);
const AIChip: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    {[14, 24, 34, 44].map((p) => <g key={p} stroke={INK} strokeWidth="3" strokeLinecap="round"><line x1={p} y1="2" x2={p} y2="10" /><line x1={p} y1="50" x2={p} y2="58" /><line x1="2" y1={p} x2="10" y2={p} /><line x1="50" y1={p} x2="58" y2={p} /></g>)}
    <rect x="9" y="9" width="42" height="42" rx="9" fill={INK} /><rect x="15" y="15" width="30" height="30" rx="5" fill="url(#aig)" />
    <defs><linearGradient id="aig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={ORANGE} /><stop offset="0.5" stopColor={PINK} /><stop offset="1" stopColor={PURP} /></linearGradient></defs>
    <text x="30" y="36.5" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="17" fill="#fff">AI</text>
  </svg>
);
const Phone: React.FC<{children: React.ReactNode; x?: number; y?: number; s?: number}> = ({children, x = 540, y = 905, s = 1}) => (
  <div style={{position: 'absolute', left: x - 250, top: y - 490, width: 500, height: 980, transform: `scale(${s})`, borderRadius: 74, background: '#16121F', boxShadow: '0 40px 80px rgba(40,20,60,0.28), inset 0 0 0 3px #3A3347'}}>
    <div style={{position: 'absolute', left: 18, top: 18, width: 464, height: 944, borderRadius: 58, overflow: 'hidden', background: '#F6F4F8'}}>
      {children}
      <div style={{position: 'absolute', left: 172, top: 14, width: 120, height: 34, borderRadius: 17, background: '#16121F'}} />
    </div>
  </div>
);
const Laptop: React.FC<{children: React.ReactNode; y?: number; s?: number}> = ({children, y = 860, s = 1}) => (
  <div style={{position: 'absolute', left: 540 - 420, top: y - 290, width: 840, height: 580, transform: `scale(${s})`}}>
    <div style={{position: 'absolute', left: 40, top: 0, width: 760, height: 500, borderRadius: 30, background: '#16121F', boxShadow: '0 30px 70px rgba(40,20,60,0.25)'}}>
      <div style={{position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, borderRadius: 16, overflow: 'hidden', background: '#fff'}}>{children}</div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 500, width: 840, height: 34, borderRadius: '6px 6px 30px 30px', background: '#C9C3D3'}} />
    <div style={{position: 'absolute', left: 350, top: 500, width: 140, height: 12, borderRadius: '0 0 10px 10px', background: '#A9A2B6'}} />
  </div>
);
const SirTag: React.FC<{n: number; title: string; k: number}> = ({n, title, k}) => (
  <Abs x={540} y={250} style={{transform: `translate(-50%,-50%) scale(${k})`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap'}}>
      <div style={{padding: '12px 26px', borderRadius: 26, background: GRAD, whiteSpace: 'nowrap', fontFamily: F, fontWeight: 800, fontSize: 40, color: '#fff'}}>{n}-SIR</div>
      <Label size={86}>{title}</Label>
    </div>
  </Abs>
);

/* ================================================================== scenes */
type SP = {t: number; I: (i: number) => number; from: number};

// 0: "IELTS 8.0 aslida unchalik qiyin emas."  the real certificate photo as the hook (personal data blurred)
const S0: React.FC<SP> = ({t, I}) => {
  const pop = usePop();
  const push = lin(t, 0, I(7), 1.0, 1.1, Easing.inOut(Easing.sin));
  const st = pop(I(1) - 0.05, 8, 230), ok = pop(I(5) + 0.1, 9, 220);
  return (
    <>
      <AbsoluteFill style={{transform: `scale(${1.2 + 0.05 * push})`}}>
        <Img src={staticFile('img/cert.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(0.8)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(27,21,48,0.15), rgba(27,21,48,0.0) 40%, rgba(255,245,234,0.85) 78%)'}} />
      <Abs x={540} y={790} style={{transform: `translate(-50%,-50%) scale(${(0.9 + 0.1 * pop(0, 14, 120)) * push}) rotate(-2.5deg)`}}>
        <div style={{width: 860, height: 1146, borderRadius: 30, overflow: 'hidden', border: '10px solid #fff', boxShadow: '0 40px 90px rgba(0,0,0,0.4)'}}>
          <Img src={staticFile('img/cert.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </Abs>
      <Abs x={830} y={330} style={{transform: `translate(-50%,-50%) scale(${st > 0 ? 1.8 - 0.8 * st : 0}) rotate(10deg)`, opacity: Math.min(1, st * 1.5)}}>
        <div style={{padding: '18px 36px', borderRadius: 40, background: GRAD, boxShadow: '0 20px 50px rgba(214,41,118,0.45)', textAlign: 'center'}}>
          <Label size={34} color="#fff">IELTS</Label><Label size={120} color="#fff" style={{lineHeight: 1, letterSpacing: -4}}>8.0</Label>
        </div>
      </Abs>
      <Abs x={540} y={1320} style={{transform: `translate(-50%,-50%) scale(${ok}) rotate(-3deg)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '18px 40px', borderRadius: 44, background: GREEN, boxShadow: '0 16px 40px rgba(33,166,90,0.4)'}}>
          <svg width={56} height={56} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff" /><path d="M11 20.5 l6 6 12-13" stroke={GREEN} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg><Label size={54} color="#fff">qiyin emas</Label>
        </div>
      </Abs>
    </>
  );
};

// 1: "Hozir ballingizni osongina bir-ikki ballga ko'taradigan uchta sirni aytaman."
const S1: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const bars: Array<[string, number, number]> = [['6.5', 0.55, from + 0.1], ['7.0', 0.68, from + 0.3], ['7.5', 0.82, I(10)], ['8.0', 1, I(10) + 0.25]];
  return (
    <>
      <div style={{position: 'absolute', left: 170, top: 300, width: 740, height: 520, display: 'flex', alignItems: 'flex-end', gap: 40}}>
        {bars.map(([lab, h, at], i) => {
          const k = pop(at, 13, 150);
          return (
            <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
              <Label size={44} style={{opacity: Math.min(1, k * 2), marginBottom: 10}}>{lab}</Label>
              <div style={{width: '100%', height: 420 * h * k, borderRadius: 22, background: i >= 2 ? GRAD : '#D9D2E6'}} />
            </div>
          );
        })}
      </div>
      <Abs x={300} y={330} style={{transform: `translate(-50%,-50%) scale(${pop(I(10), 8, 240)}) rotate(-6deg)`}}><Chip bg={GREEN} size={56}>+1–2 ball</Chip></Abs>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', gap: 34}}>
        {[1, 2, 3].map((n) => {
          const k = pop(I(13) + (n - 1) * 0.16, 10, 190);
          return (
            <div key={n} style={{width: 260, height: 300, borderRadius: 40, background: INK, transform: `scale(${k}) rotate(${(n - 2) * 5}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: '0 20px 40px rgba(27,21,48,0.25)'}}>
              <svg width={90} height={100} viewBox="0 0 36 40"><path d="M9 18 V12 a9 9 0 0 1 18 0 V18" stroke="#fff" strokeWidth="4" fill="none" /><rect x="4" y="18" width="28" height="20" rx="5" fill="url(#lk)" /><defs><linearGradient id="lk" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={ORANGE} /><stop offset="1" stopColor={PINK} /></linearGradient></defs></svg>
              <Label size={54} color="#fff">{n}-SIR</Label>
            </div>
          );
        })}
      </div>
    </>
  );
};

// 2: "Birinchi sir: Readingdagi True, False, Not Given savollarida always, only, never kabi qat'iy so'zlarni ko'rsangiz,"
const S2: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const words: Array<[string, number, number, number, number]> = [['ALWAYS', I(24), 230, 1060, -6], ['ONLY', I(25), 540, 1150, 4], ['NEVER', I(26), 850, 1060, -3]];
  const hl = (at: number) => lin(t, at, at + 0.35);
  return (
    <>
      <SirTag n={1} title="READING" k={pop(from - 0.05, 12, 200)} />
      <Abs x={540} y={640} style={{transform: `translate(-50%,-50%) translateY(${(1 - pop(I(18) - 0.2, 14, 140)) * 600}px)`}}>
        <Card w={880} style={{padding: '40px 46px'}}>
          <Label size={30} color={MUTE} style={{textAlign: 'left'}}>Statement 4</Label>
          <div style={{fontFamily: F, fontWeight: 700, fontSize: 42, color: INK, lineHeight: 1.35, marginTop: 14, marginBottom: 34}}>
            Children{' '}
            <span style={{background: `linear-gradient(transparent 55%, ${YEL} 55%)`, backgroundSize: `${hl(I(24)) * 100}% 100%`, backgroundRepeat: 'no-repeat', fontWeight: 800}}>always</span> learn faster when they{' '}
            <span style={{background: `linear-gradient(transparent 55%, ${YEL} 55%)`, backgroundSize: `${hl(I(25)) * 100}% 100%`, backgroundRepeat: 'no-repeat', fontWeight: 800}}>only</span> study at home.
          </div>
          <div style={{display: 'flex', gap: 18}}>
            {[['TRUE', I(19)], ['FALSE', I(20)], ['NOT GIVEN', I(21)]].map(([lab, at]) => {
              const k = pop(at as number, 9, 230);
              return <div key={lab as string} style={{flex: lab === 'NOT GIVEN' ? 1.5 : 1, padding: '20px 0', borderRadius: 24, border: `4px solid ${INK}`, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 36, color: INK, transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 2), background: '#fff'}}>{lab}</div>;
            })}
          </div>
        </Card>
      </Abs>
      {words.map(([w, at, x, y, r]) => {
        const k = pop(at, 8, 240);
        return <Abs key={w} x={x} y={y} style={{transform: `translate(-50%,-50%) scale(${k > 0 ? 1.8 - 0.8 * k : 0}) rotate(${r}deg)`, opacity: Math.min(1, k * 1.5)}}><Chip bg={RED} size={58}>{w}</Chip></Abs>;
      })}
      <Abs x={540} y={1290} style={{opacity: lin(t, I(28), I(28) + 0.3)}}><Label size={44} color={MUTE}>qat'iy so'zlar</Label></Abs>
    </>
  );
};

// 3: "bilingki, 95 foiz holatda javob true bo'lmaydi."
const S3: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const n = Math.round(lin(t, I(32) - 0.1, I(34) + 0.2, 0, 95, Easing.out(Easing.cubic)));
  const x = lin(t, I(38), I(38) + 0.35);
  return (
    <>
      <Abs x={540} y={260} style={{opacity: lin(t, from, from + 0.25)}}><Chip bg="#fff" color={MUTE} size={40}>Bilingki:</Chip></Abs>
      <Abs x={540} y={560} style={{transform: `translate(-50%,-50%) scale(${t > I(32) - 0.1 ? 1 : 0})`}}>
        <div style={{display: 'flex', alignItems: 'baseline'}}><GradText size={300}>{n}</GradText><GradText size={190}>%</GradText></div>
      </Abs>
      <Abs x={540} y={960} style={{transform: `translate(-50%,-50%) scale(${pop(I(37) - 0.1, 10, 200)}) rotate(-3deg)`}}>
        <div style={{position: 'relative', padding: '34px 90px', borderRadius: 34, border: `7px solid ${INK}`, background: '#fff', fontFamily: F, fontWeight: 800, fontSize: 120, color: INK}}>
          TRUE
          <div style={{position: 'absolute', inset: 0}}><Cross k={x} w={540} h={210} /></div>
        </div>
      </Abs>
      <Abs x={540} y={1210} style={{transform: `translate(-50%,-50%) scale(${pop(I(38) + 0.2, 10, 200)})`}}><Chip bg={RED} size={46}>javob TRUE emas</Chip></Abs>
    </>
  );
};

// 4: "Ikkinchi sir: Listeningda raqam yoki ism so'ralgan joylarda ehtiyot bo'ling."
const S4: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const k = pop(I(41) - 0.2, 11, 170);
  const warn = pop(I(47) - 0.05, 8, 240);
  return (
    <>
      <SirTag n={2} title="LISTENING" k={pop(from - 0.05, 12, 200)} />
      <Abs x={540} y={640} style={{transform: `translate(-50%,-50%) scale(${k})`}}>
        <svg width={360} height={330} viewBox="0 0 120 110">
          <path d="M18 70 V56 a42 42 0 0 1 84 0 V70" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />
          <rect x="8" y="62" width="26" height="42" rx="11" fill="url(#hp)" /><rect x="86" y="62" width="26" height="42" rx="11" fill="url(#hp)" />
          <defs><linearGradient id="hp" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={ORANGE} /><stop offset="1" stopColor={PURP} /></linearGradient></defs>
        </svg>
      </Abs>
      {[0, 1, 2].map((i) => {
        const ph = ((t - from) * 1.4 + i / 3) % 1;
        return <div key={i} style={{position: 'absolute', left: 540 - 200 - ph * 160, top: 640 - 200 - ph * 160, width: 400 + ph * 320, height: 400 + ph * 320, borderRadius: '50%', border: `5px solid ${PINK}`, opacity: (1 - ph) * 0.35 * k}} />;
      })}
      <Abs x={300} y={1020} style={{transform: `translate(-50%,-50%) scale(${pop(I(42), 9, 220)}) rotate(-5deg)`}}>
        <Card style={{padding: '24px 34px'}}><Label size={28} color={MUTE} style={{textAlign: 'left'}}>Phone number:</Label><Label size={56} style={{textAlign: 'left', letterSpacing: 2}}>0 7 _ _ _ _</Label></Card>
      </Abs>
      <Abs x={790} y={1060} style={{transform: `translate(-50%,-50%) scale(${pop(I(44), 9, 220)}) rotate(5deg)`}}>
        <Card style={{padding: '24px 34px'}}><Label size={28} color={MUTE} style={{textAlign: 'left'}}>Name:</Label><Label size={56} style={{textAlign: 'left'}}>_ _ _ _ _</Label></Card>
      </Abs>
      <Abs x={540} y={1280} style={{transform: `translate(-50%,-50%) scale(${warn})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 34px', borderRadius: 40, background: YEL, fontFamily: F, fontWeight: 800, fontSize: 46, color: INK}}>
          <svg width={54} height={50} viewBox="0 0 40 36"><path d="M20 2 L38 34 H2Z" fill={INK} /><rect x="18" y="12" width="4" height="12" rx="2" fill={YEL} /><circle cx="20" cy="29" r="2.4" fill={YEL} /></svg>
          Ehtiyot bo'ling!
        </div>
      </Abs>
    </>
  );
};

// 5: speaker changes his mind: "Oh, sorry" / "Wait, actually" -> the second option is right
const S5: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const b1 = pop(from + 0.15, 10, 200), b2 = pop(I(52) - 0.05, 9, 220), b3 = pop(I(55) - 0.05, 9, 220);
  const verdict = I(61);
  return (
    <>
      <Abs x={540} y={250}><Label size={52}>Gapirayotgan odam:</Label></Abs>
      <div style={{position: 'absolute', left: 90, top: 520, width: 230, height: 300, borderRadius: 120, background: '#EDE6F7', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', transform: `scale(${pop(from - 0.05, 12, 160)})`}}><Person size={210} c="#5B4E7A" /></div>
      {[[b1, 420, 'The number is 15.', '#fff', INK], [b2, 620, 'Oh, sorry…', YEL, INK], [b3, 820, 'Wait, actually… 50!', INK, '#fff']].map(([k, y, txt, bg, col], i) => (
        <div key={i} style={{position: 'absolute', left: 360, top: y as number, transform: `scale(${k as number})`, transformOrigin: '0% 50%', padding: '24px 34px', borderRadius: '34px 34px 34px 8px', background: bg as string, fontFamily: F, fontWeight: 800, fontSize: 46, color: col as string, boxShadow: '0 14px 30px rgba(40,20,60,0.14)', whiteSpace: 'nowrap'}}>{txt as string}</div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', gap: 60}}>
        {[['15', false], ['50', true]].map(([n, ok], i) => {
          const k = pop(I(60) + i * 0.2, 10, 190);
          const v = lin(t, verdict + (ok ? 0.45 : 0), verdict + (ok ? 0.75 : 0.3));
          return (
            <div key={i} style={{position: 'relative', width: 280, height: 260, borderRadius: 40, background: '#fff', border: `6px solid ${v > 0.5 ? (ok ? GREEN : RED) : '#E4E0EA'}`, transform: `scale(${k * (1 + (ok ? 0.08 * v : -0.08 * v))})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 36px rgba(40,20,60,0.12)'}}>
              <Label size={30} color={MUTE}>{i ? '2-variant' : '1-variant'}</Label>
              <Label size={120} color={v > 0.5 && !ok ? '#B9B2C6' : INK}>{n}</Label>
              <div style={{position: 'absolute', right: -24, top: -24, transform: `scale(${v})`}}>{ok ? <Check size={84} /> : <XMark size={84} />}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// 6: "Uchinchi, eng zo'r sir: Speaking mashq qilish uchun men ustoz qidirmayman."
const S6: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const no = lin(t, I(75), I(75) + 0.35);
  return (
    <>
      <SirTag n={3} title="SPEAKING" k={pop(from - 0.05, 12, 200)} />
      <Abs x={540} y={390} style={{transform: `translate(-50%,-50%) scale(${pop(I(66), 9, 230)})`}}><Chip bg={GRAD} size={44}>★ eng zo'r sir</Chip></Abs>
      <Abs x={300} y={820} style={{transform: `translate(-50%,-50%) scale(${pop(I(69) - 0.1, 10, 180)})`}}>
        <svg width={260} height={420} viewBox="0 0 60 96">
          <rect x="16" y="2" width="28" height="48" rx="14" fill="url(#mc)" /><defs><linearGradient id="mc" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={ORANGE} /><stop offset="1" stopColor={PURP} /></linearGradient></defs>
          {[14, 22, 30, 38].map((y) => <line key={y} x1="22" y1={y} x2="38" y2={y} stroke="#fff" strokeWidth="2" opacity=".5" />)}
          <path d="M8 34 v4 a22 22 0 0 0 44 0 v-4" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" /><line x1="30" y1="60" x2="30" y2="82" stroke={INK} strokeWidth="5" /><rect x="14" y="82" width="32" height="7" rx="3.5" fill={INK} />
        </svg>
      </Abs>
      <Abs x={770} y={820} style={{transform: `translate(-50%,-50%) scale(${pop(I(74) - 0.1, 10, 200)})`}}>
        <div style={{position: 'relative', width: 320, height: 400, borderRadius: 44, background: '#fff', boxShadow: '0 20px 50px rgba(40,20,60,0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', opacity: 1 - 0.35 * no}}>
          <Label size={40} style={{position: 'absolute', top: 30}}>Ustoz</Label>
          <Person size={230} c="#8A8199" />
        </div>
        <div style={{position: 'absolute', left: 0, top: 0}}><Cross k={no} w={320} h={400} /></div>
        <div style={{position: 'absolute', right: -30, top: -30, transform: `scale(${no})`}}><XMark size={100} /></div>
      </Abs>
      <Abs x={540} y={1250} style={{transform: `translate(-50%,-50%) scale(${pop(I(75) + 0.15, 10, 200)})`}}><Chip bg={INK} size={46}>ustoz shart emas</Chip></Abs>
    </>
  );
};

// 7: "Shunchaki goprep.gg saytiga kirib, Mock test ishlayman."
const S7: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const typed = 'goprep.gg'.slice(0, Math.round(lin(t, I(77) - 0.15, I(77) + 0.5, 0, 9, Easing.linear)));
  const click = I(81) - 0.15;
  const press = 1 - 0.07 * Math.max(0, 1 - Math.abs(t - click - 0.06) * 9);
  return (
    <>
      <Abs x={540} y={260}><Chip bg="#fff" color={MUTE} size={40}>Shunchaki:</Chip></Abs>
      <Laptop y={760} s={pop(from - 0.05, 13, 150)}>
        <div style={{height: 60, background: '#EFEBF4', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px'}}>
          {[RED, YEL, GREEN].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{marginLeft: 16, flex: 1, height: 38, borderRadius: 19, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: F, fontWeight: 700, fontSize: 26, color: INK}}>{typed}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0}}>|</span></div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 50, opacity: lin(t, I(78), I(79))}}>
          <GradText size={96}>goprep.gg</GradText>
          <Label size={30} color={MUTE} style={{marginTop: 14}}>Speaking · Writing · Mock test</Label>
          <div style={{marginTop: 40, padding: '20px 60px', borderRadius: 40, background: t > click ? GREEN : INK, transform: `scale(${press})`, fontFamily: F, fontWeight: 800, fontSize: 36, color: '#fff'}}>{t > click ? 'Mock test ▶' : 'Mock test boshlash'}</div>
        </div>
      </Laptop>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1120, display: 'flex', justifyContent: 'center', gap: 26}}>
        {[1, 2, 3].map((n) => {
          const k = pop(I(82) + n * 0.12, 10, 190);
          return <div key={n} style={{width: 250, padding: '26px 0', borderRadius: 30, background: '#fff', textAlign: 'center', transform: `scale(${k}) rotate(${(n - 2) * 6}deg) translateY(${Math.abs(n - 2) * 14}px)`, boxShadow: '0 16px 34px rgba(40,20,60,0.14)'}}><Label size={30} color={MUTE}>MOCK TEST</Label><GradText size={80}>{n}</GradText></div>;
        })}
      </div>
    </>
  );
};

// 8: "Ko'pchilik insho va Speakingni AI tekshiruviga ishonmaydi."
const S8: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  return (
    <>
      <Abs x={540} y={260}><Label size={52}>Ko'pchilik <span style={{color: RED}}>ishonmaydi</span></Label></Abs>
      <Abs x={330} y={560} style={{transform: `translate(-50%,-50%) scale(${pop(I(85) - 0.1, 10, 200)}) rotate(-5deg)`}}><Chip bg="#fff" color={INK} size={46}>Insho ✎</Chip></Abs>
      <Abs x={750} y={560} style={{transform: `translate(-50%,-50%) scale(${pop(I(87) - 0.1, 10, 200)}) rotate(5deg)`}}><Chip bg="#fff" color={INK} size={46}>Speaking</Chip></Abs>
      <Abs x={540} y={760} style={{transform: `translate(-50%,-50%) scale(${pop(I(88) - 0.1, 9, 220)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}><AIChip size={200} /><GradText size={200}>?</GradText></div>
      </Abs>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', gap: 18}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const k = pop(from + 0.1 + i * 0.08, 11, 180);
          const q = pop(I(90) + i * 0.07, 9, 230);
          return (
            <div key={i} style={{position: 'relative', transform: `scale(${k})`}}>
              <div style={{width: 160, height: 220, borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 10px 24px rgba(40,20,60,0.1)'}}><Person size={140} c={['#8A8199', '#6C6480', '#A39BB2', '#5B4E7A', '#8A8199'][i]} /></div>
              <div style={{position: 'absolute', left: 50, top: -60, transform: `scale(${q})`, width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontFamily: F, fontWeight: 800, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>?</div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// 9: "Lekin bu saytdagi AI rasmiy IELTS talablari asosida baholaydi."
const S9: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const rows = ['Fluency & Coherence', 'Lexical Resource', 'Grammatical Range', 'Pronunciation'];
  return (
    <>
      <Abs x={540} y={260} style={{transform: `translate(-50%,-50%) scale(${pop(from - 0.05, 12, 200)})`}}><Chip bg={INK} size={44}>Lekin:</Chip></Abs>
      <Abs x={540} y={470} style={{transform: `translate(-50%,-50%) scale(${pop(I(94) - 0.1, 10, 200)})`}}><AIChip size={190} /></Abs>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1="540" y1="570" x2="540" y2={570 + 110 * lin(t, I(95) - 0.1, I(95) + 0.3)} stroke={PINK} strokeWidth="8" strokeDasharray="14 12" />
      </svg>
      <Abs x={540} y={980} style={{transform: `translate(-50%,-50%) translateY(${(1 - pop(I(95) - 0.1, 13, 150)) * 700}px)`}}>
        <Card w={860} style={{padding: '38px 44px'}}>
          <Label size={48} style={{textAlign: 'left'}}>IELTS Band Descriptors</Label>
          <Label size={26} color={MUTE} style={{textAlign: 'left', marginBottom: 20}}>rasmiy baholash mezonlari</Label>
          {rows.map((r, i) => {
            const at = I(97) + i * 0.22;
            const k = pop(at, 9, 230);
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 0', borderTop: '3px solid #EEEAF3'}}>
                <span style={{fontFamily: F, fontWeight: 700, fontSize: 38, color: INK}}>{r}</span>
                <div style={{transform: `scale(${k})`}}><Check size={56} /></div>
              </div>
            );
          })}
        </Card>
      </Abs>
    </>
  );
};

// 10: "U sizni maqtab qo'ymaydi,"
const S10: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const x = lin(t, I(103), I(103) + 0.3);
  return (
    <>
      <Abs x={540} y={260}><Label size={60}>Maqtab <span style={{color: RED}}>qo'ymaydi</span></Label></Abs>
      <Abs x={540} y={820} style={{transform: `translate(-50%,-50%) scale(${pop(from - 0.05, 10, 190)}) rotate(-4deg)`}}>
        <div style={{position: 'relative', padding: '50px 70px', borderRadius: '60px 60px 60px 14px', background: YEL, boxShadow: '0 24px 50px rgba(40,20,60,0.15)', opacity: 1 - 0.4 * x}}>
          <Label size={84}>Zo'r! Barakalla!</Label>
          <Label size={64} color={ORANGE}>★★★★★ 9.0</Label>
          <div style={{position: 'absolute', left: 0, top: 0}}><Cross k={x} w={720} h={320} /></div>
        </div>
      </Abs>
    </>
  );
};

// 11: "balki aniq ball beradi va har bir xatoingizni tushuntirib beradi."
const S11: React.FC<SP> = ({t, I, from}) => {
  const pop = usePop();
  const score = pop(I(106) - 0.1, 9, 220);
  const errs: Array<[string, string, number]> = [['thinks', 'think', I(109)], ['do', 'make', I(111)], ['In my opinion this', 'In my opinion, this', I(112)]];
  const mark = (i: number) => lin(t, errs[i][2], errs[i][2] + 0.3);
  const Err: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => (
    <span style={{position: 'relative', textDecoration: 'underline wavy', textDecorationColor: mark(i) > 0 ? RED : 'transparent', textDecorationThickness: 3, textUnderlineOffset: 8, background: mark(i) > 0 ? `rgba(229,36,59,${0.12 * mark(i)})` : 'transparent', borderRadius: 6}}>{children}</span>
  );
  return (
    <>
      <Abs x={540} y={300} style={{transform: `translate(-50%,-50%) scale(${score})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 44px', borderRadius: 50, background: '#fff', boxShadow: '0 20px 50px rgba(40,20,60,0.15)'}}>
          <Label size={40} color={MUTE}>Writing Task 2</Label><div style={{padding: '8px 30px', borderRadius: 30, background: GRAD}}><Label size={72} color="#fff">6.5</Label></div>
        </div>
      </Abs>
      <Abs x={540} y={860} style={{transform: `translate(-50%,-50%) translateY(${(1 - pop(from - 0.05, 13, 150)) * 700}px)`}}>
        <Card w={900} style={{padding: '40px 46px'}}>
          <Label size={28} color={MUTE} style={{textAlign: 'left', marginBottom: 14}}>Sizning inshoingiz</Label>
          <div style={{fontFamily: F, fontWeight: 600, fontSize: 40, color: INK, lineHeight: 1.6}}>
            Nowadays, many people <Err i={0}>thinks</Err> that technology <Err i={1}>do</Err> our life better. <Err i={2}>In my opinion this</Err> is true in some extent.
          </div>
        </Card>
      </Abs>
      <div style={{position: 'absolute', left: 90, top: 1130, display: 'flex', flexDirection: 'column', gap: 16}}>
        {errs.map(([a, b, at], i) => {
          const k = pop(at + 0.15, 11, 200);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, transform: `translateX(${(1 - k) * -140}px)`, opacity: Math.min(1, k * 1.5)}}>
              <XMark size={44} /><span style={{fontFamily: F, fontWeight: 800, fontSize: 34, color: RED, textDecoration: 'line-through'}}>{a}</span>
              <span style={{fontFamily: F, fontWeight: 800, fontSize: 34, color: MUTE}}>→</span>
              <span style={{fontFamily: F, fontWeight: 800, fontSize: 34, color: GREEN}}>{b}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

/* ================================================================== captions */
const chunk = (words: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  words.forEach((w) => {
    if (!w.d) return;
    const len = [...cur, w].map((x) => x.d).join(' ').length;
    if (cur.length && len > 20) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?:,"]$/.test(w.d)) { out.push(cur); cur = []; }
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
  const endT = ci + 1 < chunks.length ? chunks[ci + 1][0].s - 0.04 : c[c.length - 1].e + 1.2;
  if (t > endT) return null;
  const k = pop(c[0].s - 0.04, 13, 260);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1455, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px', transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2)}}>
      {c.map((w, i) => {
        const on = t >= w.s - 0.04 && (i + 1 >= c.length || t < c[i + 1].s - 0.04);
        const said = t >= w.s - 0.04;
        return (
          <span key={i} style={{fontFamily: F, fontWeight: 800, fontSize: 76, letterSpacing: -1, lineHeight: 1.15, padding: '0 14px', borderRadius: 18, color: on ? '#fff' : said ? INK : 'rgba(27,21,48,0.35)', background: on ? `linear-gradient(90deg, ${ORANGE}, ${PINK})` : 'transparent', boxShadow: on ? '0 8px 20px rgba(214,41,118,0.3)' : 'none', transform: on ? 'rotate(-2deg) scale(1.04)' : 'none'}}>{w.d}</span>
        );
      })}
    </div>
  );
};

/* ================================================================== root */
export const IeltsReel: React.FC<IeltsProps> = ({words, end}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const I = React.useCallback((i: number) => words[i]?.s ?? 0, [words]);
  const cuts: Array<[number, React.FC<SP>]> = [[0, S0], [I(7), S1], [I(16), S2], [I(31), S3], [I(39), S4], [I(49), S5], [I(65), S6], [I(76), S7], [I(84), S8], [I(91), S9], [I(100), S10], [I(104), S11]];
  let si = 0; cuts.forEach(([at], i) => { if (t >= at - 0.08) si = i; });
  const [from, Scene] = cuts[si];
  const enter = interpolate(t, [from - 0.08, from + 0.22], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const blob = (cx: number, cy: number, r: number, c: string, ph: number) => <div style={{position: 'absolute', left: cx + Math.sin(t * 0.5 + ph) * 60 - r, top: cy + Math.cos(t * 0.4 + ph) * 60 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, filter: 'blur(90px)', opacity: 0.35}} />;
  return (
    <Ctx.Provider value={{t, fps}}>
      <AbsoluteFill style={{background: '#FFF5EA', overflow: 'hidden'}}>
        {blob(120, 260, 300, YEL, 0)}{blob(980, 700, 320, PINK, 2)}{blob(150, 1500, 340, PURP, 4)}{blob(960, 1750, 260, ORANGE, 1)}
        <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(27,21,48,0.10) 2px, transparent 2px)', backgroundSize: '36px 36px'}} />
        <AbsoluteFill style={{transform: `translateY(${(1 - enter) * 70}px) scale(${0.96 + 0.04 * enter})`, opacity: 0.2 + 0.8 * enter}}>
          <Scene t={t} I={I} from={from} />
        </AbsoluteFill>
        <Captions t={t} words={words} />
        <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${(t / end) * 100}%`, background: GRAD}} />
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
