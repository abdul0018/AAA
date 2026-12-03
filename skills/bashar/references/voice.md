# Calm narrator voice

## ElevenLabs (network secret on api.elevenlabs.io, header `xi-api-key: proxy-injected`)
POST `/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128` with:
`{"model_id":"eleven_v4","language_code":"uz","voice_settings":{"stability":0.6,"similarity_boost":0.8,"style":0.15,"speed":0.94}}`
Decode `audio_base64`, then build `words.json` from `alignment` by splitting the characters on spaces into
`[{w,s,e}]`. The same code is in the other skills (explainer-reel references/voiceover.md).

## NeuronAI "ovoz" MCP (native Uzbek, spends the user's so'm credits: about 0.3 per character)
1. `list_voices` with language uz. Male: `kamron` (Kamronbek), `muhriddin`. Female: `madina`, `saodat`, `kamola`.
2. `text_to_speech` with text, voice_id, language uz, speed 0.9, format mp3, quality high. If queued, call
   `get_speech`, then `curl -L -o vo.mp3 LINK`.
3. Timings: `speech_to_text` with `speech_id` = the TTS job_id gives timed segments. Spread each segment's words
   across its time span in proportion to word length to make `words.json`, or use faster-whisper with word
   timestamps on the mp3.

## Pace
About 2.3 words per second, sentence pauses of 0.4-0.7 s. No music; the voice carries it. Master to -16 LUFS.
