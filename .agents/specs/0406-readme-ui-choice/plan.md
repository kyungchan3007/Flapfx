# 계획

## 무엇을 · 왜
- README "기술 선택 이유" 표에 UI 부품 결정(헤드리스 Base UI + Tailwind v4) 한 행을 더한다.

## 애매한 곳
- 비교 칸: 기록에 shadcn/ui 와 비교한 흔적이 없어, 실제 질문("헤드리스가 좋을까?")대로 "스타일이 정해진 부품 라이브러리 vs 헤드리스" 로 적음 (가정 · 0003 · 0017 요청 원문)
- 이유 칸: 같은 날 정한 디자인 방향(애플 같은 페이지 · 어두운 화면 · 오로라 · 섹션마다 3D)에 맞춰 모양을 직접 입히려던 것 (0003 요청 원문 · plan · docs/design.md)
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
