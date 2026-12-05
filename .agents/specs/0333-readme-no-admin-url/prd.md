# PRD: 무엇을 · 왜

## 문제
- README 에 어드민 주소(admin.flapfx.com · /log · /geo) 표기가 남은 상태
- 어드민은 전용 링크로만 여는 곳이라 공개 문서에 주소를 둘 이유 없음

## 목표
- README 에서 어드민 주소 표기 모두 삭제
- 아키텍처 그림은 그대로
- README 검사가 어드민 주소가 없어야 통과하도록 변경

## 비목표
- 아키텍처 그림 · 다른 절 변경

## 애매한 곳
- 아키텍처 · 기술 선택 본문의 admin.flapfx.com 도 주소 표기로 보고 삭제 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] README 에 admin.flapfx.com 없음 · 아키텍처 그림 그대로
