"""Behavioral checks for the OpenCode challenges. No learner code runs here."""
import re
import math
from datetime import date

FILES = {
    1: "C/Armstrong.c", 2: "C/Palindrome.c", 3: "C/StrPalindrome.c",
    4: "C/Date2Day.c", 5: "C/LuhnAlgorithm.c", 6: "C/TemperatureConverter.c",
    7: "C/AsciiValues.c", 8: "C/PrimeNumberDetector.c", 9: "C/EvenNOddFinder.c",
    10: "C/CombinationsCalculator.c", 11: "C/CombinationsCalculator.c",
    12: "Python/AsciiSort.py", 13: "Python/PrimeSeries.py",
    14: "Python/CombinationsCalc.py", 15: "Python/EvenOddChecker.py",
    16: "Python/FactorsCalculator.py"
}


def numbers(text):
    return [int(x) for x in re.findall(r"-?\d+", text)]


def answer(text):
    return re.split(r"[:=]", text)[-1].strip()


def correct(kind, expected, text):
    s = text.strip().lower()
    if not s:
        return False
    if kind == "invalid":
        return bool(re.search(r"\b(invalid|error|must|enter a valid|not valid|positive only|please enter)\b", s))
    if kind == "list":
        lists = re.findall(r"\[([^\[\]]*)\]", s)
        result = lists[-1] if lists else answer(s)
        return (numbers(result) == expected and bool(expected or lists or "none" in s or "no prime" in s or s.endswith(":")))
    if kind == "number":
        return bool(re.search(r"(?<![\d.\-])" + str(expected) + r"(?:\.0+)?\s*[.!]?$", s))
    if kind == "temp":
        values = re.findall(r"-?\d+(?:\.\d+)?", s)
        return bool(values) and abs(float(values[-1]) - expected) < 0.02
    if kind == "ascii":
        pairs = re.findall(r"^[ \t]*(\d+)[ \t]*(?::|=|->)[ \t]*(.)[ \t]*$", text, re.M)
        # Accept the printable ASCII range with or without a literal space at 32.
        return ([int(n) for n, _ in pairs] in [list(range(33, 127)), list(range(32, 127))]
                and all(ord(ch) == int(n) for n, ch in pairs)
                and not re.search(r"(?m)^\s*(?:12[7-9]|1[3-9]\d|2\d\d)\s*[:=]", text))
    if kind == "word":
        words = re.findall(r"\b(?:odd|even|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b",answer(s))
        return words == [expected] and not re.search(r"\bnot\s+" + expected + r"\b", s)
    if kind == "luhn":
        bad = bool(re.search(r"\b(fails?|invalid|does not pass|not valid|false)\b", s))
        good = bool(re.search(r"\b(pass(?:es)?|valid|true)\b", s))
        return good and not bad if expected else bad
    # A positive and a negative classification must not both be present.
    tail = answer(s)
    if kind == "prime" and re.search(r"\b(composite|neither)\b", tail):
        return not expected
    negative = bool(re.search(r"\b(not|non|isn['’]t|false|no)\b", tail))
    positive = bool(re.search(r"\b(" + kind + r"|true|yes)\b", tail))
    if expected:
        return positive and not negative
    return negative and (positive or bool(re.search(r"\b(false|no)\b", tail)))


def cases(issue):
    if issue in (1, 2, 3, 8):
        kind, yes, no = {
            1: ("armstrong", [0, 7, 153, 9474, 548834], [10, 152, 9475]),
            2: ("palindrome", [0, 7, 1221, 12321], [10, 1234, 1010]),
            3: ("palindrome", ["a", "Level", "MadAm", "ABba"], ["abc", "Code"]),
            8: ("prime", [2, 3, 17, 97], [1, 4, 25, 49])
        }[issue]
        for x in yes + no:
            yield str(x), kind, x in yes
    elif issue == 4:
        for d in [date(2000,1,1), date(2024,2,29), date(2025,6,5), date(1900,3,1)]:
            yield d.strftime("%d\n%Y\n%B"), "word", d.strftime("%A").lower()
        for day in ["31\n2025\nApril", "29\n1900\nFebruary", "0\n2024\nJuly"]:
            yield day, "invalid", "invalid date"
    elif issue == 5:
        for s in ["4111111111111111", "4242424242424242", "4111111111111112", "4242424242424243"]:
            yield s, "luhn", s.endswith(("11","42"))
        for s in ["123", "411111111111111a"]:
            yield s, "invalid", "invalid input"
    elif issue == 6:
        for unit, n, want in [("A1",0,273.15), ("A2",300,26.85), ("B1",212,100),
                              ("B2",100,212), ("C1",273.15,32), ("C2",32,273.15), ("B1",-40,-40)]:
            yield f"{unit[0]}\n{unit[1]}\n{n}\nN", "temp", want
    elif issue == 7:
        yield "", "ascii", "printable ASCII in order, for example 65: A"
    elif issue in (9,15):
        for n in [0, 1, -3, -8, 18, 57]:
            yield str(n), "word", "odd" if n % 2 else "even"
        if issue == 15:
            for x in ["--3", "abc", "2.5"]:
                yield x, "invalid", "invalid input"
    elif issue in (10,11,14):
        for n,r in [(0,0),(5,0),(5,2),(7,7),(8,3),(10,6)]:
            yield f"{n} {r}", "number", math.comb(n,r)
    elif issue == 12:
        for xs in [[4,1,4,-3], [1], [10,2,0,-2,3], []]:
            yield "\n".join(map(str, [len(xs), *xs])), "list", sorted(xs)
        yield "-1", "invalid", "invalid size"
    elif issue == 13:
        for n in [1, 2, 11, 20, 49]:
            yield str(n), "list", [p for p in range(2,n+1) if all(p % j for j in range(2,math.isqrt(p)+1))]
        yield "-5", "invalid", "invalid limit"
    elif issue == 16:
        for n in [1,6,12,17,25,36]:
            yield str(n), "list", [i for i in range(1,n+1) if n % i == 0]
    else:
        raise ValueError("No tests for this issue")
