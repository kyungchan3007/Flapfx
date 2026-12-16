// 직구 계산기 "수입물가와 환율" 그래프 (작업 0597) — 휴대폰 모양(그래프 칸 560 미만)은 끝 점 + 위 한 줄 + 아래 값 목록 · 넓은 화면은 말풍선 그대로
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { ImportPriceSection } from "@/features/import-calc/import-price/import-price-section";
import { byId, lines, overflowX, rect } from "../_play/page";
import { custom } from "../_play/viewport";

const MONTHS = Array.from({ length: 13 }, (_, i) => new Date(Date.UTC(2025, 9 + i, 1)).toISOString().slice(0, 7));
const price = MONTHS.map((period, i) => ({ period, value: i === 12 ? 156.86 : 140 + i }));
const fxRows = [...MONTHS, "2026-11", "2026-12"].map((m, i) => ({ date: `${m}-02`, baseRate: i === 14 ? 1324 : 1450 - i * 5, unit: 1 }));

const meta = {
  title: "운영/calc/수입물가 그래프",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="px-4 pb-10 sm:px-8">
      <div className="mx-auto max-w-page">
        <ImportPriceSection fxRows={fxRows} price={price} />
      </div>
    </div>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj;

const one = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const shown = (e: HTMLElement | null) => !!e && e.checkVisibility({ visibilityProperty: true }) && rect(e).height > 0;
const ROWS = [["price", "수입물가 · 26.10", "156.86"], ["fx", "원/달러 · 26.12", "1,324원"], ["base", "기준 · 25.10", "100"]] as const;
const ready = async () => {
  await document.fonts.ready;
  await waitFor(() => expect(byId(document.body, "line-chart").getAttribute("data-state")).toBe("done"), { timeout: 8000 });
};

const phone = (width: number): Story => ({
  name: `${width} — 말풍선 대신 끝 점 · 좌우 여백 같음 · 위 한 줄 · 값 목록`,
  ...custom(width),
  play: async () => {
    await ready();
    const chart = byId(document.body, "import-chart");
    const svg = byId(chart, "line-chart");
    await expect(all('[data-testid="chart-end"]')).toHaveLength(0);
    await expect(all('[data-testid="chart-end-point"]')).toHaveLength(2);
    const grid = svg.querySelector('[data-testid="chart-grid"] line')!;
    const [g, s] = [rect(grid), rect(svg)];
    await expect(Math.abs(g.left - s.left - (s.right - g.right)), `여백 ${g.left - s.left} · ${s.right - g.right}`).toBeLessThanOrEqual(1);
    for (const dot of all('[data-testid="chart-end-point"]')) await expect(rect(dot).right).toBeLessThanOrEqual(s.right + 0.5);
    const note = one("import-base-note")!;
    await expect(shown(note)).toBe(true);
    await expect(note.textContent).toContain("2025-10 = 100 으로 맞춤");
    await expect(lines(note)).toBe(1);
    await expect(all("span").filter((e) => e.textContent?.trim() === "원/달러 월평균" && shown(e)), "범례 줄").toHaveLength(0);
    const list = one("import-values")!;
    await expect(shown(list)).toBe(true);
    await expect(list.closest("[aria-hidden]")).toBeNull();
    await expect(rect(list).top).toBeGreaterThanOrEqual(s.bottom - 0.5);
    const rows = all('[data-testid="import-value"]');
    await expect(rows.map((r) => r.dataset.key)).toEqual(ROWS.map(([key]) => key));
    for (const [i, [, label, value]] of ROWS.entries()) {
      const [name, num] = [rows[i].firstElementChild as HTMLElement, rows[i].lastElementChild as HTMLElement];
      await expect(name.textContent!.trim()).toBe(label);
      await expect(num.textContent!.trim()).toBe(value);
      await expect([lines(name), lines(num)], label).toEqual([1, 1]);
      await expect(rect(num).right).toBeLessThanOrEqual(rect(list).right + 0.5);
    }
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const P270 = phone(270);
export const P320 = phone(320);
export const P390 = phone(390);
export const P591 = phone(591);

const wide = (width: number): Story => ({
  name: `${width} — 말풍선 · 범례 그대로 · 값 목록 없음`,
  ...custom(width),
  play: async () => {
    await ready();
    await expect(all('[data-testid="chart-end"]')).toHaveLength(2);
    await expect(all('[data-testid="chart-end-point"]')).toHaveLength(0);
    await expect(all('[data-testid="chart-end-value"]').map((e) => e.textContent)).toEqual(["156.86", "1,324원"]);
    await expect(shown(one("import-values"))).toBe(false);
    await expect(shown(one("import-base-note"))).toBe(false);
    await expect(document.body.textContent).toContain("원/달러 월평균");
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const W592 = wide(592);
export const W768 = wide(768);
export const W1440 = wide(1440);
