# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 자리 env: `rig.template.yaml` 의 rig 단위 `env:` 에 둘을 둔다. 자리 프로세스에만 들어가고 같은 폴더의 사람 세션에는 영향 없음
  - `CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1"`
  - `ENABLE_CLAUDEAI_MCP_SERVERS: "false"`
  - `.claude/settings.local.json` 은 OpenRig 가 사람 세션과 같은 파일에 쓰므로 쓰지 않는다
- role.md 세 개: OpenRig 기본 문구("Start from the assignment" · "Working contract")를 빼고 `rig whoami --json` 한 줄만 남긴다. 한국어 규칙 절은 그대로
- team.md: 규칙은 남기고 이력 · 경위 · 중복 설명을 뺀다. 한 줄이 길면 하위 불릿으로 나눈다
  - 운영 반영 절차 · 운영 버전 · main PR 라벨 규칙 · 어드민 반영 → "팀은 develop 머지까지" 한 줄 + hav-release 스킬
  - hav-release 스킬에 없던 두 줄(통과한 시점 고르기 · release 실패 처리)을 스킬로 옮긴다
- 하네스 테스트가 보는 문구는 남긴다: "중복 … PR 에 댓글 … 중복 코드: 없음" 한 줄 · pre-commit/pre-push · "코딩 규칙"

## 파일 계획
- rigs/hav/rig.template.yaml
- rigs/hav/agents/lead/guidance/role.md
- rigs/hav/agents/builder/guidance/role.md
- rigs/hav/agents/test/guidance/role.md
- .agents/orchestration/team.md
- .claude/skills/hav-release/SKILL.md
- .agents/specs/0605-rules-slim/**

## 계획 밖 변경 이유

## 위험
- 규칙을 줄이다 지금 지키는 규칙이 빠짐 → 옛 줄마다 새 위치를 대조해 확인
- env 이름이 Claude Code 판에 따라 바뀜 → 자리를 새로 띄운 뒤 첫 응답 기록에서 메모리 목록 · 연결 도구가 빠졌는지 확인
- 띄운 자리에는 바로 적용되지 않음 → 머지 뒤 `render.sh` 로 rig.yaml 을 다시 만들고 다섯 자리를 새로 띄움

## 검증 계획
- 작업 종류: 문서 · 설정만 바뀜 · 새 테스트 없음
- 기존 하네스 단위 테스트(team.md 문구 검사 포함) · gate
- 전후 비교: team.md 글자 수 · 머지 뒤 자리 첫 응답 입력 토큰

## 허점
- e2e-guard.mjs 의 안내 문구에도 "전체 e2e 는 main 으로 가는 PR" 이 남아 있음 → 스크립트는 보호 파일이라 0606 에서 함께 고침
