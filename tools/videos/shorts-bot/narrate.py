"""Voice Bot: act out a script with a different voice for each character: narrate.py script.json out.wav"""
import json
import os
import re
import sys
import time
from difflib import SequenceMatcher
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # The other download route is blocked in cloud sessions.
MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
# Ready-made voices that come with the model. None is a copy of a real person we picked.
VOICES = ("aiden", "ryan", "uncle_fu", "dylan", "eric", "vivian", "serena", "ono_anna", "sohee")
NARRATOR = {"voice": "aiden", "how": "Fast, casual and upbeat, like a young guy telling his friend a story. Not an announcer."}


def lines(script):
    """Return (words, voice, direction) per scene. cast gives each character a voice; a scene names who speaks."""
    cast = {"narrator": NARRATOR, **script.get("cast", {})}
    out = []
    for number, scene in enumerate(script["scenes"], 1):
        part = cast.get(scene.get("who", "narrator"))
        if not part or part.get("voice") not in VOICES:
            sys.exit(f"scene {number}: who must be in cast, with a voice from {', '.join(VOICES)}")
        out.append((scene["say"].replace('"', ""), part["voice"], scene.get("how") or part.get("how", "")))
    return out


def same_words(wanted, heard):
    """How close what was heard is to the script, 0 to 1."""
    plain = lambda text: re.sub(r"[^a-z0-9]", "", text.lower())
    return SequenceMatcher(None, plain(wanted), plain(heard), autojunk=False).ratio()


def trim(audio, rate):
    import numpy as np

    loud = np.flatnonzero(np.abs(audio) > 0.02 * np.abs(audio).max())
    return audio[max(0, loud[0] - rate // 50): loud[-1] + rate // 12]


def main(path, out):
    import librosa
    import numpy as np
    import soundfile
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel

    script = json.loads(Path(path).read_text())
    parts = lines(script)
    voice = Qwen3TTSModel.from_pretrained(MODEL, device_map="cpu", dtype=torch.bfloat16)
    ears = WhisperModel("base.en", device="cpu", compute_type="int8")
    best, todo, started = {}, list(range(len(parts))), time.time()
    for take in range(3):
        torch.manual_seed(take + 3)
        for batch in (todo[i:i + 8] for i in range(0, len(todo), 8)):
            says, voices, hows = zip(*(parts[i] for i in batch))
            sounds, rate = voice.generate_custom_voice(
                text=list(says), speaker=list(voices), instruct=list(hows), language=["English"] * len(batch), max_new_tokens=130)
            for i, sound in zip(batch, sounds):
                sound = trim(sound, rate)
                heard = " ".join(x.text for x in ears.transcribe(librosa.resample(sound, orig_sr=rate, target_sr=16000))[0])
                score = same_words(parts[i][0], heard)
                if i not in best or score > best[i][0]:
                    best[i] = (score, sound, heard)
            print(f"take {take + 1}: {len(best)}/{len(parts)} lines, {time.time() - started:.0f}s", flush=True)
        todo = [i for i in todo if best[i][0] < 0.85]
        if not todo:
            break
    for i in todo:
        print(f"scene {i + 1} may be misread. Wanted: {parts[i][0]} Heard: {best[i][2].strip()}")
    gap = np.zeros(int(rate * script.get("pause", 0.35)), dtype=np.float32)
    # Each line at the same loudness, so no character is hard to hear.
    pieces = [x for i in range(len(parts)) for x in (best[i][1] * (0.08 / np.sqrt(np.mean(best[i][1] ** 2))), gap)]
    audio = np.concatenate(pieces[:-1])
    soundfile.write(out, audio / max(1, np.abs(audio).max()), rate)
    print(f"{out} ({len(audio) / rate:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
