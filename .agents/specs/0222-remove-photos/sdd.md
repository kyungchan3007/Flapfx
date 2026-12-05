# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0223 위에서 시작해 merge 커밋으로 0217 → 0216 → 0218 → 0219 → 0220 → 0221 순서로 합침 · 양쪽 변경을 모두 살리는 쪽으로 충돌 해결
- 충돌 해결 기록은 plan.md "합치기 기록"에 파일마다 한 줄 (사용자가 PR 을 차례로 rebase 머지할 때 lead 가 참고)
- 마지막 rebase 머지에서는 0222 자신의 커밋만 남음
- 합친 뒤 섞여서 생긴 테스트 문제는 이 브랜치에서 고침

## 파일 계획
- apps/web/public/images/photos/**
- apps/web/src/app/_assets/**
- apps/web/scripts/** (사진 스크립트)
- apps/web/package.json (사진 스크립트 줄이 있으면)
- packages/ui/src/components/layout/photo-header.tsx · packages/ui/src/lib/photo.ts · photo.test.ts · packages/ui/src/hooks/** (사진 관련)
- apps/web/src/features/about/** · apps/web/src/features/intro/** · apps/web/src/features/home/**
- apps/web/src/shared/*.test.ts · apps/web/e2e/**
- docs/design.md · docs/**
- packages/ui/src/three/** (인트로가 안 쓰는 창문 카메라 코드만)
- .agents/orchestration/TASKS.md · .agents/specs/0222-remove-photos/**
- 합치기(merge)로 들어오는 0216 · 0218~0221 의 파일은 이 작업의 변경이 아님: 게이트가 범위 경고를 내면 "계획 밖 변경 이유"에 "합치기"로 적음

## 위험
- 같은 충돌이 각 PR rebase 때 다시 남: 합치기 기록으로 대응
- 가짜 자료 한계로 일부 e2e(/geo · /log · 유로 나라) 실패: 실제 자료 미리보기에서 확인
- 0221 의 한 커밋 때문에 넓은 화면 직구 제목이 세 줄일 때 아래 구간이 밀림: 0221 에서 고칠 일
- 웹킷(사파리) 확인 못 함

## 검증 계획
- 가짜 API 빌드 e2e 전체 · 미리보기 푸시 한 번

## 계획과 달라진 점
- emph.tsx: 사진 막 관련 클래스 제거
- 사진 막 · PhotoHeader 를 검사하던 테스트 줄 정리
- country-photos.spec.ts 를 country-pick.spec.ts 로 이름 변경 (고르기 검사는 남기고 사진 줄만 삭제)
- 인트로 scene 의 안 쓰는 창문 카메라(zoomIn) 삭제
- 0217 홈 고칠 것 · 그래프 2D 수정분을 추가로 합침 (충돌은 테스트 파일 둘뿐)
