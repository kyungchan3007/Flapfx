# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- .agents/orchestration/team.md 의 머지 규칙 줄 교체 · main 반영 규칙 추가.
- rigs/hav/rig.template.yaml 의 lead 시작 문구를 같은 내용으로.

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .agents/specs/0343-lead-merge-on-pass/**

## 위험
- 템플릿과 로컬 rig.yaml 이 어긋나면 다시 띄운 lead 가 옛 규칙으로 움직임.

## 검증 계획
- CI gate · 두 문서에서 옛 규칙 문구 검색.

## 계획과 달라진 점
- 기록 없음
