# 계획 — 0494 통화 상세 칩 더보기 · 바텀 시트 · 검색창 고정 (Full)

## 차례
1. lead: prd · sdd · trace · 이 계획 커밋 · 푸시 (task/0494-chips-sticky)
2. test: 테스트 먼저 · FAIL 확인 · 로컬 브랜치에 커밋(푸시 전 훅이 실패 테스트를 막음 · 0493 과 같음)
3. builder: test 로컬 브랜치 위에서 구현 · git 훅 통과 · 함께 푸시
4. test: 새 테스트 PASS · 휴대폰 기존 spec · 바꾼 spec 만 로컬 · 미리보기 전 폭 확인
5. lead: PR(base develop · 라벨 enhancement · accessibility · 담당 kyungchan3007) · 최신 커밋 CI gate 확인
6. 사용자: 미리보기 확인 · "머지해" 뒤 머지

## 작업 종류
- ③ 동작이 바뀜 · 사용자 조건 → 요구마다 기능 테스트

## 이슈
- #644(일일 기록 2026-12-06) 하위 이슈 하나
