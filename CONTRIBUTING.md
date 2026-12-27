# Contributing to OpenCode

OpenCode is for practicing open source contributions by fixing existing issues.

## How to Contribute
- Pick an open issue.
- Fix the code in the referenced file.
- Keep your change focused and simple.
- Open a pull request with a clear message about what you fixed.

## Important
- Do not add new challenge files for contribution practice.
- Do not add duplicate files.
- Do not add comments that reveal hidden bugs directly.

## Goal
Learn contribution flow in a beginner-friendly way: read an issue, fix it, and submit a clean PR.

## Verify your Level 8 contribution

1. Comment `/claim` on an open issue. Wait until GitHub shows you as the assignee.
2. Fork the repository. Change only the file linked in the issue, on your own branch.
3. In [OpenCodeX](https://opencodex-first-pr.impressivecube5.chatgpt.site/#issues), open **My contribution**, select your issue and copy the PR text.
4. Open a pull request to `silven-mohan/OpenCode` on `main`. Paste the text into the description on its own lines. It includes `Fixes #16` (with your issue number) and a hidden browser code. Keep your own summary of the fix. If you already opened a PR, edit its description.
5. Open **Checks** on the PR. The first run may need approval from a maintainer. If a check fails, open the failed step, fix the code and push to the same branch.
6. Return to the same browser and select **Verify my contribution**. Passing checks earn the badge. A maintainer reviews and merges separately.

The browser code only links the PR to your browser. It is public in the PR source. Never paste passwords or tokens. If you switch devices, copy fresh PR text and replace the old lines while the PR is open. The GitHub checks also work without a browser code.

### What to test

Keep the program's original input order. Print a clear result in English. Prompts are fine. You can use your own wording, capitalization and spacing. For yes/no checks, a short answer such as `Yes`, `False` or `Not a palindrome` is enough. Lists can use brackets, commas, spaces or separate lines. Keep the values in the requested order.

On valid input, finish successfully. For invalid input, print a clear message such as `Invalid input` and exit with status 0 or 1. A crash or Python traceback still fails.

Compile C as C17 with GCC. Use Python 3 with the standard library. Tests run without network access and stop after five seconds per input.

| Issue | Goal |
| --- | --- |
| #1 | Identify Armstrong numbers, including zero and six-digit numbers. |
| #2 | Tell whether a nonnegative integer is a palindrome. |
| #3 | Check a word ignoring case. |
| #4 | Read day, year and full English month name. Print the weekday (full name or first three letters) or report an invalid date, including leap years. |
| #5 | Check a 16-digit number with Luhn's algorithm. Print valid or invalid. Reject letters and short inputs. |
| #6 | Support all six menu conversions. Print the converted value. Two decimal places are enough. Allow N to exit. |
| #7 | Print the printable ASCII characters in order, one per line like `65: A`. Include codes 33–126. Space (32) is optional. |
| #8 | Identify prime numbers. One is not prime. Two is prime. |
| #9 | Print even or odd, including zero and negative integers. |
| #10, #11, #14 | Read n and r. Print the combination count, including when r is zero or equals n. |
| #12 | Read a count and one integer per line. Print the sorted list last, keeping duplicates. Allow zero items and reject negative counts. |
| #13 | Print primes up to and including the limit. Handle an empty list and reject negative limits. |
| #15 | Print even or odd. Reject invalid input like `--3`, decimals and words. |
| #16 | Print all positive factors in order, including 1 and the number itself. List a square root only once. |
