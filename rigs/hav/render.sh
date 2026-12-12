#!/bin/sh
# 템플릿의 NPM_ROOT 를 이 PC 의 npm 전역 경로로 바꿔 로컬 파일을 만듦 (작업 0488)
#   rig.template.yaml → rig.yaml · agents/*/agent.template.yaml → agents/*/agent.yaml
#   만든 파일은 PC 경로가 들어가 git 에서 뺌(.gitignore) · 있던 rig.yaml 은 .tmp/rig/ 에 백업
set -eu
cd "$(dirname "$0")"
root=$(npm root -g)
repo=$(git rev-parse --show-toplevel)
if [ -f rig.yaml ]; then
  mkdir -p "$repo/.tmp/rig"
  cp rig.yaml "$repo/.tmp/rig/rig.yaml.bak-$(date +%Y%m%d%H%M%S)"
fi
sed "s#NPM_ROOT#$root#g" rig.template.yaml > rig.yaml
echo "만듦: rigs/hav/rig.yaml"
for t in agents/*/agent.template.yaml; do
  [ -f "$t" ] || continue
  out="$(dirname "$t")/agent.yaml"
  sed "s#NPM_ROOT#$root#g" "$t" > "$out"
  echo "만듦: rigs/hav/$out"
done
