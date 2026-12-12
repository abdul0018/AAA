# Avtomat vs mexanika: photoreal shot prompts (Google Flow / Veo 3, 9:16, 8 s, no audio)

Use these to replace the procedural three.js car shots with photoreal ones. Drop each clip into
`app/public/clips/S<n>.mp4`. Common style suffix for every prompt:

> photorealistic real-time 3D render, Unreal Engine look, clear sunny afternoon, long soft shadows, wide
> boulevard in Tashkent with rows of tall columnar poplar trees and white-painted trunks, worn brown-grey
> asphalt with cracks, white lane markings, Soviet 9-storey panel apartment blocks in the distance, light
> atmospheric haze, vertical 9:16, no text, no logos, no people visible except drivers

| Shot | Time | Prompt (+ style suffix) |
|---|---|---|
| S1 | 0.0–7.3 | High rear view, camera 8 m up and 14 m behind: a white Chevrolet Tracker (left lane) and a red Chevrolet Tracker (right lane) stopped at a white stop line, brake lights on, traffic light red hanging over the road ahead. Slow push-in. |
| S2 | 7.3–12.3 | Low front view at the stop line: red Tracker on the left, white Tracker on the right, both stopped, traffic light pole top-left of frame, slow dolly toward the cars. |
| S3 | 12.3–20.1 | Same high rear view as S1: light turns green, both Trackers pull away together and accelerate down the boulevard; camera follows at the same speed so the cars stay in the lower third. |
| S5 | 32.3–42.6 | Front tracking shot: the red Tracker drives toward camera at 50 km/h, white Tracker slightly behind in the next lane on the right, blue sky with big white cumulus clouds, camera moves backwards at the car's speed. |
| S6 | 42.6–44.6 | High-angle shot over a dense traffic jam of white, silver and grey sedans on a 4-lane boulevard, the red Tracker stuck in the middle, brake lights on. |
| S7 | 44.6–49.7 | Rear chase shot of the red Tracker cruising alone on an empty open highway, poplars on both sides, camera 3 m up, 15 m behind. |
| S8 | 49.7–55.2 | Side profile of the red Tracker rolling slowly past a cream 9-storey Soviet apartment block, camera at bumper height across the road, slow truck right. |
| S9 | 55.2–58.0 | High front three-quarter view of the red Tracker driving toward camera, camera descending slightly. |
| S10 | 58.0–67.8 | High rear view of the white Tracker stuck in a dense jam of Chevrolet Cobalt and Nexia sedans, brake lights on, slow creep forward. |
| S12 | 73.3–77.5 | Low front view: red Tracker (left) and white Tracker (right) side by side rolling toward camera, a cream apartment block behind, blue sky with cumulus clouds. |
| S13 | 77.5–85.2 | High rear view of both Trackers driving side by side down the boulevard, camera rising slowly; leave the top third clear for a text overlay. |
| PIP-gear | 62.4–65.1 | Close-up inside a car: a driver's right hand shifting a manual gear lever 1→2→3, dark interior, jeans visible, shallow depth of field. 4:3. |
| PIP-pedal | 65.1–67.8 | Close-up of a driver's left foot in a dark sneaker pressing and releasing a clutch pedal, soft orange glow around the pedal, dark footwell. 4:3. |

The torque converter (S4), clutch disc (S11) and torque-converter PIP stay as code (three.js); they already
follow the voiceover beat by beat.
