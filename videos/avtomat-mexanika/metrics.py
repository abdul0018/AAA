# Per-shot colour/brightness comparison between reference and remake (sampled at 2 fps).
import subprocess, sys, numpy as np, json
def frames(path):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-vf','fps=2,scale=90:160','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(-1,160,90,3).astype(float)
R, M = frames(sys.argv[1]), frames(sys.argv[2])
n = min(len(R), len(M))
shots = [(0,7.3,'S1 red light rear'),(7.3,12.3,'S2 front stop'),(12.3,20.1,'S3 green go'),(20.1,32.3,'S4 torque conv'),(32.3,42.6,'S5 front drive'),(42.6,44.6,'S6 jam high'),(44.6,49.7,'S7 highway rear'),(49.7,55.2,'S8 side blocks'),(55.2,58,'S9 front 3/4'),(58,67.8,'S10 jam rear'),(67.8,73.3,'S11 clutch'),(73.3,77.5,'S12 front pair'),(77.5,85.2,'S13 CTA')]
def stats(a):
    l = a.mean(axis=3); mx = a.max(axis=3); mn = a.min(axis=3)
    sat = np.where(mx>0,(mx-mn)/np.maximum(mx,1),0)
    return l.mean(), sat.mean()
rows=[]
for a,b,name in shots:
    i0,i1 = int(a*2)+1, min(int(b*2)-1, n-1)
    r, m = R[i0:i1], M[i0:i1]
    lr, sr = stats(r); lm, sm = stats(m)
    # structural similarity proxy: correlation of downscaled luminance layouts
    cr = np.corrcoef(r.mean(axis=(0,3)).ravel(), m.mean(axis=(0,3)).ravel())[0,1]
    rows.append((name, lr, lm, sr, sm, cr))
    print(f"{name:20s} luma ref {lr:5.1f} / ours {lm:5.1f}   sat ref {sr:.2f} / ours {sm:.2f}   layout corr {cr:+.2f}")
print('mean layout corr', np.mean([r[-1] for r in rows]).round(2))
