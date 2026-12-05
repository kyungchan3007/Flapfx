# PRD: 무엇을 · 왜

## 문제
- 하네스가 템플릿 그대로라 이 프로젝트의 규칙 · 구조 · 페이지 요구가 없음
- GitHub 저장소 · README 가 없음

## 목표
- 하네스를 환율 · 물가 기반 여행 · 직구 대시보드에 맞춤
  - AGENTS.md 한 줄 소개 + 고유 규칙 · protected.txt 배포 설정 · docs/architecture.md · docs/domain 페이지별 요구
- 공개 저장소 harness-auto-web · README (사용자 결정: 템플릿 README 형식 · 에이전트 제작 이야기 · 기능 · 개발 · 기여 방법)
- 템플릿 원본용 파일을 프로젝트에 맞게 정리 (사용자 결정)

## 비목표
- checks.sh 변경 없음 (스크립트가 생기면 자동 연결, 가정)

## 애매한 곳
- 보호 파일: 필요할 때 사용자 승인 요청 (사용자 결정) · AGENTS.md · protected.txt 는 채팅 승인
- CHANGELOG · CONTRIBUTING 삭제 · 이슈 폼 · LICENSE 유지 (가정)
- 밖 쓰기 훅 ↔ 메모리 폴더 충돌은 훅 유지 · 템플릿 이슈로 (가정)
- 배포: 정적 내보내기 → Cloudflare Pages (가정)
- 물가 · 관부가세 출처 미정 → domain 문서에 확인 필요 표시
- 파일 10개 초과지만 문서 · 설정만이라 Quick 유지 (가정)

## 완료 기준
- AGENTS.md 50줄 이내 · 한 줄 소개 · 고유 규칙 2개
- docs/domain 에 기능 4개 + 만드는 중 페이지 요구 · 불변식 ID
- README 에 템플릿 소개 문구 없음
