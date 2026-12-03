// 비행기 창 그림 색 (작업 0452) — 창틀 · 덧문 · 유리 반사 그림의 색 값은 이 파일에만 (raw-color-allow.json 의 일러스트 예외)
//   Tailwind 는 .ts 의 글자도 읽으므로 class 는 통째로 적음
export const WINDOW_ART = {
  wall: { background: "linear-gradient(#EEF2F8,#E3E9F2)" },
  frame: { background: "linear-gradient(150deg,#FBFCFE,#DCE3EE)" },
  viewClass: "bg-[#BFD3EA] ring-[#EDF1F7]",
  glare: { background: "linear-gradient(125deg,rgba(255,255,255,.28),rgba(255,255,255,0) 32%,rgba(255,255,255,0) 70%,rgba(255,255,255,.12))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.5)" },
  handleClass: "after:bg-[#C3CCDA]",
  shade: { background: "linear-gradient(#F4F6FA,#E4E9F1)" },
} as const;
