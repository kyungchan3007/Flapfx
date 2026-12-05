# PRD: 무엇을 · 왜

## 문제
- Workers Builds 가 develop 푸시 때 새 버전을 미리보기로만 올리면, 최신 버전이 운영에 배포되지 않은 상태
- 이때 wrangler secret put 이 실패하고 npm run admin:token 은 wrangler 출력 끝 세 줄만 보여 이유를 알기 어려움(11-23 init 실패)

## 목표
- 이 종류의 실패면 이유와 해결 방법을 한국어로 안내
- 선택 --versions: wrangler versions secret put 으로 새 버전에 비밀값을 넣고 그 버전을 배포하라고 안내

## 비목표
- Workers Builds 설정 변경
- 운영 사이트 변경 · 변경 기록(어드민 · 도구만)

## 애매한 곳
- wrangler 오류 문구: "latest version" · "not deployed" · "gradual deployment" 등 여러 표현을 넓게 판정 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 판정 함수 단위 테스트
