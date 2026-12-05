# PRD: 무엇을 · 왜

## 문제
- 디자인 문서 결정이 코드 값으로 존재하지 않음 · 공용 UI 부품 없음

## 목표
- `packages/ui`(@hav/ui): 토큰(Tailwind v4 CSS 변수) · Base UI 위 기본 부품 · 패턴 (사용자 결정: Base UI + Tailwind v4)
- 색 대비를 테스트로 고정
- `apps/web/design` 확인용 화면

## 비목표
- 3D(three.js) 없음 (별도 이슈)

## 애매한 곳
- 배경 3종 `data-surface="dark | elevated | light"` (가정)
- 기준 미달 색 교체: 밝은 배경 포인트 `#08756B` · 오로라 끝 `#B8327F` (가정)
- 대비 기준: 본문 · 포인트 · 신호 4.5 · 오로라 큰 글자 3 (WCAG AA, 가정)
- Pretendard 자체 호스팅 · 부품마다 `@hav/ui/<이름>` 진입점 (가정)
- 보호 파일(next.config) 변경: 에이전트 승인

## 완료 기준
- 대비 테스트 통과 · 기준 미달 색을 넣으면 실패
- `out/design.html` 생성 · 브라우저에서 부품 확인
