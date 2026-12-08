# PRD: 무엇을 · 왜

> 이슈 #695 (날짜 이슈 #694 하위)

## 문제 · 목표
- 작업 폴더에서 npm install 하면 잠금 파일(package-lock.json)이 저절로 바뀜
- 커밋할 때 함께 섞여도 커밋 전 검사(.agents/scripts/precommit-scan.mjs)가 잡지 못함
  - 0508 에서 섞여 CI 보호 파일 검사 실패 · 되돌림
  - 0513 작업 폴더에도 같은 변경이 남음 (12-08 되돌림)
- 목표: 의존성을 바꾸지 않았는데 잠금 파일이 섞인 커밋을 커밋 전에 막음

## 애매한 곳
- "잠금 파일만 바뀐 커밋"의 범위: 잠금 파일(이름이 package-lock.json)이 스테이징됐는데 그 잠금 파일이 묶는 package.json 이 하나도 스테이징되지 않았으면 막음 (다른 파일이 함께 있어도 섞인 것이라 막음)
  - 루트 잠금 파일은 워크스페이스 전체를 묶음 → 루트 · apps/* · packages/* 의 package.json 중 하나라도 함께면 통과 (builder 발견 · lead 결정)
  - 그 밖의 잠금 파일(storybook/ 등 따로 설치)은 같은 폴더 package.json 이 함께일 때만 통과
- 우회 방법: 환경 변수 `ALLOW_LOCKFILE=1 git commit …` 하나 (가정 · 기존 보호 파일 승인 ALLOW_PROTECTED 와 같은 모양)
- .husky 훅 파일은 건드리지 않음 (확인됨: 이슈)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate COMPLETED + SUCCESS)
- [ ] package.json 없이 잠금 파일을 스테이징한 커밋이 막히고 되돌리는 방법(git restore --staged · git checkout -- 경로)이 안내됨
- [ ] 그 잠금 파일이 묶는 package.json 이 함께 바뀐 커밋은 통과 (루트 잠금은 apps · packages 의 package.json 포함)
- [ ] ALLOW_LOCKFILE=1 이면 통과
- [ ] .husky/** 변경 없음
