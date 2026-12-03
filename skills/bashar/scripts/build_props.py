#!/usr/bin/env python3
"""bashar skill: words.json + scenes.json -> public/props.json.

scenes.json: [{"img": "img/01.jpg", "start": "Bir", "n": 1, "cam": "push", "wm": "tr"}, ...]
  start/n : the scene starts at the n-th occurrence of this word (punctuation ignored); the first scene starts at 0
  cam     : push | pull | pan-left | pan-right | rise | fall | drift (default: cycles through them)
  wm      : tr (top-right) | ml (middle-left) | none
Usage: python3 build_props.py words.json scenes.json --handle @autopodveska.uz --site autopodveska.uz \
         --highlight umr,hayot --voiceover vo.mp3 [--music music.wav --music-volume 0.06]
"""
import argparse, json, re
ap = argparse.ArgumentParser()
ap.add_argument('words'); ap.add_argument('scenes'); ap.add_argument('--out', default='public/props.json')
ap.add_argument('--handle', required=True); ap.add_argument('--site', required=True); ap.add_argument('--highlight', default='')
ap.add_argument('--voiceover'); ap.add_argument('--music'); ap.add_argument('--music-volume', type=float, default=0.06)
ap.add_argument('--tail', type=float, default=3.0, help='seconds after the last word (outro)')
a = ap.parse_args()
W = json.load(open(a.words)); S = json.load(open(a.scenes))
norm = lambda w: re.sub(r'[«»"“”.,!?:;()]', '', w.lower())
def T(word, n=1):
    k = 0
    for x in W:
        if norm(x['w']) == norm(word):
            k += 1
            if k == n: return x['s'] - 0.12
    raise SystemExit(f'word not found: {word} #{n}')
CAMS = {
    'push': ({'s': 1.04, 'x': 0.5, 'y': 0.5}, {'s': 1.18, 'x': 0.5, 'y': 0.47}),
    'pull': ({'s': 1.2, 'x': 0.5, 'y': 0.47}, {'s': 1.04, 'x': 0.5, 'y': 0.5}),
    'pan-left': ({'s': 1.18, 'x': 0.6, 'y': 0.5}, {'s': 1.18, 'x': 0.4, 'y': 0.5}),
    'pan-right': ({'s': 1.18, 'x': 0.4, 'y': 0.5}, {'s': 1.18, 'x': 0.6, 'y': 0.5}),
    'rise': ({'s': 1.16, 'x': 0.5, 'y': 0.62}, {'s': 1.16, 'x': 0.5, 'y': 0.4}),
    'fall': ({'s': 1.16, 'x': 0.5, 'y': 0.4}, {'s': 1.16, 'x': 0.5, 'y': 0.62}),
    'drift': ({'s': 1.1, 'x': 0.47, 'y': 0.5}, {'s': 1.14, 'x': 0.53, 'y': 0.49}),
}
order = ['push', 'pan-left', 'rise', 'drift', 'pull', 'pan-right']
end = round(W[-1]['e'] + a.tail, 2)
starts = [0.0] + [round(T(s['start'], s.get('n', 1)), 3) for s in S[1:]]
scenes = []
for i, s in enumerate(S):
    cam = CAMS[s.get('cam') or order[i % len(order)]]
    scenes.append({'from': starts[i], 'to': starts[i + 1] if i + 1 < len(S) else end, 'img': s['img'],
                   'cam': {'start': cam[0], 'end': cam[1]}, 'wm': s.get('wm', 'tr' if i % 3 != 2 else 'ml')})
props = {'words': W, 'scenes': scenes, 'handle': a.handle, 'site': a.site, 'highlight': [h for h in a.highlight.split(',') if h], 'end': end}
if a.voiceover: props['voiceover'] = a.voiceover
if a.music: props['music'] = a.music; props['musicVolume'] = a.music_volume
json.dump(props, open(a.out, 'w'), ensure_ascii=False, indent=1)
print(f'{len(scenes)} scenes, {end} s ->', a.out)
