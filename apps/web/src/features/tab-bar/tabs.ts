// 휴대폰 하단 탭 바의 다섯 칸과 켜진 칸 판정 (작업 0641) — 순수 함수 · React 없음
export type TabId = "home" | "rate" | "trip" | "prices" | "calc";
export type Tab = { id: TabId; href: string; label: string };

export const TABS: Tab[] = [
  { id: "home", href: "/", label: "홈" },
  { id: "rate", href: "/currencies/USD", label: "환율" },
  { id: "trip", href: "/flights", label: "여행" },
  { id: "prices", href: "/prices", label: "물가" },
  { id: "calc", href: "/calc", label: "직구" },
];

// 칸마다 켜지는 주소 — 그 주소와 아래 주소 ("/" 와 "/calc" 는 똑같을 때만)
const UNDER: [TabId, string][] = [
  ["rate", "/currencies"],
  ["trip", "/flights"],
  ["trip", "/budget"],
  ["prices", "/prices"],
];

/** 지금 주소에서 켤 칸 · 다섯 칸에 없는 주소는 null · 끝 "/" 는 무시 */
export function activeTab(pathname: string): TabId | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return "home";
  if (path === "/calc") return "calc"; // 아래 주소는 없는 페이지
  return UNDER.find(([, base]) => path === base || path.startsWith(`${base}/`))?.[0] ?? null;
}
