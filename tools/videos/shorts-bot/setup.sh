#!/usr/bin/env bash
# Installs the video maker and downloads the free voice (about 115 MB). Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
mkdir -p models && cd models
cat > SHA256SUMS <<'S'
6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb  kokoro-v1.0.int8.onnx
bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d  voices-v1.0.bin
S
sha256sum --status -c SHA256SUMS 2>/dev/null || {
  for f in kokoro-v1.0.int8.onnx voices-v1.0.bin; do
    curl -fsSL --retry 3 -o "$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
  done
  sha256sum -c SHA256SUMS
}
