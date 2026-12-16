"use client";

// 움직임 줄이기를 붙은 뒤에 읽는 값 (작업 0457) — 서버 그림과 첫 그림은 false 로 같고, 붙은 뒤 실제 설정으로 바뀜(설정을 바꾸면 따라감)
//   motion 의 useReducedMotion 은 브라우저 첫 그림부터 true 라, 그 값이 JSX 에 바로 들어가면 서버 HTML 과 달라짐(React #418)
import { useSyncExternalStore } from "react";
import { REDUCED_MOTION_QUERY } from "../../lib/motion/reduced-motion";

const QUERY = REDUCED_MOTION_QUERY;
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export function useStill(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
