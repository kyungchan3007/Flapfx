# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 실험 변경은 한 가지만: `apps/web/src/app/layout.tsx` 의 `IBM_Plex_Sans_KR` 에 `preload: false`
  - 다른 값을 함께 바꾸면 원인을 가릴 수 없음
- 순서 (겹치지 않게 · 앞 단계 보고 뒤 다음)
  1. test: 지금 배포로 브라우저별 이전 값
  2. builder: 실험 변경 · 커밋 · 푸시 · `npm run staging -- web` · 배포된 HTML 의 글꼴 미리 받기 링크 0개 확인
  3. test: Lighthouse 이후 값 → 브라우저별 이후 값
  4. lead: 분석 · 이슈 기록
- Lighthouse 는 작업 0633 과 같은 조건 (12.8.2 · 13페이지 · 회차별로 돌기 · 다른 실행 없음) · 결과는 `.tmp/perf-0633/after/`
- 브라우저별: 13페이지 × 3번 중앙값 · 데스크톱 크기 · 매번 새 프로필(캐시 없음) · 통신 제한 없음
  - Chrome: 설치된 Chrome 을 `playwright-core` 의 `channel: "chrome"` 으로
  - Firefox: 설치된 Firefox 155 를 `--remote-debugging-port` 로 띄워 WebDriver BiDi 로 (Node 의 WebSocket · 의존성 추가 없음)
  - 읽는 값: 페이지 안의 PerformanceObserver · FCP · LCP · longtask 수 · layout-shift 요소와 합 · 받은 글꼴 수 · 브라우저가 지원하지 않는 값은 "없음"
  - 이슈는 개발자 도구 성능 탭을 적었으나 같은 값을 자동으로 읽음 · 결과에 도구 이름으로 밝힘
- 원인 판정: 점수 · LCP 가 이전의 회차 범위(최소~최대)를 벗어나 좋아지면 원인 확정 · 겹치면 추정

## 예산
- 측정 전체 Worker 요청 약 1,620건 (Lighthouse 540 · 브라우저 이전 540 · 이후 540)
- 단계마다 시작 전 `npm run cf:usage` · 예산이 그 단계에 필요한 양 + 200 보다 적으면 멈추고 lead 에게

## 파일 계획
- .agents/specs/0635-font-cause/** (test: `browser-perf.mjs` · `results.md` / lead: `analysis.md`)
- apps/web/src/app/layout.tsx (builder · 실험용)

## 계획 밖 변경 이유
- 없음

## 위험
- 배포하면 이전 상태를 다시 잴 수 없음 → 브라우저 이전 값을 먼저
- 하루 안의 통신 상태가 달라졌을 수 있음 → 회차별 최소 · 최대를 함께 적음
- 미리 받기를 끄면 글꼴이 늦게 바뀌어 화면이 밀릴 수 있음 → CLS 를 함께 봄

## 검증 계획
- 작업 종류: 실험 · 새 단위 테스트 없음 · 있는 글꼴 검사(`apps/web/src/checks/font-*.test.ts`)는 푸시 훅이 돌림
- 배포 뒤 HTML 의 링크 수와 화면이 200 인지 확인

## 허점
- 아직 없음
