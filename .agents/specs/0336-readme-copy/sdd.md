# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- README 의 긴 줄표를 문맥에 따라 콜론 · 쉼표로 교체
- site-story.test.ts 에 긴 줄표 없음 검사 추가(다시 생기지 않게)

## 파일 계획
- README.md
- apps/web/src/checks/site-story.test.ts
- .agents/specs/0336-readme-copy/**

## 위험
- 콜론으로 바꾼 문장의 뜻이 어색해질 가능성: 문장마다 확인

## 검증 계획
- site-story.test.ts 단위
- CI gate

## 계획과 달라진 점
- 기록 없음
