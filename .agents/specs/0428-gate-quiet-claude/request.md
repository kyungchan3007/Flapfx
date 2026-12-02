# 요청 원문

출처: claude-desktop 작업서(qitem-20261202090652-e752af6faab872fe · .tmp/gate-quiet-claude/task.md) · 사용자 승인 "넘겨"

# 작업 0428: e2e 불필요 목록에 .claude/ · .tmp 경로 추가

## 요청 원문
"게이트가 왜이리 오ㅓ래걸리지?" → (원인: `.claude/` · `.tmp-r2.json` 삭제가 e2e 대상으로 판정 · 전체 e2e) → "취소할게" → "넘겨"

## 루프
Quick · 보호 파일(`.agents/scripts/**`) → PR 에 사용자 `harness-approved` 필요

## 문제
- main 정리 PR #542 (`rigs/` · `.claude/` · `.tmp-r2.json` 삭제) 가 전체 e2e 로 판정
- 원인: e2e 불필요 목록에 `.claude/` · `.tmp` 경로 없음
  - `.agents/scripts/e2e-needed.mjs` `NO_E2E_PREFIXES`
  - `.agents/scripts/lockfile-impact.mjs` `QUIET_PREFIXES`

## 할 일
1. 두 목록에 추가
   - `.claude/`: 훅 · 에이전트 설정
   - `.tmp` 로 시작하는 경로(`.tmp/` · `.tmp-*.json` 등): 저장소 규칙상 임시 파일 자리
   - 경로 맨 앞만 (예: `apps/web/.claude/x` 는 해당 없음)
2. 두 목록이 따로 있어 어긋날 수 있음 → 한 곳에서 가져다 쓰게 정리(가능하면)
3. develop 의 `.tmp-r2.json`(작업 0365 때 실수로 커밋된 Playwright 결과) 삭제

## 테스트 (단위만)
- `.claude/settings.json` · `.claude/hooks/x.mjs` 만 → 불필요
- `.tmp-r2.json` · `.tmp/a.txt` 만 → 불필요
- `apps/web/.claude/x.ts` → 필요
- `.claude/settings.json` + `apps/web/src/a.tsx` → 필요
- 두 목록(e2e-needed · lockfile-impact) 판정 일치

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- 이후 claude-desktop 이 이 수정을 PR #542(`release/2026-12-02-3`)에 cherry-pick → e2e 없이 gate → 사용자 확인 뒤 main 머지
- 이슈 · PR 글은 짧은 명사형 · 서명 줄 금지

