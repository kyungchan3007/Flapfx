# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 알림: OpenRig watchdog 의 `--threshold-percent 70` 을 `--threshold-tokens 260000` 으로 교체(저장소 밖 설정)
- 규칙
  - 테스트 먼저: 로컬에서 FAIL 확인 · 구현과 합쳐 통과한 상태로 푸시
  - 운영 D1: 쓰기 금지 · 읽기는 sdd 검증 계획에 적힌 확인만
  - 버전 등급: 구현을 맡길 때 사용자에게 묻고, 머지 조건에 등급 확인을 넣음
- 비교 수치: hav-pr-tokens 스킬에 `seat-metrics.py` 추가
  - 응답 수 · 평균 컨텍스트 · 검색 · 서브에이전트 호출 · 자동 압축 · 교대
  - 세션 기록과 OpenRig DB 를 읽기만 함 · 데몬이 꺼져 있어도 계산됨
  - 교대는 명령 실행이 아니라 성공 기록을 셈 (실패한 교대 명령이 섞이지 않게)

## 파일 계획
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .claude/skills/hav-pr-tokens/SKILL.md
- .claude/skills/hav-pr-tokens/scripts/seat-metrics.py
- .agents/specs/0611-handover-token-threshold/**

## 위험
- 자동 압축이 26만 토큰보다 먼저 일어나면 알림 전에 압축됨 → PR 비교 수치로 확인하고 기준을 다시 정함
- 작업 크기가 다르면 PR 하나씩 비교해도 뜻이 없음 → 여러 PR 의 응답당 값으로 비교
- 자리 시작 문구는 자리를 새로 띄워야 반영됨
- OpenRig 가 DB 구조를 바꾸면 스크립트가 멈춤 → 오류가 그대로 보임 · 값을 지어내지 않음

## 검증 계획
- 작업 종류: 팀 규칙 문서 · 기록 도구 → 새 테스트 없음
- 스크립트: 이미 댓글이 달린 PR 구간에서 응답 수 × 평균 컨텍스트가 토큰 합계와 맞는지 대조
- 등록된 알림 다섯 개의 기준값 확인 · CI gate

## 허점
- 사용률(%)은 기준 창이 바뀌면 뜻이 달라짐 → 토큰 수로 고정
