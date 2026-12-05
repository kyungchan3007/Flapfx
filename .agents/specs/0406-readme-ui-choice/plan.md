# 계획

## 무엇을 · 왜
- README "기술 선택 이유" 에 UI 부품 결정(헤드리스 Base UI + Tailwind v4)을 더한다.
- 표가 줄바뀜돼 읽기 어려워 결정마다 굵은 제목 + 불릿으로 바꾸고, AI 답변 측정 항목은 뺀다 (확인됨: 사용자 승인 · 시안 A)

## 애매한 곳
- 비교 칸: shadcn/ui vs Base UI + Tailwind v4 (확인됨: 시안 A) · 당시 shadcn 비교 기록은 없어 지금 돌아본 이유로 씀
- 이유 칸: 직접 그린 화면(숫자 표시판 · 비행기 창 · 3D) · 토큰 + 단점 한 문장 (확인됨: 사용자 요청 · 단점 한 문장 포함)
- 기준 브랜치: develop (평소 흐름 · 새벽 운영 반영에 함께 감)

## 파일 계획
- README.md
- .agents/specs/0406-readme-ui-choice/**

## 계획 밖 변경 이유

## 완료 기준
- [x] bash .agents/checks.sh PASS (로컬) · [ ] PR 최신 커밋 CI gate
- [x] README 를 읽는 검사(apps/web/src/checks) 로컬 통과 (37개 파일)

## 허점
- 기록에 shadcn/ui 와 비교한 흔적이 없어 비교 칸을 지금 돌아본 이유로 씀 (사용자 확인) · 기술 결정 때 비교한 후보와 이유를 결정 기록에 남기지 않았던 것이 원인
