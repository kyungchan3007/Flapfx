# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 날짜는 상수 한 곳(apps/admin/src/shared/site.ts 의 MEASURE_START)
- 근거: GA4 태그 운영 반영 11-23(작업 0322) · ig-insights 첫 성공 11-23 06:02Z
- 저장된 첫 날짜는 GA4 가 아직 0줄이라 쓰지 않음(lead 판단)
- 다음 수집 시각은 ga4-sync.yml cron(50 19 UTC = 한국 04:50)과 대조
- 작업 종류 ①(보이는 문구): 새 테스트 없음 · 메뉴 이름을 고정한 기존 테스트만 맞춤

## 파일 계획
- apps/admin/src/shared/site.ts · apps/admin/src/shared/nav/admin-pages.ts
- apps/admin/src/features/traffic/{traffic-page.tsx,traffic-body.tsx} · apps/admin/src/features/instagram/{instagram-page.tsx,ig-section.tsx} · apps/admin/src/app/instagram/page.tsx
- 메뉴 이름 · 문구를 고정한 테스트(apps/admin/e2e/admin.spec.ts · ig-insights.spec.ts 등) (test)
- .agents/specs/0328-admin-measure-start/** · .agents/orchestration/TASKS.md

## 위험
- 메뉴 이름을 고정한 e2e 실패: test 가 함께 맞춤

## 검증 계획
- 기존 어드민 e2e(바뀐 이름)
- CI gate

## 계획과 달라진 점
- spec:new 가 develop 기준으로 번호를 매겨 머지 전 작업(0326 · 0327)과 번호가 겹쳐 손으로 바꿈
