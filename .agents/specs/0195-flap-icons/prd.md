# PRD: 무엇을 · 왜

## 문제
- 파비콘 · 앱 아이콘이 예전 오로라 지구 그림 그대로이고 일부에 옛 이름 Tripfx 가 남음 (#222)

## 목표
- 사용자 결정: 시안 A(남색 바탕 · 안내판 칸 한 장에 노란 굵은 F · 가운데 이음선)로 아이콘 5개 교체
- 사이트 이름으로 남은 Tripfx 를 저장소 전체에서 검사하는 테스트 추가

## 비목표
- 지난 기록 · API Worker 이름 tripfx-api 변경

## 애매한 곳
- PNG 는 SVG 에서 새 의존성 없이 이미 있는 도구로 굽기 (가정)
- 검사 범위: apps · packages · docs · README · 빼는 것은 specs · apps/api/data · 지난 기록 화면 자료 · tripfx-api 관련 (가정 · 테스트 안에 이유)

## 완료 기준
- bash .agents/checks.sh PASS (Quick)
- 아이콘 5개가 시안 A · 16px 에서 읽힘 · maskable 은 가운데 80% 안에 F
- Tripfx 잔존 검사 테스트
- 미리보기에서 탭 아이콘 · /icon.svg · /manifest 확인
