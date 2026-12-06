# 계획 — 0493 홈 국제항공료 지수 막대 개선 (Full)

## 차례
1. lead: prd · sdd · trace · 이 계획 커밋 · 푸시 (task/0493-airfare-bars)
2. test: 테스트 먼저(단위 3개 · airfare-bars.spec · 연결표) · FAIL 확인 · 커밋 · 푸시 · 보고
3. builder: 구현(sdd 파일 계획의 builder 칸) · git 훅 통과 · 커밋 · 푸시 · 보고
4. test: 새 테스트 PASS 확인 · 휴대폰 기존 spec 7개 가로 막대 기준으로 고침 · 바꾼 spec 만 로컬 · 미리보기 전 폭 확인 · 보고
5. lead: PR(base develop · 라벨 enhancement · accessibility · 담당 kyungchan3007 · "## 버전 등급" 칸) · 최신 커밋 CI gate 확인
6. 사용자: 미리보기 확인 · 버전 등급 확인 · "머지해" 뒤 머지

## 작업 종류
- ③ 숫자 · 동작이 바뀜 → 요구마다 기능 테스트

## 이슈
- #644(일일 기록 2026-12-06) 하위 이슈 하나
