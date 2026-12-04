# 0463 패치(버그): 입력칸 걸러내기 · 자동 쉼표 · 검색칸 숫자 막기 (Quick)

요청: [request.md](request.md)

## 고칠 것
- 공통 순수 함수 + 훅 한 곳: 숫자 · 소수점 하나만 남기기 · 천 단위 쉼표 · 커서 위치 계산 · 한글 조합 끝난 뒤 정리 · 검색칸 숫자 지우기
  - 위치: 운영 web 안 여러 도메인이 씀 → `apps/web/src/shared/input/` (블프 `bf-digits.ts` 를 옮겨 합쳐도 됨) · 공용 패키지가 낫다고 보면 `packages/ui` · builder 판단 · 폴더당 훅 4개
- 숫자 칸 7개(작업서 표) 연결 · 검색칸 4곳 연결 · tsx 는 훅만 부름
- 직구 오류 문구 정리(`calc.ts` · `combined.ts`): "0 이상의 숫자만" 두 문구 지움 · 관세율은 100 넘은 경우만 말하는 문구 · #590 오류 연결 유지
- 화면 · 칸 높이 · 이름 · inputMode 그대로 · 큰 제목(h1) 오류 문제는 넣지 않음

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

## 판단 · 계획 밖 변경 이유
- apps/web/src/shared/customs/parse-amount.ts: 작업서 규칙 "`.` 혼자는 오류 아님 · 빈칸처럼" 을 계산 쪽 숫자 해석에 한 줄 반영 (`.` → empty)
- 공통 함수 · 훅 위치는 packages/ui (lib/input · hooks/input): apps/web/src/shared 는 검사의 허용 목록에 새 묶음을 둘 수 없음

## 파일 10개 넘는 이유
- 바뀐 파일 31개 중 코드 · 테스트 29 (테스트 · 연결표 포함) · 공통 함수 · 훅 한 곳 + 숫자 칸 3파일 · 검색칸 4~5파일 연결 · 오류 문구 2파일 · 블프 정리 · 계약 변경 없음 (작업서 루프 지시)

## 확인 (test · #348 ③)
- 단위: 공통 함수(거르기 · 쉼표 · 붙여 넣기 예 3개 · `.` · `12.` · 커서 · 검색칸 숫자 지우기)
- e2e 한두 개: 숫자 칸 글자 안 들어감 · `1234567` → `1,234,567` · 붙여 넣기 `$1,234.50` → `1,234.50` · 가운데 지울 때 커서 · 검색칸 숫자 막힘 · USD 들어감 · 0 → "0보다 커야" · 관세율 150 → 새 문구
- 지운 문구가 코드 · 테스트에 남지 않음 · 칸 높이 그대로

## 판단 기록
- (lead · builder 질문) 여행지 검색 `shared/trip/pick-trip.tsx`(/prices "다른 나라 보기")도 숫자 막음: 요청 원문 "나라 입력하고 도시 입력하는곳에는 숫자가 들어가면 안되고" 에 해당 · 작업서 4곳 + 1
- 블프 `bf-calc` "0 이상의 숫자만" (지금 안 쓰는 화면) · 환산 "0 이상의 숫자만 넣어 주세요." (이제 입력으로는 안 뜸) 는 작업서 지움 대상 밖이라 둠

## 확인 기록 (test · e7f3cb9f)
- web 단위 1172 · ui 289 · typecheck · lint 오류 0
- e2e 바꾼 6파일 통과 · 새 input-filter.spec 9 통과 1 skip · 구현 전 글자 들어가 FAIL 확인
- 연결표: input-filter.spec 을 packages/ui/src/ · features/import-calc/ · features/currencies/ 에
- 안 본 것: 한글 조합 중 · 쉼표 위 Delete

## 추가 (request.md "추가 요청 원문" · 같은 PR · #592)
- 숫자 굴림 모션(`packages/ui/src/hooks/motion/use-rolling-number.ts`) 방어: 자리 값 · 시간이 유한한 숫자가 아니면 모션 없이 바로 새 값 · 어떤 값도 화면 오류로 안 감
- 칸마다 최대 입력값 (상수 한 곳): 물건 값 · 더한 물건 · 배송비 · 환산 정수 10자리 소수 2 · 관세율 100 소수 2 · 하루 예산 999,999,999 · 일수 365 · 넘는 입력은 받지 않음(붙여 넣기도 자르지 않고 거부)
- 관세율 100 이하 문구 지움 (넘게 넣을 수 없음)
- 최대 안내: 칸 아래 보이는 글 + `aria-describedby` · 막힐 때 숨은 알림 한 번 · 자리 미리 잡아 아래 안 밀림
- 직구 큰 제목: 오류면 "입력한 값을 확인해 주세요" (마침표 없음 · 767 이하 두 줄 · 강조 · 굴림 없음) · `calcHeadline` · 물건 값 칸 위치 1440 429 · 768 500 · 767 548 · 390 574 · 320 588
- 접근성: /prices 예산 · 일수 칸 이름 확인 · 제목 줄바꿈이 있어도 한 문장으로 읽힘 · 키보드 · 움직임 줄이기 그대로

- (lead · builder 질문) 일수 계산(`budget.ts` parseDays 1~90)도 365 로: 넣을 수 있는 값에 틀린 값 안내가 뜨지 않게 · 90 은 docs/domain 규칙이 아닌 화면 값

## 추가 확인 (test)
- 9 를 20번 눌러도 화면 오류 없음 · 최대에서 멈춤 (/calc 물건 값 · /currencies/USD)
- 굴림 모션에 NaN · Infinity → 예외 없음 (단위)
- 관세율 101 · 일수 366 안 들어감 · 최대 안내 연결
- 큰 제목 문구 · 767 이하 두 줄 · 물건 값 칸 위치 측정값과 같음

## 추가 확인 기록 (test · 5983a515)
- 구현 전 단위 web 3 · ui 7 · e2e input-max 16 FAIL → 구현 뒤 web 1172 · ui 296 · e2e 7파일 167 통과
- 안 본 것: 숨은 알림 한 번 · /prices · 환산 최대 안내 때 아래 위치 · 한글 조합 중 · 실제 낭독기
- 남은 높이 변화(builder 보고 · 범위 밖 · 결정 필요): 정상 큰 제목이 큰 금액에서 줄이 늘어 입력칸 36px(768 · 390) · 320 은 보통 금액에도 48px · /prices 큰 예산이면 결과 글 줄바꿈
