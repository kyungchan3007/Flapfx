# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 걸러내기 · 쉼표 · 커서 계산 · 한글 조합 끝 정리 · 검색칸 숫자 지우기를 공통 순수 함수 + 훅 한 곳에
- 위치는 packages/ui (lib/input · hooks/input)
- 숫자 칸 · 검색칸은 tsx 에서 훅만 부름
- 최대값은 상수 한 곳 · 넘는 붙여 넣기는 자르지 않고 거부
- 최대 안내는 칸 아래 보이는 글 + aria-describedby · 자리를 미리 잡아 아래가 밀리지 않게
- 큰 제목: calcHeadline 이 오류면 고정 문장 · 줄바꿈 표시는 화면 쪽

## 파일 계획
- apps/web/src/shared/input/**
- packages/ui/src/hooks/input/**
- packages/ui/src/lib/input/**
- apps/web/src/features/import-calc/**
- apps/web/src/features/currencies/converter/**
- apps/web/src/features/currencies/search/**
- apps/web/src/features/currencies/more/**
- apps/web/src/features/prices/budget/**
- apps/web/src/features/home/hero/**
- apps/web/src/features/home/dec-sea/**
- apps/web/src/features/home/blackfriday/**
- apps/web/src/features/intro/bubbles/**
- apps/web/src/shared/trip/**
- packages/ui/src/hooks/motion/**
- packages/ui/src/lib/motion/**
- apps/web/src/app/calc/**
- apps/web/src/shared/customs/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0463-input-validate/**
- .agents/orchestration/TASKS.md

## 위험
- 쉼표가 들어가고 빠질 때 커서 튐
- 한글 조합 중 거르기
- 파일 10개 초과: 공통 함수 한 곳 + 칸 연결이 대부분 · 계약 변경 없어 Quick 유지

## 검증 계획
- 공통 함수 · 굴림 모션 단위
- input-filter · input-max e2e · 바꾼 기존 e2e
- 안 본 것: 한글 조합 중 · 쉼표 위 Delete · 숨은 알림 한 번 · 실제 낭독기

## 계획과 달라진 점
- apps/web/src/shared/customs/parse-amount.ts: 소수점 혼자는 빈칸처럼 해석
- 공통 위치를 apps/web/src/shared 대신 packages/ui: 검사 허용 목록에 새 묶음을 둘 수 없음
- 추가 요청을 같은 PR 에: 최대 입력값 · 굴림 모션 방어 · 큰 제목 오류 문장 · 관세율 100 이하 문구도 삭제
- 남은 높이 변화(범위 밖 · 결정 필요): 정상 큰 제목이 큰 금액에서 줄이 늘어 입력칸이 밀림 · /prices 큰 예산 결과 글 줄바꿈 (뒤에 0464 에서 처리)
