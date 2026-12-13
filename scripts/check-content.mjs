// Runs every lesson, exercise and note with real Python and compares the result with what the site shows.
import { spawnSync } from 'node:child_process';
import { runnerImport } from 'vite';

const { module: { lessons } } = await runnerImport('./src/lessons/index.ts');
const { module: { notes } } = await runnerImport('./src/notes/index.ts');

const checker = String.raw`
import contextlib, io, json, sys
data = json.loads(sys.stdin.buffer.read())
problems = []

def run(code, trace=None):
    out, names = io.StringIO(), {"__name__": "__main__"}
    program = compile(code, "main.py", "exec")
    with contextlib.redirect_stdout(out):
        sys.settrace(trace)
        try:
            exec(program, names)
        finally:
            sys.settrace(None)
    return out.getvalue(), names

def check(ok, where, message):
    if not ok:
        problems.append(f"{where}: {message}")

def failures(code, tests):
    """The calls that fail. Like the site, all tests share one run of the code."""
    _, names = run(code)
    failed = []
    for test in tests:
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                got = eval(test["call"], names)
            expected = eval(test["expected"], {})
            ok = got == expected and isinstance(got, bool) == isinstance(expected, bool)
        except Exception:
            ok = False
        if not ok:
            failed.append(test["call"])
    return failed

for lesson in data["lessons"]:
    where, steps = lesson["id"], lesson["steps"]
    visited = []
    def trace(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event == "line":
            visited.append(frame.f_lineno)
        return trace
    printed, names = run(lesson["code"], trace)
    check("\n".join(steps[-1].get("printed", [])) + "\n" == printed, where, f"last step does not show the real output: {printed!r}")
    for var in steps[-1].get("vars", []):
        check(repr(names.get(var["name"])) == var["value"], where, f"{var['name']} is really {names.get(var['name'])!r}")
    # A function call highlights its own line again after the body, so follow the trace loosely.
    position = 0
    for number, step in enumerate(steps, 1):
        line = step["line"]
        if number > 1 and line == steps[number - 2]["line"]:
            continue
        if line in visited[position:]:
            position += visited[position:].index(line)
        else:
            check(line in visited[:position] and step.get("printed"), where, f"step {number} highlights line {line} out of order")
        shown = [box["id"] for row in step["rows"] for box in row["boxes"]]
        check(len(shown) == len(set(shown)), where, f"step {number} repeats a box id")
    for exercise in lesson["exercises"]:
        name = f"{where} / {exercise['id']}"
        failed = failures(exercise["solution"], exercise["tests"])
        check(not failed, name, f"the solution fails {failed}")
        check(failures(exercise["starter"], exercise["tests"]), name, "the starter already passes")

for topic in data["notes"]:
    for card in topic["cards"]:
        printed, _ = run(card["code"])
        check(printed == card["output"] + "\n", f"{topic['id']} / {card['title']}", f"really prints {printed!r}")

ids = [e["id"] for lesson in data["lessons"] for e in lesson["exercises"]]
check(len(ids) == len(set(ids)), "exercises", "two exercises share an id")
print("\n".join(problems) or f"{len(data['lessons'])} lessons, {len(ids)} exercises and {sum(len(t['cards']) for t in data['notes'])} notes are correct")
sys.exit(bool(problems))
`;

const input = JSON.stringify({ lessons, notes });
for (const command of ['python3', 'python']) {
  const result = spawnSync(command, ['-c', checker], { input, encoding: 'utf8' });
  if (result.error || result.status === 9009) continue;
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}
console.error('Python was not found. Install Python 3.9 or newer to check the content.');
process.exit(1);
