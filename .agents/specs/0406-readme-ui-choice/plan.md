# 계획

## 무엇을 · 왜
- README "기술 선택 이유" 표에 UI 부품 결정(헤드리스 Base UI + Tailwind v4) 한 행을 더한다.

## 애매한 곳
- 비교 칸: shadcn/ui vs Base UI + Tailwind v4 (확인됨: 시안 A) · 당시 shadcn 비교 기록은 없어 지금 돌아본 이유로 씀
- 이유 칸: 직접 그린 화면(숫자 표시판 · 비행기 창 · 3D) · 토큰 + 단점 한 문장 (확인됨: "단점 한 문장도 넣어줘")
- 기준 브랜치: develop (평소 흐름 · 새벽 운영 반영에 함께 감)

## 파일 계획
- README.md
- .agents/specs/0406-readme-ui-choice/**

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS · PR 최신 커밋 CI gate
- [ ] README 를 읽는 검사(apps/web/src/checks) 로컬 통과

## 허점
-
