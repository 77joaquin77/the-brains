# Shorts Bot: short plan

Status: draft, awaiting approval. Nothing is built.

## Goal

Claude finds faceless Shorts and TikToks that are taking off, and this bot turns
the ideas into finished vertical videos with a voice. The owner approves each
video, then Claude posts it to their YouTube and TikTok.

## How one video gets made

1. **Find.** Claude searches for faceless Shorts and TikToks beating their
   creator's usual views, and notes each one's hook, pacing, length and style.
2. **Write.** Claude writes a new script in a winning format, checks its facts
   against sources, and saves the video as one file: title, scenes, spoken lines,
   on-screen words, sources, and links to the videos that inspired it.
3. **Make.** One command turns that file into a 1080x1920 MP4 of 20 to 40 seconds:
   free voice, animated scenes, captions in time with the voice.
4. **Check.** The bot stops with a clear error if the file is incomplete, a scene
   is empty, the length is wrong, or the video has no sound.
5. **Approve.** The owner watches the video and chooses privacy, comments and the
   AI label. Nothing posts without a yes for that video.
6. **Learn.** Claude compares views with earlier videos to choose the next idea.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. Animated graphics, free voice (proposed)** | No credits per video; not realistic footage |
| B. AI video clips | Realistic, but about 180 credits per 30 seconds |
| C. Graphics plus a 4-second AI hook | About 24 credits per video; can be added to A later |

The owner was offered all three and has not picked one. A is the recommendation.

## What gets built

- `tools/videos/shorts-bot/`: the video maker, following the existing Remotion
  project beside it. It shares no code with the CodeLocal product.
- Four reusable scene types: big hook text, labelled diagram, number or
  comparison, and closing line. New types are added only when a script needs one.
- Voice: Kokoro, an open voice model that runs locally.
- A short instruction file so Claude can run steps 1 to 6 when asked to
  "make a Short".
- Tests for the file checks and caption timing, plus one full sample video.

## Rules

- Learn from formats; never copy a script, footage, voice or character.
- "Same prompts" means prompts written from studying a video. Creators' real
  prompts are not public.
- No paid step runs without a yes to its price. Each research search costs
  5 vidIQ credits.
- No account names, keys or finished videos are saved in the repository.

## Not in the first version

Automatic posting, a daily schedule, AI video clips, background music, a website.

## Build order

1. Voice and captions from a script file.
2. The four scene types and the one-command MP4.
3. Checks and tests.
4. Claude's instructions, then one real Short for the owner to review.

## Tested so far

- Kokoro installed and spoke a 7-second line in about 2 seconds.
- ffmpeg produced a 1080x1920 MP4 with that voice.
- Not tested: rendering with Remotion here, uploading, or posting.

## Open questions for the owner

- Approve approach A?
- Is "surprising how-does-that-work facts" the right topic?
