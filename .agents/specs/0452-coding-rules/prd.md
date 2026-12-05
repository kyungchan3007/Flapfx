# PRD: 코딩 규칙 자동 검사 (작업 0452 · Full)

> 순서 ② (③ 중복 코드 경고 · ④ 스토리북은 다음)

## 문제
- 코드 구조 규칙(tsx 로직 금지 · hooks 평평하게 금지 · barrel · 색 토큰)을 사람 · 에이전트 기억에 맡김
- 기계 검사가 없어 위반이 쌓일 수 있음

## 목표
- 사람 · 에이전트 기억에 맡기던 코드 구조 규칙을 lint · 커밋 전 검사 · CI 가 기계적으로 막음
- 규칙 원문은 `docs/architecture.md` "코딩 규칙" 절 하나 (팀 문서는 거기를 가리킴)

## 요구사항
- R1 tsx 로직 금지: 모든 앱 · 패키지 `*.tsx` 에서 React 기본 훅(useState · useEffect · useLayoutEffect · useReducer · useMemo · useCallback · useRef · useSyncExternalStore · useTransition · useDeferredValue) · `fetch` 직접 호출 금지(`React.useX` 포함) · 커스텀 훅 허용 · 테스트 · stories 예외 · 한국어 메시지 · 공용 조각 하나를 세 설정이 씀
- R2 hooks 평평하게 금지: `hooks/` 바로 아래 `use-*.ts(x)` 금지 → `hooks/<도메인>/` · 커밋 전 + CI
- R3 barrel 기준(12-03 12:32 사용자 승인 · #570 댓글): ① 앱(apps/*) 안 barrel 막음(앱 진입점 예외) ② 패키지 루트 index 의 `export *` 막음 ③ 묶음 index 조건 막음: 이름 적은 다시 내보내기만 · index 안 직접 코드 없음 · 그 패키지 package.json `sideEffects` 있음 · index 가 index 를 다시 내보내지 않음 ④ 부수 효과 모듈(sideEffects 목록 · 3D · 차트) 을 묶음이 다시 내보내면 경고만 ⑤ packages/ui · packages/shared package.json 에 `sideEffects`(CSS 등 실제 부수 효과 파일 목록) · 커밋 전 + CI
- R4 색 토큰: `apps/web/src` · `apps/admin/src` · `packages/ui/src` 의 `*.{ts,tsx,css}`(테스트 제외) 모든 hex · rgb(a) · hsl(a) 금지 · 예외는 `tokens.css` · 이유 붙은 목록(일러스트 그림 색은 파일 · 선택자 단위) · 커밋 전엔 바뀐 파일만
- R5 지금 위반: 1 · 2 · 3 은 0건 확인 뒤 바로 막음 · 4 는 10 파일 하나씩 토큰으로 바꾸거나 이유 붙은 예외로 · 기존 위반 목록(baseline) 없음이 목표 · 남기면 그 목록은 보호 파일
- R6 Claude Code 훅에서 `git config core.hooksPath` 바꾸기(설정 · 해제) 막기
- R7 `docs/architecture.md` 코딩 규칙 절 · team.md · rig.template.yaml 한 줄

## 화면
- 색을 토큰으로 바꿔도 보이는 색은 같아야 함(값이 같은 토큰 · 없으면 새 토큰) · 높이 · 위치 변화 없음

## 비목표
- 중복 코드 경고 · 이슈 기록 · 스토리북 · main 반영

## 애매한 곳
- barrel 기준: 처음 금지안은 사용자 지적으로 뺌 · 사용자 결정(12-03 12:32): R3 기준
- MVP 보관 부품(3D · lazy-near)의 기존 위반 처리(lead 결정: 예외 목록 한 곳)
- 보호 파일 변경이라 사람 harness-approved 필요

## 완료 기준
- 규칙마다 막히는 예 · 통과하는 예 단위 테스트
- `npm run lint` 전체 · 색 검사 통과
- 커밋 전 검사 시간이 ① 기준에서 크게 늘지 않음 · 기록
- gate 통과(harness-approved 는 사용자)
