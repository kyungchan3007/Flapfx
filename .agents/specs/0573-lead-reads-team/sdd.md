# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- lead 역할 안내 끝에 "팀 규칙 먼저" 절 추가
- sdd 틀 검증 계획에 주석 칸 두 줄 (작업 종류 · 테스트 위치)
  - 이름표까지 주석 안에 둠 → 채우지 않으면 빈 틀로 판정되어 하네스 검사가 그대로 막음

## 파일 계획
- rigs/hav/agents/lead/guidance/role.md
- .agents/specs/_template/sdd.md
- .agents/specs/_template-full/sdd.md
- .agents/specs/0573-lead-reads-team/**

## 위험
- 띄워 둔 lead 자리는 시작 문서를 다시 읽지 않음 → 머지 뒤 lead 에게 바뀐 점을 알림 · 새로 여는 자리부터 자동 적용

## 검증 계획
- 작업 종류: 문서 · 하네스 틀만 바뀜 (화면 · 동작 없음)
- 테스트 위치: 새 테스트 없음 · 하네스 검사(빈 틀 판정)와 CI gate

## 허점
- 테스트 기준이 팀 시작 문서에 없어, 인계서 지시가 규칙보다 앞섬 → 이번에 lead 시작 문서 · sdd 틀로 막음
