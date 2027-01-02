#!/usr/bin/env bash
# Installs the natural voice (Qwen3-TTS, Apache 2.0) and the ear that checks it (Whisper, MIT): about 15 GB with its tools. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")"
[ -d .voice ] || python3.11 -m venv .voice
.voice/bin/pip install -q qwen-tts faster-whisper
get() { # folder, repository, files...
  local folder=models/$1 from=https://huggingface.co/$2/resolve/main; shift 2
  for f in "$@"; do mkdir -p "$(dirname "$folder/$f")"; [ -s "$folder/$f" ] || { curl -fsSL --retry 3 -o "$folder/$f.part" "$from/$f"; mv "$folder/$f.part" "$folder/$f"; }; done
}
get real-voice Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice config.json generation_config.json merges.txt model.safetensors preprocessor_config.json \
  tokenizer_config.json vocab.json speech_tokenizer/{config.json,configuration.json,model.safetensors,preprocessor_config.json}
get ear Systran/faster-whisper-small.en config.json model.bin tokenizer.json vocabulary.txt
