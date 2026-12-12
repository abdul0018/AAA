# Avtomat vs mexanika remake: self-critique

Reference: "Avtomat mexanikadan ko'p benzin yeydimi... Bir xil Tracker" (85.2 s). Remake: `avtomat_mexanika_remake.mp4`.
Side by side: `side_by_side.mp4` (reference left, remake right). Stills: `final_1.png`, `final_2.png` (reference
top row, remake bottom row).

## Is it the exact same? No. Score: about 6/10.

### What matches (exact or very close)
| Element | Status |
|---|---|
| Voice, script, length (85.2 s) | Exact: the original audio track is used. |
| Shot list (13 shots), order, cut times | Matches to about 0.2 s; blur dissolves of 0.4 s like the reference. |
| Story beats (red light → front view → green light → torque converter → PIP → jam → highway → money → manual-gearbox pain → clutch disc → side by side → CTA) | Same. |
| Number overlays (MEXANIKA/AVTOMAT, 100 km, 5 L, 5,5 L, 10 L, +1 L in red, < 1/3 L, 12 000 km, ≈ 1 000 000 so'm, kuniga < 3 000 so'm, 1 L) | Same text, timing within about 0.1 s, same positions and colours. |
| Karaoke captions (same chunks, spoken white / upcoming grey, same position) | Same. |
| Torque-converter colour logic (grey → pump orange → turbine orange; PIP grey → red → grey → orange (locked) → red in the jam) | Same. Layout correlation 0.70, the closest scene. |
| Clutch-disc half section on black with heating pads | Close (correlation 0.63). |
| End CTA text, size and position | Same. |
| Watermark | Deliberately left out (it is the original creator's @itsjasur). |

### What is clearly different (honest list)
1. **Cars**: the reference uses a licensed, detailed Chevrolet Tracker 3D model (headlight clusters, door lines,
   bowtie, driver inside). Mine is a procedural extruded crossover that reads as a toy, the biggest gap.
2. **Overall render realism**: the reference is a game engine with global illumination, real tree
   foliage and photo textures. Mine is three.js with simpler lighting; trees are smooth spindles, grass is too
   saturated, and the sky is bluer and cleaner than the reference's hazy one.
3. **Camera framing**: average layout correlation is 0.31. Most car shots have the same idea but the cars
   sit smaller and lower in frame (S1, S2, S7, S12). S6 and S10 (jams) are the weakest: about 0 correlation.
4. **Traffic jam**: the reference has varied Cobalt/Nexia sedans; mine repeats one simplified crossover.
5. **Hand-on-gear-lever and foot-on-clutch insets**: the reference has realistic close-ups. Mine are simple
   primitives that barely read.
6. **Torque converter look**: the shape and behaviour match, but mine is brighter and less metallic, with
   saturation 0.03 against 0.18 in the reference, and the oil particles are fewer.
7. **Brightness**: S2, S7 and S8 are about 30 luma brighter than the reference, and S11 is too bright
   (60 against 35).

### How to make it "exactly the same"
- Generate the 11 car shots and the 2 hand/foot insets as photoreal clips with the prompts in
  `flow_prompts.md` (Google Flow / Veo 3, or a video generator plugin), then list them in
  `public/clips.json`. Each clip drops into its shot automatically, and all overlays, captions, the PIP and
  the timing stay as they are.
- Keep the torque converter and clutch as code, but darken the materials (more metallic, lower roughness)
  and double the oil particles.

## Measured per shot (`metrics.py`, 2 fps)
```
S1 red light rear    luma ref  86.9 / ours  80.3   sat 0.24 / 0.26   layout corr +0.36
S2 front stop        luma ref  93.9 / ours 124.4   sat 0.23 / 0.25   layout corr +0.40
S3 green go          luma ref  81.4 / ours  81.1   sat 0.23 / 0.26   layout corr +0.23
S4 torque conv       luma ref  36.7 / ours  44.7   sat 0.18 / 0.03   layout corr +0.70
S5 front drive       luma ref  98.0 / ours  90.6   sat 0.23 / 0.28   layout corr +0.38
S6 jam high          luma ref  87.0 / ours  98.7   sat 0.24 / 0.23   layout corr +0.01
S7 highway rear      luma ref  79.5 / ours 107.0   sat 0.23 / 0.27   layout corr +0.24
S8 side blocks       luma ref  78.5 / ours 119.1   sat 0.27 / 0.29   layout corr +0.09
S9 front 3/4         luma ref  76.1 / ours  69.0   sat 0.27 / 0.29   layout corr +0.21
S10 jam rear         luma ref  87.3 / ours  88.4   sat 0.20 / 0.22   layout corr -0.02
S11 clutch           luma ref  34.8 / ours  60.2   sat 0.14 / 0.02   layout corr +0.63
S12 front pair       luma ref  97.6 / ours 108.7   sat 0.23 / 0.30   layout corr +0.42
S13 CTA              luma ref  81.2 / ours  89.2   sat 0.22 / 0.25   layout corr +0.43
mean layout corr 0.31
```

## Bug found and fixed during the critique
The first full render was much darker than the test stills (S9 luma 18). The cause was one reflection map
(PMREM) reused across WebGL contexts: every shot has its own canvas. It is now cached per renderer, and the
render was redone.
