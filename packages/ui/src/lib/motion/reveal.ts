// 나타나기 전 초점 (작업 0442 · 접근성) — 투명한 채 늦게 나타나는 묶음이 Tab 초점을 받으면 보이지 않는 곳에 초점이 남음
//   초점이 이미 묶음 안에 있으면 시작하지 않고, 움직이는 중에 초점이 들어오면 바로 끝 상태로 · 마우스로 보는 화면의 모션 · 위치는 그대로

/** start 로 만든 나타나기 애니메이션을 root 에 묶음 — 돌려주는 함수는 초점 듣기를 거둠(애니메이션은 두고) */
export function revealUnlessFocused(root: HTMLElement, start: () => Animation[]): () => void {
  if (root.contains(document.activeElement)) return () => undefined;
  const animations = start();
  const finish = () => animations.forEach((a) => a.finish());
  root.addEventListener("focusin", finish);
  return () => root.removeEventListener("focusin", finish);
}
