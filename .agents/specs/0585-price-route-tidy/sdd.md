# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 상태별 클래스: price-route-view.ts 에 함수로 (정거장 칩: 지금 · 지난 · 앞 · 핀: 위/아래 · 켜짐 · 지남 · 비행기 꼬리표 · 뒤집힘 · 줄기 · 덮개 위치) · tsx 는 결과 문자열만 씀
- 값 색 · 문구 판단(colorOf · railOf · 저렴/비쌈 · 기준 100) → 같은 view 파일
- ROW 칸 className → apps/web/src/features/prices/route/price-route.css 의 클래스 하나 (@reference 두 줄 · 값은 1층 토큰 · 칸 폭 조건 @container 그대로)
- 고정 className 이 아주 길면 같은 파일 안 상수로 나눔 · 주석은 여러 줄로
- 그대로 둠
  - `@max-[700px]` 은 화면 폭이 아니라 칸 폭이라 그대로
  - `max-[760px]:hidden`(비행기 꼬리표) 은 이름 붙은 기준(900)으로 바꾸면 모양이 달라져 그대로 · #816 예외 목록 대상
  - 250ms · 350ms 는 같은 값 토큰이 없어 그대로 (억지 토큰 금지)

## 파일 계획
- builder
  - apps/web/src/features/prices/route/price-route.tsx
  - apps/web/src/features/prices/route/price-route-list.tsx
  - apps/web/src/features/prices/route/price-route-view.ts
  - apps/web/src/features/prices/route/price-route.css (새 · 필요하면)
  - .changeset/*.md (`"@hav/web": patch` · 화면 그대로)
- test
  - apps/web/src/features/prices/route/price-route-view.test.ts (옮긴 함수 단위)
  - 깨지는 기존 소스 검사가 있으면 고침
- .agents/specs/0585-price-route-tidy/**

## 위험
- 클래스를 CSS 로 옮기면 우선순위가 바뀌어 칸 선이 달라질 수 있음 → @layer components 안 · 기존 스토리 · e2e 로 확인
- 소스 문자열을 찾는 기존 검사(route 관련 *.test.ts)가 깨질 수 있음 → test 가 정규식만 넓힘

## 검증 계획
- 작업 종류: 모양 그대로인 구조 정리 + 로직 이동 → view 함수 단위 테스트만 새로 · 새 스토리 · e2e 없음
- 기존 노선 스토리 · 연결된 spec 은 CI 에서 확인
- test: 단위 먼저(FAIL) → builder 구현 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 기록 없음
