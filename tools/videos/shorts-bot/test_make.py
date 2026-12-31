import json
import unittest

from make import HERE, align, check_script, svg_problem, time_words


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

    def test_words_fill_the_sentence_in_order(self):
        words = time_words("One tiny hole.", 2.0, 1.5)
        self.assertEqual([w["text"] for w in words], ["One", "tiny", "hole."])
        self.assertEqual(words[0]["start"], 2.0)
        self.assertAlmostEqual(words[-1]["end"], 3.5, places=2)
        for before, after in zip(words, words[1:]):
            self.assertEqual(before["end"], after["start"])

    def test_align_follows_a_slower_reading(self):
        import numpy as np

        guide = np.eye(6)
        slower = np.repeat(guide, 3, axis=0)
        a, b = align(guide, slower)
        for frame in range(6):
            self.assertEqual({int(x) // 3 for x in b[a == frame]}, {frame})


if __name__ == "__main__":
    unittest.main()
