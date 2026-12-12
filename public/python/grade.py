import io
import json
import sys
import traceback


def _problem(error):
    """One readable line, with the line number in the learner's own code when there is one."""
    line = error.lineno if isinstance(error, SyntaxError) else next(
        (frame.lineno for frame in reversed(traceback.extract_tb(error.__traceback__)) if frame.filename == "<user>"), None)
    return {"error": f"{type(error).__name__}: {error}", "line": line}


def grade_code(src, tests):
    """Run the code once, then compare each call with the value of its expected expression."""
    old_out, old_in = sys.stdout, sys.stdin
    sys.stdout, sys.stdin = io.StringIO(), io.StringIO()
    names = {"__name__": "__main__"}
    results = []
    failure = None
    try:
        try:
            exec(compile(src, "<user>", "exec"), names)
        except BaseException as error:
            failure = _problem(error)
        else:
            for item in tests:
                try:
                    actual = eval(item["call"], names)
                    expected = eval(item["expected"], {})
                    passed = type(actual) is type(expected) and actual == expected
                    results.append({"passed": passed, "actual": repr(actual)[:200]})
                except BaseException as error:
                    results.append({"passed": False, **_problem(error)})
    finally:
        sys.stdout, sys.stdin = old_out, old_in
    return json.dumps({"results": results, "failure": failure})
