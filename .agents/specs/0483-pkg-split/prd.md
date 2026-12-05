# PRD: 무엇을 · 왜

## 문제
- 범용 패키지(@hav/shared · @hav/edge)에 한 앱만 쓰는 파일이 섞여 있음
- 어드민 운영 반영 때 범용 패키지를 통째로 보내면 웹 전용 코드가 어드민에 함께 들어감
- 코드 구조 기준(두 곳 이상이 쓰면 공통 · 한 앱만 쓰면 그 앱 안)과 어긋남

## 목표
- 한 앱만 쓰는 파일 9개를 그 앱 안으로 옮김
  - shared 웹 전용 6개(airfare · destination-search · freshness · fx-schedule · geo-visit · route-tabs 도메인) → apps/web/src/shared
  - edge noindex → apps/admin (어드민 워커만 씀)
  - shared contracts/activity → apps/api (API 만 씀)
- 각 파일의 테스트도 함께 옮김 · 패키지 exports 에서 그 경로 삭제
- 웹 · 어드민 · API 의 화면 · 응답 · 빌드 결과물은 그대로
- 버전 기록: @hav/shared major · @hav/edge major (내보내던 경로 삭제) · edge 기록 시작

## 비목표
- packages/ui (사용자 결정: 디자인 시스템으로 통째로 남김)
- 두 앱 이상이 쓰는 shared · edge 파일 · packages/config
- 어드민 운영 반영 (이 작업 머지 뒤 따로)

## 애매한 곳
- 웹 안 자리: apps/web/src/shared 아래 묶음 폴더 · role-boundary 허용 목록 규칙에 맞춤 (가정 · builder 판단 · sdd 기록)
- noindex 자리: apps/admin/worker 쪽 (가정)
- activity 계약 자리: apps/api/src/features/activity 안 (가정)
- 웹 · API 버전: 기록 없음 (화면 · 응답 그대로 · 사용자 결정)

## 완료 기준
- [ ] 옮긴 9개 경로를 패키지에서 가져오는 곳 0 (테스트 · e2e · 스토리 · 스크립트 · 워크플로 포함)
- [ ] typecheck · lint · 단위 테스트: web · admin · api · packages 모두 통과
- [ ] web · admin · api 빌드 성공
- [ ] 웹 · API 빌드 결과물 전후 비교: 같음 (다르면 무엇이 왜 다른지 PR 에)
- [ ] changeset status: shared · edge 만 major
- [ ] PR 최신 커밋 gate 통과 · 머지 전 claude-desktop 에 등급 · 비교 결과 보고
