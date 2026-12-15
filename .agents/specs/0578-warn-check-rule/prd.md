# PRD: 무엇을 · 왜

> CSS 세 층 기준 · 커밋 경고 확인 규칙 · Quick · 규칙 문서만

## 문제 · 목표
- CSS 를 나누는 기준(세 층 · 판단 순서)이 대화와 이슈(#817)에만 있음
- 커밋 경고가 나와도 누가 확인하고 어디에 남기는지 정해지지 않아 그냥 넘어갈 수 있음
- builder 절의 "공통으로 빼는 작업은 사용자 결정 뒤에만"이 새 판단 순서와 어긋남

## 요구
1. docs/architecture.md "코딩 규칙"에 CSS 규칙 행 · "CSS 세 층" 절 (원문)
2. team.md: builder 1차 확인 · review 대조 · lead 는 애매할 때와 packages/ui 로 올릴 때만
3. sdd 틀 두 개에 "커밋 경고 판단" 칸 (주석 · 빈 틀 판정 그대로)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 빈 sdd 틀이 여전히 빈 틀로 판정됨
