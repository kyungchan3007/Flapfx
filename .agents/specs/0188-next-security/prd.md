# PRD: 무엇을 · 왜

## 문제
- 매일 보안 점검(npm audit)에서 next moderate 취약점 (#205 · GHSA-mfr8-8qww-v76h · 16.3.0 ~ 16.4.4)

## 목표
- next · eslint-config-next 를 16.4.3 에서 16.4.6 으로 올려 점검 경고 제거

## 비목표
- 다른 패키지 업데이트
- 코드 변경 (`use cache` · `unstable_cache` 를 쓰지 않아 실제 영향 없음)

## 애매한 곳
- 16.4.5 대신 16.4.6: 같은 16.4 의 최신 패치 (가정)

## 완료 기준
- bash .agents/checks.sh PASS (package-lock.json 은 harness-approved 라벨로 승인)
- npm audit 에 next 항목 없음
- 프레임워크 버전이 바뀌므로 Quick 이어도 빌드 · e2e 까지 통과
