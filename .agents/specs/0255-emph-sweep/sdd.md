# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- CSS 애니메이션 + `prefers-reduced-motion` 만으로 처리 · 애니메이션이 못 돌면 100% 상태
- 0254(페이드 업)와 묶지 않음: 한 파일 · 독립이라 먼저 머지 가능 · builder 는 0254 다음 순서
- 디자인 PR(`design` 라벨)

## 파일 계획
- packages/ui/src/components/text/emph.tsx
- (필요하면) packages/ui/src/tokens.css 또는 같은 폴더의 css
- **/*.test.ts(x) · apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0255-emph-sweep/** · .agents/orchestration/TASKS.md

## 위험
- 띠 모양을 보는 테스트가 움직임 도중 값을 읽어 깨질 수 있음

## 검증 계획
- 깨지면 움직임이 끝난 뒤 값을 보게 테스트 수정
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
