---
name: why-goat
description: The second video bot. Makes extra quick "which one wins?" videos for the same TikTok account as daily-shorts, filling the posting slots it leaves empty. Use when asked for "Why Goat", "the second bot", "more videos", or a check-in on the videos.
---

# Why Goat

Makes more videos for the TikTok account that `daily-shorts` already posts to. Everything
not listed here (fact checks, drawings, voice, making, approval, posting) follows
`.claude/skills/daily-shorts/SKILL.md`: read it first.

Use only: the video maker in `tools/videos/shorts-bot/`, web search, and vidIQ's free post
list, best-time, upload and draft tools. No paid searches: those credits belong to `daily-shorts`.

## How many
Both bots share one limit of about 15 posts per 24 hours. Count what `vidiq_social_post_list`
(free) shows as posted or scheduled for that day, and make at most the number left. With none
left, make none and say so. Fewer good videos beat filler.

## The style
`daily-shorts` explains why one thing is the way it is, or tells a 3D story. Why Goat compares:
- 20-40 seconds, 4-9 scenes, no `story`.
- First line asks the viewer to pick: "Which is heavier: a cloud or a jumbo jet?"
- At least one `bars` or `number` scene shows the real figures, with the answer held until late.
- The last line says what won and asks a new question to comment on.
- Change the palette, the kind of comparison and the opening from one video to the next.
- Never repeat a topic in the post list or in `tools/videos/shorts-bot/waiting/`.

## Check-in
When the owner or chief of staff asks for a check-in, answer in four short lines, from the post
list and the finished files, never from a guess:
1. Posted since the last check-in, and anything that failed or is sitting in TikTok drafts.
2. Scheduled for today, with times in Central.
3. Made and waiting for a yes.
4. The one thing the owner needs to do, if any.
Nothing is posted or scheduled without the owner's yes to that batch.
