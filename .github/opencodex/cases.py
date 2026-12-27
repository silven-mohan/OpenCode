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


def answer(text):
    """Ignore prompts, but keep multi-line results and punctuation like ':)'."""
    return re.split(r":(?![()])|=>?", text)[-1].strip()


def list_result(text, expected):
    # Accept Python lists, tuples, plain lines or comma-separated output.
    result = answer(text)
    groups = re.findall(r"\[([^\[\]]*)\]", result)
    if groups and result.endswith("]"):
        result = groups[-1]
    else:
        result = re.split(r"\b(?:are|is)\b|->", result)[-1].strip()
    if not expected:
        return (result in ("()", "{}", "none", "nil", "empty", "empty list", "no elements")
                or (not result and (bool(groups) or text.endswith(":")))
                or bool(re.fullmatch(r"no (?:prime(?: numbers)?s?|items|elements|numbers)(?: found)?[.!]?", result)))
    # Do not split decimals into two independent answers.
    if re.search(r"\d\.\d", result):
        return False
    values = re.findall(r"-?\d+", result)
    return (all(len(x) <= 16 for x in values)
            and [int(x) for x in values] == expected)


def ascii_table(text):
    rows = []
    for line in text.splitlines():
        line = line.lstrip()
        if not re.match(r"\d", line):
            continue
        pair = re.fullmatch(r"(\d{1,3})(?:[ \t]*(?:->|=>|:|=|\||-)[ \t]*|[ \t]+)(.)[ \t]*", line)
        if not pair or int(pair[1]) != ord(pair[2]):
            return False
        rows.append(int(pair[1]))
    return rows in (list(range(33, 127)), list(range(32, 127)))


def classification(kind, expected, text):
    tail = answer(text).rpartition("\n")[2]
    if tail in ("0", "1"):
        return bool(int(tail)) == expected
    # Consume complete negative phrases first, so "not valid" isn't also "valid".
    term = {
        "luhn": r"valid|pass(?:es|ed)?",
        "prime": r"prime",
        "palindrome": r"palindrom(?:e|ic)",
        "armstrong": r"armstrong|narcissistic",
    }[kind]
    negation = r"(?:not|non|isn['’]?t|doesn['’]?t|does not)[\s-]*(?:(?:a|an)\s+)?"
    negative = rf"\b(?:no|false|{negation}(?:{term})"
    if kind == "prime":
        negative += r"|neither (?:a )?prime nor (?:a )?composite|composite|neither"
    if kind == "luhn":
        negative += r"|invalid|fail(?:s|ed)?"
    remainder, count = re.subn(negative + r")\b", " ", tail)
    positive = re.search(rf"\b(?:yes|true|{term})\b", remainder)
    if expected:
        return bool(positive) and not count
    return bool(count) and not positive


def correct(kind, expected, text):
    s = text.strip().lower()
    if not s:
        return False
    if kind == "invalid":
        # Ignore an initial prompt when the program also printed an answer.
        if ":" in s and not re.search(r"\b(?:invalid|error)\b", s):
            s = answer(s) or s
        return bool(re.search(
            r"\b(?:invalid|error|must be|must have|must contain|enter a valid|not (?:a |an )?"
            r"(?:valid|integer|number|date|possible|allowed)|positive (?:numbers? )?only|"
            r"please enter (?:a |an )?(?:positive|non[- ]?negative|integer|whole)|"
            r"cannot be negative|can't be negative|out of range|wrong (?:input|date|size|length)|"
            r"does not exist|negative \w+ (?:is |are )?not allowed|digits only|integers only)\b", s))
    if kind == "list":
        return list_result(s, expected)
    if kind == "number":
        # Accept "10", "5C2 = 10.0" and "There are 10 combinations".
        match = re.search(r"(?<![\d.\-])(\d{1,12})(?:\.0+)?(?:\s+(?:ways?|combinations?))?[.!]?$", s)
        return bool(match) and int(match[1]) == expected
    if kind == "temp":
        values = re.findall(r"[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?", s)
        return bool(values) and abs(float(values[-1]) - expected) < 0.02
    if kind == "ascii":
        return ascii_table(text)
    if kind == "word":
        tail = answer(s)
        words = re.findall(r"\b(?:odd|even|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b", tail)
        return (bool(words) and all(word in (expected, expected[:3]) for word in words)
                and not re.search(r"\b(?:not|isn['’]?t|never|non)\b", tail))
    return classification(kind, expected, s)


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
                              ("B2",100,212), ("C1",273.15,32), ("C2",212,373.15), ("B1",-40,-40)]:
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
