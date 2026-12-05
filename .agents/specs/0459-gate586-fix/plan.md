# 0459 긴급: #586 전체 e2e 23건 (Quick · 기록 최소)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 나눔 (동시에 · 브랜치 둘 · PR 둘)
- builder · `task/0459-gate586-code`: 3(/flights 문구 "가장 저렴한 날") · 4(한 번만 그리기 회귀) · 5(계산된 스타일 빈 값) · 6(둘러보기 표 줄 이동) · 8(홈 링크 떨어짐) · 원인 찾고 코드 고침
- test · `task/0459-gate586-tests`: 1(자주 묻는 질문 새 형식) · 2(기본 hero 장으로 넘긴 뒤 검사) · 7 · 9 원인 분류(옛 테스트면 고침 · 회귀면 builder 에) · builder 수정을 해당 spec 로컬로 확인

## 파일 계획
- apps/web/src/**
- packages/ui/src/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0459-gate586-fix/**
- .agents/orchestration/TASKS.md
