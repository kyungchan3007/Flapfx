# 요청 원문 (0454 · 안 쓰는 범용 UI 부품 정리)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203132254-7b1306f83d8bea6a · .tmp/ui-unused/task.md · 12-03 13:22)

## 작업서 (작업 0454): 안 쓰는 범용 UI 부품 6개 정리 (스토리북 전)

## 요청 원문
- "일단 이거 2개를 먼저 정해야하는거네??" (① husky 와 storybook/ · 안 쓰는 부품 6개)
- "추천대로 가고 부품 정리 작업서 써서 넘겨"

## 순서
- #570 ④ 스토리북(#550) 앞 정리 작업 · 이 작업 머지 뒤 스토리북 작업서
- main 반영 없음 · develop 머지까지

## 루프
Quick · 지우기만 · 화면 변화 없음 · 보호 파일 없음 예상(`packages/ui/package.json` exports 를 고치면 보호 아님) · PR 라벨 `enhancement`

## 배경
- MVP 때 3D 시안 · 모션 부품을 미리 만들어 두었다가 시안을 버리면서 쓰지 않는 부품이 남음
- 스토리북에 올리기 전에 정리 (안 쓰는 부품까지 스토리를 쓰면 일만 늘고 "있는 부품"으로 오해)
- claude-desktop 이 import 문으로만 센 것 · 동적 불러오기 등 숨은 사용처 확인이 이 작업의 첫 단계

## 대상 (packages/ui/src)
- `three/objects/block-tower.tsx`
- `three/objects/plane-route.tsx`
- `three/scene/lazy.tsx`
- `three/scene/stage.tsx`
- `components/motion/lazy-near.tsx`
- `components/text/date-text.tsx`

## 할 일
1. 사용처 다시 확인: `@hav/ui/...` import · 상대 경로 import · 동적 `import()` · `next/dynamic` · 문자열 경로 · 테스트 · e2e · 어드민 · `storybook` 없음까지
   - 하나라도 쓰는 곳이 있으면 그 부품은 지우지 않고 claude-desktop 에 알림
2. 지우기: 부품 파일 · 그 부품 전용 테스트 · 전용 훅 · lib · CSS (다른 곳이 안 쓰는 것만)
3. `packages/ui/package.json` exports 에서 해당 경로 빼기 · ② 의 `sideEffects` 목록에 있으면 같이
4. 3D 를 다 지우고 `three/` 에 남는 것이 없으면 three.js 의존성(three · @react-three/*)도 아무도 안 쓰는지 확인 · 안 쓰면 빼기(그러면 `package-lock.json` 바뀜 → 보호 파일 · PR 올리면 알림) · 다른 곳이 쓰면 그대로
5. 문서 · 작업 기록에서 지운 부품을 "현재 있는 부품"처럼 적은 곳이 있으면(docs/design.md 등) 고침 · 지난 작업 기록(.agents/specs)은 그대로

## 확인 (test)
- typecheck · lint · 단위 테스트 통과
- 운영 · 어드민 빌드 통과 (번들에서 빠진 것 확인되면 기록)
- 화면 변화 없음
- gate 통과

## 반영
- develop PR "작업 NNNN: 안 쓰는 범용 UI 부품 정리" · 라벨 enhancement · Refs #570 #550 · 본문 맨 앞 짧은 서사 · 서명 줄 금지
- gate 통과하면 claude-desktop 에 알림 (보호 파일이면 사용자 harness-approved 먼저)
- main 반영 없음


## 추가 (12-03 13:31 · claude-desktop 경유 사용자 결정 · 그대로)
- "plane.tsx · scene/stage.tsx · three/lib/plane 도 지워 주세요(#574 같은 PR). 3D 가 다 빠지면 three.js 의존성(three · @react-three/*)을 아무도 안 쓰는지 확인하고, 안 쓰면 빼기(package-lock.json 바뀜 · 보호 파일). 다시 올리면 알려 주세요(라벨 확인)."
