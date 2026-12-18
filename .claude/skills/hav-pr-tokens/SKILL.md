---
name: hav-pr-tokens
description: hav 팀(OpenRig) 작업 PR 의 gate 가 통과했거나 머지됐을 때, 자리별로 쓴 토큰을 계산해 PR 댓글로 남길 때 씀. 머지된 PR 에 토큰 댓글이 빠졌는지 확인할 때도 씀.
---

# PR 토큰 기록

## 언제
- lead 가 gate 통과를 보고할 때 (머지 전)
- 사용자가 직접 머지했다고 알려 오면 댓글이 있는지 확인하고 없으면 채움

## 순서
1. 구간 정하기
   - 시작: 작업 브랜치 첫 커밋 시각
     `git log --reverse --format=%cI origin/develop..<브랜치> | head -1`
   - 끝: 머지 시각 (`gh pr view <번호> --json mergedAt -q .mergedAt`) · 없으면 지금
2. 계산
   ```bash
   bash .claude/skills/hav-pr-tokens/scripts/token-per-pr.sh <시작 ISO> [끝 ISO]
   ```
   - 자리 → 세션은 `rig usage series` 로 찾고, 세션 기록(jsonl)의 usage 를 메시지마다 한 번만 더함
   ```bash
   python3 .claude/skills/hav-pr-tokens/scripts/seat-metrics.py <시작 ISO> [끝 ISO]
   ```
   - 전후 비교 수치: 응답 수 · 평균 컨텍스트 · 검색 · 서브에이전트 호출 · 자동 압축 · 교대
   - 데몬이 꺼져 있어도 계산됨 (사용량 기록을 읽기만 함)
3. 댓글
   ```
   자리별 토큰 (15:48Z ~ 15:58Z)

   - lead: 합계 4,120,878 · 캐시읽기 4,045,047 · 출력 16,377 · 서브에이전트 126,250
   - builder: 합계 … · 캐시읽기 … · 출력 … · 서브에이전트 …

   비교 수치

   - lead: 응답 42 · 평균 컨텍스트 142k · 검색 3 · 서브에이전트 호출 1 · 자동 압축 0 · 교대 0
   - builder: …
   ```
   - `gh pr comment <번호> --body-file <파일>`

## 지킬 것
- review(Codex) 줄은 뺌 · 합계 0 인 자리도 뺌
- 같은 구간에 다른 작업이 섞였으면 그 자리 줄 끝에 "(같은 구간 다른 작업 포함)"
- 비교 수치는 빠뜨리지 않음 · 팀 설정을 바꾼 전후를 PR 끼리 비교하는 근거
- 숫자는 스크립트 결과 그대로 · 고치거나 짐작하지 않음
