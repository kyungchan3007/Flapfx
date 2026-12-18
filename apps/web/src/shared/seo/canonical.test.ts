// 작업 0619 — 내용이 겹치는 주소는 대표 주소를 알림 (canonical · og:url) · 안 준 페이지는 그대로
import { describe, expect, it } from "vitest";
import { metadata as budget } from "../../app/budget/page";
import { metadata as currencies } from "../../app/currencies/page";
import { pageMeta } from "./seo";

const urls = (m: ReturnType<typeof pageMeta>) => [m.alternates?.canonical, (m.openGraph as { url?: unknown }).url];

describe("대표 주소", () => {
  it("canonical 을 주면 canonical 과 og:url 이 그 주소 · 안 주면 자기 주소", () => {
    expect(urls(pageMeta({ path: "/a", canonical: "/b" }))).toEqual(["/b", "/b"]);
    expect(urls(pageMeta({ path: "/a" }))).toEqual(["/a", "/a"]);
  });
  it("/currencies → /currencies/USD · /budget → /budget/100", () => {
    expect(urls(currencies)).toEqual(["/currencies/USD", "/currencies/USD"]);
    expect(urls(budget)).toEqual(["/budget/100", "/budget/100"]);
  });
});
