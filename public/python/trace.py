import io
import json
import sys


class StepLimit(BaseException):
    """Derives from BaseException so that 'except Exception' in a lesson cannot swallow it."""


def _repr(value, limit):
    try:
        text = repr(value)
    except Exception:
        text = f"<{type(value).__name__}>"
    return text if len(text) <= limit else text[:limit - 1] + "…"


def _short(value):
    name = type(value).__name__
    if isinstance(value, (list, tuple)):
        return {"type": name, "items": [_repr(item, 20) for item in value[:12]], "more": len(value) > 12}
    if isinstance(value, dict):
        pairs = list(value.items())
        return {"type": name, "items": [f"{_repr(key, 12)}: {_repr(item, 14)}" for key, item in pairs[:10]], "more": len(pairs) > 10}
    return {"type": name, "repr": _repr(value, 60)}


def _vars(names):
    return {name: _short(value) for name, value in list(names.items())
            if not name.startswith("__") and not callable(value) and not isinstance(value, type(sys))}


def trace_code(src, stdin_lines, max_steps=800):
    steps, buffer, old_out, old_in = [], io.StringIO(), sys.stdout, sys.stdin
    sys.stdin = io.StringIO("".join(line + "\n" for line in stdin_lines))
    names = {"__name__": "__main__"}

    def printed():
        return buffer.getvalue()[-1500:]

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<user>":
            return None
        if event == "line":
            if len(steps) >= max_steps:
                raise StepLimit
            steps.append({"line": frame.f_lineno, "func": frame.f_code.co_name,
                          "vars": _vars(frame.f_locals), "stdout": printed()})
        return tracer

    error = limit = None
    sys.stdout = buffer
    try:
        code = compile(src, "<user>", "exec")
        sys.settrace(tracer)
        exec(code, names)
    except StepLimit:
        limit = max_steps
    except BaseException as problem:
        error = f"{type(problem).__name__}: {problem}"
    finally:
        sys.settrace(None)
        sys.stdout, sys.stdin = old_out, old_in
    steps.append({"line": None, "func": "<module>", "vars": _vars(names), "stdout": buffer.getvalue(), "end": True})
    return json.dumps({"steps": steps, "error": error, "limit": limit})
