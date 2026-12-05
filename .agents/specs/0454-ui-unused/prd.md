# PRD: 무엇을 · 왜

## 문제
- MVP 때 3D 시안 · 모션 부품을 만들어 두고 시안을 버린 뒤 안 쓰는 범용 UI 부품 6개가 남음
- 스토리북(#550)에 올리기 전에 정리하지 않으면 일이 늘고 있는 부품으로 오해

## 목표
- 숨은 사용처(동적 import · 문자열 경로 · 테스트 · 어드민)까지 확인 뒤 안 쓰는 부품과 전용 테스트 · 훅 · lib 지우기
- 문서에서 지운 부품을 있는 부품처럼 적은 곳 고침
- 사용자 결정(13:31): plane.tsx · scene/stage.tsx · three/lib/plane 까지 지우고 packages/ui 에서 three.js 의존성이 쓰이지 않으면 뺌

## 비목표
- 화면 변경
- 지난 작업 기록(.agents/specs) 수정
- apps/web 의 `three` 의존성 제거(인트로가 씀)
- main 반영

## 애매한 곳
- 쓰는 곳이 하나라도 있으면 지우지 않고 알림
- 보관 부품 목록(`packages/config/kept-parts.json`) · `package-lock.json` 은 보호 파일이라 사람 승인 필요

## 완료 기준
- typecheck · lint · 단위 · 운영 · 어드민 빌드 통과
- 화면 변화 없음 · 번들에서 빠진 것 기록
- CI gate 통과
