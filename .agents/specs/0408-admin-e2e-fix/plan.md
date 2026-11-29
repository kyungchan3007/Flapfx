# Plan — 작업 0408 (Quick · 패치(버그))

> 원문: [request.md](request.md)

## 무엇을
main 반영 PR #487(run 46289548426)의 어드민 e2e 실패 두 묶음을 고친다. 테스트 기대가 0403 · 0407 뒤 화면과 어긋난 것인지, 화면이 실제로 흔들리는지 먼저 가린다. 실제 자리 변화면 화면을 고친다(자리 변화 0 규칙 · 테스트 완화 금지).

## 순서
1. test: 두 실패를 로컬에서 재현하고 원인을 가림(어긋난 기대 · 실제 화면 문제)
   - basics.spec.ts:92 /log 에서 aria-current="page" "작업실" 없음
   - company-nav.spec.ts:279 · :299 휴대폰 메뉴 첫 링크 x 187 → 179
2. 화면 문제면 builder 가 고침 · 기대가 어긋났으면 test 가 기대를 지금 화면에 맞춤(뜻은 유지)
3. test 가 고친 spec 로컬 확인 · PR · gate 통과 · develop 머지

## 파일 계획
- apps/admin/e2e/{basics,company-nav}.spec.ts (test)
- apps/admin/src/** · apps/admin/worker/** (원인이 화면이면 builder · 범위는 원인에 따라)
- .agents/specs/0408-admin-e2e-fix/** · .agents/orchestration/TASKS.md (lead)

## 완료 기준
- [ ] PR 최신 커밋 gate PASS
- [ ] 두 실패의 원인을 plan 아래 "원인"에 적음
