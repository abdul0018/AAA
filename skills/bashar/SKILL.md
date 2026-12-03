---
name: bashar
description: Style "bashar". Make calm vertical 9:16 illustrated story reels (parables, life lessons, short religious or moral stories, history anecdotes) in the soft watercolour storybook look of the bashar.uz reels. Full-bleed hand-drawn stills (muted beige/sage palette, watercolour skies and trees, clean dark ink outlines, faceless characters) with slow camera moves, hard cuts, a word-by-word caption that builds each clause in dark green over a soft white glow (key words in amber), a small site line under it, an Instagram watermark that hops between corners, and a dark Instagram outro. Calm narrator voice, no music by default. Rendered in Remotion. Use for "bashar style", "bashar skill", "like the bashar.uz video", "illustrated story / hikoya / rivoyat reel", or /bashar.
---

# Bashar: calm illustrated story reels

Learned from a 75 s bashar.uz reel (the cemetery parable). The full reconstructed script is in
`template/examples/parable-qabriston.txt`, and clean (de-captioned, de-watermarked) frames of all its scenes are in
`assets/style-refs/`.

## The look (keep it)
- **Pictures**:
  - one illustration per sentence or beat, full-bleed 9:16, about 20 scenes in 75 s (one cut every 3-4 s)
  - flat cel-shaded characters with thin dark ink outlines, faceless or minimal faces, muted grey/blue clothes,
    a hat and backpack for "the traveller"
  - watercolour textures for skies, trees and ground; warm beige/sand, sage green, dusty blue; soft paper grain
  - places: Uzbek / Central Asian villages (flat-roof mud houses, a turquoise dome, minarets), poplar rows,
    a canal (ariq), a tapchan with tea, cemeteries with domed graves, mosque interiors (red carpet, mihrab)
  - mix wide establishing shots, mid shots and close-ups (hands with tasbih, a notebook, feet walking)
- **Camera**: never still. Every scene gets a slow pan, push, rise or drift (`cam` in props). Hard cuts, no transitions.
- **Caption**:
  - Inter 700, 46 px, dark green `#1F2E1D`, centred at y ≈ 1485-1560 on a soft blurred white glow
  - words appear one by one (a new word fades in from faint to ink) and build the clause; the caption clears at the
    clause end (`.,:;!?»`)
  - key words in amber `#B0702C` (`highlight`); the site line under it (`site`, 25 px)
- **Watermark**: Instagram glyph (gradient colour at each cut, then fading to white) and the handle in condensed
  caps (Oswald 600). It sits top-right (y ≈ 450) or middle-left (y ≈ 1260), alternating by scene (`wm`).
- **Outro**: the last frame darkens (about 78 % black) behind a big gradient Instagram glyph and the handle, about 2.6 s.
- **Sound**: a single calm male narrator, slow and warm, close-mic, no music (the reference is voice only, -17 LUFS).
  If the user wants a bed, use a very soft ambient pad at -24 dB or lower.

## User defaults
- Handle **@autopodveska.uz**, site line **autopodveska.uz**, unless the user gives another account for this style.
  Never reuse bashar.uz's own name or handle on the user's videos.
- Language: Uzbek (Latin). Narration: calm and slow.

## Pipeline
1. **Script.** About 150-180 words, ~70 s. A parable structure: a stranger arrives → sees something strange → the
   puzzle stated with concrete numbers or details → he doesn't understand → the explanation → it applied to examples
   → a one-line moral. Short spoken sentences; repeat the key phrase (the "«To'rt yil umr ko'rdi»" device).
   Religious content must be respectful and accurate: say "rivoyat qilinadi" for anecdotes, don't invent hadith,
   and check any quoted ayah or hadith.
2. **Voice** (calm narrator, `words.json` with per-word times):
   - **ElevenLabs** `eleven_v4`, uz, `/with-timestamps`. Settings: stability 0.6, similarity 0.8, style 0.15,
     speed 0.92-0.95. Voice: Adizzbek `v4cqTf6wc2CXwA2tR7TF`, or a deeper library voice.
   - **NeuronAI "ovoz" MCP** (native Uzbek). `text_to_speech` with voice `kamron` or `muhriddin`, speed 0.9,
     format mp3. Spends the user's credits, so only when asked. Then `speech_to_text` with the `speech_id` gives
     timed segments; split those into words (see `references/voice.md`).
3. **Images.** One per scene, 9:16, generated from the style refs:
   - **Google Flow** (the user's Pro account): attach 2-3 files from `assets/style-refs/` as the style reference
     and paste the prompts from `references/flow-prompts.md`. The user uploads the results; name them
     `img/01.jpg`, `img/02.jpg` and so on.
   - Higgsfield `gpt_image_2_6` / `nano_banana` with the same refs as `image_references`, when there are credits.
   - **Keep characters consistent.** Generate a character sheet first, then pass it as a reference on every scene.
4. **Scenes → props**: write `scenes.json` (image, starting word, camera, watermark side; see
   `template/examples/scenes-example.json`), then run
   `python3 scripts/build_props.py words.json scenes.json --handle @autopodveska.uz --site autopodveska.uz --highlight umr,hayot --voiceover vo.mp3`.
5. **Render**:
   `npx remotion render BasharReel out/reel.mp4 --props=public/props.json --codec=h264 --crf=17`
   (in the sandbox add `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`).
   The voice is mixed by Remotion; for a mastered track, render `--muted` and use `scripts/pro_mix.py` with an
   empty cue list.
6. **QA**: a contact sheet of about 16 frames; check the caption never covers a face, and the watermark doesn't
   sit on a busy area (switch `wm`).

## Props (`template/src/BasharReel.tsx`)
```jsonc
{"words":[{"w":"Bir","s":0.2,"e":0.45}, ...], "handle":"@autopodveska.uz", "site":"autopodveska.uz",
 "highlight":["umr","hayot"], "voiceover":"vo.mp3", "end":74.9, "outro":2.6,
 "scenes":[{"from":0,"to":3.0,"img":"img/01.jpg","wm":"tr",
            "cam":{"start":{"s":1.18,"x":0.6,"y":0.5},"end":{"s":1.18,"x":0.4,"y":0.5}}}]}
```
- `cam`: s = zoom, x/y = the image point kept at the frame centre (0..1). It is clamped so edges never show.
  The builder's presets are push, pull, pan-left, pan-right, rise, fall and drift.
- `tint` (optional CSS colour) shades a scene, e.g. `rgba(40,20,10,0.15)` for a dusk mood.

## Gotchas
- Images must be 9:16 (or taller). A landscape image gets cropped hard by `cover`, so generate vertical.
- The template's fonts are bundled locally (Inter, Oswald); don't switch to Google Fonts (blocked in the sandbox).
- ElevenLabs can lose its key (401 `invalid_api_key`). Ask the user to re-save it with the secure form, or use ovoz.
