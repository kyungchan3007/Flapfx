# 요청 원문

음 이거 이슈에 만들어 놓고 작업 진행해주라

## 앞선 확인 내용

“찾아봤어요. 현재 [CI 워크플로](https://github.com/kyungchan3007/agents-auto-web/blob/main/.github/workflows/checks.yml)는 실행할 때마다 새 `ubuntu-latest` 환경을 쓰고, `npm ci`로 `package-lock.json`에 고정된 프로젝트 의존성을 설치합니다. 캐시 설정은 없습니다. 다만 npm의 내려받은 패키지 캐시를 GitHub Actions 캐시로 보관하면 다음 실행의 설치 시간을 줄일 수 있어요. `actions/setup-node`의 npm 캐시 옵션을 추가하면 되고, lock 파일이 바뀌면 캐시 키도 새로 바뀌게 설정할 수 있습니다. 이번에는 설정을 찾아만 봤고, 아직 워크플로를 수정하진 않았습니다.”

## 이어진 사용자 요청

“보호파일 있으면 나한테 라벨 달아달라고해줘”
