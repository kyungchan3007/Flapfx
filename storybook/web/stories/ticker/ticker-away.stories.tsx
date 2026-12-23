// 바닥 환율 띠는 640 이상에서 내려도 늘 보임 (작업 0628)
//   작업 0641 — 휴대폰에서는 띠를 없애고 숨김 동작도 지워 390 스토리 여섯 개를 뺌 · 판정 규칙은 탭 바로 옮김(tab-bar.stories · checks/tab-scroll.test)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import type { TickerItem } from "@/shared/ticker/ticker";
import { setPathname } from "../../mocks/next-navigation";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { custom, at } from "../_play/viewport";

const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];

const meta = {
  title: "운영/ticker/바닥 띠 숨김",
  // 반투명 바닥 띠 금액 글자만 대비 검사에서 뺌(작업 0523 사용자 결정 · back-to-top 스토리와 같음)
  parameters: { layout: "fullscreen", a11y: { config: { rules: [{ id: "color-contrast", selector: "*:not(.rt-amount)" }] } } },
  beforeEach: () => {
    window.scrollTo(0, 0);
    setPathname("/flights");
    return () => {
      setPathname("/currencies");
      window.scrollTo(0, 0);
    };
  },
  render: () => (
    <>
      <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />
      <FixedTicker items={items} date="12.03" />
    </>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj;

const ticker = () => document.querySelector<HTMLElement>('[data-testid="rate-ticker"]')!;
const moveTo = async (y: number) => {
  window.scrollTo(0, y);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};
const settled = async () => {
  await waitFor(() => expect(ticker()).toBeVisible());
  await moveTo(0);
};

const wide = (width: number): Story => ({
  name: `${width} · 내려도 늘 보임 `,
  ...(width === 1280 ? { globals: at(1280) } : custom(width)),
  play: async () => {
    await settled();
    await moveTo(600);
    await moveTo(1500);
    await expect(Math.abs(ticker().getBoundingClientRect().bottom - window.innerHeight)).toBeLessThanOrEqual(1);
    await expect(getComputedStyle(ticker()).transform).toBe("none");
  },
});
export const Wide1280: Story = wide(1280);
export const Wide640: Story = wide(640);
