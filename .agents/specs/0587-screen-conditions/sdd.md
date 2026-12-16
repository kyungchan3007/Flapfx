# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 켜짐 · 꺼짐 두 상태: 요소에 `data-*` 속성(예: `data-on` · `data-start`)을 달고 className 은 Tailwind data 변형(`data-[on]:opacity-100`)으로 고정
  - 이미 data 속성이 있으면 그것을 씀 · 새 속성은 화면 읽기에 영향 없음
  - (구현 중 추가) 사실 카드: `facts-st4` 클래스를 `data-four` 속성으로 바꾸며 `shared/facts/facts.css`(파일 계획 밖)의 선택자를 `.facts-st:where([data-four])` 로 옮김 (우선순위 그대로)
- 상태가 셋 이상이거나 문구가 섞이면 그 폴더의 view 파일 함수(없으면 `*-view.ts` 새로)
- 고정 className 이 아주 길면 같은 파일 안 상수로 나눔 · 주석은 여러 줄로
- 대상 파일
  - apps/web/src/features/intro/intro.tsx
  - apps/web/src/features/home/destinations/destination-table.tsx
  - apps/web/src/shared/facts/facts-card.tsx
  - apps/web/src/features/currencies/chips/currency-chips.tsx
  - apps/web/src/features/currencies/detail/range/range-card.tsx
  - apps/web/src/features/currencies/detail/currency-detail.tsx
  - apps/web/src/shared/rate/year-chart.tsx
- 대상 밖의 긴 줄 · 조건(develop 05:45Z 기준 긴 줄 84파일 123줄)은 #816 기준 목록으로 넘김

## 파일 계획
- builder
  - 위 대상 파일 일곱 개
  - 같은 폴더 view 파일(필요한 곳만 · 새로 만들면 여기 적음)
  - .changeset/*.md (`"@hav/web": patch` · 화면 그대로)
- test
  - 새 view 함수가 생기면 그 옆 단위 테스트
  - 클래스 문자열을 찾는 기존 소스 검사 · 스토리가 깨지면 고침
- .agents/specs/0587-screen-conditions/**

## 위험
- data 변형으로 바꾸면 우선순위가 달라져 같은 속성을 다른 클래스가 덮을 수 있음 → 기본 클래스와 data 변형을 같은 속성 짝으로만 씀
- 소스 문자열을 찾는 기존 검사(intro · currency 관련)가 깨질 수 있음 → test 가 정규식만 넓힘

## 검증 계획
- 작업 종류: 모양 그대로 구조 정리 → 새 view 함수 단위만 · 새 스토리 · e2e 없음
- 기존 스토리 · 연결된 spec 은 CI 에서 확인
- test: 새 함수가 있으면 단위 먼저 · 없으면 builder 구현 뒤 기존 검사 보정 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 기록 없음
