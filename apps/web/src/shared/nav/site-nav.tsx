// 이 사이트(Flapfx)의 상단 메뉴 — 모든 페이지가 같이 씀 · 링크는 nav-links.ts
// 메뉴 모양은 디자인 시스템(@hav/ui/layout/nav-bar) · 사이트 이름 · 링크 같은 이 사이트 설정만 (디자인 시스템은 사이트를 모름)
import { NavBar } from "@hav/ui/layout/nav-bar";
import { type Page, navLinks } from "./nav-links";

export type { Page };

export function SiteNav({ page }: { page: Page }) {
  // 휴대폰 이동은 하단 탭 바(작업 0641)가 맡음 — 햄버거 없음
  return <NavBar title="flapfx" links={navLinks(page)} phoneMenu={false} />;
}
