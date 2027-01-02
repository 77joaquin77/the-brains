#!/bin/bash
# ./preview.sh <story> [seconds...]: one small picture of every scene (or of the given moments), as out/<story>.jpg
# Works in any copy of this folder. Needs no sound and no full render.
set -e
cd "$(dirname "$0")"; story=$1; shift; mkdir -p out
times=$(.venv/bin/python - "$story" "$@" <<'P'
import json, sys
import make
name, asked = sys.argv[1], sys.argv[2:]
script = json.load(open(f"waiting/{name}.json"))
problems = make.check_script(script)
if problems: sys.exit("\n".join(problems))
audio, rate, scenes = make.speak(script, name)
json.dump({"audio": "", "seconds": len(audio) / rate, "scenes": scenes, "story": script["story"], "one_word": script.get("one_word", False)}, open(f"out/{name}.props.json", "w"))
print(" ".join(asked or [str(round(s["start"] + (s["end"] - s["start"]) * 0.6, 1)) for s in scenes]))
P
)
.venv/bin/python pace.py "out/$story.props.json" || true
work=$(mktemp -d); npx remotion bundle src/index.ts --out-dir="$work/site" >/dev/null 2>&1
i=0; for t in $times; do echo "$(printf %03d $i) $(python3 -c "print(round($t*24))")"; i=$((i+1)); done | xargs -P 2 -L 1 sh -c 'timeout 110 npx remotion still '"$work"'/site Story '"$work"'/$0.png --frame=$1 --props=out/'"$story"'.props.json --gl=swangle --timeout=100000 --browser-executable=/opt/pw-browsers/chromium --scale=0.3 >'"$work"'/$0.log 2>&1 || { echo "missed $0"; tail -3 '"$work"'/$0.log; }'
n=$(ls "$work"/*.png | wc -l); cat "$work"/*.png | ffmpeg -loglevel error -y -f image2pipe -i - -vf "tile=8x$(( (n+7)/8 ))" -frames:v 1 "out/$story.jpg"
echo "out/$story.jpg: $n pictures, 8 to a row"
