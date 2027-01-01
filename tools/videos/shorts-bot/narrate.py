"""Voice Bot: act out a script with a different voice for each character: narrate.py script.json out.wav"""
import hashlib
import json
import os
import re
import sys
import time
from difflib import SequenceMatcher
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # The other download route is blocked in cloud sessions.
MODEL = "openbmb/VoxCPM2"  # Apache-2.0. Invents a voice from a description, so nobody real is copied.
NARRATOR = {
    "voice": "A young man telling a campfire story, slow pace, quiet, curious, light voice, not deep, not an announcer",
    "hello": "In my town... everybody gets one phone call, from their future self. I got two.",
    "seed": 13,  # Of the takes tried, the slow one that was not deep. The first line sets his pace.
}
HELLO = "Yeah, no, I was there. I saw the whole thing, and, uh, honestly? I still don't know what to tell you."


def passages(script):
    """Return [words, who, direction, beat] with neighbouring scenes joined, so a voice talks on instead of starting over every line."""
    cast = {"narrator": NARRATOR, **script.get("cast", {})}
    out = []
    for number, scene in enumerate(script["scenes"], 1):
        who, how, say = scene.get("who", "narrator"), scene.get("how", ""), scene["say"].replace('"', "")
        if not cast.get(who, {}).get("voice"):
            sys.exit(f"scene {number}: {who} needs a voice described in cast")
        if out and out[-1][1:] == [who, how, 0] and len(f"{out[-1][0]} {say}".split()) <= 45:
            out[-1][0] += " " + say
        else:
            out.append([say, who, how, 0])
        out[-1][3] = scene.get("beat", 0)  # Seconds of silence after this line, while something happens.
    return cast, out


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
    from voxcpm import VoxCPM

    script = json.loads(Path(path).read_text())
    cast, parts = passages(script)
    voice = VoxCPM.from_pretrained(MODEL, load_denoiser=False, optimize=False)
    ears = WhisperModel("base.en", device="cpu", compute_type="int8")
    rate, started, pieces = voice.tts_model.sample_rate, time.time(), []
    folder = Path(f"{out}.parts")  # Every finished part is kept, so a stopped recording carries on where it was.
    folder.mkdir(exist_ok=True)
    kept = lambda *what: folder / (hashlib.sha1(json.dumps(what).encode()).hexdigest()[:12] + ".wav")

    def save(file, sound):
        soundfile.write(f"{file}.part", sound, rate, format="WAV", subtype="FLOAT")
        os.replace(f"{file}.part", file)

    for number, (say, who, how, beat) in enumerate(parts, 1):
        hello = kept(cast[who])
        if not hello.exists():  # Meet each character once, then keep that voice.
            torch.manual_seed(cast[who].get("seed", 7))
            save(hello, voice.generate(text=f"({cast[who]['voice']}){cast[who].get('hello', HELLO)}"))
        file = kept(cast[who], say, how)
        if not file.exists():
            best = (-1,)
            for take in range(3):
                torch.manual_seed(take + 3)
                sound = trim(voice.generate(text=f"({how}){say}" if how else say, reference_wav_path=str(hello)), rate)
                heard = " ".join(x.text for x in ears.transcribe(librosa.resample(sound, orig_sr=rate, target_sr=16000))[0])
                best = max(best, (same_words(say, heard), sound, heard), key=lambda one: one[0])
                if best[0] >= 0.88:
                    break
            if best[0] < 0.88:
                print(f"may be misread. Wanted: {say} Heard: {best[2].strip()}")
            save(file, best[1])
        sound = soundfile.read(file, dtype="float32")[0]
        print(f"{number}/{len(parts)} {who}, {time.time() - started:.0f}s", flush=True)
        # People answer at different speeds: a beat after a question or a long passage, almost none after a short line.
        gap = beat or (0.5 if say.endswith("?") else 0.2 + min(len(say.split()), 30) * 0.008)
        pieces += [sound * (0.08 / np.sqrt(np.mean(sound ** 2))), np.zeros(int(rate * gap), dtype=np.float32)]
    audio = np.concatenate(pieces[:-1])
    soundfile.write(out, audio / max(1, np.abs(audio).max()), rate)
    print(f"{out} ({len(audio) / rate:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
