# 요청 원문

<!-- 사용자·이슈의 요청을 그대로 붙여 넣는다. 요약·정리하지 않는다. -->

이거 ㄴ기능이 잘못된거 아냐?

내용이 같은데도 서버가 그린 목록을 통째로 버리고 새로 만든다고? 그러면 정적으로 가면 안되는거 아냐?

정석으로 한다면 어떻게 하는게 가장좋아 서비스 안정화를 위해서

정석으로 해 지금 이런 페이지가 몇개 있는지 일단 한번 확인해봐

지금 그러면 수정하는 라우터가 3개야?

이거 테스트 확실히해야해 이거 플레이롸이트 검사가 어떻게 진행되는거야 그러면

그 경로로 진행해

- 이슈 #627

## 리뷰 수정 요청 원문 (2026-12-05 · claude-desktop 인계 · .tmp/handoff-0481-review.md 그대로)

# 작업 0481 리뷰 수정 (claude-desktop → lead · 2026-12-05)

## 배경
- 사용자가 PR #628 코드가 규칙을 지켰는지 리뷰를 요청함 · 어긴 곳 4곳 확인
- 사용자가 수정을 팀에 넘기라고 함 · 앞서 보낸 "0481 남은 일" 인계와 같은 PR(#628) · 같은 브랜치(task/0481-prices-currency-path · 작업 폴더 .tmp/wt-prices-currency)
- 코드 구조 기준: tsx 에 로직 없음 · 두 곳 이상 쓰는 로직은 공통 · hooks/ 평평하게 금지 · 앱 안 코드는 barrel 없이 직접 경로

## 고칠 것
1. 라우트 자료 불러오기 중복
   - app/prices/currency/[code]/page.tsx 가 app/prices/page.tsx 의 불러오기(priceLevels · signals · logFetchFailure · loadSideViews → sideEntry)를 복사함
   - 물가 기능 폴더(features/prices) 안 공통 함수 하나로 빼고 두 라우트가 같이 씀 · 실패 기록 이름("여행 물가" · "통화별 여행 물가")은 인자로
2. 조사(을/를 · 은/는) 함수 중복
   - currency-meta.ts 가 bands/currency-filter.ts 의 objectJosa 를 가져다 씀
   - 같은 받침 판정이 prices-copy.ts 2곳 · packages/shared/src/domain/currency.ts 2곳에도 있음
   - 운영 · 어드민이 함께 쓸 수 있는 글 도우미라 @hav/shared 에 하나로 두고 모두 그것을 씀 (패키지는 묶음 폴더 안 · 루트 index 아닌 exports 경로)
   - @hav/shared 를 바꾸면 버전 등급이 생길 수 있음 · 등급은 머지 전 사용자 확인 (claude-desktop 에 알림)
3. 쓰이지 않게 된 코드 지우기
   - 통화별 페이지는 21개만 만들고 나머지는 404 · 옛 주소는 워커가 301
   - currencyFilter 의 "unknown" 갈래 · UNKNOWN_NOTICE · price-view.tsx 의 안내 화면 · parseCurrencyParam 은 실행될 일이 없음 → 지우고 관련 테스트 정리
   - 다른 곳(테스트 · e2e 포함)에서 쓰는지 grep 으로 확인 뒤
4. 사용자에게 보이는 글의 긴 줄표
   - currencyPricesMeta 설명 · app/prices/page.tsx 설명의 "—" 를 콜론 · 쉼표로
   - 제목 · 설명을 검사하는 테스트 · e2e 기대값도 같이

## 지킬 것
- 파일 계획 밖 변경은 sdd "계획과 달라진 점"에 이유 · 한 커밋 = 한 단계
- builder 는 구현 · 타입 검사 · 바꾼 파일 lint · 푸시 · 테스트는 test 자리
- 로컬 e2e 는 새로 쓰거나 고친 spec 만
- gate 통과해도 바로 머지하지 않음 · 등급(운영 사이트 minor · @hav/shared 바뀌면 그 등급까지) 사용자 확인 뒤

## @hav/shared 버전 기록 요청 원문 (2026-12-05 · claude-desktop 인계 · .tmp/handoff-0481-shared-version.md 그대로)

# 작업 0481 이어서: @hav/shared 버전 기록 시작 (claude-desktop → lead · 2026-12-05)

## 배경
- lead 의견("이번 PR 은 shared 기록 빼고 기준은 따로")에 사용자 답: "안되는데 이러면 계속 빠지잖아"
- 사용자와 정리한 관리 구조
  - 범용 패키지(packages/: shared · ui · edge): 각자 번호
  - 앱(apps/: web · api): 각자 번호 · 어드민은 보류("일단 어드민은 생각좀 해보자")
  - 앱 안 공통 폴더(apps/*/src/shared): 번호 없음 · 그 앱 번호를 따라감
- shared 를 올리면 api · edge 가 patch 로 따라 오르는 원인: 쓰는 쪽 선언 "^0.0.0"(0.0.0 만 받음) · ui 는 "*" 라 안 따라 오름
- 사용자 승인: "오케이 알았어 작업 시작해줘"

## 할 일 (PR #628 · 브랜치 task/0481-prices-currency-path)
1. 쓰는 쪽 선언을 ui 처럼 "*" 로
   - apps/web · apps/api · apps/admin · packages/edge 의 package.json 에서 "@hav/shared": "^0.0.0" → "*"
   - package-lock.json 은 보호 파일 · npm install 로 lock 이 바뀌면 커밋하지 말고 멈춰서 claude-desktop 에 알림(사용자 승인 라벨 필요)
2. 변경 기록
   - .changeset 에 "@hav/shared": minor (조사 도우미 내보내기 경로 추가) · 기존 "@hav/web": minor 그대로
   - npx changeset status 로 shared 0.1.0 · web 1.9.0 만 오르고 api · edge 는 그대로인지 확인 · 결과를 PR 본문 근거에
3. 기준표
   - .changeset/README.md 에 "범용 패키지(@hav/shared) 버전 기준" 칸: 기준은 "쓰는 쪽 코드가 깨지나"
     - patch: 안에서만 고침 · minor: 함수 · 타입 · 내보내기 경로 추가 · major: 이름 바꿈 · 삭제 · 계약 모양 바뀜
     - 계약(contracts) 변경은 API 등급과 함께 봄
   - "언제 쓰나"에 packages/shared 줄 · 쓰는 쪽 선언은 "*" 로 적는다는 한 줄
   - edge 는 이번에 넣지 않음(사용자 미정)
4. 문서
   - sdd "계획과 달라진 점"에 이유 · 한 커밋 = 한 단계
   - PR 본문 "## 버전 등급": 운영 사이트 minor · @hav/shared minor(사용자 결정) · 근거 한 줄씩

## 머지
- 등급은 사용자가 정함(web minor · shared minor) · gate 통과하면 develop 머지
- 단, package-lock.json 이 바뀌어 보호 파일 승인이 필요하면 머지하지 말고 알림
- 머지 뒤 #627 반영 상태 갱신 · develop 미리보기 최신 빌드 확인 뒤 주소를 claude-desktop 에

## lock 승인 원문 (2026-12-05 10:33Z · claude-desktop 전달)

lock 진행
