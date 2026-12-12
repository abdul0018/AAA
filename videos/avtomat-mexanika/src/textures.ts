import * as THREE from 'three';

// Deterministic PRNG so every frame/render is identical.
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const cache: Record<string, THREE.Texture> = {};
const mk = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  if (cache[key]) return cache[key];
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (rep) t.repeat.set(rep[0], rep[1]);
  cache[key] = t;
  return t;
};

// Brownish worn asphalt with patches and cracks (the reference road reads warm brown-grey).
export const asphaltTex = () =>
  mk('asphalt', 1024, 1024, (c) => {
    const r = rng(7);
    c.fillStyle = '#4f463f';
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26; i++) {
      const g = c.createRadialGradient(r() * 1024, r() * 1024, 0, r() * 1024, r() * 1024, 80 + r() * 260);
      const d = r() > 0.5 ? 'rgba(40,34,30,0.14)' : 'rgba(110,100,92,0.1)';
      g.addColorStop(0, d);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 1024);
    }
    const img = c.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (r() - 0.5) * 34;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    c.putImageData(img, 0, 0);
    c.strokeStyle = 'rgba(28,24,22,0.6)';
    for (let k = 0; k < 12; k++) {
      c.lineWidth = 0.8 + r() * 1.2;
      c.beginPath();
      let x = r() * 1024,
        y = r() * 1024;
      c.moveTo(x, y);
      for (let j = 0; j < 14; j++) {
        x += (r() - 0.5) * 70;
        y += (r() - 0.3) * 60;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  });

export const grassTex = () =>
  mk('grass', 512, 512, (c) => {
    const r = rng(11);
    c.fillStyle = '#7fa75a';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = r();
      c.fillStyle = v > 0.5 ? 'rgba(150,190,100,0.35)' : 'rgba(80,120,50,0.35)';
      c.fillRect(r() * 512, r() * 512, 2, 3);
    }
  });

export const paveTex = () =>
  mk('pave', 256, 256, (c) => {
    const r = rng(5);
    c.fillStyle = '#b9b6ae';
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(120,116,108,0.6)';
    for (let i = 0; i <= 256; i += 32) {
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(256, i);
      c.stroke();
    }
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = `rgba(${90 + r() * 60},${90 + r() * 60},${90 + r() * 60},0.2)`;
      c.fillRect(r() * 256, r() * 256, 2, 2);
    }
  });

// Soviet panel block facade: cream panels, dark windows, balconies. One tile = 4 floors x 6 windows.
export const facadeTex = (tone = 0) =>
  mk('facade' + tone, 512, 512, (c) => {
    const r = rng(21 + tone);
    const walls = ['#dcd2b4', '#e2d9c4', '#d6c9a8', '#cfc6b8'];
    c.fillStyle = walls[tone % walls.length];
    c.fillRect(0, 0, 512, 512);
    for (let f = 0; f < 4; f++) {
      c.fillStyle = 'rgba(0,0,0,0.06)';
      c.fillRect(0, f * 128 + 124, 512, 4);
      for (let w = 0; w < 6; w++) {
        const x = w * 85 + 18,
          y = f * 128 + 34;
        const shade = 50 + r() * 50;
        c.fillStyle = `rgb(${shade * 0.8},${shade * 0.9},${shade + 20})`;
        c.fillRect(x, y, 48, 62);
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.fillRect(x, y, 48, 10);
        c.strokeStyle = '#f2eee2';
        c.lineWidth = 3;
        c.strokeRect(x, y, 48, 62);
        c.beginPath();
        c.moveTo(x + 24, y);
        c.lineTo(x + 24, y + 62);
        c.stroke();
        if (w % 3 === 1) {
          c.fillStyle = 'rgba(180,170,150,0.9)';
          c.fillRect(x - 10, y + 50, 68, 26);
        }
      }
    }
  });

// Soft radial glow sprite (for light flares and particles).
export const glowTex = () =>
  mk('glow', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

export const plateTex = () =>
  mk('plate', 256, 64, (c) => {
    c.fillStyle = '#f4f4f0';
    c.fillRect(0, 0, 256, 64);
    c.strokeStyle = '#222';
    c.lineWidth = 4;
    c.strokeRect(2, 2, 252, 60);
    c.fillStyle = '#222';
    c.font = 'bold 40px Inter, sans-serif';
    c.textBaseline = 'middle';
    c.fillText('01 A 777 AA', 22, 34);
  });

export const leafTex = () =>
  mk('leaf', 512, 512, (c) => {
    const r = rng(17);
    c.fillStyle = '#3b5530';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 14000; i++) {
      const v = r();
      c.fillStyle = v > 0.6 ? 'rgba(120,150,80,0.55)' : v > 0.3 ? 'rgba(20,35,18,0.6)' : 'rgba(70,95,50,0.5)';
      const s = 2 + r() * 5;
      c.beginPath();
      c.ellipse(r() * 512, r() * 512, s, s * 0.6, r() * 3, 0, 7);
      c.fill();
    }
  }, [3, 6]);
