"""Run with python3 -m unittest discover -s .github/opencodex."""
from contextlib import redirect_stdout
from io import StringIO
import unittest

from cases import FILES, cases, correct
import verify


class GraderTests(unittest.TestCase):
    def test_each_challenge_has_its_own_file(self):
        self.assertEqual(len(FILES), len(set(FILES.values())),
                         "Two issue numbers point to the same challenge file")

    def test_flexible_answers(self):
        for kind, expected, output in [
            ("palindrome", True, "Enter a word: YES!"),
            ("palindrome", False, "not palindromic"),
            ("armstrong", True, "True"),
            ("prime", False, "Non-prime"),
            ("prime", False, "1 is neither prime nor composite."),
            ("luhn", True, "passes Luhn's Algorithm :)"),
            ("luhn", False, "does not pass Luhn's Algorithm :("),
            ("luhn", False, "No"),
            ("word", "saturday", "Day: SAT."),
            ("word", "odd", "Your number is ODD!"),
            ("number", 10, "There are 10 combinations."),
            ("number", 10, "5C2 = 10.00"),
            ("temp", 373.15, "212 F = 373.15 K"),
            ("list", [1, 5, 25], "Factors of 25 are 1, 5, 25"),
            ("list", [-2, 0, 0], "Sorted:\n-2\n0\n0"),
            ("list", [], "No primes found!"),
            ("list", [], "[]"),
            ("invalid", None, "Size cannot be negative"),
            ("invalid", None, "Not an integer"),
        ]:
            with self.subTest(output=output):
                self.assertTrue(correct(kind, expected, output))

    def test_wrong_results(self):
        for kind, expected, output in [
            ("prime", True, "not prime"), ("prime", False, "prime"),
            ("prime", False, "yes and no"),
            ("palindrome", True, "not a palindrome"),
            ("luhn", True, "invalid"), ("luhn", False, "valid"),
            ("word", "monday", "Tuesday"), ("word", "even", "even or odd"),
            ("number", 10, "-10"), ("number", 10, "110"),
            ("temp", 373.15, "597.15 K"),
            ("list", [1, 2, 2], "1, 2"), ("list", [1, 2], "2, 1"),
            ("list", [1, 2], "1.2"), ("list", [], "No primes found! 2"),
            ("invalid", None, "Please enter a number: even"),
        ]:
            with self.subTest(output=output):
                self.assertFalse(correct(kind, expected, output))

    def test_ascii(self):
        for sep in (" ", ": ", " -> ", " = ", "\t"):
            table = "\n".join(f"{n}{sep}{chr(n)}" for n in range(33, 127))
            self.assertTrue(correct("ascii", None, table))
            self.assertFalse(correct("ascii", None, table.replace("65"+sep+"A", "65"+sep+"Z")))
            self.assertFalse(correct("ascii", None, table + "\n127: ?"))

    def test_all_exercises_accept_short_results(self):
        for issue in FILES:
            with self.subTest(issue=issue), redirect_stdout(StringIO()):
                answers = {}
                for value, kind, want in cases(issue):
                    self.assertFalse(correct(kind, want, ""))
                    if kind == "ascii":
                        want = "\n".join(f"{n}: {chr(n)}" for n in range(32, 127))
                    answers[value] = (int(kind == "invalid"), str(want))
                verify.test(issue, b"", lambda folder, c, value: answers[value])

    def test_errors_cannot_pass_as_input_validation(self):
        def run(folder, c, value):
            if value != "--3":
                return 0, "odd" if int(value) % 2 else "even"
            return (1, "Traceback (most recent call last):\nValueError: invalid input")
        with redirect_stdout(StringIO()), self.assertRaisesRegex(SystemExit, "Input --3"):
            verify.test(15, b"", run)


if __name__ == "__main__":
    unittest.main()
