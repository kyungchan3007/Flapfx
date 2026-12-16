# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- team.md 공통 "교대 · 인계서" 두 줄과 lead 절 한 줄 · rig.template.yaml 안내문 한 문장을 멈춤 → 인계서 → `rig handover` 스스로 교대로 바꿈

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .agents/specs/0581-seat-rotate-fix/prd.md
- .agents/specs/0581-seat-rotate-fix/sdd.md

## 계획 밖 변경 이유

## 위험
- 이미 떠 있는 자리는 안내문을 다시 읽지 않음 → 머지 뒤 팀에 직접 알림

## 검증 계획
- 작업 종류: 문서 · 규칙만 · 새 테스트 없음
- 테스트 위치: CI gate
