import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { CountUp } from "@hav/ui/motion/count-up";
import { allowMotion } from "../_play/clock";

const meta = { title: "범용/motion/CountUp" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <CountUp value={912} suffix="원" />,
};
export const Empty: Story = {
  name: "빈 값 · 0",
  render: () => <CountUp value={0} suffix="원" />,
};

// 아래는 e2e common-design 에서 옮김 (작업 0510) — 화면 아래에 두었다가 스크롤해 들임
const FINAL = "1,338.8원";
const below = () => (
  <>
    <div style={{ height: "150vh" }} />
    <CountUp value={1338.8} digits={1} suffix="원" />
    <div style={{ height: "100vh" }} />
  </>
);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const el = () => document.querySelector<HTMLElement>('[data-testid="count-up"]')!;
/** 글이 바뀔 때마다 적음 */
function watch() {
  const seen = [el().textContent!];
  const observer = new MutationObserver(() => el().textContent !== seen.at(-1) && seen.push(el().textContent!));
  observer.observe(el(), { subtree: true, childList: true, characterData: true });
  return { seen, stop: () => observer.disconnect() };
}

export const Still: Story = {
  name: "움직임 줄이기 — 처음부터 최종 값 · 숫자 글은 하나",
  render: below,
  play: async () => {
    await waitFor(() => expect(el()).toBeInTheDocument());
    await expect(el()).toHaveAttribute("data-final", FINAL);
    el().scrollIntoView();
    for (let i = 0; i < 5; i++) {
      await expect(el().textContent).toBe(FINAL);
      await wait(60);
    }
    await expect(el().querySelectorAll(".sr-only, [aria-hidden]")).toHaveLength(0);
    window.scrollTo(0, 0);
  },
};

export const Counts: Story = {
  name: "화면에 들어오면 값이 올라가 최종 값 — 한 번만",
  beforeEach: () => {
    window.scrollTo(0, 0);
    return allowMotion();
  },
  render: below,
  play: async () => {
    await waitFor(() => expect(el()).toBeInTheDocument());
    const { seen, stop } = watch();
    el().scrollIntoView();
    await wait(1800);
    await expect(seen.length).toBeGreaterThan(3);
    await expect(seen.at(-1)).toBe(FINAL);
    await expect(el().textContent).toBe(FINAL);
    window.scrollTo(0, 0);
    await wait(100);
    el().scrollIntoView();
    const after = seen.length;
    await wait(400);
    await expect(seen).toHaveLength(after);
    stop();
    window.scrollTo(0, 0);
  },
};
