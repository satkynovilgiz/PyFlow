"""Runs a solution against test cases. The browser worker, the tests and verify-problems all use this file."""
import contextlib
import io
import json
import sys
import time

FILE = "<solution>"
OUTPUT_LIMIT = 10_000
VALUE_LIMIT = 2_000


class Output:
    """Collects what one test prints, up to a limit, so a print in a long loop cannot fill the memory."""

    def __init__(self):
        self.parts, self.size = [], 0

    def write(self, text):
        if self.size < OUTPUT_LIMIT:
            self.parts.append(text[:OUTPUT_LIMIT - self.size])
        self.size += len(text)
        return len(text)

    def flush(self):
        pass

    def text(self):
        return "".join(self.parts) + ("\n… output cut off" if self.size > OUTPUT_LIMIT else "")


class Missing(Exception):
    pass


def show(value):
    if isinstance(value, str):
        text = json.dumps(value, ensure_ascii=False)
    elif type(value) is list:
        text = "[" + ", ".join(show(item) for item in value) + "]"
    else:
        text = repr(value)
    return text if len(text) <= VALUE_LIMIT else text[:VALUE_LIMIT] + "…"


def same(actual, expected, close=False):
    if isinstance(actual, bool) or isinstance(expected, bool):
        return isinstance(actual, bool) and isinstance(expected, bool) and actual == expected
    if isinstance(expected, (list, tuple)):
        return isinstance(actual, (list, tuple)) and len(actual) == len(expected) and all(same(a, e, close) for a, e in zip(actual, expected))
    if isinstance(expected, (int, float)) and isinstance(actual, (int, float)):
        return abs(actual - expected) <= 1e-6 if close else actual == expected
    return type(actual) is type(expected) and actual == expected


def order_free(value):
    if isinstance(value, (list, tuple, set, frozenset)):
        return ("list", sorted((order_free(item) for item in value), key=repr))
    return (type(value).__name__, repr(value))


def explain(error, source):
    """Keeps the frames from the learner's code and drops the judge's own."""
    if isinstance(error, SyntaxError) and error.filename == FILE:
        code = (error.text or "").rstrip("\n")
        indent = len(code) - len(code.lstrip())
        pointer = " " * max(0, (error.offset or 1) - 1 - indent) + "^"
        return {"text": f"Line {error.lineno}\n    {code.strip()}\n    {pointer}\n{type(error).__name__}: {error.msg}", "line": error.lineno}
    if isinstance(error, Missing):
        return {"text": str(error), "line": None}
    lines, frames, trace = source.split("\n"), [], error.__traceback__
    while trace:
        if trace.tb_frame.f_code.co_filename == FILE:
            frames.append((trace.tb_lineno, trace.tb_frame.f_code.co_name))
        trace = trace.tb_next
    shown = frames if len(frames) <= 6 else frames[:3] + [None] + frames[-2:]
    text = []
    for frame in shown:
        if frame is None:
            text.append(f"… {len(frames) - 5} more calls")
            continue
        number, name = frame
        text.append(f"Line {number}" + ("" if name == "<module>" else f", in {name}"))
        if number <= len(lines):
            text.append("    " + lines[number - 1].strip())
    message = str(error)
    text.append(type(error).__name__ + (f": {message}" if message else ""))
    return {"text": "\n".join(text), "line": frames[-1][0] if frames else None}


def load(source, request):
    space = {"__name__": "__main__"}
    exec(compile(source, FILE, "exec"), space)
    name, kind = request["functionName"], request["kind"]
    target = space.get(name)
    if not callable(target):
        raise Missing(f"Your code needs a {kind} named {name}.")
    return target


def call(target, request, args):
    if request["kind"] == "class":
        operations, arguments = args
        item, results = target(*arguments[0]), [None]
        for operation, values in zip(operations[1:], arguments[1:]):
            if not hasattr(item, operation):
                raise Missing(f"Your class needs a method named {operation}.")
            results.append(getattr(item, operation)(*values))
        return results
    result = target(*args)
    if request.get("inPlace") == "all":
        return args[0]
    if request.get("inPlace") == "prefix":
        if type(result) is not int:
            raise Missing(f"Return the number of items to keep. Your function returned {show(result)}.")
        return args[0][:result]
    return result


def judge(text, started=lambda index: None):
    request = json.loads(text)
    source = request["source"]
    printed = Output()
    reference = checker = None
    if request.get("reference"):
        reference = load(request["reference"], request)
    if request.get("checker"):
        space = {}
        exec(request["checker"], space)
        checker = space["check"]

    # input() has nothing to read here, so it fails at once instead of waiting.
    stdin, sys.stdin = sys.stdin, io.StringIO("")
    try:
        with contextlib.redirect_stdout(printed), contextlib.redirect_stderr(printed):
            try:
                target = load(source, request)
            except BaseException as error:
                return json.dumps({"error": explain(error, source), "stdout": printed.text(), "results": []})
        results = []
        for index, case in enumerate(request["cases"]):
            started(index)
            fresh = lambda: json.loads(json.dumps(case["args"]))
            if "expected" in case:
                expected = case["expected"]
            else:
                try:
                    expected = call(reference, request, fresh())
                except Exception:
                    results.append({"passed": False, "stdout": "", "ms": 0, "error": {"text": "This input does not fit the problem. Check it against the constraints.", "line": None}})
                    continue
            output, error, actual = Output(), None, None
            begin = time.perf_counter()
            with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
                try:
                    actual = call(target, request, fresh())
                except BaseException as problem:
                    error = explain(problem, source)
            result = {"stdout": output.text(), "ms": (time.perf_counter() - begin) * 1000, "expected": show(expected)}
            if error:
                result.update(passed=False, error=error)
            else:
                compare = request.get("compare", "exact")
                try:
                    if compare == "custom":
                        passed = bool(checker(fresh(), actual, expected))
                    elif compare == "unordered":
                        passed = isinstance(actual, (list, tuple, set, frozenset)) and order_free(actual) == order_free(expected)
                    else:
                        passed = same(actual, expected, compare == "float")
                except Exception:
                    passed = False
                result.update(passed=passed, actual=show(actual))
            results.append(result)
            if not result["passed"] and request.get("stopOnFail"):
                break
        return json.dumps({"stdout": printed.text(), "results": results})
    finally:
        sys.stdin = stdin
