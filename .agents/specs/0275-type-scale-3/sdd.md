# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0273 과 같은 규칙으로 대상 파일 글자 크기 교체 · 줄 높이 비율 유지
- tokens.css 기본 이름은 그대로 두고 대상 쪽만 text-[0.9375rem] 처럼 단계 값 지정
- 디자인 PR(design 라벨)

## 파일 계획
- apps/web/src/features/{currencies,home,import-calc}/**
- packages/ui/src/** (해당 부품이 있으면)
- apps/web/src/app/globals.css
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0275-type-scale-3/** · .agents/orchestration/TASKS.md

## 위험
- 직구 결과 카드 문구가 커져 줄바꿈 · 카드 높이 변화

## 검증 계획
- 홈 휴대폰 큰 제목 58 → 56px 테스트 맞춤
- 로컬 e2e(4399 점검) · @design 깨짐 개수 보고 · CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- apps/web/src/features/intro/components/intro.tsx 수정: 0274 에서 놓친 인트로 건너뛰기 14px 을 15px 단계로
- 기본 크기 이름(text-sm 등)을 tokens.css 에서 덮어쓴 안은 /geo · /log 까지 바뀌어 되돌림
- 직구 결과 카드의 관세율 안내 문구만 16px 로 두어 한 줄 유지 · 카드 높이 4.5px 커지던 회귀 해소
