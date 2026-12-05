# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 첫 PR (#631 · 머지됨): AGENTS.md 규칙 2 · 작업 루프 표 · team.md lead 칸 · _template(prd · sdd) · new-spec · spec-check(prd · sdd 필수) · loop-mode(Full 판정은 trace.md)
- 둘째 PR (#630)
  - .gitignore: 작업 request.md · /HANDOFF.md · /.agents/orchestration/TASKS.md · .agents/specs/** 의 png · html · webp · txt · mockup/ (md 는 예외) · .claude/launch.json
  - git rm --cached 로 추적 해제 · 로컬 파일은 그대로
  - 과거 폴더 prd · sdd: 폴더 436개를 최근순 여섯 묶음으로 나눠 씀 · request.md · plan · trace · handoff 를 읽고 자기 말로 · 근거 없는 칸은 "기록 없음"
  - 인용 정리: 사용자 말을 따옴표로 옮긴 주석 · 문서를 "사용자 결정: 내용" 으로 · 문자열 리터럴 · 기대값은 그대로
  - request.md 링크 27곳은 prd · sdd 링크로 · 시안 링크 2곳은 "로컬" 표기
  - 규칙 문서 · docs 의 HANDOFF · 작업 보드 경로 · request.md 가리킴 정리 (request.md 쓰는 법은 적지 않음)

## 대안 · 트레이드오프
- request.md 에 작업서만 담아 커밋: 사용자 결정으로 버림
- 역사까지 지우기: 강제 푸시 필요 · 사용자 결정으로 취소
- 한 PR 로 모두: 규칙 반영을 먼저 작게 내라는 사용자 결정으로 둘로 나눔

## 파일 계획
- .gitignore
- .agents/specs/*/request.md (추적 해제 · 템플릿 둘 제외)
- HANDOFF.md · .agents/orchestration/TASKS.md · .claude/launch.json (추적 해제)
- .agents/specs/** 시안 파일 png · html · webp · txt (추적 해제)
- .agents/specs/0*/{prd,sdd,plan,trace,handoff,task,design-plan}.md (보충 · 인용 · 링크)
- .agents/orchestration/** · .agents/specs/README.md · rigs/hav/rig.template.yaml (경로 정리)
- docs/** (request.md 가리킴 · 인용)
- apps/web/** · apps/api/** · packages/** 의 주석 인용 (동작 변경 없음)
- 어드민(apps/admin/**)은 어드민 PR 에서

## 계획 밖 변경 이유
- 어드민 PR: 팀 흐름 첫 단계(team.ts) · 숫자 판 설명(how-stats.ts) 도 요청 원문 보관을 말해 함께 고침

## 위험
- 머지된 develop 을 받으면 다른 폴더에서 추적 해제 파일이 디스크에서 지워짐: 받기 전 커밋에서 git restore 로 되살림 · request.md 백업 · 로컬 파일 백업 있음
- 에이전트가 쓴 과거 prd · sdd 가 원래 작업과 어긋날 수 있음: 묶음마다 빠짐 · 인용 · 형식 검사 · 내용은 표본만 확인
- 인용을 지우다 화면 문구를 건드림: 주석 · 문서만 · 문자열 리터럴은 손대지 않음

## 검증 계획
- git ls-files 로 추적 해제 확인 · 모든 폴더 prd · sdd 유무 검사
- 추적 파일 인용 검색 (남은 것은 화면 문구 · 이름뿐인지)
- harness.test (develop 판과 맞음)
- PR gate (라벨 뒤)

## 계획과 달라진 점
- 범위가 여러 번 바뀜 (모두 사용자 결정): 역사 지우기 취소 · 모든 작업 prd · sdd · 과거 폴더 보충 · 로컬 request.md 유지 · 로컬 파일 네 가지 추가
- 규칙 반영을 첫 PR #631 로 분리 · 이 PR 은 그 위로 다시 얹으며 겹치는 규칙 커밋과 request.md 로컬 설명 커밋을 뺌
- loop-mode.mjs (보호 · 첫 PR): Full 판정을 trace.md 유무로 · prd · sdd 유무로 두면 모든 작업이 Full
- new-spec: 먼저 만든 같은 번호 브랜치가 있으면 그 번호를 씀 (첫 PR)
