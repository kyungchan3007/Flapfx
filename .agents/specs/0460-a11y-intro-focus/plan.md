# 0460 접근성 2차 PR 1: 홈 인트로 초점 가두기 (Quick)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) "PR 1" · Refs #551 · 이어서 0461(계산기 알림) · 0462(빈 구역 · 검색 연결)

## 고칠 것
- 인트로(`role=dialog` · `aria-modal`)가 열린 동안 Tab · Shift+Tab 이 안에서만 돎 (건너뛰기 ↔ 검색 ↔ 출발 ↔ 칩)
- 열린 동안 뒤 화면(header · main · footer 등) `inert` · 닫히면 해제
- Esc = 건너뛰기
- 닫힌 뒤 초점은 본문 시작(`main#main` 또는 hero 검색)
- 로직은 훅(tsx 에 로직 없음 · intro 도메인 폴더 안) · 화면 · 모션 · 높이 그대로

## 파일 계획
- apps/web/src/features/intro/**
- apps/web/src/app/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0460-a11y-intro-focus/**
- .agents/orchestration/TASKS.md

## 확인 (test)
- e2e 한 개: 열린 동안 Tab 20번 모두 인트로 안 · Shift+Tab 도 · Esc 로 닫힘 · 닫힌 뒤 초점 위치 · 뒤 화면 inert 해제
- 접근성: 초점 보임 · 낭독기 이름 그대로 · 움직임 줄이기에서도 같음

## 판단 기록
- (lead 판단) 로딩 중 Tab 이 아직 안 보이는 검색 · 칩으로 가는 것도 같은 PR 에서: 보이기 전엔 inert · 화면 그대로 (builder 발견)

## 확인 기록 (test · 67badfd2)
- 구현 전(0ca372dc) 새 검사 3건 FAIL (inert 없음 2 · 닫힌 뒤 초점 body 1)
- 구현 뒤 intro.spec 34 통과 · 24 skip(휴대폰)
- 안 본 것: 3~5단계 Tab · 끝 장면 중 Esc · 자동 종료 뒤 초점 · 초점선 보임 · 높이 변화
