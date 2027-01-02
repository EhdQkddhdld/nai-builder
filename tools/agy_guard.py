#!/usr/bin/env python3
"""
Antigravity CLI (agy) Tier 0 Deterministic PreToolUse Guard.

Contract (Antigravity agy hooks):
- Reads tool invocation JSON from stdin.
- To ALLOW: print {"allow_tool": true} and exit with code 0.
- To DENY:  print {"allow_tool": false, "deny_reason": "..."} and exit with code 0.
  (Never exit 2 on deny; non-zero exit is treated as hook execution failure in agy.)
"""

import json
import os
import re
import sys

SECRET_PATTERNS = [
    (r"ghp_[A-Za-z0-9]{20,}", "GitHub Personal Access Token (ghp_)"),
    (r"github_pat_[A-Za-z0-9_]{20,}", "GitHub Fine-grained PAT (github_pat_)"),
    (r"sk-or-v1-[A-Za-z0-9]{20,}", "OpenRouter API Key (sk-or-v1-)"),
    (r"pst-[A-Za-z0-9]{20,}", "NovelAI Persistent Token (pst-)"),
    (r"AIza[0-9A-Za-z\-_]{35}", "Google API Key (AIza...)"),
    (r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----", "Private Key Material"),
]

DESTRUCTIVE_CMD_PATTERNS = [
    (r"\bgit\s+push\b[^\n]*?(?:--force(?:-with-lease)?|\s-f\b)", "git push --force / -f 금지 (Tier 0)"),
    (r"\bgit\s+reset\s+--hard\b", "git reset --hard 금지 (Tier 0)"),
    (r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(?:/|\.(?:/|\s|$)|~|\*)", "파괴적 rm -rf 금지 (Tier 0)"),
    (r"\brm\s+-[a-zA-Z]*f[a-zA-Z]*r[a-zA-Z]*\s+(?:/|\.(?:/|\s|$)|~|\*)", "파괴적 rm -fr 금지 (Tier 0)"),
]

WRITE_TOOL_HINTS = ("write", "edit", "replace", "patch", "save", "create", "multi_replace")
SHELL_TOOL_HINTS = ("bash", "shell", "command", "run", "exec", "terminal")


def deny(reason: str) -> None:
    sys.stdout.write(json.dumps({"allow_tool": False, "deny_reason": reason}, ensure_ascii=False) + "\n")
    sys.exit(0)


def allow() -> None:
    sys.stdout.write(json.dumps({"allow_tool": True}, ensure_ascii=False) + "\n")
    sys.exit(0)


def collect_strings(obj, out):
    if isinstance(obj, str):
        out.append(obj)
    elif isinstance(obj, dict):
        for v in obj.values():
            collect_strings(v, out)
    elif isinstance(obj, list):
        for item in obj:
            collect_strings(item, out)


def extract_paths(payload: dict) -> list:
    paths = []
    def walk(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                lk = str(k).lower()
                if lk in ("path", "file_path", "target_file", "targetfile", "filename", "file") and isinstance(v, str):
                    paths.append(v)
                else:
                    walk(v)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)
    walk(payload)
    return paths


def extract_commands(payload: dict) -> list:
    cmds = []
    def walk(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                lk = str(k).lower()
                if lk in ("command", "cmd", "commandline", "script") and isinstance(v, str):
                    cmds.append(v)
                else:
                    walk(v)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)
    walk(payload)
    return cmds


def is_protected_index_path(p: str) -> bool:
    norm = p.replace("\\", "/").strip()
    return norm == "docs/index.html" or norm.endswith("/docs/index.html")


def main() -> None:
    raw = sys.stdin.read().strip()
    if not raw:
        allow()

    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        deny("Tier 0 Fail-Closed: 훅 입력 JSON 파싱 실패")
        return

    tool_name = str(
        payload.get("tool_name")
        or payload.get("tool")
        or payload.get("name")
        or ""
    ).lower()

    # 1. Secret leak check across all tool arguments
    all_strings = []
    collect_strings(payload.get("tool_input", payload.get("arguments", payload)), all_strings)
    joined = "\n".join(all_strings)
    for pattern, label in SECRET_PATTERNS:
        if re.search(pattern, joined):
            deny(f"Tier 0 비밀정보 유출 차단: {label} 패턴이 감지되었습니다.")

    # 2. Direct docs/index.html edit check
    paths = extract_paths(payload)
    is_write_tool = (not tool_name) or any(h in tool_name for h in WRITE_TOOL_HINTS)
    if is_write_tool:
        for p in paths:
            if is_protected_index_path(p):
                deny(
                    "Tier 0 빌드 산출물 보호: docs/index.html 직접 수정 금지. "
                    "src/ 원본을 편집하고 node --expose-internals tools/build_app.cjs로 빌드하세요."
                )

    # 3. Destructive shell command & shell redirection to docs/index.html
    commands = extract_commands(payload)
    is_shell_tool = (not tool_name) or any(h in tool_name for h in SHELL_TOOL_HINTS)
    if is_shell_tool or commands:
        for cmd in commands:
            for pattern, reason in DESTRUCTIVE_CMD_PATTERNS:
                if re.search(pattern, cmd):
                    deny(reason)
            if re.search(r"(?:>|tee\s+|sed\s+-i[^\n]*|perl\s+-pi[^\n]*)\s*['\"]?[^\s'\"]*docs/index\.html\b", cmd):
                deny(
                    "Tier 0 빌드 산출물 보호: 셸 명령으로 docs/index.html 직접 수정 금지. "
                    "tools/build_app.cjs 빌드를 사용하세요."
                )

    allow()


if __name__ == "__main__":
    main()
