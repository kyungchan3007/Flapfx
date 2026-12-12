#!/usr/bin/env bash
# PR 하나(시작 ~ 끝 시각)에 hav 자리별로 쓴 토큰 · 자리 대화 기록(jsonl)의 usage 를 더함
# 쓰는 법: bash .claude/skills/hav-pr-tokens/scripts/token-per-pr.sh <시작 ISO> [끝 ISO]
#   시작 = 작업 브랜치 첫 커밋 시각 · 끝 = 머지 시각(없으면 지금)
# 자리 → 세션: rig usage series 의 nativeSessionId · 세션 기록 + 그 세션의 subagents/*.jsonl(서브에이전트)
# 중복: 한 응답이 여러 줄로 찍히므로 message.id 로 한 번만 셈
# 칸: 입력(캐시 안 된 새 입력) · 캐시쓰기 · 캐시읽기 · 출력 · 서브(서브에이전트 몫, 위 합계에 포함)
set -euo pipefail
since="$1"; until="${2:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}"
# 자리들은 저장소 메인 폴더에서 돎 → Claude Code 의 프로젝트 기록 폴더 이름(경로의 / · . 를 - 로)
main_dir=$(cd "$(git rev-parse --git-common-dir)/.." && pwd)
P="$HOME/.claude/projects/$(printf '%s' "$main_dir" | sed 's#[/.]#-#g')"
sum() { # 파일들 → "입력 캐시쓰기 캐시읽기 출력"
  [ $# -eq 0 ] && { echo "0 0 0 0"; return; }
  jq -c --arg s "$since" --arg u "$until" 'select(.message.usage and .timestamp >= $s and .timestamp < $u)
    | {id: .message.id, u: .message.usage}' "$@" 2>/dev/null \
  | jq -s -r 'unique_by(.id) | map(.u) | [ (map(.input_tokens // 0)|add // 0), (map(.cache_creation_input_tokens // 0)|add // 0),
      (map(.cache_read_input_tokens // 0)|add // 0), (map(.output_tokens // 0)|add // 0) ] | @tsv'
}
printf '%-16s %10s %10s %12s %9s %12s %12s\n' 자리 입력 캐시쓰기 캐시읽기 출력 합계 서브에이전트
for seat in dev-lead@hav dev-builder@hav dev-test@hav dev-geo@hav dev-data@hav; do
  ids=$(rig usage series --seat "$seat" --lane context --since "$since" --until "$until" --limit 100000 --json \
        | jq -r '[.rows[].nativeSessionId | select(. != null)] | unique | .[]')
  main=(); subs=()
  for id in $ids; do
    [ -f "$P/$id.jsonl" ] && main+=("$P/$id.jsonl")
    for f in "$P/$id"/subagents/*.jsonl; do [ -f "$f" ] && subs+=("$f"); done
  done
  read -r a b c d < <(sum "${main[@]+"${main[@]}"}" "${subs[@]+"${subs[@]}"}")
  read -r sa sb sc sd < <(sum "${subs[@]+"${subs[@]}"}")
  printf '%-16s %10s %10s %12s %9s %12s %12s\n' "${seat%@hav}" "$a" "$b" "$c" "$d" $((a+b+c+d)) $((sa+sb+sc+sd))
done
echo "구간: $since ~ $until (UTC) · review(Codex) 는 댓글에 넣지 않아 계산하지 않음"
