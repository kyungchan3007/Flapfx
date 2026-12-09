// "맨 위로" 버튼 — e2e back-to-top 에서 옮김 (작업 0508) · 실제 홈 · 통화 상세 위에 레이아웃처럼 얹음
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { BackToTop } from "@/features/back-to-top/back-to-top";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import type { TickerItem } from "@/shared/ticker/ticker";
import { CurrencyPage, onPath } from "../currencies/page";
import { HomePage, onHome } from "../home/page";
import { finishAnimations, frames } from "../../../ui/stories/_play/clock";
import { fullMotion } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at, pixel } from "../_play/viewport";

const items: TickerItem[] = [{ code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" }];

const meta = {
  title: "운영/공통/맨 위로",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPath("/currencies/USD"),
  render: () => (
    <>
      <CurrencyPage code="USD" />
      <FixedTicker items={items} date="12.03" />
      <BackToTop />
    </>
  ),
} satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const btn = () => byId(document.body, "back-to-top") as HTMLButtonElement;
const setY = async (y: number) => {
  document.scrollingElement!.scrollTop = y;
  await frames(4);
};
const shown = (on: boolean) => waitFor(() => expect(btn()).toHaveAttribute("data-visible", String(on)));
const opaque = () => waitFor(() => expect(getComputedStyle(btn()).opacity).toBe("1"));
const down = async () => {
  await waitFor(() => expect(btn()).toBeInTheDocument());
  await waitFor(() => expect(document.documentElement.scrollHeight - innerHeight).toBeGreaterThan(innerHeight * 0.5 + 10));
  await setY(Math.min(Math.floor(innerHeight * 1.5), document.documentElement.scrollHeight - innerHeight));
  await shown(true);
  await opaque();
};
/** 반투명 띠 위 흰 금액 글자의 대비는 띠 아래 내용에 따라 달라짐(대비 자체는 작업 0525 에서 고침).
 * 휴대폰은 페이지 길이가 바뀌면 고정 위치(예: 1.5 화면) 아래가 글 없는 빈 곳이 되어 axe 가 판정을 못 하고 위반으로 셈 →
 * 끝에서 띠 금액이 자주 묻는 질문 첫 항목의 제목 글 위에 오도록 페이지 구조로 계산해 내림 (작업 0523 · axe 검사는 그대로 켜 둠) */
const endOnFaqText = (play: Play): Play => async (ctx) => {
  await play(ctx);
  const amount = document.querySelector(".rt-amount")!;
  const title = document.querySelector('[data-testid="faq-item"] summary')!;
  const want = rect(title).top + window.scrollY + rect(title).height / 2 - (rect(amount).top + rect(amount).height / 2);
  await setY(Math.max(0, Math.min(Math.round(want), document.documentElement.scrollHeight - innerHeight)));
  await frames(4);
};
const named = () => within(document.body).queryAllByRole("button", { name: "맨 위로" });

const appear: Play = async () => {
  await waitFor(() => expect(btn()).toBeInTheDocument());
  await setY(0);
  await shown(false);
  await expect(getComputedStyle(btn()).position).toBe("fixed");
  await waitFor(() => expect(getComputedStyle(btn()).opacity).toBe("0"));
  await expect(getComputedStyle(btn()).pointerEvents).toBe("none");
  await expect(btn()).toHaveAttribute("aria-hidden", "true");
  await expect(btn().inert || btn().tabIndex === -1).toBe(true);
  await expect(named()).toHaveLength(0);
  await down();
  await expect(getComputedStyle(btn()).pointerEvents).not.toBe("none");
  await expect(btn()).not.toHaveAttribute("aria-hidden", "true");
  await expect(btn().inert).toBe(false);
  await expect(btn().tabIndex).toBeGreaterThanOrEqual(0);
  await expect(named()).toHaveLength(1);
  await expect(btn()).toHaveAccessibleName("맨 위로");
  await expect(btn().tagName).toBe("BUTTON");
  await setY(Math.floor(innerHeight * 0.8));
  await shown(true);
  await setY(0);
  await shown(false);
};
export const Appear: Story = { name: "통화 상세 · 맨 위 숨김 · 반 화면 아래 보임 · 이름", play: appear };

export const Reduced: Story = {
  name: "움직임 줄이기 · smooth 없이 맨 위 · 초점 본문",
  play: async () => {
    await down();
    const real = window.scrollTo;
    const calls: unknown[] = [];
    window.scrollTo = ((...a: Parameters<typeof window.scrollTo>) => {
      calls.push(a[0]);
      return real.apply(window, a);
    }) as typeof window.scrollTo;
    try {
      await userEvent.click(btn());
    } finally {
      window.scrollTo = real;
    }
    await expect(calls).toHaveLength(1);
    await expect(calls[0]).toMatchObject({ top: 0 });
    await expect((calls[0] as ScrollToOptions).behavior).not.toBe("smooth");
    await waitFor(() => expect(Math.round(window.scrollY)).toBe(0));
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector("#main") ?? document.querySelector("h1")));
  },
};

const place = (size: number, side: number, ticker: boolean): Play => async () => {
  await down();
  const b = rect(btn());
  await expect(Math.abs(b.width - size)).toBeLessThanOrEqual(1);
  await expect(Math.abs(b.height - size)).toBeLessThanOrEqual(1);
  await expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  await expect(Math.abs(document.documentElement.clientWidth - b.right - side)).toBeLessThanOrEqual(1);
  await expect(b.left).toBeGreaterThanOrEqual(0);
  await expect(b.top).toBeGreaterThanOrEqual(0);
  await expect(b.bottom).toBeLessThanOrEqual(innerHeight);
  const fixed = document.querySelector('[data-testid="rate-ticker"][data-variant="fixed"]');
  if (ticker) await expect(Math.abs(rect(fixed!).top - b.bottom - 16)).toBeLessThanOrEqual(1);
  else {
    await expect(fixed).toBeNull();
    await expect(Math.abs(innerHeight - b.bottom - 16)).toBeLessThanOrEqual(1);
  }
};
export const Place: Story = { name: "크기 52 · 오른쪽 32 · 띠 위 16", play: place(52, 32, true) };
export const PlacePhone: Story = { name: "휴대폰 · 크기 48 · 오른쪽 16 · 띠 위 16", ...pixel, play: endOnFaqText(place(48, 16, true)) };

const home = {
  beforeEach: onHome,
  render: () => (
    <>
      <HomePage />
      <BackToTop />
    </>
  ),
};
export const PlaceHome: Story = { name: "홈 · 바닥에서 16", ...home, play: place(52, 32, false) };

const still: Play = async () => {
  await waitFor(() => expect(btn()).toBeInTheDocument());
  const half = innerHeight * 0.5;
  const dims = () => `${document.documentElement.scrollHeight}|${document.documentElement.scrollWidth}`;
  await setY(Math.floor(half) - 2);
  await shown(false);
  // 접힌 구역 · 늦게 그리는 그래프가 자리를 잡은 뒤 잼
  await finishAnimations();
  await frames(4);
  const before = dims();
  await setY(Math.ceil(half) + 2);
  await shown(true);
  await opaque();
  await expect(dims()).toBe(before);
  const snap = () => [...document.querySelectorAll("header, main, h1, footer, section, [data-testid='rate-ticker']")].map((el) => [rect(el).top, rect(el).left, rect(el).width, rect(el).height]);
  const withButton = snap();
  btn().style.display = "none";
  await frames(4);
  const without = snap();
  btn().style.display = "";
  await expect(without).toHaveLength(withButton.length);
  for (const [i, row] of without.entries()) for (const [j, v] of row.entries()) await expect(Math.abs(v - withButton[i][j]), `요소 ${i} 값 ${j}`).toBeLessThanOrEqual(1);
};
export const Still: Story = { name: "통화 상세 · 나타나도 다른 요소 그대로", play: still };
export const StillHome: Story = { name: "홈 · 나타나도 다른 요소 그대로", ...home, play: still };
export const AppearPhone: Story = { name: "휴대폰 · 맨 위 숨김 · 반 화면 아래 보임", ...pixel, play: endOnFaqText(appear) };
export const ReducedPhone: Story = { ...Reduced, name: "휴대폰 · 움직임 줄이기 · 맨 위 · 초점", ...pixel, play: endOnFaqText(Reduced.play!) };
export const StillPhone: Story = { name: "휴대폰 · 통화 상세 · 다른 요소 그대로", ...pixel, play: endOnFaqText(still) };
export const StillHomePhone: Story = { ...StillHome, name: "휴대폰 · 홈 · 다른 요소 그대로", ...pixel };

// e2e back-to-top 에서 옮김 (작업 0510)
export const Smooth: Story = {
  name: "움직임 줄이기가 아니면 smooth 로 맨 위 · 도착하면 초점이 본문 · 다시 숨음",
  beforeEach: () => {
    const back = [fullMotion(), onPath("/currencies/USD")()];
    return () => back.reverse().forEach((f) => f?.());
  },
  play: async () => {
    await down();
    const real = window.scrollTo;
    const calls: ScrollToOptions[] = [];
    // 요청한 모양만 적고 이동은 바로 — 부드러운 스크롤이 흐르는 실제 시간을 기다리지 않음
    window.scrollTo = ((o: ScrollToOptions) => {
      calls.push(o);
      real.bind(window)({ top: o.top, behavior: "instant" });
    }) as typeof window.scrollTo;
    try {
      await userEvent.click(btn());
    } finally {
      window.scrollTo = real;
    }
    await expect(calls).toEqual([expect.objectContaining({ top: 0, behavior: "smooth" })]);
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector("#main") ?? document.querySelector("h1")));
    await frames(4);
    await expect(Math.round(window.scrollY)).toBe(0);
    await shown(false);
  },
};

export const Keyboard: Story = {
  name: "키보드 — 초점 고리 2px 이상 · Enter 로 맨 위",
  play: async () => {
    await down();
    btn().focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(btn()).toHaveFocus();
    const ring = getComputedStyle(btn());
    await expect(ring.outlineStyle).not.toBe("none");
    await expect(parseFloat(ring.outlineWidth)).toBeGreaterThanOrEqual(2);
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(Math.round(window.scrollY)).toBe(0));
  },
};
