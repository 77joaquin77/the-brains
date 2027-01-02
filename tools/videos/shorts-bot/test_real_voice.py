import unittest

from real_voice import parts, place


class RealVoiceTest(unittest.TestCase):
    def test_parts_keep_every_word_in_order(self):
        says = ["one two three"] * 13
        self.assertEqual(" ".join(parts(says)), " ".join(says))
        self.assertTrue(all(len(part.split()) >= 6 for part in parts(says)))

    def test_words_get_their_heard_times(self):
        times, score = place(["Hi,", "Milo."], [("hi", 0.1, 0.3), ("milo", 0.4, 0.9)], 1)
        self.assertEqual((times, score), ([(0.1, 0.3), (0.4, 0.9)], 1))

    def test_misheard_word_sits_between_its_neighbours(self):
        times, score = place(["a", "Finch", "b"], [("a", 0, 1), ("fetch", 1, 2), ("b", 2, 3)], 3)
        self.assertEqual(times[1], (1, 2))
        self.assertLess(score, 0.94)


if __name__ == "__main__":
    unittest.main()
