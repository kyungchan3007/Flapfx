# 계획

## 무엇을 · 왜
- 320 폭에서 엽서 장 입력칸 placeholder "어디로 가세요? 동남아 도시" 끝이 잘림("동남0") · 기본 hero "어디로 가세요? 도시 · 나라" 도 같은지 확인
- 줄바꿈 · 높이 변화 없이 한 줄에 다 보이게

## 애매한 곳
- 방법(lead 결정): 좁은 폭(입력칸이 문구보다 좁을 때 · CSS container query 또는 폭 기준)에서만 짧은 문구 "동남아 도시 검색"(기본 hero 도 잘리면 "도시 · 나라 검색") · 글자 크기 · 높이 그대로 · 낭독기 이름(aria-label)은 원래 문구 유지
  - 글자 크기를 줄이는 안은 0268 · 0272 글자 12px 이상 · 가독성 때문에 고르지 않음
- 화면 변경 → PR 열기 전에 320 · 360 · 390 캡처를 claude-desktop 에 보냄(사용자 확인)

## 파일 계획
- apps/web/src/features/home/dec-sea/**
- apps/web/src/features/home/hero/**
- apps/web/src/features/home/timing/hero-guide.ts
- .changeset/*.md
- apps/web/e2e/**
- .agents/e2e-map.json
- .agents/specs/0441-narrow-placeholder/**
- .agents/orchestration/TASKS.md
<!-- 테스트(e2e · e2e-map)는 test · 320~400 placeholder scrollWidth ≤ clientWidth -->

## 계획 밖 변경 이유

## 계획과 달라진 점
- 사용자 결정(10:05): 폭 따라 바꾸는 훅 없앰 · 모든 폭 고정 짧은 문구 · 동남아 장 "동남아 도시 검색" · 기본 hero "도시 · 나라 검색" · aria-label 도 같은 문구 · 깜빡임 없음 → home/hero/ask/use-fit-placeholder.ts 지움
- CSS 로는 placeholder 글을 바꿀 수 없어 훅(home/hero/use-fit-placeholder.ts)이 글이 실제로 잘릴 때만 짧은 문구로 바꿈(container query 대신 · builder 알림 · lead 받음)
- 훅 자리: apps/web/src/features/home/hero/ask/use-fit-placeholder.ts · 쓰는 곳은 두 hero 모두 같은 HeroAsk(use-hero-ask) 하나라 shared/ 대신 hero 하위 폴더 · role-boundary(폴더당 훅 4개) 때문에 옮김 · 첫 그림에서 긴 문구 → 짧은 문구로 바뀌는 깜빡임이 보이는지 test 확인

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS
- [ ] 320~400 폭 placeholder 잘림 없음 · 높이 그대로 · aria-label 원래 문구
- [ ] 320 · 360 · 390 캡처 사용자 확인 뒤 PR

## 허점

## 확인 기록 (1차)
- test: 타입 6/6 · web 단위 1160 · build · home-placeholder 28/28 · 높이 전후 같음(엽서 장 1070/1107/1135 · 기본 hero 972/1009/1037) · 390 원래 글 · 320 · 360 짧은 글
- role-boundary(폴더당 훅 4개 이하) FAIL → 훅 옮김
- 첫 그림 깜빡임: 긴 글 → 짧은 글이 첫 그림 뒤 약 30~40ms(로컬) · 느린 휴대폰은 더 길게 → 사용자 확인 항목(캡처와 함께)

## 확인 기록 (최종)
- test 5d09c95d(구현 2ad17680): home-placeholder · home-sea · home-guide 107 PASS · 타입 6/6 · web 1161 · build · 320~1600 안내 글 = aria-label = 짧은 문구 · 잘림 없음 · 첫 HTML 부터 짧은 문구
