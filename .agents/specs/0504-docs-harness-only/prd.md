# PRD: 무엇을 · 왜

> 이슈 #675 (e2e 전면 개편) 의 첫 조각 · 댓글 "문서 수정은 하네스 테스트만"

## 문제 · 목표
- 문서 · 설정 · 정리만 바뀐 PR 도 타입 검사 · lint · 단위 테스트를 돌림
- .gitignore 는 조용한 경로도 연결표도 아니어서 연결표 밖 파일로 잡혀 전체 e2e 로 넘어감 (PR #682 에서 생김)
- 목표: 바뀐 파일이 모두 조용한 경로면 하네스 테스트만 돌리고 나머지(타입 검사 · lint · 단위 · e2e · 스토리북)는 건너뜀

## 요구
- R1: 저장소 설정 파일 .gitignore · .gitattributes · .editorconfig (맨 앞 경로 · 정확한 이름)을 조용한 경로로 봄
- R2: 바뀐 파일이 모두 조용한 경로인 PR 은 typecheck · lint · test 를 건너뜀 · harness 는 늘 돎
- R3: 단 apps/api/data/ (자료 · 단위 테스트가 읽을 수 있음) 나 storybook/ (스토리북 검사가 따로) 가 섞이면 R2 를 적용하지 않음
- R4: main 대상 PR · push 판정은 그대로
- R5: 건너뛴 작업은 gate 에서 통과로 봄 (지금 동작 유지)

## 애매한 곳
- 조용한 경로 목록은 지금 것(.agents/ · docs/ · rigs/ · .claude/ · *.md · .tmp*)에 R1 만 더함 (가정)
- .agents/scripts 변경도 조용한 경로라 하네스만 돎: 하네스 테스트가 그 스크립트를 봄 (가정)
- main 대상은 손대지 않음 (확인됨: #675 "main 반영은 그대로 전체")

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate)
- [ ] 하네스 테스트: R1 ~ R4 판정마다 하나 이상 (구현 전 실패 확인)
- [ ] 이 PR 자체(.agents/ · .github/ 변경)는 R2 대상이 아님을 PR 검사에서 확인 (.github/ 는 조용한 경로 아님)
