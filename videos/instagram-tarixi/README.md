# Instagram aslida rasm ilovasi bo'lmagan (~32 s reel)

Kinetic motion-graphics reel, drawn entirely in Remotion (no generated images).

- **Voice:** NeuronAI "ovoz", voice `kamron`, speed 1.05, with `[surprise-oh]`, `[surprise-wa]` and `[question-ah]` tags.
  Word timings come from faster-whisper (medium), hand-aligned to the script (`words.json`).
- **Scenes:** IG ≠ photo → rewind to 2010 / Kevin Systrom / Burbn → check-in map → everyone posts photos →
  features stripped, only photo left → 18 months → Facebook, $1 000 000 000 → 13 employees (≈ $77 mln each) → screen-time CTA.
- **Handle:** @smm.abdulbosit.
- **Sound:** SFX Kit cues plus trending reel sounds from Epidemic Sound (licensed, via Higgsfield; `public/tsfx/`, not committed):
  meme buzzer, record-scratch rewind, vine-boom-style bass hit, phone shutter clicks, alert, ka-ching, goofy anvil,
  dun-dun-dunn sting and a crowd "hohh". Cues in `build_cues.py`; a soft music bed; mixed by `pro_mix.py` to -14 LUFS.

Facts: Burbn → Instagram, launched in October 2010; Facebook bought it in April 2012 for $1 billion; it had 13 employees then
(Britannica, TechCrunch, TheNextWeb).

Render (fonts in `public/fonts`, Manrope; voice in `public/vo.mp3`, not committed):
```
npx remotion render InstaReel out/silent.mp4 --props=public/props.json --codec=h264 --crf=17 --muted
python3 -I pro_mix.py --video out/silent.mp4 --vo public/vo.mp3 --cues cues.json --music music.wav --music-db -12 --duck-db 6 --out out/final.mp4
```
