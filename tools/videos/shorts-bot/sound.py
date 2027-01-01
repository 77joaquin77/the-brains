"""Music and sound effects for story videos, all made here from maths, so nothing is borrowed."""
import numpy as np

RATE = 48000
rng = np.random.default_rng(7)


def clock(seconds):
    return np.arange(int(RATE * seconds)) / RATE


def noise(seconds, low, high):
    """Hiss with only the pitches between low and high."""
    size = int(RATE * seconds)
    spectrum = np.fft.rfft(rng.standard_normal(size))
    pitch = np.fft.rfftfreq(size, 1 / RATE)
    spectrum[(pitch < low) | (pitch > high)] = 0
    sound = np.fft.irfft(spectrum, size)
    return sound / np.abs(sound).max()


def sweep(seconds, start, end):
    """A tone sliding from one pitch to another."""
    t = clock(seconds)
    return np.sin(2 * np.pi * np.cumsum(start * (end / start) ** (t / seconds)) / RATE)


def fade(sound, attack, decay):
    t = np.arange(len(sound)) / RATE
    return sound * np.minimum(1, t / attack) * np.exp(-t / decay) * np.minimum(1, (len(sound) / RATE - t) / 0.02)


def knock():
    return fade(sweep(0.35, 150, 60), 0.002, 0.07) + 0.4 * fade(noise(0.35, 200, 1500), 0.001, 0.02)


def boom():
    return fade(sweep(1.8, 95, 28), 0.004, 0.55) + 0.55 * fade(noise(1.8, 30, 900), 0.004, 0.3)


def growl():
    t = clock(1.3)
    rough = np.tanh(3 * np.sin(2 * np.pi * 52 * t + 2.5 * np.sin(2 * np.pi * 23 * t)))
    return (0.7 * rough + 0.5 * noise(1.3, 60, 420)) * np.sin(np.pi * t / 1.3) ** 0.7


def quack():
    t = clock(0.17)
    voice = np.tanh(4 * np.sin(2 * np.pi * (330 - 500 * t) * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 950 * t))
    one = fade(voice, 0.008, 0.07)
    return np.concatenate([one, np.zeros(RATE // 14), one * 0.8])


def creak():
    t = clock(1.1)
    ticks = np.maximum(0, np.sin(2 * np.pi * (14 + 16 * t) * t)) ** 6
    return ticks * np.sin(2 * np.pi * (420 + 190 * t) * t) * np.sin(np.pi * t / 1.1)


def chomp():
    return np.concatenate([fade(noise(0.09, 500, 5000), 0.002, 0.03), fade(sweep(0.4, 190, 55), 0.002, 0.1) + 0.5 * fade(noise(0.4, 150, 2200), 0.002, 0.05)])


def whoosh():
    t = clock(0.45)
    return noise(0.45, 400, 3800) * np.sin(np.pi * t / 0.45) ** 3


def riser():
    t = clock(1.6)
    return (0.5 * sweep(1.6, 90, 520) + 0.5 * noise(1.6, 300, 4000)) * (t / 1.6) ** 2.5


def chime():
    return sum(np.pad(fade(np.sin(2 * np.pi * pitch * clock(1.2)), 0.003, 0.35), (int(RATE * 0.09 * i), int(RATE * 0.09 * (3 - i))))
               for i, pitch in enumerate((523, 659, 784, 1047))) * 0.5


def heartbeat():
    one = fade(sweep(0.3, 75, 42), 0.004, 0.09)
    return np.concatenate([one, one * 0.7] * 2)


def swish():
    return whoosh()[RATE // 12: RATE // 3] * np.hanning(RATE // 3 - RATE // 12)


def steps():
    one = fade(noise(0.22, 90, 1400), 0.002, 0.03) + fade(sweep(0.22, 130, 70), 0.002, 0.04)
    return np.concatenate([one, one * 0.8] * 2)


def pop():
    return fade(sweep(0.12, 380, 1100), 0.003, 0.035)


def ding():
    t = clock(1)
    return fade(np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 2640 * t) + 0.25 * np.sin(2 * np.pi * 3990 * t), 0.002, 0.25)


def thud():
    return fade(sweep(0.4, 120, 45), 0.002, 0.09) + 0.35 * fade(noise(0.4, 60, 700), 0.002, 0.05)


def crack():
    out = np.zeros(int(RATE * 0.5))
    for at, level in ((0, 1), (0.05, 0.5), (0.09, 0.8), (0.17, 0.35), (0.26, 0.2)):
        start = int(at * RATE)
        part = fade(noise(0.2, 900, 9000), 0.001, 0.018) * level
        out[start:start + len(part)] += part
    return out + 0.5 * fade(sweep(0.5, 210, 70), 0.002, 0.07)


def splash():
    return fade(noise(1.1, 500, 7000), 0.02, 0.25) + 0.6 * fade(sweep(1.1, 260, 90), 0.004, 0.08)


def zap():
    t = clock(0.5)
    return fade(np.sign(np.sin(2 * np.pi * (900 - 1100 * t) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 47 * t)), 0.004, 0.16)


def wind():
    t = clock(2.2)
    return noise(2.2, 200, 1300) * np.sin(np.pi * t / 2.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t))


def clang():
    t = clock(1.2)
    return fade(sum(np.sin(2 * np.pi * 310 * k * t) for k in (1, 2.32, 3.1, 4.61)), 0.001, 0.28) + 0.4 * fade(noise(1.2, 2000, 8000), 0.001, 0.02)


def beep():
    one = np.sin(2 * np.pi * 980 * clock(0.11)) * np.hanning(int(RATE * 0.11))
    return np.concatenate([one, np.zeros(RATE // 14), one])


def gasp():
    t = clock(0.5)
    return noise(0.5, 900, 3200) * (t / 0.5) ** 1.5 * np.minimum(1, (0.5 - t) / 0.05)


def alarm():
    t = clock(1.4)
    return np.tanh(2 * np.sin(2 * np.pi * np.where((t * 2.9).astype(int) % 2, 620, 830) * t)) * np.minimum(1, (1.4 - t) / 0.1)


def sparkle():
    return sum(np.pad(fade(np.sin(2 * np.pi * pitch * clock(0.6)), 0.002, 0.12), (int(RATE * 0.05 * i), int(RATE * 0.05 * (5 - i))))
               for i, pitch in enumerate((1568, 2093, 1760, 2349, 2637, 3136)))


EFFECTS = {make.__name__: make for make in (
    knock, boom, growl, quack, creak, chomp, whoosh, riser, chime, heartbeat, swish, steps, pop, ding, thud,
    crack, splash, zap, wind, clang, beep, gasp, alarm, sparkle)}
# Beats per minute, then four chords as notes above the low A (110 Hz), then whether a drum plays.
MOODS = {
    "playful": (112, ((3, 7, 10), (10, 14, 17), (0, 3, 7), (8, 12, 15)), False),
    "tense": (92, ((0, 3, 7), (0, 3, 8), (0, 3, 7), (-1, 2, 7)), True),
    "epic": (100, ((0, 7, 12), (-4, 3, 8), (3, 10, 15), (-2, 5, 10)), True),
}


def music(mood, seconds):
    speed, chords, drum = MOODS[mood]
    beat = 60 / speed
    track = np.zeros(int(RATE * (seconds + 3)))

    def put(sound, at, level):
        start = int(at * RATE)
        end = min(len(track), start + len(sound))
        track[start:end] += sound[: end - start] * level

    for step in range(int(seconds / (beat / 2)) + 1):
        chord = chords[(step // 8) % 4]
        at = step * beat / 2
        note = 110 * 2 ** (chord[(0, 1, 2, 1)[step % 4]] / 12)
        if mood == "playful":  # A plucky toy piano.
            t = clock(0.5)
            put(fade(np.sin(2 * np.pi * note * 4 * t) + 0.4 * np.sin(2 * np.pi * note * 8 * t), 0.002, 0.12), at, 0.3)
        else:  # Low pulsing strings.
            put(fade(sum(np.sin(2 * np.pi * note * k * clock(0.4)) / k for k in (1, 2, 3, 4)), 0.01, 0.14), at, 0.32)
        if step % 8 == 0:
            t = clock(beat * 4 + 0.4)
            swell = np.minimum(1, t / 0.3) * np.minimum(1, (t[-1] - t) / 0.4)
            for tone in chord:
                pitch = 110 * 2 ** (tone / 12) * (2 if mood == "epic" else 1)
                put(swell * sum(np.sin(2 * np.pi * pitch * k * drift * t) / k for k in (1, 2, 3) for drift in (1, 1.004)), at, 0.07)
        if drum and step % 4 == 0:
            put(fade(sweep(0.5, 110, 40), 0.003, 0.14), at, 0.8)
    track = track[: int(RATE * seconds)]
    edge = min(len(track) // 2, int(RATE * 0.12))
    track[:edge] *= np.linspace(0, 1, edge)
    track[-edge:] *= np.linspace(1, 0, edge)
    return track / np.abs(track).max()


def dance_track(beats):
    """Our own party beat at 120 a minute. It grows every 8 beats and goes biggest at the end. Returns (sound, rate)."""
    beat = 0.5
    track = np.zeros(int(RATE * beat * beats))

    def put(sound, at, level):
        start = int(at * beat * RATE)
        end = min(len(track), start + len(sound))
        if start < end:
            track[start:end] += sound[: end - start] * level

    def note(tone, seconds, decay, bright):
        t = clock(seconds)
        pitch = 110 * 2 ** (tone / 12)
        return fade(sum(np.sin(2 * np.pi * pitch * k * t) / k for k in range(1, bright)), 0.004, decay)

    kick, hat = fade(sweep(0.35, 150, 45), 0.001, 0.1), fade(noise(0.08, 7000, 15000), 0.001, 0.018)
    clap = fade(noise(0.25, 900, 6500), 0.001, 0.055)
    roots = (0, 0, -4, -2)  # A, A, F, G
    tune = (12, None, 15, 12, None, 19, 17, 15, 12, None, 10, 12, None, 15, 10, 7)
    finale = beats - 16
    for step in range(beats * 4):  # Quarter beats.
        at, root = step / 4, roots[step // 16 % 4]
        big = at >= finale
        if step % 4 == 0:
            put(kick, at, 0.95)
        if step % 8 == 4 and at >= 4:
            put(clap / np.abs(clap).max(), at, 0.42)
        if step % 4 == 2 or (big and step % 2 == 1):
            put(hat / np.abs(hat).max(), at, 0.17)
        if step % 4 != 0 and at >= 2:
            put(note(root - 12 + (12 if step % 4 == 3 else 0), 0.2, 0.08, 6), at, 0.26)  # The bass bounces between kicks.
        tone = tune[step // 2 % 16] if step % 2 == 0 else None
        if tone is not None and at >= 4:
            put(note(tone + 12, 0.35, 0.1, 5), at, 0.2)
            put(note(tone + 12, 0.35, 0.1, 5), at + 0.75, 0.06)
            if big:
                put(note(tone + 24, 0.3, 0.08, 4), at, 0.1)
        if step % 8 == 2 and at >= 4:
            for tone in (0, 3 if root == 0 else 4, 7):
                put(note(root + 12 + tone, 0.3, 0.11, 7), at, 0.09)
    for at in range(4, beats, 8):  # A rush of air into every new dancer, and a crash on the change.
        rush = riser()[-int(RATE * 0.5):]
        put(rush / np.abs(rush).max(), at - 1, 0.25)
        put(fade(noise(1.2, 3500, 14000), 0.001, 0.3), at, 0.12)
    track[-RATE // 20:] *= np.linspace(1, 0, RATE // 20)
    return np.tanh(track * 1.1), RATE


def soundtrack(voice, rate, scenes):
    """Lay music and effects under the voice. Returns (sound, rate)."""
    size = int(len(voice) / rate * RATE)
    voice = np.interp(np.arange(size) * rate / RATE, np.arange(len(voice)), voice)
    voice = voice / np.abs(voice).max()
    bed, hits = np.zeros(size), np.zeros(size)
    at = 0
    while at < len(scenes):  # Neighbouring scenes with one mood share one unbroken tune.
        mood, last = scenes[at].get("music"), at
        while last + 1 < len(scenes) and scenes[last + 1].get("music") == mood:
            last += 1
        if mood:
            start = int(scenes[at]["start"] * RATE)
            part = music(mood, scenes[last]["end"] - scenes[at]["start"])[: size - start]
            bed[start:start + len(part)] += part
        at = last + 1
    for scene in scenes:
        # The videos this follows put a sound on almost every cut, so a scene without one gets a soft swish.
        for name, when, level in scene.get("effects") or [["swish", 0, 0.45]]:
            start = int((scene["start"] + when * (scene["end"] - scene["start"])) * RATE)
            part = EFFECTS[name]()
            part = part[: size - start] / np.abs(part).max() * level
            hits[start:start + len(part)] += part
    # Everything else steps back while someone is talking.
    window = int(RATE * 0.15)
    talking = np.convolve(np.abs(voice), np.ones(window) / window, "same")
    talking = np.minimum(1, talking / 0.06)
    return np.clip(voice * 0.8 + bed * (0.24 - 0.155 * talking) + hits * (0.55 - 0.22 * talking), -1, 1), RATE
