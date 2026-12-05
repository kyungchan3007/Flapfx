# PRD: 무엇을 · 왜

## 문제
- admin(어드민 운영 브랜치)은 11-30 뒤로 반영되지 않음 · 밀린 어드민 변경(API 주소 /v1 등)이 나가지 않음
- develop 을 통째로 fast-forward 하면 운영 사이트(웹) · API 코드가 어드민 운영에 함께 들어감 (사용자 결정: 금지)
- admin 브랜치에 운영 코드(apps/web) · API(apps/api) · 웹 스토리가 남아 있음

## 목표
- admin 브랜치가 어드민에 필요한 것만 develop 최신으로 가짐
  - apps/admin
  - 범용 패키지 shared · ui · edge · config (패키지 통째 · develop 의 정해진 버전)
  - 알리기 문서(docs/marketing) · 작업 문서(.agents/specs) · 숫자 칸이 읽는 설정
  - 검사 도구(.agents · 워크플로) · 루트 package.json
- apps/web · apps/api · storybook/ 을 admin 브랜치에서 지움
- admin 전용 package-lock.json: 어드민 + 범용 패키지가 쓰는 라이브러리만 · 버전은 develop lock 과 같게

## 비목표
- 운영(main) 반영 · develop 변경
- CI 나누기 (다음 작업)
- 어드민 화면 · 기능 변경

## 애매한 곳
- apps/api 지우기: 어드민 코드가 아니라 지움 (사용자 이견 없음 가정)
- 검사 도구(.agents/scripts · checks.sh · 워크플로) 가져오기: 옛 admin 검사는 작업마다 request.md 를 요구해 새 작업 문서로는 gate 가 실패함 → develop 판으로 (보호 파일 · 라벨)
- 이 작업 문서(0484)는 admin 에만 생김 · 다음 반영 때 .agents/specs 를 develop 에서 덮어쓰면 사라짐 → develop 에도 같은 문서를 둠 (머지 뒤 따로)

## 완료 기준
- [ ] admin 브랜치에 apps/web · apps/api · storybook/ 없음
- [ ] 가져온 경로가 develop 과 같음 (git diff origin/develop -- 그 경로 = 0 · 0484 문서 제외)
- [ ] npm ci 성공 · lock 라이브러리 버전이 develop lock 과 같음 (다르면 목록)
- [ ] 어드민 typecheck · lint · 단위 · 빌드 통과
- [ ] 어드민 e2e (E2E_APPS=admin) 통과
- [ ] admin 대상 PR 최신 커밋 gate 통과 (harness-approved 라벨 뒤) · 머지 전 claude-desktop 에 알림
