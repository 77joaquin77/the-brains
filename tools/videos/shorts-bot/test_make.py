import json
import unittest

from make import HERE, align, check_script, dance, svg_problem, time_words
from narrate import passages, same_words


class MakeTest(unittest.TestCase):
    def setUp(self):
        self.script = json.loads((HERE / "examples/plane-window.json").read_text())

    def test_sample_is_valid(self):
        self.assertEqual(check_script(self.script), [])

    def test_reports_every_problem(self):
        self.script["sources"] = []
        self.script["scenes"][0]["say"] = " "
        del self.script["scenes"][1]["svg"]
        self.assertEqual(len(check_script(self.script)), 3)

    def test_empty_script_is_refused(self):
        self.assertTrue(check_script({}))

    def test_story_needs_known_scenes_and_words(self):
        story = json.loads((HERE / "examples/no-shadow.json").read_text())
        self.assertEqual(check_script(story), [])
        story["scenes"][0]["say"] = ""
        self.assertEqual(len(check_script({**story, "story": "missing"})), 2)

    def test_camera_cuts_are_checked(self):
        story = json.loads((HERE / "examples/goat-king-cast.json").read_text())
        self.assertEqual(check_script(story), [])
        story["scenes"][0]["cuts"] = [[1.5, 0.5]]
        self.assertEqual(len(check_script(story)), 1)

    def test_story_sound_is_checked_and_keeps_its_length(self):
        import numpy as np

        from sound import EFFECTS, MOODS, RATE, soundtrack

        story = json.loads((HERE / "examples/no-shadow.json").read_text())
        story["scenes"][0] |= {"music": "jazz", "effects": [["moo", 0, 1]]}
        self.assertEqual(len(check_script(story)), 2)
        voice = np.sin(np.arange(24000 * 6) / 20)
        scenes = [{"start": i * 2, "end": i * 2 + 2, "music": mood, "effects": [[name, 0.9, 1] for name in EFFECTS]} for i, mood in enumerate(MOODS)]
        sound, rate = soundtrack(voice, 24000, scenes)
        self.assertEqual((len(sound), rate), (RATE * 6, RATE))
        self.assertTrue(np.isfinite(sound).all())

    def test_voice_bot_casts_each_line_and_hears_mistakes(self):
        script = json.loads((HERE / "examples/goat-king-cast.json").read_text())
        self.assertEqual(check_script(script), [])
        cast, parts = passages(script)
        self.assertEqual({who for _, who, _, _ in parts}, set(cast))
        self.assertEqual(" ".join(say for say, *_ in parts), " ".join(scene["say"] for scene in script["scenes"]))
        self.assertLess(len(parts), len(script["scenes"]))  # Lines are joined, so the voice talks on.
        self.assertEqual([beat for *_, beat in parts if beat], [scene["beat"] for scene in script["scenes"] if scene.get("beat")])
        with self.assertRaises(SystemExit):
            passages({"scenes": [{"say": "Hi", "who": "nobody"}]})
        self.assertEqual(same_words("He burped.", "he burped"), 1)
        self.assertLess(same_words("Bring me your king!", "Thanks for watching"), 0.85)

    def test_refuses_drawings_that_run_or_load(self):
        for svg in (
            "<script>alert(1)</script>",
            '<circle r="1" onload="x()"/>',
            '<image href="https://example.com/a.png"/>',
            '<rect style="fill:url(https://example.com)"/>',
            "<g>",
            "",
        ):
            self.assertIsNotNone(svg_problem(svg), svg)

    def test_words_take_the_times_they_are_spoken(self):
        spoken = [("wˈʌn.", 2.0, 2.4), ("hoʊl,", 2.6, 3.0), ("jˈɛs", 3.1, 3.5)]
        self.assertEqual(time_words(["One.", "Hole,", "yes"], spoken), [(2.0, 2.4), (2.6, 3.0), (3.1, 3.5)])
        # "1,200" is said as two sounds here, so its stretch is shared out but the next one still lines up.
        spoken = [("wˈeɪz", 0.0, 0.3), ("twˈɛlv", 0.3, 0.6), ("hˈʌndɹɪd", 0.6, 0.9), ("tˈʌnz.", 0.9, 1.2), ("waʊ.", 1.5, 1.9)]
        times = time_words(["Weighs", "1,200", "tons.", "Wow."], spoken)
        self.assertEqual(len(times), 4)
        self.assertAlmostEqual(times[2][1], 1.2)
        self.assertEqual(times[3], (1.5, 1.9))

    def test_dance_runs_on_the_beat(self):
        script = {"title": "x", "description": "x", "story": "no-shadow", "dance": True, "scenes": [{"say": "Who wins?", "beats": 16}, {"say": "1. Duck", "beats": 8}]}
        self.assertEqual(check_script(script), [])
        sound, rate, scenes = dance(script)
        self.assertEqual(len(sound) / rate, 12)
        self.assertEqual((scenes[1]["start"], scenes[1]["end"], scenes[1]["words"][1]["start"]), (8, 12, 8.5))
        del script["scenes"][1]["beats"]
        self.assertEqual(len(check_script(script)), 1)

    def test_align_follows_a_slower_reading(self):
        import numpy as np

        guide = np.eye(6)
        slower = np.repeat(guide, 3, axis=0)
        a, b = align(guide, slower)
        for frame in range(6):
            self.assertEqual({int(x) // 3 for x in b[a == frame]}, {frame})


if __name__ == "__main__":
    unittest.main()
