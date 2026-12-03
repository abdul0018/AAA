# bashar template (composition `BasharReel`)
```bash
npm install            # or symlink a shared node_modules with remotion 4.0.540 + @remotion/media
# put images in public/img/, vo.mp3 in public/, words.json + scenes.json here
python3 ../scripts/build_props.py words.json scenes.json --handle @autopodveska.uz --site autopodveska.uz --highlight umr,hayot --voiceover vo.mp3
npx remotion render BasharReel out/reel.mp4 --props=public/props.json --codec=h264 --crf=17
```
