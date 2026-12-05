# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- a11y h1 검사: display:none 쪽은 접근성 트리 밖이므로 보이는 제목만 세도록 검사 수정
- home-redesign:178: 원인 확인 뒤 테스트 안정화, 코드가 필요하면 builder

## 파일 계획
- apps/web/e2e/a11y.spec.ts · apps/web/e2e/home-redesign.spec.ts (test)
- 코드가 필요하면 apps/web/src/features/home/** (builder · 이유 적음)
- .agents/specs/0382-bf-e2e/** · .agents/orchestration/TASKS.md

## 위험
- 검색 크롤러는 h1 둘을 볼 수 있음(블프 코드 제거 때 해소)

## 검증 계획
- 두 spec 로컬 확인 · #452 전체 e2e 재실행

## 계획과 달라진 점
- h1 검사를 보이는 제목만 세게 바꿈(코드 변경 없음)
- home-redesign:178 은 하이드레이션 중 요소 교체로 생긴 간헐 실패 · networkidle 기다림 추가
