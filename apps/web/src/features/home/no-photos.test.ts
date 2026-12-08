// 홈은 사진을 쓰지 않음 (사용자 결정 · 작업 0222) — e2e no-photos 에서 옮김 (작업 0510)
//   화면 컴포넌트가 img · picture 를 그리지 않으면 사진 요청 · 깨진 이미지가 생길 수 없음 · CSS 배경은 소스에서 확인
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Home, type HomeData } from "./home";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: () => {}, replace: () => {}, prefetch: () => {} }) }));

const DATE = "2026-12-04";
const CODES: [string, number, number][] = [["USD", 1, 1385], ["JPY", 100, 912], ["EUR", 1, 1510], ["THB", 1, 40.2]];
const data = {
  latest: { ok: true, data: { date: DATE, rates: CODES.map(([currency, unit, baseRate]) => ({ date: DATE, currency, unit, baseRate, ttb: baseRate, tts: baseRate, source: "koreaexim", fetchedAt: `${DATE}T09:00:00Z` })) } },
  signals: { ok: true, data: { rule: { windowDays: 90, cheapAt: 0.2, expensiveAt: 0.8, minCoverage: 0.8 }, signals: CODES.map(([currency, unit, base]) => ({ currency, signal: "cheap", reason: "ok", percentile: 0.1, latest: { date: DATE, value: base / unit }, median: base / unit, max: base / unit })) } },
  airFare: { ok: true, data: { indicator: "kosis-cpi:air-fare", points: Array.from({ length: 60 }, (_, i) => ({ period: `${2022 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`, value: 100 + (i % 12) })) } },
} as unknown as HomeData;

const src = fileURLToPath(new URL("../../", import.meta.url));
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

describe("홈 — 사진 없음", () => {
  const html = renderToStaticMarkup(createElement(Home, data));

  it("본문이 그려지고 img · picture · 사진 구간이 없음", () => {
    expect(html).toContain('id="main"');
    expect(html).toContain('data-testid="dest-list"');
    expect(html).not.toMatch(/<img\b|<picture\b|photo-header/);
  });
  it("소스 · 정적 파일에 사진 경로가 없음", () => {
    const using = files(src.replace(/\/$/, "")).filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.tsx?$/.test(f) && readFileSync(f, "utf8").includes("/images/photos/"));
    expect(using).toEqual([]);
    expect(existsSync(fileURLToPath(new URL("../../../public/images/photos", import.meta.url)))).toBe(false);
  });
});
