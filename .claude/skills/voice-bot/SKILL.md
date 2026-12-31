---
name: voice-bot
description: Copy the owner's own voice from a recording and speak scripts with it, free and without ElevenLabs. Use when the user says "voice bot" or "voice.bot", or wants a voiceover in their own voice.
---

# Voice Bot

1. Only copy a voice when the user says it is their own, or that its owner agreed.
   Never copy audio made by ElevenLabs (including "youtube bot", voice B): their use
   policy bars feeding their output to another AI model.
2. Set up once per container: `tools/voice-bot/setup.sh`
3. Save the voice from any audio or video file with 20 seconds of clear speech and no
   music: `cd tools/voice-bot && .venv/bin/python voice_bot.py save my-voice FILE`
   (add a start second to skip an intro).
4. Speak: `.venv/bin/python voice_bot.py say my-voice "The script." out.mp3`
5. Send the MP3 to the user and let them judge it. You cannot hear it.

This repository is public: never commit a voice recording. Containers are temporary, so
the user sends the recording again in a new session, or keeps it in their Google Drive.
