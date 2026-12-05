# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 글자판은 홈 안내판 넘김 방식(`packages/ui/src/lib/flap.ts`) 재사용 · 정해진 글자를 거쳐 맞춤
- `@hav/ui` 가 lib 을 내보내지 않아 넘김 훅은 hooks 에, 판은 components/data/flap-rows.tsx 에 둠
- 참고 시안: 로컬 `.tmp/loading-drafts` 의 A 시안

## 파일 계획
- apps/web/src/features/intro/** (로딩 부품 · 훅 · 상태)
- packages/ui/src/lib/flap.ts · packages/ui/src/components/data/** (재사용에 필요한 작은 export 만)
- apps/web/e2e/intro*.spec.ts
- .agents/specs/0194-intro-loading/** · .agents/orchestration/TASKS.md

## 위험
- packages/ui package.json 은 보호 파일이라 exports 를 바꾸지 못함
- 3D 로딩이 아주 짧을 때 번쩍임

## 검증 계획
- intro e2e (빌드 한 번) · 미리보기 GPU 확인

## 계획과 달라진 점
- packages/ui/src/hooks/use-flap-rows.ts 새 파일: exports 제약으로 훅 위치 변경
- packages/ui/src/lib/flap.test.ts: 바뀐 칸만 넘어가는 cellsAt 단위 테스트
- apps/web/src/shared/intro-loading.test.ts: 로딩 화면 구성 검사(옛 글자 제거 · % 없음 · 난수 없음)
