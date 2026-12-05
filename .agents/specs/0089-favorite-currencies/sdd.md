# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- localStorage `tripfx:favorites` · 저장소를 못 쓰면 빈 목록으로 동작
- 저장값 모양 검사: 3글자 대문자 · 최대 20개 · 어긋나면 버림
- useSyncExternalStore · storage 이벤트로 같은 탭 · 다른 탭 즉시 반영
- 빌드 결과는 빈 목록이라 하이드레이션 어긋남 없음

## 파일 계획
- apps/web/src/features/currencies/favorites.ts
- apps/web/src/features/currencies/favorites.test.ts
- apps/web/src/features/currencies/currency-list.tsx
- .agents/specs/0089-favorite-currencies/**

## 위험
- 기록 없음

## 검증 계획
- favorites 단위 테스트
- 로컬 빌드 1280 · 375 화면 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
