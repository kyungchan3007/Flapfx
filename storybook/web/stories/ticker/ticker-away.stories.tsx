// 작업 0628 — 휴대폰 바닥 환율 띠: 내려 읽는 동안 숨고 위로 올리면 나옴 (구현 전에는 FAIL 이 정상)
//   sdd "5. 환율 띠": data-away 는 숨길 때만 붙음(안 숨길 때는 속성 없음) · transform 만 움직임 · 640 이상은 늘 보임 · 문서 높이 그대로
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { FlightsPage } from "@/features/flights/flights-page";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import type { TickerItem } from "@/shared/ticker/ticker";
import { setPathname } from "../../mocks/next-navigation";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { fullMotion } from "../_play/motion";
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
const away = () => ticker().hasAttribute("data-away");
const moveTo = async (y: number) => {
  window.scrollTo(0, y);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};
const settled = async () => {
  await waitFor(() => expect(ticker()).toBeVisible());
  await moveTo(0);
};

export const Phone390: Story = {
  name: "390 · 내리면 숨고 올리면 나옴 · 맨 위 근처는 늘 보임",
  globals: at(390),
  play: async () => {
    await settled();
    await expect(away()).toBe(false);
    await moveTo(400);
    await waitFor(() => expect(away()).toBe(true));
    await moveTo(300);
    await waitFor(() => expect(away()).toBe(false));
    await moveTo(600);
    await waitFor(() => expect(away()).toBe(true));
    await moveTo(100); // 맨 위 근처(120 이하)
    await waitFor(() => expect(away()).toBe(false));
  },
};

export const PhoneSlow: Story = {
  name: "390 · 천천히 내려도(프레임마다 3px) 쌓여서 숨음",
  globals: at(390),
  play: async () => {
    await settled();
    await moveTo(300);
    await moveTo(300); // 기준 위치
    await waitFor(() => expect(away()).toBe(true));
    await moveTo(280);
    await waitFor(() => expect(away()).toBe(false));
    for (let y = 280; y < 310; y += 3) await moveTo(y);
    await waitFor(() => expect(away()).toBe(true));
  },
};

export const PhoneHidden: Story = {
  name: "390 · 숨으면 transform 으로 화면 밖 · 문서 높이와 여백 그대로",
  globals: at(390),
  play: async () => {
    await settled();
    const spacer = () => document.querySelector(".rt-spacer")!.getBoundingClientRect().height;
    const before = [document.documentElement.scrollHeight, spacer(), ticker().offsetHeight];
    await moveTo(500);
    await waitFor(() => expect(away()).toBe(true));
    await waitFor(() => expect(ticker().getBoundingClientRect().top).toBeGreaterThanOrEqual(window.innerHeight - 1));
    await expect(getComputedStyle(ticker()).position).toBe("fixed");
    await expect([document.documentElement.scrollHeight, spacer(), ticker().offsetHeight]).toEqual(before);
  },
};

export const PhoneFocus: Story = {
  name: "390 · 띠 안에 키보드 초점이 있으면 숨기지 않음",
  globals: at(390),
  play: async () => {
    await settled();
    await moveTo(500);
    await waitFor(() => expect(away()).toBe(true));
    await userEvent.keyboard("{Shift}"); // 키보드 조작 뒤의 초점은 :focus-visible
    ticker().querySelector<HTMLElement>("a")!.focus();
    await waitFor(() => expect(ticker().getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight + 1));
    await expect(Math.abs(ticker().getBoundingClientRect().bottom - window.innerHeight)).toBeLessThanOrEqual(1);
  },
};

export const PhoneMotion: Story = {
  name: "390 · 움직임을 줄이면 전환 없이 바로 · 아니면 transform 만 전환",
  globals: at(390),
  play: async () => {
    await settled();
    await expect(parseFloat(getComputedStyle(ticker()).transitionDuration)).toBeLessThanOrEqual(0.001); // 움직임 줄이기 공통 규칙은 0.00001s
  },
};
export const PhoneMotionFull: Story = {
  name: "390 · 움직임을 줄이지 않으면 transform 만 전환",
  globals: at(390),
  beforeEach: fullMotion,
  play: async () => {
    await settled();
    const cs = getComputedStyle(ticker());
    await expect(cs.transitionProperty).toBe("transform");
    await expect(parseFloat(cs.transitionDuration)).toBeGreaterThan(0);
  },
};

const wide = (width: number): Story => ({
  name: `${width} · 내려도 늘 보임 (속성은 JS 가 붙여도 CSS 는 max-sm 에서만 숨김)`,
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
