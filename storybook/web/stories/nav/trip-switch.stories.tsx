// 작업 0641 (#932) — 휴대폰 여행 타이밍 · 예산 여행지 전환 (구현 전에는 FAIL 이 정상)
//   sdd "5. 여행 전환": shared/nav/trip-switch.tsx 의 TripSwitch({ page }) · 640 이상 숨김
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { TripSwitch } from "@/shared/nav/trip-switch";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const meta = { title: "운영/nav/TripSwitch" } satisfies Meta;
export default meta;
type Story = StoryObj;

const nav = () => byId(document.body, "trip-switch");
const phone = (page: "flights" | "budget", width: 270 | 390): Story => ({
  name: `${width} · ${page} 가 지금 화면`,
  globals: at(width),
  render: () => <TripSwitch page={page} />,
  play: async () => {
    await waitFor(() => expect(nav()).toBeVisible());
    await expect([nav().tagName, nav().getAttribute("aria-label")]).toEqual(["NAV", "여행 보기"]);
    const links = [...nav().querySelectorAll("a")];
    await expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["여행 타이밍", "/flights"],
      ["예산 여행지", "/budget"],
    ]);
    await expect(links.map((a) => a.getAttribute("aria-current"))).toEqual(page === "flights" ? ["page", null] : [null, "page"]);
    for (const a of links) {
      await expect(lines(a), a.textContent!).toBe(1);
      await expect(rect(a).height).toBeGreaterThanOrEqual(44);
      await expect(rect(a).right).toBeLessThanOrEqual(window.innerWidth);
    }
    await expect(Math.round(rect(links[0]!).top)).toBe(Math.round(rect(links[1]!).top));
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const Flights270 = phone("flights", 270);
export const Budget270 = phone("budget", 270);
export const Flights390 = phone("flights", 390);
export const Budget390 = phone("budget", 390);
export const Wide640: Story = {
  name: "640 · 없음",
  ...custom(640),
  render: () => <TripSwitch page="flights" />,
  play: async () => {
    await waitFor(() => expect(nav()).toBeInTheDocument());
    await expect(nav()).not.toBeVisible();
  },
};
