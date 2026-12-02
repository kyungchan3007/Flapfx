# 요청 원문 (큐 qitem-20261202150621-2fee53e0b1fd9403 · claude-desktop · 12-02 15:06Z 그대로)

# 작업 0432: 접근성 1차 · 자동 점검 위반 수정 (환율 띠 제외)

## 요청 원문
"접근성 부터 작업을 완료해야해"
"환율띠는 그대로 두고 나머지만 해 · 넘겨"

## 루프
Quick · 화면 수정 (파일 4개 · 계약 변경 없음) · 보호 파일 없음

## 배경
- 이슈 #551 접근성 점검 · 수정의 1차
- axe 점검 (develop 미리보기 · 7페이지 × 375 · 1280 · 모션 끝난 뒤 · 모션 줄임 둘 다)
- 시안 확정: `.tmp/a11y-1st/board-1-card.png` · `board-4-route.png` (지금 운영 → 고친 모습)
- 시안 값 그대로 덧씌운 CSS: `.tmp/a11y-1st/fix.css` (덧씌운 상태에서 대비 위반 0 · 320~1600 폭 높이 · 크기 변화 없음 확인)

## 제외
- 바닥 환율 띠(`.rt[data-variant="fixed"]` · `--hav-ticker-*`) 손대지 않음 · 사용자 결정 · #551 에 예외로 기록함

## 할 일
1. 홈 탑승권 카드 작은 글씨 · 고른 곳 라벨 (`packages/ui/src/tokens.css`)
   - `--hav-pass-muted`: `#8a92b3` → `#646d93` (흰 바탕 대비 3.07 → 5.06)
   - `--hav-pass-mine`: `#c48a00` → `#946700` (3.01 → 5.00)
   - 쓰는 곳: `apps/web/src/features/home/hero/hero.css` (`.hp-lbl span:last-child` · `.hp-fx small` · 95행 · `[data-mine="true"]`) · CSS 수정 없음
2. 물가 노선 그래프 이름표 (`apps/web/src/features/prices/route/price-route.tsx:303`)
   - 나라 이름표(값 · 이름 묶음) 투명도: 아직 안 지난 나라 `opacity-45` → `opacity-80` · 지난 나라 `opacity-70` → `opacity-90`
   - 줄기 · 끌어낸 선(276 · 293행 `opacity-45`)은 글자가 아니라 그대로
   - 이름 대비 2.69 → 7.57 · 큰 숫자(22px 굵게) 3 이상 (중간 색 3.17)
3. 홈 통화 줄 링크 이름 (`apps/web/src/features/home/destinations/destination-table.tsx:79`)
   - 문제: 카드가 접힌(알약 · `data-state="pill"`) 동안 줄 링크가 투명 · 안의 글자가 `visibility: hidden` → 낭독기에 이름 없는 링크 (JPY · USD · EUR)
   - 펼친 뒤(`final`)는 정상 ("일본 국기 도쿄 엔 100 824원 하위 0% · 낮음")
   - 고침: 링크에 끝 상태 값으로 `aria-label` (도시 · 통화 · 금액 `rateText` · 신호 글 `pinText` 없으면 `note`) · 값이 없으면 그 부분 생략 (숫자 지어내지 않음)
   - 화면 · 모션 변화 없음
4. 통화 페이지 검색 · 칩 줄 구역 (`apps/web/src/features/currencies/browse/browse-layout.tsx:29`)
   - 문제: `data-testid="currency-jump"` 묶음(검색 · 국기 칩)이 `main` · `nav` 같은 구역 밖
   - 고침: 그 `div` 를 `<nav aria-label="통화 고르기">` 로 (클래스 · testid 그대로) · `main#main`(본문 바로가기 대상) 위치는 그대로

## 확인 (test)
- 새 테스트는 요구마다 (#348 기준 ③)
  - 대비: `packages/ui/src/lib/color/contrast.test.ts` 에 `--hav-pass-muted` · `--hav-pass-mine` 흰 바탕 4.5 이상
  - 링크 이름: 접힌 상태에서도 줄 링크 접근 이름이 비지 않음 (단위 또는 바꾼 e2e)
  - 구역: 통화 페이지 검색 · 칩이 `navigation` "통화 고르기" 안
- 물가 노선 투명도는 보이는 값 바꿈이라 새 테스트 없음
- 로컬은 새로 쓰거나 고친 테스트 파일만

## 완료 기준
- develop 미리보기 axe 다시 측정: color-contrast · link-name · region 위반 0 (환율 띠 · 카드 넘어가는 중 흐려지는 순간 제외)
- 높이 · 위치 변화 없음

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- PR 제목 "작업 0432: 접근성 1차 자동 점검 위반 수정" · 본문 짧은 명사형 불릿 · 서명 줄 금지 · 이슈 #551 연결


## 함께 온 전달문 (12-02 15:06Z 그대로)

작업 0432 큐에 넣었습니다: 접근성 1차 자동 점검 위반 수정(환율 띠 제외). 작업서 /Users/chan/Documents/develop/harness-auto-web/.tmp/a11y-1st/task.md · 시안 같은 폴더 board-1-card.png · board-4-route.png · 이슈 #551
