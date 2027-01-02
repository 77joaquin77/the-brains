import unittest

from pace import check


def scene(start, end, words):
    step = (end - start) / words
    return {"start": start, "end": end, "words": [{"text": "a", "start": start + i * step, "end": start + (i + 1) * step} for i in range(words)]}


class PaceTest(unittest.TestCase):
    def test_quick_video_passes(self):
        self.assertEqual(check([scene(i * 3, i * 3 + 3, 8) for i in range(22)])[1], [])

    def test_slow_video_is_caught(self):
        slow = [scene(0, 4.5, 14), scene(4.5, 11, 4)]
        slow[1]["words"] = slow[1]["words"][-1:]
        found = " ".join(check(slow)[1])
        for problem in ("scene 2 lasts", "average shot", "first line", "first shot", "nobody talks"):
            self.assertIn(problem, found)


if __name__ == "__main__":
    unittest.main()
