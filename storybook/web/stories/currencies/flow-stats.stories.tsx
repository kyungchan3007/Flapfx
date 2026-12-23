// 작업 0629 (#908) — 1년 흐름 휴대폰: 최고 · 평균 · 최저를 한 줄 세 칸으로 (이름 위 · 값 아래) · 기간을 바꿔도 높이 그대로 (구현 전에는 FAIL 이 정상)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { area, inMore } from "../_play/fold";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/1년 흐름 · 최고 평균 최저 한 줄(휴대폰)", parameters: { layout: "fullscreen" }, globals: at(390), beforeEach: onPath("/currencies/USD"), render: () => <CurrencyPage code="USD" /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const flow = () => byId(area("year"), "year-flow");
const stats = () => [...byId(flow(), "period-mobile-stats").querySelectorAll<HTMLElement>('[data-testid="period-mobile-stat"]')];
const period = (name: string) => within(within(flow()).getByRole("group", { name: "기간" })).getByRole("button", { name });

const oneRow = async () => {
  await waitFor(() => expect(byId(document.body, "more-section")).toBeVisible());
  await inMore("year"); // 휴대폰은 1년 흐름이 시트 안 (작업 0643)
  await waitFor(() => expect(byId(flow(), "period-mobile")).toBeVisible());
  const cells = stats();
  await expect(cells.map((c) => c.dataset.kind)).toEqual(["max", "avg", "min"]);
  await expect(new Set(cells.map((c) => Math.round(rect(c).top))).size, "세 칸이 같은 줄").toBe(1);
  // 이름 위 · 값 아래 · 왼쪽 맞춤
  for (const c of cells) {
    const [dt, dd] = [c.querySelector("dt")!, c.querySelector("dd")!];
    await expect(rect(dt).bottom).toBeLessThanOrEqual(rect(dd).top + 1);
    await expect(Math.abs(rect(dt).left - rect(dd).left)).toBeLessThanOrEqual(1); // 왼쪽 맞춤
    await expect(lines(c)).toBe(2);
    await expect(c.scrollWidth).toBeLessThanOrEqual(c.clientWidth + 1);
  }
  // 칸이 왼쪽에서 오른쪽으로 · 서로 겹치지 않음
  for (let i = 1; i < cells.length; i++) await expect(rect(cells[i]).left).toBeGreaterThanOrEqual(rect(cells[i - 1]).right - 0.5);
  await expect(overflowX()).toBeLessThanOrEqual(0);
};

const at_ = (width: number, code = "USD"): Story => ({ name: `${width} — ${code} 최고 · 평균 · 최저 한 줄 세 칸`, ...custom(width), beforeEach: onPath(`/currencies/${code}`), render: () => <CurrencyPage code={code} />, play: oneRow });
export const Flow270 = at_(270);
export const Flow320 = at_(320, "JPY");
export const Flow390 = at_(390);
export const Flow639 = at_(639, "JPY");

export const SamePeriod: Story = {
  name: "390 · 기간을 바꿔도 흐름 상자 높이 · 아래 위치 그대로",
  play: async () => {
    await oneRow();
    const height = Math.round(rect(flow()).height);
    const bottom = Math.round(rect(flow()).bottom + window.scrollY);
    for (const name of ["1개월", "3개월", "1년"]) {
      await userEvent.click(period(name));
      await waitFor(() => expect(period(name)).toHaveAttribute("aria-pressed", "true"));
      await oneRow();
      await expect(Math.abs(Math.round(rect(flow()).height) - height), name).toBeLessThanOrEqual(1);
      await expect(Math.abs(Math.round(rect(flow()).bottom + window.scrollY) - bottom), name).toBeLessThanOrEqual(1);
    }
  },
};
