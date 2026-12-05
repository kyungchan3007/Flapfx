# PRD: 무엇을 · 왜

## 문제
- 작업 0317 에서 만든 NAVER_SITE_VERIFICATION 상수에 실제 값이 없어 네이버 사이트 소유 확인 불가

## 목표
- 사용자가 받은 content 값(`657e110e78edffb518950a04c8044bae5f063146` · 공개 값)을 상수에 넣음
- 운영 HTML 에 `naver-site-verification` meta 태그 출력

## 비목표
- 화면 모양 변경(변경 기록 없음)
- 새 테스트(작업 종류 ① 값 하나)

## 애매한 곳
- 없음

## 완료 기준
- `bash .agents/checks.sh` PASS
- 배포 뒤 운영 HTML 에 네이버 meta 태그
