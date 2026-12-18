#!/usr/bin/env python3
"""구간(시작 ~ 끝)의 hav 자리별 비교 수치 · PR 댓글에 그대로 붙이는 줄로 출력 (작업 0611)

쓰는 법: python3 .claude/skills/hav-pr-tokens/scripts/seat-metrics.py <시작 ISO> [끝 ISO]
- 자리 → 세션: OpenRig 사용량 DB 를 읽기 전용으로 봄 (데몬이 꺼져 있어도 됨)
- 응답: message.id 로 한 번만 셈 · 컨텍스트 = 입력 + 캐시쓰기 + 캐시읽기
- 검색: Grep · Glob 도구와 grep · rg · find 로 시작하는 명령 (subagent-guard 훅과 같은 기준 · 파이프 뒤는 빼고)
- 자동 압축: compact_boundary 기록 · 교대: 성공한 교대만 (OpenRig occupant_tenures 의 handover)
"""
import json
import os
import re
import sqlite3
import subprocess
import sys
from datetime import datetime, timedelta, timezone

SEATS = ("lead", "builder", "test", "geo", "data")
SEARCH = re.compile(r"^\s*(?:\w+=\S+\s+)*(?:(?:e|f)?grep|rg|ag|find|git\s+grep)\b")


def parts(command):
    return re.split(r";|&&|\|\||\n", command)


def parse(iso):
    at = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    return (at if at.tzinfo else at.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)


def blank():
    return dict(contexts={}, search=set(), agent=set(), compact=set())


def collect(lines, since, until, out):
    """세션 기록 줄을 읽어 out 에 더함 · 이어 연 세션에 같은 기록이 다시 있어도 id 로 한 번만"""
    for line in lines:
        try:
            row = json.loads(line)
        except ValueError:
            continue
        if not row.get("timestamp") or not since <= parse(row["timestamp"]) < until:
            continue
        if row.get("subtype") == "compact_boundary":
            out["compact"].add(row.get("uuid") or row["timestamp"])
        message = row.get("message") or {}
        if row.get("type") != "assistant" or not message.get("usage"):
            continue
        usage = message["usage"]
        out["contexts"][message["id"]] = sum(usage.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
        for block in message.get("content") or []:
            if not isinstance(block, dict) or block.get("type") != "tool_use":
                continue
            name, command = block["name"], (block.get("input") or {}).get("command", "")
            if name in ("Agent", "Task"):
                out["agent"].add(block["id"])
            elif name in ("Grep", "Glob"):
                out["search"].add(block["id"])
            elif name == "Bash":
                for i, part in enumerate(parts(command)):
                    if SEARCH.match(part):
                        out["search"].add((block["id"], i))
    return out


def line(seat, out, handovers):
    n = len(out["contexts"])
    average = round(sum(out["contexts"].values()) / n / 1000)
    return (f"- {seat}: 응답 {n} · 평균 컨텍스트 {average}k · 검색 {len(out['search'])} · 서브에이전트 호출 {len(out['agent'])}"
            f" · 자동 압축 {len(out['compact'])} · 교대 {handovers}")


def main():
    since = parse(sys.argv[1])
    until = parse(sys.argv[2]) if len(sys.argv) > 2 else datetime.now(timezone.utc)
    git_dir = subprocess.check_output(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], text=True).strip()
    home = os.path.expanduser("~")
    records = os.path.join(home, ".claude/projects", re.sub(r"[/.]", "-", os.path.dirname(git_dir)))
    db = sqlite3.connect(f"file:{home}/.openrig/openrig.sqlite?mode=ro", uri=True)
    # 사용량 기록은 뜸해서 앞뒤로 하루 넓게 세션을 찾고, 구간은 기록 시각으로 거름
    wide = [(at + timedelta(days=d)).strftime("%Y-%m-%dT%H:%M:%SZ") for at, d in ((since, -1), (until, 1))]
    print("비교 수치\n")
    for seat in SEATS:
        ids = db.execute("select distinct native_session_id from usage_samples where lane = 'context' and seat_session = ?"
                         " and native_session_id is not null and captured_at >= ? and captured_at < ?", (f"dev-{seat}@hav", *wide))
        out = blank()
        for (session,) in ids:
            path = os.path.join(records, f"{session}.jsonl")
            if os.path.exists(path):
                with open(path, errors="ignore") as file:
                    collect(file, since, until, out)
        if out["contexts"]:
            handovers = db.execute("select count(*) from occupant_tenures where kind = 'handover' and boot_at >= ? and boot_at < ? and node_id in"
                                   " (select node_id from usage_samples where seat_session = ?)",
                                   (*(at.strftime("%Y-%m-%d %H:%M:%S") for at in (since, until)), f"dev-{seat}@hav")).fetchone()[0]
            print(line(seat, out, handovers))


if __name__ == "__main__":
    main()
