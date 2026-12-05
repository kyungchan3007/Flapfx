# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 내용은 lib/story.ts · 예시 검색은 @hav/shared/currency-search 를 쓰는 lib/search-demo.ts
- 골라 보기 · 펼치기 · 예시 검색 상태는 훅(use-trials · use-search-demo) · 부품은 그리기만
- 시안 원본 .tmp/unslop-1121/mock/out-adm/ (story.py · search.py) 기준

## 파일 계획
- apps/web/src/features/how/** (lib/story.ts · lib/search-demo.ts(+test) · hooks/use-trials.ts · use-search-demo.ts · components/how-focus.tsx · how-search.tsx · how-trials.tsx · how-page.tsx · how.css)
- apps/web/e2e/admin.spec.ts
- .agents/specs/0306-how-story/**

## 위험
- 시행착오 내용이 사실과 다를 위험: 근거 링크로 대조

## 검증 계획
- search-demo 단위 테스트 · admin.spec e2e
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
