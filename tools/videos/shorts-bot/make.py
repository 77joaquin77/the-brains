"""Turn one script file into a finished vertical Short: make.py script.json [recorded-voice.mp3]"""
import json
import os
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from sound import EFFECTS, MOODS, dance_track, soundtrack

HERE = Path(__file__).resolve().parent
FPS = 30
STORY_FPS = 24  # The same as Story in src/Short.tsx.
MIN_SECONDS, MAX_SECONDS = 20, 40
STORY_SECONDS = 61, 125  # TikTok's reward program only counts videos longer than one minute.
STORIES = {path.stem for path in (HERE / "src/stories").glob("*.ts")}
PALETTES = ("sunset", "ocean", "forest", "candy", "night")
CHROMIUM = Path("/opt/pw-browsers/chromium")


def check_script(script):
    """Return every problem in the script, so they can all be fixed in one go."""
    errors = []
    title = script.get("title", "")
    if not 1 <= len(title) <= 100 or re.search(r"[<>]", title):
        errors.append("title must be 1-100 characters without < or >")
    if not script.get("description"):
        errors.append("description is missing")
    if "story" in script:
        # A story is made up and has its 3D scenes in src/stories, so it needs no sources or drawings.
        if script["story"] not in STORIES:
            errors.append(f"story must be one of {', '.join(sorted(STORIES))}")
        if not script.get("scenes") or not all(str(scene.get("say", "")).strip() for scene in script["scenes"]):
            errors.append("every scene in a story needs say")
        for number, scene in enumerate(script.get("scenes") or [], 1):
            if script.get("dance") and scene.get("beats") not in range(1, 65):
                errors.append(f"scene {number}: a dance scene needs beats, 1-64")
            if not isinstance(scene.get("pause", 0), (int, float)) or not 0 <= scene.get("pause", 0) <= 5:
                errors.append(f"scene {number}: pause is 0-5 seconds without talking")
            if scene.get("music", "tense") not in MOODS:
                errors.append(f"scene {number}: music must be one of {', '.join(MOODS)}")
            for effect in scene.get("effects", []):
                if len(effect) != 3 or effect[0] not in EFFECTS or not all(0 <= x <= 1 for x in effect[1:]):
                    errors.append(f"scene {number}: an effect is [name, when 0-1, loudness 0-1] with a name from {', '.join(EFFECTS)}")
        return errors
    if script.get("palette") not in PALETTES:
        errors.append(f"palette must be one of {', '.join(PALETTES)}")
    for key in ("sources", "inspired_by"):
        links = script.get(key) or []
        if not links or not all(str(link).startswith("https://") for link in links):
            errors.append(f"{key} needs at least one https link")
    scenes = script.get("scenes") or []
    if not 4 <= len(scenes) <= 9:
        errors.append("a video needs 4-9 scenes")
    for number, scene in enumerate(scenes, 1):
        for key in ("say", "title"):
            if not str(scene.get(key, "")).strip():
                errors.append(f"scene {number}: {key} is missing")
        if len(scene.get("title", "")) > 45:
            errors.append(f"scene {number}: title is over 45 characters")
        if sum(key in scene for key in ("svg", "number", "bars")) != 1:
            errors.append(f"scene {number}: needs exactly one of svg, number or bars")
        if "svg" in scene and (problem := svg_problem(scene["svg"])):
            errors.append(f"scene {number}: {problem}")
        if "number" in scene and not all(scene["number"].get(k) for k in ("value", "label")):
            errors.append(f"scene {number}: number needs value and label")
        if "bars" in scene:
            bars = scene["bars"]
            if not 2 <= len(bars) <= 4 or not all(
                bar.get("label") and bar.get("text") and bar.get("value", 0) > 0 for bar in bars
            ):
                errors.append(f"scene {number}: bars needs 2-4 items with label, text and value above 0")
    return errors


def svg_problem(svg):
    """Drawings are put on the page as they are, so refuse anything that can run or load."""
    try:
        root = ET.fromstring(f"<svg>{svg}</svg>")
    except ET.ParseError as error:
        return f"svg is not valid: {error}"
    if len(root) == 0:
        return "svg is empty"
    allowed = {"g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan"}
    for element in root.iter():
        if element is not root and element.tag not in allowed:
            return f"svg may not use <{element.tag}>"
        for name, value in element.attrib.items():
            if name.lower().startswith("on") or "href" in name.lower() or "url(" in value.lower():
                return f"svg may not use {name}"
    return None


def time_words(words, spoken):
    """Give every written word its (start, end), from spoken words [(sounds, start, end)]."""
    # The voice says "1,200" as three words, so words are matched in stretches that end at the same punctuation.
    def stretches(items):
        out, stretch = [], []
        for item in items:
            stretch.append(item)
            if re.search(r"[.,!?;:][\"”’')]*$", item[0]):
                out.append(stretch)
                stretch = []
        return out + [stretch] if stretch else out

    written, heard = stretches([(word,) for word in words]), stretches(spoken)
    if len(written) != len(heard):
        written, heard = [[(word,) for word in words]], [spoken]
    timed = []
    for texts, sounds in zip(written, heard):
        if len(texts) == len(sounds):
            timed += [(start, end) for _, start, end in sounds]
            continue
        at, last = sounds[0][1], sounds[-1][2]
        weights = [len(text) + 2 for (text,) in texts]
        for weight in weights:
            end = at + (last - sounds[0][1]) * weight / sum(weights)
            timed.append((at, end))
            at = end
    return timed


def read_simply(script, says):
    """The quick computer voice: (audio samples, sample rate, when each word is said)."""
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(HERE / "models/kokoro-v1.0.onnx"), str(HERE / "models/voices-v1.0.bin"))
    # Read in one go, so the voice carries on from one sentence to the next the way a person does.
    audio, rate, sounds = kokoro.create_timed(
        " ".join(word for say in says for word in say), voice=script.get("voice", "am_puck"), speed=0.92,
        lang="en-us", continuous=True, sentence_pause=0.34, clause_pause=0.12)
    spoken, letters = [], []
    for sound in sounds:
        if sound.phoneme != " ":
            letters.append(sound)
        elif letters:
            spoken.append(("".join(x.phoneme for x in letters), letters[0].start, letters[-1].end))
            letters = []
    if letters:
        spoken.append(("".join(x.phoneme for x in letters), letters[0].start, letters[-1].end))
    return audio, rate, time_words([word for say in says for word in say], spoken)


def quiet_spot(audio, rate, last, first):
    """The sample to cut at between two scenes: the quietest moment near the end of one and the start of the next."""
    import numpy as np

    size = rate // 50
    low, high = int((min(last, first) - 0.08) * rate), int((max(last, first) + 0.08) * rate)
    spots = range(max(0, low), min(len(audio) - size, max(high, low + 1)), size // 2)
    return min(spots, key=lambda spot: float(np.abs(audio[spot: spot + size]).sum())) + size // 2


def speak(script, name=None):
    """Return (audio samples, sample rate, scenes with start, end and timed words)."""
    import numpy as np
    import soundfile

    story = "story" in script
    says = [scene["say"].split() for scene in script["scenes"]]
    if name and (natural := HERE / f"out/{name}.voice.json").exists():
        # real_voice.py has read this script: use that, and when it says each word.
        made = json.loads(natural.read_text())
        if made["says"] != [scene["say"] for scene in script["scenes"]]:
            sys.exit(f"{natural.name} reads older words: run real_voice.py again")
        audio, rate = soundfile.read(natural.with_suffix(".wav"), dtype="float32")
        times, least = made["times"], 0.06  # This voice already takes its own breaths.
    else:
        least = 0.38
        audio, rate, times = read_simply(script, says)

    # A beat between story scenes, a little longer when the story would end just short of a minute.
    # A scene can ask for a longer pause, so something can happen with nobody talking.
    pauses = [scene.get("pause", 0) for scene in script["scenes"]]
    beat = min(0.65, max(least, (STORY_SECONDS[0] + 0.5 - len(audio) / rate - sum(pauses)) / len(says))) if story else 0
    pieces, scenes, cut, done, silence = [], [], 0, 0, 0
    for number, (scene, say) in enumerate(zip(script["scenes"], says)):
        mine = times[done: done + len(say)]
        done += len(say)
        end = len(audio) if done == len(times) else quiet_spot(audio, rate, mine[-1][1], times[done][0])
        late = silence / rate
        breath = np.zeros(int(rate * (beat + pauses[number])), dtype=audio.dtype)
        silence += len(breath)
        scenes.append({**scene, "start": cut / rate + late, "end": (end + len(breath)) / rate + late,
                       "words": [{"text": word, "start": round(start + late, 3), "end": round(stop + late, 3)} for word, (start, stop) in zip(say, mine)]})
        pieces += [audio[cut:end], breath]
        cut = end
    return np.concatenate(pieces), rate, scenes


def dance(script):
    """Return (sound, sample rate, scenes): music instead of a voice, and a caption word on every beat."""
    scenes, at = [], 0
    for scene in script["scenes"]:
        start, end = at / 2, (at + scene["beats"]) / 2
        words = [{"text": word, "start": start + i / 2, "end": start + i / 2 + 0.5} for i, word in enumerate(scene["say"].split())]
        scenes.append({**scene, "start": start, "end": end, "words": words})
        at += scene["beats"]
    return *dance_track(at), scenes


def follow_recording(path, guide, rate, scenes):
    """Swap the guide voice for a recording of the same words, moving every time to match it."""
    import numpy as np

    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    recording = np.frombuffer(pcm, dtype=np.float32)
    loud = np.flatnonzero(np.abs(recording) > 0.02 * np.abs(recording).max())
    recording = recording[max(0, loud[0] - rate // 20): loud[-1] + rate // 4]
    hop = rate // 50
    path_guide, path_recording = align(sound_shape(guide, hop), sound_shape(recording, hop))

    def move(seconds):
        return round(float(np.interp(seconds * rate / hop, path_guide, path_recording)) * hop / rate, 3)

    moved = [{**scene, "start": move(scene["start"]), "end": move(scene["end"]),
              "words": [{**word, "start": move(word["start"]), "end": move(word["end"])} for word in scene["words"]]}
             for scene in scenes]
    moved[0]["start"], moved[-1]["end"] = 0.0, len(recording) / rate
    return recording, rate, moved


def sound_shape(audio, hop):
    """One row per 20 ms: how loud each of 24 pitch bands is, evened out so different voices compare."""
    import numpy as np

    size = hop * 2
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(audio, (0, size)), size)[::hop]
    power = np.abs(np.fft.rfft(frames * np.hanning(size))) ** 2
    edges = np.geomspace(3, power.shape[1] - 1, 25).astype(int)
    bands = np.log(np.stack([power[:, a:max(b, a + 1)].sum(1) for a, b in zip(edges, edges[1:])], 1) + 1e-4)
    return (bands - bands.mean(0)) / (bands.std(0) + 1e-6)


def align(a, b):
    """Dynamic time warping: matching frame numbers in a and b, both only moving forward."""
    import numpy as np

    cost = np.sqrt(np.maximum((a**2).sum(1)[:, None] + (b**2).sum(1)[None] - 2 * a @ b.T, 0))
    total = np.full((len(a) + 1, len(b) + 1), np.inf)
    total[0, 0] = 0
    for i, row in enumerate(cost.tolist(), 1):
        above, left = total[i - 1].tolist(), np.inf
        current = [np.inf]
        for j, here in enumerate(row, 1):
            left = here + min(above[j - 1], above[j], left)
            current.append(left)
        total[i] = current
    i, j, pairs = len(a), len(b), []
    while i and j:
        pairs.append((i - 1, j - 1))
        i, j = min(((i - 1, j - 1), (i - 1, j), (i, j - 1)), key=lambda step: total[step])
    return np.array(pairs[::-1]).T


def run(*command):
    result = subprocess.run([str(part) for part in command], cwd=HERE, capture_output=True, text=True)
    if result.returncode:
        sys.exit(f"{command[0]} failed:\n{result.stdout[-3000:]}\n{result.stderr[-3000:]}")
    return result


def split(frames, parts):
    """(first, last) frame of each part, covering every frame once."""
    edges = [round(frames * part / parts) for part in range(parts + 1)]
    return [(a, b - 1) for a, b in zip(edges, edges[1:]) if b > a]


def render_in_parts(video, props, sound, seconds, browser):
    """3D drawn without a graphics card uses one processor core per browser, so several browsers each draw a part."""
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder)
        run("npx", "remotion", "bundle", "src/index.ts", f"--out-dir={work / 'site'}")
        parts = split(int(seconds * STORY_FPS + 0.5), max(1, min(3, os.cpu_count() - 1)))  # Each needs about 3 GB of memory.
        files = [work / f"{number}.mp4" for number in range(len(parts))]
        with ThreadPoolExecutor(len(parts)) as pool:
            jobs = [pool.submit(run, "npx", "remotion", "render", work / "site", "Story", file, f"--props={props}", f"--frames={a}-{b}",
                                "--muted", "--concurrency=2", "--gl=swangle", "--timeout=120000", *browser)
                    for file, (a, b) in zip(files, parts)]
            for job in jobs:
                job.result()
        listing = work / "parts.txt"
        listing.write_text("".join(f"file '{file}'\n" for file in files))
        run("ffmpeg", "-y", "-f", "concat", "-safe", 0, "-i", listing, "-i", sound, "-map", "0:v", "-map", "1:a",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", video)


def check_video(path, seconds):
    info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path).stdout)
    streams = {stream["codec_type"]: stream for stream in info["streams"]}
    if "audio" not in streams:
        sys.exit("The video has no sound")
    if (streams["video"]["width"], streams["video"]["height"]) != (1080, 1920):
        sys.exit("The video is not 1080x1920")
    if abs(float(info["format"]["duration"]) - seconds) > 0.5:
        sys.exit("The video is not as long as its voice")
    volume = run("ffmpeg", "-i", path, "-af", "volumedetect", "-vn", "-f", "null", "-").stderr
    if float(re.search(r"mean_volume: (\S+) dB", volume)[1]) < -40:
        sys.exit("The video is almost silent")


def main(path, recording=None):
    import soundfile

    script = json.loads(Path(path).read_text())
    if errors := check_script(script):
        sys.exit("Fix the script first:\n- " + "\n- ".join(errors))
    name = Path(path).stem
    out, public = HERE / "out", HERE / "public"
    out.mkdir(exist_ok=True)
    public.mkdir(exist_ok=True)

    dancing = script.get("dance")
    audio, rate, scenes = dance(script) if dancing else speak(script, name)
    if recording:
        audio, rate, scenes = follow_recording(recording, audio, rate, scenes)
    seconds = len(audio) / rate
    shortest, longest = (10, 75) if dancing else STORY_SECONDS if "story" in script else (MIN_SECONDS, MAX_SECONDS)
    if not shortest <= seconds <= longest:
        sys.exit(f"The voice runs {seconds:.1f}s; edit the script to land between {shortest} and {longest}s")
    if "story" in script and not dancing:
        audio, rate = soundtrack(audio, rate, scenes)
    raw = out / f"{name}.raw.wav"
    soundfile.write(raw, audio, rate)
    run("ffmpeg", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5", "-ar", 48000, "-ac", 2, public / f"{name}.wav")
    raw.unlink()

    props = out / f"{name}.props.json"
    props.write_text(json.dumps(
        {"audio": f"{name}.wav", "seconds": seconds, "scenes": scenes,
         **{key: script[key] for key in ("palette", "story", "one_word") if key in script}}))
    video = out / f"{name}.mp4"
    browser = [f"--browser-executable={CHROMIUM}"] if CHROMIUM.exists() else []
    if "story" in script:
        render_in_parts(video, props, public / f"{name}.wav", seconds, browser)
    else:
        run("npx", "remotion", "render", "src/index.ts", "Short", video, f"--props={props}", f"--concurrency={os.cpu_count()}", *browser)
    check_video(video, seconds)
    print(f"{video} ({seconds:.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    main(*sys.argv[1:])
