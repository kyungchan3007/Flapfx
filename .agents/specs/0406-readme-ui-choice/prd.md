# PRD: 무엇을 · 왜

## 문제
- README 기술 선택 이유에 UI 부품 결정(헤드리스 Base UI + Tailwind v4)이 빠져 있음
- 기술 선택 표가 줄바뀜돼 읽기 어려움

## 목표
- UI 부품 결정을 shadcn/ui 와 비교한 이유 · 단점 한 문장과 함께 추가
- 표를 결정마다 굵은 제목 + 불릿으로 바꿈

## 비목표
- AI 답변 측정 항목 유지(뺌)

## 애매한 곳
- 사용자 결정: 시안 A · 단점 한 문장 포함 · AI 답변 측정 항목 삭제
- 당시 shadcn 비교 기록이 없어 지금 돌아본 이유로 씀(사용자 확인)
- 기준 브랜치 develop

## 완료 기준
- [x] 로컬 checks.sh PASS · [ ] PR 최신 커밋 CI gate
- [x] README 를 읽는 검사(apps/web/src/checks) 로컬 통과
