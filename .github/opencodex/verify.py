"""Validate the GitHub event and run one challenge in disposable containers."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import urllib.request

from cases import FILES, cases, correct

REPO = "silven-mohan/OpenCode"
IMAGE = "python:3.12-bookworm"
LIMIT = 65536


def require(condition, message):
    if not condition:
        raise SystemExit("Check failed. " + message)


def api(path):
    req = urllib.request.Request("https://api.github.com/repos/" + REPO + path,
        headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"], "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=15) as res:
        return json.load(res)


def plan(pr, read=api):
    require(pr["base"]["repo"]["full_name"] == REPO and pr["base"]["ref"] == "main",
            "Send your pull request to silven-mohan/OpenCode on main.")
    body = pr.get("body") or ""
    refs = re.findall(r"(?im)^[ \t]*fixes[ \t]+#([1-9]\d{0,7})[ \t]*\r?$", body)
    require(len(refs) == 1, "Add one line like 'Fixes #16' to your PR description. Use your issue number.")
    issue = int(refs[0])
    require(issue in FILES, "This issue has no Level 8 test yet.")
    task = read(f"/issues/{issue}")
    require("pull_request" not in task and task["state"] == "open", "Choose an open issue.")
    require([x["id"] for x in task["assignees"]] == [pr["user"]["id"]],
            "Claim this issue with /claim first. Wait for the bot, then edit the PR description to retry.")
    source = FILES[issue]
    require(f"[{source}]" in task["body"], "The task file changed. Ask a maintainer to review it.")
    changes = read(f"/pulls/{int(pr['number'])}/files?per_page=2")
    require(len(changes)==1 and changes[0]["status"] == "modified" and changes[0]["filename"] == source,
            "Only edit " + source + ". Undo any other file changes.")
    return issue, changes[0]["sha"]


def prepare():
    pr = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())["pull_request"]
    issue, blob = plan(pr)
    sha = pr["head"]["sha"]
    require(re.fullmatch("[a-f0-9]{40}",sha) and re.fullmatch("[a-f0-9]{40}",blob), "Invalid revision.")
    with open(os.environ["GITHUB_OUTPUT"],"a") as f:
        print(f"issue={issue}\nblob={blob}\nsha={sha}",file=f)
    print("Assignment and file confirmed for issue",issue)


def source_bytes(issue):
    path = FILES[issue]
    sha = os.environ["HEAD_SHA"]
    # Fetch objects only. Never check out or import a contributor's tree.
    subprocess.run(["git","fetch","--quiet","--no-tags","--depth=1","origin",
                    "refs/pull/" + str(int(os.environ["PR_NUMBER"])) + "/head"], check=True,timeout=45)
    def git(*args):
        return subprocess.check_output(["git", *args], timeout=10)
    require(git("rev-parse","FETCH_HEAD").decode().strip()==sha, "New commit detected. Wait for its check.")
    entry = git("ls-tree",sha,"--",path).decode().split()
    require(entry[:3] == ["100644","blob",os.environ["BLOB"]], "Keep the original file path and permissions.")
    require(0 < int(git("cat-file","-s",sha+":"+path)) <= LIMIT, "Please keep the solution under 64 KB.")
    return git("cat-file","blob",sha+":"+path)


def run_case(folder, c, stdin):
    # The only host file mounted into the sandbox is the submitted source.
    # Neither the tests, runner credentials nor GitHub workflow commands are passed in.
    command = ("gcc -std=c17 -Wall -Werror=format -Werror=implicit-function-declaration "
               "/src/main.c -lm -o /tmp/solution && exec /tmp/solution" if c
               else "exec python -I -B /src/main.py")
    cmd = ["docker","run","--rm","-i","--network=none","--read-only","--user=65534:65534",
           "--cap-drop=ALL","--security-opt=no-new-privileges","--pids-limit=32","--memory=256m",
           "--cpus=1","--ulimit","core=0","--ulimit","fsize=1048576:1048576",
           "--tmpfs","/tmp:rw,exec,nosuid,size=32m,mode=1777",
           "-v",str(folder)+":/src:ro","-w","/tmp",IMAGE,
           "timeout","-k","1","5","sh","-c",command]
    # Bound output on the host too. Do not print raw untrusted text to the runner.
    with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT) as p:
        try:
            p.stdin.write((stdin+"\n").encode())
            p.stdin.close()
        except BrokenPipeError:
            pass
        out = p.stdout.read(LIMIT+1)
        if len(out)>LIMIT:
            p.kill()
            raise SystemExit("Too much output. Check for an endless loop.")
        code = p.wait()
        require(code != 125, "The test container could not start. Ask a maintainer to retry.")
        return code, out.decode("utf-8", "replace")


def test(issue, data, runner=run_case):
    c = FILES[issue].endswith(".c")
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        source = folder / ("main.c" if c else "main.py")
        source.write_bytes(data)
        folder.chmod(0o755)
        source.chmod(0o444)
        count = 0
        for value, kind, expected in cases(issue):
            code, output = runner(folder,c,value)
            label = "Input " + (value.replace("\n", " ") or "(none)")
            require(code not in (124,137), label + " took too long. Check your loops.")
            # Some programs use exit(1) to signal a rejected input. Never accept a crash.
            rejected = (kind == "invalid" and code == 1 and
                        not re.search(r"Traceback \(most recent call last\)|fatal error:|: error:", output))
            require(code == 0 or rejected,
                    label + " — the program could not build or finish. Run it locally and check for errors.")
            require(correct(kind,expected,output), f"{label} — expected {kind} {expected}. Check your output.")
            count += 1
            print(f"Passed test {count}. {label}")
        require(count, "This task has no tests.")
        print(f"All {count} tests passed for {FILES[issue]}.")


def smoke():
    # Only small, unrelated programs. Exercise both runtimes on installation.
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        root.chmod(0o755)
        for c,fixture in [(False,b'print(input())'),(True,b'#include <stdio.h>\nint main(void){puts("ready");}')]:
            file = root / ("main.c" if c else "main.py")
            file.write_bytes(fixture)
            code,out = run_case(root,c,"ready")
            require(code==0 and out.strip()=="ready","Runtime unavailable for "+file.name)
            file.unlink()
    for i in FILES:
        require(Path(FILES[i]).is_file() and list(cases(i)), "Missing exercise or tests.")
    print("Both runtimes and all issue mappings are ready.")


if __name__ == "__main__":
    if sys.argv[1] == "prepare":
        prepare()
    elif sys.argv[1] == "smoke":
        smoke()
    elif sys.argv[1] == "test":
        n = int(os.environ["ISSUE"])
        test(n, source_bytes(n))
    else:
        raise SystemExit("Unknown operation")
