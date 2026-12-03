# 요청 원문 (0457 · 패치(버그): 홈 움직임 줄이기 화면 불일치)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203173556-a4393a3a3d31ce36 · .tmp/react-418/fix-task.md · 12-03 17:35) · 조사 결과 .tmp/react-418/result.md

## 작업서 (작업 0457): 패치(버그): 홈 움직임 줄이기 화면 불일치 (React #418)

## 요청 원문
- "이거만 확인해서 넘겨" (/prices React #418 · 조사 결과 `.tmp/react-418/result.md`)

## 원인 (lead · test 재현 12-04 · result.md)
- 조건: 브라우저 "움직임 줄이기" 켜짐 + 홈(/) 첫 열기 · 375 · 1280 각 3/3 · 다른 페이지 0
- `apps/web/src/features/home/carousel/use-hero-carousel.ts:31` `const auto = inPeriod && !(stopped ?? !!reduce)`
- motion 의 `useReducedMotion` 이 서버에선 null · 브라우저 첫 그림에선 true → hero 캐러셀 `data-auto` · 진행 줄 · 멈춤/재생 단추 이름이 서버와 달라짐
- 0385(11-27)부터 · origin/main 에도 같은 계산 → 운영도 해당 가능성 높음 (운영 화면은 돌려 보지 않음)

## 루프
Quick · 패치(버그) · 계약 변경 없음 · 보호 파일 없음 예상 · 라벨 `bug` · `accessibility`

## 고칠 것
- 움직임 줄이기 값을 붙은 뒤(하이드레이션 뒤)에 읽기: 같은 파일의 `useSeaPeriodNow` 처럼 `useSyncExternalStore` · 서버 값 false → 첫 그림은 서버와 같고, 붙은 뒤 자동 넘김 꺼짐 · 단추 이름 바뀜
- 같은 패턴(`useReducedMotion` 을 첫 그림 값에 바로 쓰는 곳)이 다른 부품에도 있으면 목록으로 보고 (이번 PR 은 홈 캐러셀만 · 나머지는 claude-desktop 이 정함)
- 붙은 뒤 값이 바뀌어도 hero 높이 · 아래 요소 위치 변화 없음 (레이아웃 이동 금지)
- 접근성: 움직임 줄이기면 자동 넘김 꺼짐 · 멈춤/재생 단추 이름이 실제 상태와 같음

## 확인 (test)
- 새 e2e(요구마다): 움직임 줄이기 컨텍스트로 홈 열 때 콘솔 오류 0 · 자동 넘김 꺼짐 · 단추 이름 · 높이 변화 없음
- 움직임 켜짐 · 다른 페이지 그대로
- gate 통과

## 반영
- develop PR "작업 NNNN: 패치(버그): 홈 움직임 줄이기 화면 불일치" · 라벨 bug · accessibility · 본문 맨 앞 짧은 서사 · 서명 줄 금지
- gate 통과하면 claude-desktop 에 알림 → develop 머지
- 운영 영향 있음 → main 반영 여부는 사용자 결정 (develop 머지까지)

