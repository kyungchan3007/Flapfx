# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원문은 docs/architecture.md 한 곳 · team.md 와 sdd 틀은 원문을 가리킴 (같은 글을 두 곳에 쓰지 않음)
- 막는 곳은 #816 검사 전까지 "(예정)"

## 파일 계획
- docs/architecture.md
- .agents/orchestration/team.md
- .agents/specs/_template/sdd.md
- .agents/specs/_template-full/sdd.md
- .agents/specs/0578-warn-check-rule/prd.md
- .agents/specs/0578-warn-check-rule/sdd.md

## 계획 밖 변경 이유

## 위험
- sdd 틀 칸 때문에 빈 틀 판정이 바뀌면 spec 검사가 흔들림 → 칸 이름을 주석 안에 둠 · emptyTemplate 로 확인함

## 검증 계획
- 작업 종류: 문서 · 규칙만 · 새 테스트 없음
- 테스트 위치: CI gate (spec 검사 · 하네스)
