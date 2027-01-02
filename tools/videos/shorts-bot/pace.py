"""Pacing Bot's check: is a 3D video quick enough to keep people watching?

    .venv/bin/python pace.py out/<name>.props.json

The limits come from timing videos with 8 and 16 million views: a new shot about every
3 seconds, a short first line, and never a long stretch with nothing said.
"""
import json
import sys
from statistics import mean


def check(scenes):
    """Return (numbers, problems) for timed scenes."""
    words = [word for scene in scenes for word in scene["words"]]
    shots = [scene["end"] - scene["start"] for scene in scenes]
    gaps = [(after["start"] - before["end"], before["end"]) for before, after in zip(words, words[1:])]
    quiet, quiet_at = max(gaps, default=(0, 0))
    hook = len(scenes[0]["words"])
    numbers = {"seconds": round(scenes[-1]["end"], 1), "shots": len(shots), "average shot": round(mean(shots), 1),
               "longest shot": round(max(shots), 1), "first line": f"{hook} words", "longest quiet": round(quiet, 1)}
    problems = [f"scene {number} lasts {length:.1f} s: cut it in two or trim the pause" for number, length in enumerate(shots, 1) if length > 5]
    if mean(shots) > 3.6:
        problems.append(f"the average shot is {mean(shots):.1f} s: aim for about 3")
    if hook > 12:
        problems.append(f"the first line has {hook} words: use 12 or fewer")
    if shots[0] > 4:
        problems.append(f"the first shot lasts {shots[0]:.1f} s: get to the second one by 4")
    if quiet > 3.5:
        problems.append(f"nobody talks for {quiet:.1f} s at {quiet_at:.0f} s: 3.5 is the limit")
    return numbers, problems


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    numbers, problems = check(json.load(open(sys.argv[1]))["scenes"])
    print(", ".join(f"{name} {value}" for name, value in numbers.items()))
    print("\n".join(problems) or "Pacing is good.")
    sys.exit(bool(problems))
