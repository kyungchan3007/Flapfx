# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- .gitignore 에 `.agents/specs/*/request.md` + 템플릿 둘 예외 · `git rm --cached` 로 추적 해제 (로컬 파일 유지)
- spec-check.mjs: request.md 를 필수에서 뺌 · 로컬에 있고 비었으면 경고만
- new-spec.mjs: request.md 는 계속 만들고 "git 밖(로컬 전용)" 안내
- 규칙 문서의 request.md 설명을 같은 뜻으로
- 인용 정리: 사용자 말을 따옴표로 옮긴 주석 · 문서를 "사용자 결정: 내용" 사실 서술로

## 대안 · 트레이드오프
- request.md 를 작업서만 담아 커밋: 사용자 결정으로 버림 (git 에 둘 필요 없음)
- 역사까지 지우기: 강제 푸시 필요 · 이번 범위 밖

## 파일 계획
- .gitignore
- .agents/specs/*/request.md (추적 해제 · 템플릿 둘 제외)
- .agents/scripts/spec-check.mjs · new-spec.mjs · harness.test.mjs (보호)
- AGENTS.md (보호) · HANDOFF.md
- .agents/orchestration/** · .agents/specs/README.md · .agents/specs/_template*/**
- rigs/hav/rig.template.yaml
- docs/** (request.md 설명 · 인용)
- apps/web/** · apps/api/** · packages/** 의 주석 인용 (코드 동작 변경 없음)
- .agents/specs/0*/{prd,sdd,trace,plan}.md (인용 정리)
- 어드민(apps/admin/**)은 admin-0482 PR 에서

## 계획 밖 변경 이유

## 위험
- spec-check 가 느슨해져 작업 기록 없이 통과: prd · sdd · trace · plan 검사는 그대로
- 인용을 지우다 기대값(화면 문구)을 건드림: 주석만 · 문자열 리터럴은 손대지 않음

## 검증 계획
- harness.test.mjs (request.md 없음 · 빈 request.md 경고)
- 작업 폴더에서 request.md 없이 `node .agents/scripts/spec-check.mjs` 통과
- `git ls-files '.agents/specs/*/request.md'` 템플릿 둘만
- 인용 검색 다시 돌려 남은 것 0 (화면 문구 제외)
- PR gate (라벨 뒤)

## 계획과 달라진 점
