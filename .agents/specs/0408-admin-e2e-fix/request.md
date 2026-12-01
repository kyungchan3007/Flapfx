# 작업 0408 요청 원문

> claude-desktop 큐 qitem-20261129180211-63a2fd63f64c6aa9 본문 그대로 (2026-11-30)

# main 반영 PR #487 전체 e2e 실패 고치기 (어드민)

## 요청 원문 (2026-11-30 · claude-desktop 경유)
- "메인으로 머지하자 리펙토링 까지"

## 상황
- PR #487 (develop → main · head d70c9496 · "운영 반영 2026-11-30 (1)") gate 실패: run 46289548426
- 운영 사이트 e2e: 1801 통과 · 1 flaky(prices-route.spec.ts:315 다시 돌려 통과) → 고칠 것 없음
- 실패는 어드민 e2e 두 묶음 (0403 회사 링크 어드민 · 0407 어드민 404 이후):
  1. `apps/admin/e2e/basics.spec.ts:92` 작업실 /log — `a[aria-current="page"]:visible` 에 "작업실" 이 없음(요소 없음) · 넓은 화면 · 휴대폰 둘 다 · 다시 돌려도 실패
  2. `apps/admin/e2e/company-nav.spec.ts:279` · `:299` (휴대폰만) — 프레임마다 메뉴 첫 링크 x 가 187 → 179 로 바뀜(자리 변화) · /session 즉시 · 실패 둘 다
- 0403 PR gate 는 연결된 spec 만 돌렸고, 전체 e2e 는 main PR 에서 처음 돈 것(정상 흐름 · 고치고 다시 돌림).

## 할 것
- 원인을 찾아 고침: 테스트 기대가 0403 이후 바뀐 화면과 어긋난 것인지, 화면이 실제로 흔들리는 것인지 먼저 가림. 실제 자리 변화면 화면을 고침(자리 변화 0 규칙).
- develop 에 PR → gate 통과 → develop 머지. 그 뒤 #487 이 새 develop 끝으로 다시 돌도록 둠.
- main 머지 · 릴리스는 claude-desktop 이 함. 어드민은 develop 머지 뒤 admin 브랜치 fast-forward 도 claude-desktop 이 함.
- PR 제목 "작업 NNNN: 패치(버그): 어드민 e2e 실패 고침(작업실 메뉴 표시 · 휴대폰 메뉴 자리)" 처럼 원인에 맞게.

