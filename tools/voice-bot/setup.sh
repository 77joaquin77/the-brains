#!/usr/bin/env bash
# Installs Voice Bot's Python packages and the Pocket TTS model (Kyutai, CC-BY-4.0).
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q sherpa-onnx==2.0.4 numpy
if [ ! -f model/lm_main.onnx ]; then
  mkdir -p model
  curl -fsSL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-pocket-tts-2026-01-26.tar.bz2 |
    tar xj -C model --strip-components=1
fi
