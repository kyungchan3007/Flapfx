---
name: hav-release
description: 사용자가 운영(main) 반영을 시켰을 때 반영 브랜치를 만들고 main PR 을 여는 데 씀. release:cut, 들어갈 커밋 확인, develop 전용 파일 빼기, 운영 버전 올리기, PR 제목 · 라벨 · 본문 규칙을 지키게 함. 머지는 사용자가 함.
---

# 운영 반영 준비

## 언제
- 사용자가 운영 반영을 말했을 때만 (팀이 먼저 묻거나 진행하지 않음)
- 어드민(admin 브랜치) 반영은 이 스킬이 아님 · develop 에서 어드민 것만 따로 골라 반영
- 워크플로 · 하네스 · 문서 · 작업 기록만 바뀐 경우 운영 반영 하지 않음
  - develop 머지로 끝 · 다음 운영 반영 때 함께 감
  - 워크플로는 실행되는 커밋의 파일대로 돎 · 따로 main 에 올릴 이유 없음

## 순서
1. 들어갈 커밋 확인
   ```bash
   git fetch origin develop main
   git log --oneline origin/main..origin/develop
   ```
   - 사용자 확인을 기다리는 작업이 섞여 있으면 먼저 물음
   - develop 최신 gate 와 develop 머지 뒤 전체 e2e(`develop-e2e.yml`)가 통과한 시점을 고름
   - 미완성 기능은 기능 플래그(`apps/web/src/shared/flags.ts`)로 꺼져 있어야 함
2. 운영 버전
   - develop 에 `.changeset/*.md` 가 쌓여 있으면 develop 에서 `npm run release:version` → "운영 v<버전>" 커밋을 먼저 올림
   - 쌓인 기록이 없으면(자료 · 어드민만 바뀐 날) 올리지 않음
3. 반영 브랜치
   ```bash
   npm run release:cut -- --dry   # 계획만: 지울 develop 전용 파일 목록
   npm run release:cut            # release/YYYYMMDD(-n) 로컬 브랜치 + develop 전용 경로 빼는 커밋
   ```
   - develop 전용(rigs/ · .claude/ · AGENTS.md · CLAUDE.md · .agents/specs/ · .agents/orchestration/ · docs/ · storybook/)이 빠졌는지 확인
   - 골라 옮기기(cherry-pick) · fast-forward 하지 않음
   - release 에서 실패하면 develop 에서 고쳐 머지한 뒤 다시 떼어 냄(release 에서 직접 고치지 않음)
4. main PR
   - 제목: 낮 반영 `운영 반영 YYYY-MM-DD (n): 내용`
   - "하루 마무리"는 그날 할 일(수집 점검 · 측정 · 일일 기록 이슈)을 다 끝낸 마지막 반영에만
   - 라벨: 들어간 PR 들의 종류 라벨을 합침 · `design` 은 모두 design 일 때만
   - 본문: 바뀐 화면 목록(페이지 · 무엇) · 미리보기 주소 · "미뤄 둔 디자인 테스트 N개" 한 줄
   - 쓰는 법은 [hav-issue-pr](../hav-issue-pr/SKILL.md)
5. 보고
   - gate 결과 · 바뀐 파일 수를 알리고 멈춤 · 머지는 사용자가 확인한 뒤 직접 함
   - 머지 뒤 운영 화면 확인도 사용자가 함 · 반영 사실과 주소만 알림
