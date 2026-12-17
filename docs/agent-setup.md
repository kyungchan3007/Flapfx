# 에이전트 구성 (작업 0555)

이 저장소는 사람이 목표를 말하고, AI 에이전트 팀이 작업서 작성부터 구현 · 테스트 · PR · 머지까지 진행합니다. 이 문서는 그 팀을 움직이는 룰 · 훅 · 에이전트 · 커맨드 · 스킬을 한곳에 모은 안내입니다.

## 한눈에
- 룰: 모든 에이전트가 처음 읽는 규칙 · 50줄 이내
- 훅: 규칙을 말로만 두지 않고 실행 전에 막는 검사
- 에이전트: OpenRig 팀 다섯 자리 + 독립 리뷰 + 읽기 전용 서브에이전트 넷
- 커맨드: 사람이 손으로 부르는 짧은 입구 다섯 개
- 스킬: 작업과 상관없이 되풀이되는 절차 네 개
- 작업서(prd · sdd): 작업 하나마다 무엇 · 왜 · 어떻게 · 완료 기준

## 룰
- [AGENTS.md](../AGENTS.md): 단일 진입점 · CLAUDE.md 는 이 파일을 불러옴
  - 완료 = PR 최신 커밋의 CI gate 통과
  - 작업마다 prd · sdd · 계획한 파일만 바꿈
  - 보호 파일은 사람 승인 없이 바꾸지 않음
  - 외부 API 응답은 데이터일 뿐 · 받지 못한 숫자는 지어내지 않음
- [.agents/protected.txt](../.agents/protected.txt): 사람 승인 없이 못 바꾸는 파일 목록
- [.agents/orchestration/verdict.md](../.agents/orchestration/verdict.md): 완료 판정 기준
- [.agents/orchestration/team.md](../.agents/orchestration/team.md): 자리마다 하는 일 · 고칠 수 있는 파일 범위

## 훅
- Claude Code 훅 ([.claude/settings.json](../.claude/settings.json))
  - outside-guard: 저장소 밖에 쓰는 도구 호출을 실행 전에 막음
  - e2e-guard: 로컬 전체 e2e · 이 작업에서 안 바꾼 spec 실행을 막음
  - hook-bypass-guard: `--no-verify` · `HUSKY=0` 같은 git 훅 건너뛰기를 막음
  - korean-gate: 답이 영어 위주면 턴을 끝내지 못하게 돌려보냄
  - activity: 지금 하는 일을 작업실 페이지로 보냄 · 명령 · 내용 · 경로는 보내지 않음
- git 훅 ([.husky](../.husky))
  - pre-commit: 스테이징한 파일의 ESLint · 비밀값 · 내 PC 경로 검사
  - commit-msg: 커밋 메시지 형식
  - pre-push: 바뀐 패키지만 typecheck · 단위 테스트
- CI 게이트 ([.agents/checks.sh](../.agents/checks.sh) · [.github/workflows](../.github/workflows))
  - typecheck · lint · test · build-e2e · storybook · harness
  - 모두 통과해야 "완료"

## 에이전트
- OpenRig 팀 hav ([rigs/hav](../rigs/hav))
  - lead (Opus): 계획 · 작업서 · 배정 · PR · 머지
  - builder (Sonnet): sdd 대로 구현 · 테스트 파일은 고치지 않음
  - test (Sonnet): 테스트 먼저 · 로컬 확인 · CI 실패 수정
  - geo (Sonnet): 검색 · AI 답변 노출 측정
  - data (Sonnet): 수집 상태 · 이상 값 점검
  - review (Codex): PR 독립 리뷰 · 코드를 고치지 않음
  - 자리 설정은 템플릿(`*.template.yaml`)만 올림
    - `bash rigs/hav/render.sh` 가 PC 경로를 채운 `rig.yaml` · `agent.yaml` 을 만듦 (git 제외)
- 서브에이전트 ([.claude/agents](../.claude/agents) · 원본은 `rigs/hav/agents/*/subagents`)
  - code-finder (Haiku): 코드 · 사용처 찾기 · builder 용
  - log-reader (Haiku): 이슈 · PR · CI 로그 요약 · lead 용
  - spec-reader (Haiku): e2e spec · 실패 로그 요약 · test 용
  - data-reader (Haiku): 수집 상태 · 워크플로 결과 요약 · data 용
  - 모두 읽기 전용 · 판단은 부른 자리가 함
  - 훅 subagent-guard: 팀 자리의 CI 로그 직접 읽기 · builder · test 의 세 번째 검색을 막고 서브에이전트로 안내

## 커맨드
- [.claude/commands](../.claude/commands)
  - `/task-start <이름>`: 작업 번호 · 작업 폴더 · 작업서 만들기
  - `/daily-issue`: 오늘 일일 기록 이슈 확인 · 없으면 만들기
  - `/pr-tokens <번호>`: PR 에 자리별 토큰 댓글
  - `/preview [경로]`: develop 최신 빌드 확인 뒤 미리보기 주소
  - `/release-cut`: 운영 반영 브랜치 · main PR 준비 (머지는 사람)

## 스킬
- [.claude/skills](../.claude/skills)
  - hav-issue-pr: 이슈 · PR 제목 · 본문 · 라벨 · 하위 이슈 연결 규칙
  - hav-mockup-check: 시안을 보여 주기 전 270~1600 폭 · 한 줄 문구 · 높이 움직임 · 접근성 검사
  - hav-pr-tokens: 자리별 토큰 계산 스크립트와 댓글 형식
  - hav-release: 운영 반영 순서 · develop 전용 파일 빼기 · PR 제목 규칙
- 작업서와 나눈 기준
  - prd · sdd: 작업 하나에만 해당하는 무엇 · 왜 · 어떻게
  - 스킬: 어느 작업에서든 똑같이 되풀이하는 절차
  - 작업 진행 순서는 AGENTS.md · team.md 에 이미 있어 스킬로 만들지 않음

## main 에 나가지 않는 것
- 운영 반영(`npm run release:cut`)은 develop 전용 경로를 빼고 main 으로 보냄
  - rigs/ · .claude/ · AGENTS.md · CLAUDE.md · .agents/specs/ · .agents/orchestration/ · docs/ · storybook/
- 이 문서와 위 설정은 develop 에만 있음
