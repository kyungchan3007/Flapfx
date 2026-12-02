# 요청 원문

출처: claude-desktop 작업서(qitem-20261202082225-910851f7e3d9cda5 · .tmp/security-report-version/task.md) · 사용자 승인 "넘겨"

# 작업 0426: 보안 리포트 "지금 버전" 표시 수정

## 요청 원문
"넘겨" (리포트의 "지금 버전" 칸이 다른 minimatch 를 보여 주는 문제 · 이미 고친 경고 표시)

## 루프
Quick · 보호 파일(`.agents/scripts/**`) → PR 에 사용자 `harness-approved` 필요 · 이슈 #522 에 연결

## 문제 (12-02 17:20 손 실행 · #538 첫 댓글)
- 표의 minimatch "지금 → 고침": `3.1.5 → 11.0.7` · `3.1.5 → 11.0.8`
- 실제 main lockfile:
  - `node_modules/minimatch` 3.1.5 (경고 범위 밖 · 별개 설치본)
  - `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch` 11.0.10 (경고 대상 · 이미 고침)
- 원인: lockfile 에서 처음 찾은 같은 이름 패키지 버전을 씀
- cross-spawn 7.1.2 → 7.1.0 도 이미 고친 상태인데 고칠 것처럼 표시

## 할 일 (`.agents/scripts/security-report.mjs` + 테스트)
1. 지금 버전: 같은 이름의 모든 설치본(`node_modules/**/이름`) 중 경고 범위(`vulnerable_version_range`)에 드는 것만 표시
   - 여러 개면 모두 · 경로 짧게
2. 범위에 드는 설치본이 하나도 없으면: "고침 · 경고 닫힘 대기" 로 표시 · 심각도 머리줄 개수에서 제외(따로 "닫힘 대기 n" 표기)
3. 모든 경고가 닫힘 대기면 머리줄 ✅
4. 범위 해석: `>= a, < b` · `<= b` 형태 · 해석 실패 시 지금처럼 표시(지어내지 않음)

## 테스트 (단위만)
- 같은 이름 두 설치본(3.1.5 · 11.0.10) + 범위 `>= 7.4.0, <= 11.0.7` → 닫힘 대기
- 범위 안 설치본 하나 → 그 버전 표시
- 두 설치본 모두 범위 안 → 둘 다 표시
- 범위 해석 실패 → 기존 표시

## 반영
- develop PR → 라벨 → gate 통과 즉시 develop 머지
- 예약 워크플로가 쓰는 스크립트라 main 에도 필요 → main 반영은 사용자가 말할 때(골라 올리기)
- 커밋 · PR 에 서명 줄 금지 · 이슈 · PR 글은 짧은 명사형

