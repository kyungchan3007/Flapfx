# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 앞선 방식: 0501 (자리별 서브에이전트) · 본보기: tkt rig.template.yaml 의 review

## 접근
- rig.template.yaml 에 새 pod `rev`(label Review) · member `review` 하나 (지금 뜬 rev-review@hav 와 같은 이름)
  - agent_ref `path:NPM_ROOT/@openrig/cli/daemon/specs/agents/review/independent-reviewer` · runtime codex · model gpt-5.6-sol · profile default
  - codex_permissions: sandbox read-only · approval never · cwd "../.."
  - restore_policy 는 agent spec 기본값(resume_if_possible)이라 따로 적지 않음
  - startup 글: hav 팀 review · 독립 리뷰(정확성 · 회귀 위험 · 테스트 누락 · 완료 기준) · 코드 수정 금지 · 결과는 rig send dev-lead@hav (막히면 화면) · 돌려줄 형식 · 모든 글 한국어 · lead 요청을 기다림
  - edge: lead → review (delegates_to) · pod 를 넘으므로 rig 수준 edges
- 자리 지침은 rigs/hav/agents/review/ 를 만들지 않고 startup 글 + team.md 절로 둠
  - 이유: path agent_ref(independent-reviewer)를 그대로 쓰므로 local agent 폴더가 필요 없음 · tkt 와 같은 구조
- team.md
  - "## review (Codex · 독립 리뷰)" 절: 언제 · 건너뜀 · 받는 것 · 돌려주는 것(등급: 꼭 고침 / 권함 / 사소함 · `파일:줄` · 왜 · 재현 조건) · 판단 경계
  - lead 절: PR 연 직후 리뷰 요청 한 줄 · 머지 조건 gate + 꼭 고침 0건 · 30분 넘으면 gate 만으로 머지 + PR 댓글 · 권함 · 사소함은 lead 판단 PR 댓글 한 줄
  - 요청 방법: lead 가 rig send rev-review@hav 로 작업 폴더(.tmp/wt-lead-NNNN) · prd · sdd 경로 · 기준 origin/develop 을 넘기고 rig capture 로 읽음
- .tmp/token-per-pr.sh(로컬 · git 밖): review 줄 · ~/.codex/sessions 의 token_count 이벤트를 구간으로 합침 · 비용 없음
- 적용: 데스크탑이 rig expand(.tmp/rig/review-pod.yaml)로 rev-review@hav 를 띄움 · 템플릿은 그 조각과 같게 맞춰 다음 rig up 때 같은 이름
  - rig up 은 쓰지 않음: 이미 도는 rig 이면 거절하거나 다섯 자리를 새로 시작함
- 일 나눔: builder 가 rig.template.yaml · team.md · token-per-pr.sh · lead 가 prd · sdd · 자리 띄우기 · 리뷰 형식 확인 · PR

## 파일 계획
- rigs/hav/rig.template.yaml
- .agents/orchestration/team.md
- .tmp/token-per-pr.sh (로컬 · 저장소 메인 폴더 · git 밖)
- .agents/specs/0502-codex-review/**

## 계획 밖 변경 이유
- 작업서의 rigs/hav/agents/review/** 는 만들지 않음: 위 "접근" 참고

## 위험
- 다섯 자리를 다시 띄움 → rig up 대신 rig expand(새 pod 만) · 뒤에 rig ps 로 다섯 자리 그대로인지 확인
- 자리를 띄울 때 OpenRig 안내 블록이 보호 파일 AGENTS.md 에 붙음(메인 폴더 · 커밋 안 됨) → 커밋에 섞지 않음 · 되돌리기는 사람 확인
- 읽기 전용 샌드박스라 git fetch · gh 실패 → lead 가 fetch 해 둔 worktree 경로와 기준 브랜치를 넘김
- Codex 가 영어로 답함 → startup 글과 요청마다 한국어 명시
- 리뷰가 늦어 머지가 밀림 → 30분 넘으면 gate 만으로

## 검증 계획
- bash rigs/hav/render.sh · rig.yaml 에 review 가 있고 /Users/ 경로가 템플릿에 없음(git grep /Users/ -- rigs/)
- rig ps --nodes: rev-review@hav run · 나머지 다섯 자리 시작 시각 그대로
- 열린 PR(이 PR 0502 자체)로 리뷰 한 번: 등급 · `파일:줄` · 한국어 확인

## 허점
-
