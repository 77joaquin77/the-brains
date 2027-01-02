"""Read a script aloud in a natural voice, free and on this computer.

    .voice/bin/python real_voice.py waiting/<name>.json [aiden|ryan]

Writes out/<name>.voice.wav and out/<name>.voice.json (when each word is said), which make.py
and preview.sh then use. Every part is listened back to and read again if a word is wrong.
About 20 minutes for each minute of speech. Needs ./setup_voice.sh once.
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
STYLE = "A young guy telling a friend a strange true story. Natural, curious, quick, a little mysterious."
GAP = 0.28  # Seconds between parts.
FASTER = 1.12  # The voice reads slowly for a Short; this keeps its pitch.


def plain(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


def parts(says, least=16):
    """Group scene lines until each part has enough words to sound like talking."""
    out = [[]]
    for say in says:
        if len(" ".join(out[-1]).split()) >= least:
            out.append([])
        out[-1].append(say)
    if len(out) > 1 and len(" ".join(out[-1]).split()) < 6:
        last = out.pop()
        out[-1] += last
    return [" ".join(part) for part in out]


def place(words, heard, length):
    """Give every written word its (start, end) from heard [(word, start, end)], and how well they match."""
    match = difflib.SequenceMatcher(None, [plain(w) for w in words], [plain(w) for w, _, _ in heard], autojunk=False)
    known = {a + i: heard[b + i][1:] for a, b, size in match.get_matching_blocks() for i in range(size)}
    times = []
    for i in range(len(words)):
        if i in known:
            times.append(known[i])
            continue
        # Share out the time between the nearest known words.
        before = max((k for k in known if k < i), default=None)
        after = min((k for k in known if k > i), default=None)
        left = known[before][1] if before is not None else 0.0
        right = known[after][0] if after is not None else length
        first, last = (before + 1 if before is not None else 0), (after if after is not None else len(words))
        step = max(0.0, right - left) / (last - first)
        times.append((left + step * (i - first), left + step * (i - first + 1)))
    return times, match.ratio()


def save(name, audio, rate, says, times):
    """Write the sped-up voice and its word times."""
    import numpy as np
    import soundfile

    slow, sound = HERE / f"out/{name}.slow.wav", HERE / f"out/{name}.voice.wav"
    soundfile.write(slow, audio / max(1.0, np.abs(audio).max()), rate)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", slow, "-af", f"atempo={FASTER}", sound], check=True)
    slow.unlink()
    times = [(round(a / FASTER, 3), round(b / FASTER, 3)) for a, b in times]
    sound.with_suffix(".json").write_text(json.dumps({"says": says, "times": times}))


def main(path, who="aiden"):
    import numpy as np
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel

    script, name = json.loads(Path(path).read_text()), Path(path).stem
    says = [scene["say"] for scene in script["scenes"]]
    torch.set_num_threads(4)
    voice = Qwen3TTSModel.from_pretrained(str(HERE / "models/real-voice"), device_map="cpu", dtype=torch.bfloat16)
    ear = WhisperModel(str(HERE / "models/ear"), device="cpu", compute_type="int8")
    pieces, times, at, rate = [], [], 0.0, 24000
    for number, text in enumerate(groups := parts(says), 1):
        best = None
        for take in range(3):
            torch.manual_seed(7 + take)
            waves, rate = voice.generate_custom_voice(text=text, language="English", speaker=who, instruct=STYLE,
                                                       max_new_tokens=40 + 12 * len(text.split()))  # It sometimes rambles on: 12 is about a second.
            wave = np.asarray(waves[0], dtype=np.float32)
            loud = np.flatnonzero(np.abs(wave) > 0.02 * np.abs(wave).max())
            wave = wave[max(0, loud[0] - rate // 25): loud[-1] + rate // 12]
            low = np.interp(np.arange(0, len(wave), rate / 16000), np.arange(len(wave)), wave).astype(np.float32)
            heard = [(w.word, w.start, w.end) for part in ear.transcribe(low, language="en", word_timestamps=True)[0] for w in part.words]
            spots, score = place(text.split(), heard, len(wave) / rate)
            if best is None or score > best[0]:
                best = score, wave, spots, " ".join(w.strip() for w, _, _ in heard)
            if score > 0.94:
                break
        score, wave, spots, sounded = best
        print(f"{number}/{len(groups)} match {score:.2f}: {sounded}", flush=True)
        gain = 0.08 / max(1e-4, float(np.sqrt(np.mean(wave**2))))  # Every part equally loud.
        pieces += [wave * gain, np.zeros(int(GAP * rate), dtype=np.float32)]
        times += [(round(float(a + at), 3), round(float(b + at), 3)) for a, b in spots]
        at += (len(pieces[-2]) + len(pieces[-1])) / rate
    save(name, np.concatenate(pieces), rate, says, times)
    print(f"out/{name}.voice.wav ({at / FASTER:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    main(*sys.argv[1:])
