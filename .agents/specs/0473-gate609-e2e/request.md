# 요청 원문

claude-desktop 작업서 (12-04 11:27Z · 큐 qitem-20261204112733-f12a70eaa5353c0d) 원문:

# 작업 (다음 번호 1개): main 반영 PR #609 전체 e2e 실패 29개 고침

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · PR #609 (main 반영 · 머지 금지) · 오늘 날짜 이슈 #601

## 요청 원문
"메인으로 넘기자 PR 열어" → "pR만 열어놓구 메인은 머지는 하지말어 라벨은 달아놨으니까" (12-04 금) · #609 gate 실패

## 배경
- 전체 e2e 는 main PR 에서만 돎 → develop 에서는 안 잡힌 옛 테스트 실패
- 실패 29 · flaky 3 · 통과 1913
- 로그: .tmp/gate609.log (run 47318474751)

## 실패 묶음
1. 입력칸 숫자만 받기(#592) 뒤 "abc" 를 넣는 옛 테스트 (값이 빈칸으로 남음)
   - calc-gap.spec.ts (폭 390 · 700 · 1000 · 1280 · 최소 높이)
   - calc-design.spec.ts:17
   - currency-redesign.spec.ts:218 (글자판 "—" 기대 · 지금 "원")
   - prices-redesign.spec.ts:178 (일수 문구 "1 ~ 90일" 기대 · 지금 "1 ~ 365일")
2. 낭독 이름(#605) 뒤 aria-label 을 읽는 옛 테스트
   - currency-table.spec.ts:163 (지금은 aria-label 없음 · 이름은 글 내용)
3. 굴림 숫자 변경(#592) 뒤 큰 숫자 찾기 실패 (30초 초과)
   - rate-decimals.spec.ts:39 · 68 · 89 (320 · 360 · 390)
4. 화면 높이 · 겹침 (테스트인지 화면 문제인지 판단 필요)
   - calc-design.spec.ts:62 휴대폰: 카드 아래 빈칸 81 > 72
   - calc-gap.spec.ts:46 휴대폰: 결과 카드 높이 618 > 604
   - currency-chart.spec.ts:57 휴대폰: 꼬리표 · 말풍선 2 · 3 겹침
- flaky 3 (재시도 통과 · 고칠 대상 아님): intro.spec.ts:537 · home-bars.spec.ts:181 · home.spec.ts:97

## 원칙
- 1 · 2 · 3: 바뀐 동작이 맞으면 테스트를 새 동작에 맞춤 (기대값만 바꿔 통과시키지 말고 같은 요구를 새 방식으로 확인)
  - 예: 틀린 입력은 "abc" 대신 숫자 칸이 받는 범위 밖 값 · 빈칸
- 4: 화면이 실제로 커졌거나 겹치면 화면을 고침 · 테스트 한도가 옛 기준이면 근거를 적고 한도 조정
- 운영 화면 동작 · 문구를 새로 바꾸지 않음

## 반영
- develop 에 작업 브랜치 → PR → gate 통과 뒤 claude-desktop 에 알림 (claude-desktop 이 develop 머지 · #609 에 같은 파일 옮김)
- PR 제목 "작업 NNNN: 패치(버그): main 반영 e2e 옛 테스트 맞춤"
- PR 본문: 짧은 중첩 불릿 · 줄넘김 없게 · 한 줄 = 사실 하나 · 번호는 하위 불릿 · 측정값 · 경로 넣지 않음 · 서명 줄 금지 · "Refs #609"
- 라벨 bug
- 로컬 확인: 고친 spec 만 · 전체 e2e 는 #609 gate
- 새 이슈가 생기면 #601 하위 이슈로
