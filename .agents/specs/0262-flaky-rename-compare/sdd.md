# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원인: boundingBox 를 한 번만 재서 비교, 휴대폰에서 배치가 자리 잡기 전이면 실패
- 오늘 바뀐 파일에 /geo 화면 코드가 없어 오늘 변경 탓 아님
- `expect.poll` 등으로 두 상자 위치를 다시 재며 최종 배치를 기다리게 수정
- 테스트만 바뀌어 라벨 없는 PR

## 파일 계획
- apps/web/e2e/rename-compare.spec.ts
- .agents/specs/0262-flaky-rename-compare/** · .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- 휴대폰 폭으로 해당 spec `--repeat-each` 반복(가능하면)
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
