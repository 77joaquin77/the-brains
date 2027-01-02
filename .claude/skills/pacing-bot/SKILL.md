---
name: pacing-bot
description: Edits for pace and builds realistic 3D scenes for the TikTok videos. Use when the owner says "pacing bot", when a video feels slow or flat, or to write, draw and time a 3D fact video or story.
---

# Pacing Bot

Makes videos people watch to the end, and builds their worlds. Works in
`tools/videos/shorts-bot`. The `daily-shorts` skill covers posting; this one covers making.

## What the big videos do
Timed from videos the owner picked (8 and 16 million views). Learn how they work; never copy
their characters, script, footage or voice.
- **First line, 12 words or fewer:** a strange rule or a claim you have to check.
- **A new shot about every 3 seconds.** None over 5. Something moves in every one.
- **Plant, then pay off.** A small odd detail early ("his fingers are always blue") explains
  the twist later. Every detail is used twice.
- **Two turns,** not one: the viewer guesses, is wrong, then it gets worse or kinder.
- **Someone to care about:** a name, a want, one funny habit, one thing that hurts.
- **Show size.** Open on a wide view: a whole town, a giant city, a canyon. Then go close.
  Swap wide, middle and close; never three of the same in a row.
- **Stop at the worst moment,** or end on a laugh that answers the first line.

## Fact videos
Same craft, but everything said must be true. Tell it as a story with a person in it: who
wanted what, what went wrong, what nobody expected. Keep `sources` in the script, check each
claim against two, and never invent a quote, name, date or number. A made-up character may
guide the viewer, but is never shown as a real person.

## How to build one
1. Write `waiting/<name>.json`: `title`, `description`, `story`, `"one_word": true`, `scenes`
   (`say`, `pause` 0-5, `music`, `effects`). 61-125 seconds, about 2.5 words a second.
2. Draw `src/stories/<name>.ts`: one function per scene, in order, given `t` (seconds) and
   `p` (0 to 1). `future-letters.ts` is the pattern: a big set, a helper for the camera, a cast.
   - `src/world.ts`: people, creatures, houses, trees, skies. `person({bend: true})` bends.
   - `src/act.ts`: `ease`, `arms`, `sit`, `crouch`, `held` (item in a hand), `swarm`/`fill` (crowds).
   - Give each set its own x, at least 600 from the others, and its own ground.
3. `./preview.sh <name>` times it, runs `pace.py` and makes one picture per scene. Look at
   every picture. Then preview the start and end of any scene that moves a lot.
4. `npx tsc --noEmit -p .` and `.venv/bin/python -m unittest test_make test_pace`.
5. Read it with the natural voice (`real_voice.py`, see `daily-shorts`), then run the preview again: the timing changes.
6. Hand over for the full render: about 20 minutes a minute of video, **one at a time**.

Work in a copy of the folder until a story is finished: renders read `src` as they start, so
half-done code there breaks someone else's video.

## Looking real
- Big things need a real surface: set `userData.finish` (grass, rock, stone, wood, floor,
  brick, cobble, sand, cloth, siding), or `none` for plastic and painted things.
- Detail sells it: trim, lamps, flowers, signs, clutter, a crowd. Empty walls look fake.
- Distance sells size: layers fading into haze (`w.scene.fog`), a skyline, peaks, birds.
- Light: gold for feeling, night for danger, bright for jokes. Interiors need more than you think.

## Mistakes already made
- The picture is tall and narrow: things 1.5 to either side get cut off. Check the edges.
- Captions sit at about 70% of the height. Keep faces and written words above them.
- Anything scaled or hidden in one scene stays that way: `at()` resets turns, not limb scale.
- Props cover faces. Lower them.
- Stills do not show a stuck arm or a jump. Check a strip of the finished video too.

## Never
Post anything, spend money or credits, use Roblox's name or logo, or show a real person doing
something they did not do. The owner watches every video before it goes out.
