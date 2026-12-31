"""Voice Bot: copy a voice you own from a recording, then speak any text with it.

  voice_bot.py save NAME RECORDING [START_SECONDS]
  voice_bot.py say NAME TEXT OUT.mp3
"""
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
RATE = 24000


def voice_path(name):
    if not re.fullmatch(r"[a-z0-9-]+", name):
        sys.exit("Voice names use lowercase letters, numbers and dashes.")
    return HERE / "voices" / f"{name}.wav"


def decode(path, *filters):
    """Return a recording or video's sound as mono samples."""
    result = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vn", *filters,
         "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        capture_output=True)
    if result.returncode:
        sys.exit(f"Could not read {path}: {result.stderr.decode().strip()}")
    return np.frombuffer(result.stdout, dtype=np.float32)


def encode(samples, rate, out):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1",
         "-i", "-", str(out)],
        input=np.asarray(samples, dtype=np.float32).tobytes(), check=True)


def save(name, recording, start="0"):
    out = voice_path(name)
    if out.exists():
        sys.exit(f"A voice called {name} already exists.")
    samples = decode(recording, "-ss", str(float(start)), "-t", "20", "-af", "loudnorm")
    if len(samples) < 5 * RATE:
        sys.exit("Need at least 5 seconds of clear speech; 20 is best.")
    out.parent.mkdir(exist_ok=True)
    encode(samples, RATE, out)


def say(name, text, out):
    import sherpa_onnx

    source = voice_path(name)
    if not source.exists():
        sys.exit(f"No voice called {name}. Save it first.")
    if not text.strip():
        sys.exit("Nothing to say.")
    files = {part: str(HERE / "model" / f"{part}.onnx")
             for part in ("lm_flow", "lm_main", "encoder", "decoder", "text_conditioner")}
    pocket = sherpa_onnx.OfflineTtsPocketModelConfig(
        **files, vocab_json=str(HERE / "model/vocab.json"),
        token_scores_json=str(HERE / "model/token_scores.json"))
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(pocket=pocket, num_threads=4)))
    config = sherpa_onnx.GenerationConfig()
    config.reference_audio = decode(source)
    config.reference_sample_rate = RATE
    audio = tts.generate(text, config)
    if not len(audio.samples):
        sys.exit("The model made no sound.")
    encode(audio.samples, audio.sample_rate, out)


if __name__ == "__main__":
    command, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if command == "save" and len(args) in (2, 3):
        save(*args)
    elif command == "say" and len(args) == 3:
        say(*args)
    else:
        sys.exit(__doc__)
