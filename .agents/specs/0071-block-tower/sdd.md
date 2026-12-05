# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `tower.ts` 순수 함수가 블록 위치 · 색 계산
- `block-tower.tsx` (@hav/ui/three) · 웹은 three-lazy 로 지연 로드
- /log · 홈에 배치 · docs/design.md 갱신

## 파일 계획
- packages/ui/src/three/tower.ts
- packages/ui/src/three/tower.test.ts
- packages/ui/src/three/block-tower.tsx
- apps/web/src/shared/three-lazy.tsx
- apps/web/src/features/log/log-body.tsx
- apps/web/src/features/home/home.tsx
- docs/design.md
- .agents/specs/0071-block-tower/**

## 위험
- 기록 없음

## 검증 계획
- tower 단위 테스트
- 홈 · /log 캡처 (넓은 화면 · 휴대폰)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 빨간 블록은 작업별 막힘을 D1 에 쌓는 API 가 먼저 필요해 별도 작업으로 넘김 (작업 0075)
