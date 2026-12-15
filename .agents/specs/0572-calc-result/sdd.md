# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 시안 주입 코드 `.tmp/mock-1215/mock.mjs`(메인 폴더 · git 밖 · FAQ 부분은 쓰지 않음)

## 작업 종류
- ③ 숫자 · 동작 문구 바뀜 → 요구마다 단위 테스트

## 접근
- 문장 · 판단은 calc-copy.ts 의 순수 함수 (tsx 에 로직 없음)
  - leftLine(result) → null(입력 전 · 오류) | { tone: "ok" | "over", amount: "$20" | null, text }
    - 한도 안: floor(limitUsd − priceUsd) · "$N 더 사도 면세"
    - 넘음: ceil(priceUsd − limitUsd) · "$N 줄이면 면세" · 차이 100,000 이상이면 amount null · "한도를 크게 넘었습니다"
  - announceLine: 지금 문장 + " · " + leftLine 문장
  - nextLinks(currency) → [{ href: "#customs", label: "이번 주 과세환율 보기 ›" }, { href: "/currencies/<코드>", label: "<currencyName> 지금 싼 편인지 ›" }]
  - 내역 줄 이름: { long, short, sub? } 상수 (물건 값 · 과세 가격 · 부가세)
- calc-result.tsx
  - 아래칸 맨 위 남은 금액 줄 (h-11 · surface-2 · 점 aria-hidden · pin-cheap / pin-expensive · 한 줄)
  - 결과 아래 nav "다음에 볼 것" 링크 두 개 (min-h 44px · focus-visible 고리)
  - Row 이름: 640 이상 long · 미만 short + sub(0.75rem · fg-2)
  - 값 문구 "0원" · "관세율을 넣으면 계산합니다"
  - 877 미만 폭 구간 min-h 를 새 줄 + 링크 높이만큼 올림 (877 이상 그대로) · 값은 시안 검사 방식으로 잰 값
  - 남은 금액 줄 · 링크는 결과가 있을 때만 보이지만 자리(높이)는 min-h 로 덮어 아래가 움직이지 않게
- calc-form.tsx: CalcResult 에 currency 넘김
- 색은 토큰만: surface-2 · fg · fg-2 · pin-cheap · pin-expensive

## 파일 계획
- builder
  - apps/web/src/features/import-calc/calculator/calc.ts (리뷰 꼭 고침 뒤 더함 · 아래 허점)
  - apps/web/src/features/import-calc/calculator/calc-copy.ts
  - apps/web/src/features/import-calc/calculator/calc-result.tsx
  - apps/web/src/features/import-calc/calculator/calc-form.tsx
- test
  - apps/web/src/features/import-calc/calculator/calc.test.ts (리뷰 꼭 고침 뒤 더함)
  - apps/web/src/features/import-calc/calculator/calc-copy.test.ts
  - apps/web/src/checks/calc-roll.test.ts (바뀐 문구)
  - apps/web/e2e/calc-roll.spec.ts (과세 가격 문구 "0원")
  - 그 밖에 바뀐 문구로 깨지는 기존 소스 검사(checks/*.test.ts)
  - storybook/web/stories/calc/calc-input.stories.tsx · calc-layout.stories.tsx (CI storybook 실패 뒤 더함 · 아래 허점)
- .agents/specs/0572-calc-result/**

## 위험
- 높이 움직임: 결과 전에는 줄 · 링크가 없어 카드가 자랄 수 있음 → 877 미만 min-h 를 결과 상태(가장 큰 금액 · 넓은 글꼴) 높이로
- 270 폭에서 남은 금액 줄 · 링크 줄 넘침 → 한 줄 · nowrap · 링크는 줄바꿈 허용(flex-wrap) 뒤 높이 다시 잼
- 소스 문구를 보는 기존 검사(checks/*) 깨짐 → test 가 같은 PR 에서 고침

## 검증 계획
- 단위: leftLine 세 경우 + 없음 · 내림/올림 · announceLine · nextLinks · 짧은 이름
- test: 시안 검사 스크립트(.tmp/mock-1215/check.mjs · sub.mjs) 방식으로 270~1600 넘침 · 넓은 글꼴 · 상태별 카드 높이 · #customs 위치 · 대비
- 로컬 e2e 는 고친 spec(calc-roll.spec.ts)만
- CI gate · 디자인 테스트 실패는 PR 본문 한 줄

## 허점
- 877~1023 폭도 결과가 커져 카드가 자람 (시안의 "877 이상 그대로"와 다름) → 이 구간도 실측 최대 높이로 min-h 를 잡음 (builder 측정 · 상태 5가지 · 기본 · 넓은 글꼴 모두 고정)
- 리뷰 꼭 고침(PR #808): 남은 금액을 소수 둘째 자리로 반올림한 priceUsd 로 계산해 경계에서 틀림 (넘음 '$0 줄이면' · 203.0036 → '$3 줄이면' · 한도 안 197.004 → '$3 더 사도'를 따르면 넘음) → calc 결과에 반올림 전 차이 gapUsd(물건 값 − 한도 · 달러)를 더하고 leftLine 은 그 값으로 한도 안 floor(−gap) · 넘음 max(1, ceil(gap)) · 파일 계획에 calc.ts · calc.test.ts 더함
- CI storybook 실패(PR #808 · 175a3a69): 낭독기 알림 기대값 · 412 폭 카드 최소 높이 상한(624 → 새 높이) · 새 링크의 초점 고리 색(따로 단 fg 고리 → 사이트 공통 고리) → 스토리 두 파일을 파일 계획에 더함 · 고리는 calc-result.tsx 안에서 고침
