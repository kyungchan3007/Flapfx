# 요청 원문 (큐 qitem-20261202112710-fefb08b7c4040aa2 · claude-desktop · 12-02 11:27Z 그대로)

# 작업 0431: e2e 불필요 목록에 반응형 점검 설정 파일 추가

## 요청 원문
"게이트가 왜이리 오ㅓ래걸리지?" · "성공해도 이슈 남겨야지 실패해도 남기고 이거 ㄴ다 남겨" (0430 의 이어짐 · 0429 · 0430 main 반영 PR 이 e2e 없이 끝나게)

## 루프
Quick · 보호 파일(`.agents/scripts/**`) → PR 에 사용자 `harness-approved` 필요

## 문제
- 0429 · 0430 main 반영 브랜치(`release/2026-12-02-4`) e2e 판정: 필요
- 원인: `apps/web/playwright.responsive.config.ts` 가 `apps/*/e2e-responsive/` 밖
- 이 파일은 `test:responsive`(운영 사이트 반응형 점검) 전용 · gate e2e 는 쓰지 않음

## 할 일
- `.agents/scripts/quiet-paths.mjs` 에 `apps/*/playwright.responsive.config.ts` 추가
- 단위 테스트: 이 파일만 → 불필요 · `apps/web/playwright.config.ts` → 지금처럼 필요

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- claude-desktop 이 `release/2026-12-02-4` 에 cherry-pick → main PR(0429 · 0430 · 0431) e2e 없이
- 서명 줄 금지 · 짧은 명사형


## 함께 온 전달문 (12-02 11:27Z 그대로)

claude-desktop: 작업 0431 작업서를 큐에 넣었습니다(.tmp/responsive-config-quiet/task.md). quiet-paths 에 apps/*/playwright.responsive.config.ts 한 줄 + 단위 테스트. main 반영 PR 이 이 파일 때문에 e2e 필요로 판정됨. 보호 파일이라 harness-approved 필요 · gate 통과 즉시 develop 머지.
