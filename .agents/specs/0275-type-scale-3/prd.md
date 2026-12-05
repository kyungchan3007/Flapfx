# PRD: 무엇을 · 왜

## 문제
- 통화 상세 · 홈 · 직구 글자 크기가 11단계 밖에 남아 있음

## 목표
- 0273 · 0274 토큰 위에서 통화 상세(currency-detail · period-chart · range-card) · 홈(ticket · destinations-pill) · 직구(result-board · import-calc 3) 글자를 가장 가까운 단계로
- 반응형 제목: 홈 휴대폰 57.6 → 56 · 통화 상세 휴대폰 34 → 36 · 직구 32 → 36
- 사용자 결정: 시안 46 추천안대로 진행(0273 과 같은 작업서)

## 비목표
- /geo · /log · 글자판 · 통화 상세 큰 환율 숫자

## 애매한 곳
- 줄바꿈이 바뀌어 겹침 · 넘침이 생기면 멈춤
- Tailwind 기본 크기 이름을 통째로 바꾸면 /geo · /log 까지 바뀌어 대상 쪽만 바꾸기로 판단

## 완료 기준
- `bash .agents/checks.sh` PASS
- 통화 상세 · 홈 · 직구 글자 크기 11단계 밖 0 · 넘침 · 겹침 없음
