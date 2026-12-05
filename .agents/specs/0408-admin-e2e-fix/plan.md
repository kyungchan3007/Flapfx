# Plan — 작업 0408 (Quick · 패치(버그))

> 작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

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

## 원인
1. basics.spec.ts:92: 기대만 어긋남. 0403 뒤 작업실 메뉴는 owner 에게만 보여 세션 없이 열면 표시 링크가 없음 → owner 세션으로 엶(뜻 유지).
2. company-nav 휴대폰 메뉴 자리: 실제 흔들림. 휴대폰 상단 띠가 space-between 이라 글꼴 교체(IBM Plex · display swap) 때 로고 · 메뉴 글자 폭이 바뀌면 메뉴가 밀림. CI 는 글꼴을 처음 받아 드러남.

## 고친 방법
- 최종 모양(글꼴 받은 뒤)은 그대로 두고, 대체 글꼴 크기를 실제 글꼴 폭에 맞춤: Next 자동 대체 글꼴을 목록에서 빼고 직접 정한 대체 면(라틴 500 · 600~700 · 한글 맥 · 한글 리눅스 Noto)을 씀.
- 로고 폭 고정 · 메뉴 왼쪽 정렬 안(d5f88bf0)은 최종 모양이 바뀌어 되돌림(c4540228).
- 자리 비교를 "0.5px 반올림 값 집합" 에서 "항목마다 최대 − 최소 ≤ 0.25px" 로: 반올림 경계에 걸린 0.05px 서브픽셀이 실패로 뒤집히는 문제 · 경계 밖 최대 0.5px 차이를 놓치는 문제를 함께 없앰(더 엄격함).

## 계획 밖 변경 이유
- apps/admin/src/app/{globals.css,layout.tsx}: 원인이 글꼴 교체라 대체 글꼴을 여기서 정함.

## 허점
- 0403 PR 은 연결된 spec 만 돌려 글꼴을 처음 받는 조건의 흔들림을 못 봄 · 로컬은 글꼴이 이미 있어 통과 → 글꼴 지연 검사를 추가함.
- 리눅스 한글 대체 값(Noto 약 89.2%)은 추정 · CI 결과로 확인.
- develop 에서 원래 있던 모습: owner 상단 띠 로고가 320 에서 3줄(띠 52 를 넘음) · 390 에서 2줄로 접힘 · 이번 범위 밖.
