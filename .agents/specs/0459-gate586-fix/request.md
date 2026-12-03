# 요청 원문 (0459 · 긴급 #586 전체 e2e 실패)

> 출처: claude-desktop 작업서 그대로 (.tmp/gate-586-fix.md · 12-03 19:08Z) · 로그 .tmp/gate-586.log

## 작업서: 긴급: main 반영 #586 전체 e2e 실패 고치기 (사용자 지시: 바로바로 고쳐 반영 · 기록 문서 최소)

- 로그: .tmp/gate-586.log (run 47172402583 · head e289054b · develop 과 같은 파일)
- 23건 · 12종류 · 오늘 develop 작업과 맞지 않게 된 옛 테스트 + 회귀 의심 섞임
- 고친 것은 develop PR(작업 번호 · 패치(버그) 제목 · 라벨 bug) → gate → claude-desktop 이 머지 → release 브랜치에 반영 → #586 재실행
- 보호 파일 PR 은 claude-desktop 이 harness-approved 를 담 (사용자 위임 · 오늘 밤 한정)
- 여러 묶음은 builder · test 나눠서 동시에 · 하나의 PR 로 묶어도 됨(빠르게)

## 옛 테스트로 보임 (테스트를 지금 화면에 맞추기)
1. verdict-lines.spec.ts:39 (6건) · 자주 묻는 질문 첫 답 형식 · #562 "네, 싼 편입니다. 오늘 … 1년 평균보다 n% 낮음 …" 으로 바뀜 → 새 형식 기대
2. home-pick.spec.ts:150 · :361 (4건) · "입력칸 · ul.hp-chips 가 화면에 없음" · #559 로 캐러셀 첫 장이 동남아 엽서 장이 됨(기본 hero 는 셋째 장) → 기본 장으로 넘긴 뒤 검사하거나 기간 고정 도우미(작업 0381 default-hero 같은) 쓰기
3. word-cheap.spec.ts:72 (2건) · "/flights 에 옛 문구가 남음: 가장 싼 날" · 0277 결정(싼 · 쌈 문구 안 씀)과 #563 새 문구가 충돌 → **화면 문구를 고침**: "가장 싼 날 3일" → "가장 저렴한 날 3일" · 범례 "가장 싼 날" → "가장 저렴한 날" (0277 결정이 우선 · 테스트는 그대로)

## 회귀 의심 (원인 찾고 화면 · 코드 고치기)
4. calc-chart.spec.ts:136 · home-bars.spec.ts:181 (4건) · "한 번만 — 위로 갔다 와도 다시 그리지 않음" 이 깨짐(다시 숨음 0) · #567 나타나기 전 초점 변경이 유력
5. currency-sidebar.spec.ts:78 (1건) · 단추 모서리 둥글기 "" (24px 기대) · prices-redesign.spec.ts:211 (1건) 배경색 "" · 계산된 스타일이 빈 값 → #571 색 토큰 · #579 base.css 이후 토큰/스타일 빠짐 의심
6. currency-table.spec.ts:150 (2건) · 둘러보기 표 줄 눌러도 /currencies/JPY 로 안 감 (waitForURL 시간 초과)
7. verdict-lines.spec.ts:69 (1건) · JPY 판정 줄 아래 거리 127 vs USD 103 (빈 자리 24px) · #562 영향 의심
8. intro.spec.ts:333 (1건) · 홈 링크 /prices/THA 가 DOM 에서 떨어짐(캐러셀 다시 그리기?)
9. prices-route-mobile.spec.ts:24 (1건) · 390 세로 노선 일곱 줄 · 로그 확인

## 끝나면
- develop 머지 · release/2026-12-04-1 에 같은 파일 반영 · #586 gate 재실행 · claude-desktop 에 알림
