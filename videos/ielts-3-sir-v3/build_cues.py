import json, os, importlib.util
spec = importlib.util.spec_from_file_location('s', '../skill/explainer-reel/scripts/sfx_cues.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
kit = m.Kit('~/.claude/skills/sfx-kit'); W = json.load(open('public/props.json'))['words']
I = lambda i: W[i]['s']
c = []
def k(sid, t, why, g=0): c.append(kit.cue(sid, t, why, g))
pub = os.path.abspath('public/tsfx')
def ts(n, t, why, g=0, ml=None, uvo=-3): c.append({"file": f"{pub}/{n}.mp3", "id": "trend-" + n, "start": round(max(0, t), 3), "rate": 1.0, "gain_db": g, "uvo_db": uvo, "trim": 0.0, "max_len": ml, "why": why})
# opening: the certificate
k('whoosh-medium-soft', 0.0, 'certificate card in', -8)
ts('boom', I(1) - 0.05, 'vine-boom style hit on the 8.0 sticker', -7, 1.6)
k('pop-large-in', I(1) - 0.05, '8.0 sticker', -6)
k('notification-success-pluck', I(5) + 0.1, 'qiyin emas', -8)
for i in [7, 16, 31, 39, 49, 65, 76, 84, 91, 100, 104]: k('whoosh-fast-soft', I(i) - 0.12, 'scene cut', -10)
# 3 secrets intro
k('data-bar-grow', I(7) + 0.1, 'bars grow', -10)
k('pop-large-bubble', I(10), '+1-2 ball', -7)
for n in range(3): k('pop-medium-in', I(13) + n * 0.16, f'{n+1}-SIR lock card', -8)
# 1: reading
for i in [19, 20, 21]: k('click-tap-firm', I(i), 'T/F/NG button', -8)
for i in [24, 25, 26]: k('impact-light-firm', I(i), 'ALWAYS/ONLY/NEVER stamp', -6)
k('data-countup-short', I(32) - 0.1, '95% counter', -10)
ts('boom', I(34) + 0.15, '95% lands', -9, 1.4)
ts('buzzer', I(38), 'TRUE crossed out', -3)
# 2: listening
k('pop-small-in', I(42), 'phone number card', -8); k('pop-small-in', I(44), 'name card', -8)
ts('alert', I(47) - 0.05, 'ehtiyot boling', -5)
for t in [I(49) + 0.15, I(52) - 0.05, I(55) - 0.05]: k('pop-small-bubble', t, 'speech bubble', -8)
k('pop-medium-in', I(60), 'variant 1', -9); k('pop-medium-in', I(60) + 0.2, 'variant 2', -9)
k('notification-failure-pluck', I(61) + 0.05, '15 wrong', -8)
k('notification-success-chime', I(61) + 0.5, '50 correct', -6)
# 3: speaking
ts('dundun', I(66) - 0.05, 'dun-dun-dunn: eng zor sir', -11, 2.6, -5)
k('pop-medium-in', I(69) - 0.1, 'microphone', -8); k('pop-medium-in', I(74) - 0.1, 'teacher card', -8)
k('writing-marker-draw', I(75), 'teacher crossed', -8)
k('keyboard-typing-quick-short', I(77) - 0.15, 'typing goprep.gg', -9)
k('click-button-firm', I(81) - 0.15, 'Mock test button', -5)
for n in range(3): k('pop-small-in', I(82) + (n + 1) * 0.12, 'mock test card', -9)
k('pop-medium-in', I(85) - 0.1, 'Insho chip', -9); k('pop-medium-in', I(87) - 0.1, 'Speaking chip', -9)
k('digital-blip-clear', I(88) - 0.1, 'AI chip', -8)
for n in range(5): k('pop-small-in', I(90) + n * 0.07, 'question marks', -11)
k('digital-scan-subtle', I(94) - 0.1, 'AI reads the descriptors', -10)
for n in range(4): k('writing-pen-tick', I(97) + n * 0.22, 'criterion ticked', -7)
ts('buzzer', I(103), 'flattery crossed out', -4)
k('data-number-land', I(106) - 0.1, 'score 6.5', -6)
for i in [109, 111, 112]: k('writing-marker-draw', W[i]['s'], 'error underlined', -9)
k('sting-minimal-short', W[-1]['e'] + 0.2, 'end', -9)
json.dump({'cues': c}, open('cues.json', 'w'), indent=1); print(len(c), 'cues')
