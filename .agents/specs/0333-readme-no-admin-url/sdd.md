# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- README 본문 · 링크 줄의 어드민 주소 문자열 삭제
- site-story.test.ts: flapfx.com/log · /geo 표기 요구를 없애고 어드민 주소가 없어야 통과로 변경

## 파일 계획
- README.md
- apps/web/src/checks/site-story.test.ts
- .agents/specs/0333-readme-no-admin-url/**

## 위험
- 검사를 맞추려고 문서를 억지로 고치는 일의 반복(0331): 사실이 바뀌면 검사를 고침

## 검증 계획
- site-story.test.ts 단위
- CI gate

## 계획과 달라진 점
- 기록 없음
