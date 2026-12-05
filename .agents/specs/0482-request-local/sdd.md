# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- AGENTS.md: 규칙 2 를 prd · sdd 필수로 · 작업 루프 표 문서 칸 Quick = prd · sdd · Full = prd · sdd · trace · 흐름 줄 · 50줄 이내
- team.md lead 칸: prd · sdd 는 lead 가 직접 · 인계서는 입력, 붙여 넣지 않음 · 담당에게 prd · sdd 경로
- 템플릿: _template 에 prd · sdd · plan.md 삭제 · new-spec 은 request.md 를 복사하지 않음
- new-spec: 먼저 만든 같은 번호 브랜치가 있으면 그 번호 사용
- spec-check: 모든 루프 prd · sdd 필수 · Full 은 trace 추가 · request.md 를 보지 않음
- loop-mode: Full 판정을 trace.md 유무로

## 대안 · 트레이드오프
- 한 PR 에 request.md 빼기까지: 사용자 결정으로 규칙 반영을 먼저 작게

## 파일 계획
- AGENTS.md (보호)
- .agents/scripts/new-spec.mjs · spec-check.mjs · loop-mode.mjs · harness.test.mjs (보호)
- .agents/specs/_template/** · _template-full/prd.md · .agents/specs/README.md
- .agents/orchestration/** · HANDOFF.md · rigs/hav/rig.template.yaml
- .agents/specs/0482-request-local/**

## 계획 밖 변경 이유

## 위험
- plan.md 만 있는 진행 중 Quick 브랜치는 머지 뒤 작업 기록 검사 실패 (지금 열린 다른 작업 없음)
- trace.md 없는 Full 성격 작업은 Quick 으로 판정되어 build · e2e 를 건너뜀

## 검증 계획
- harness.test: requiredDocs · loopMode · new-spec (Quick prd · sdd) · 번호 재사용
- PR gate (라벨 뒤)

## 계획과 달라진 점
- 0482 를 두 PR 로 나눔 (사용자 결정): 이 PR 은 규칙 반영 · request.md 빼기 · 인용 정리 · 과거 폴더 보충은 PR #630
