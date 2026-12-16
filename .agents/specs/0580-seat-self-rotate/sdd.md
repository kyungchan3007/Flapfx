# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- team.md lead 절의 claude-desktop 이 자리를 연다는 줄을 자리 스스로로 바꿈
- team.md 공통 "교대 · 인계서"에 이어서 일함 · 대기 금지 두 줄
- rig.template.yaml lead 안내문의 같은 괄호 문장을 바꿈 (다음에 띄우는 자리부터 적용)

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .agents/specs/0580-seat-self-rotate/prd.md
- .agents/specs/0580-seat-self-rotate/sdd.md

## 계획 밖 변경 이유

## 위험
- 이미 떠 있는 자리는 안내문을 다시 읽지 않음 → 머지 뒤 lead 에게 직접 알림

## 검증 계획
- 작업 종류: 문서 · 규칙만 · 새 테스트 없음
- 테스트 위치: CI gate
