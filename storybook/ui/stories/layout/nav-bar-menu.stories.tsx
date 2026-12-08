// 휴대폰 메뉴 판 — 접은 폴드 270 폭에서 닫기 길 · 뒤 화면 잠금 · 초점 되돌림 (작업 0511 · #666 1번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { NavBar } from "@hav/ui/layout/nav-bar";

const links = [
  { href: "#fx", label: "환율", current: true },
  { href: "#trip", label: "여행 타이밍" },
];

// ui 층 설정에는 270 폭이 없어 이 파일에서 옵션을 더함
const view = (width: number) => ({
  globals: { viewport: { value: `m${width}`, isRotated: false } },
  parameters: { viewport: { options: { [`m${width}`]: { name: `${width}px`, styles: { width: `${width}px`, height: "800px" } } } } },
});
const fold = view(270);

function Page() {
  const [shown, setShown] = useState(true);
  return (
    <div style={{ minHeight: "200vh" }}>
      {shown && <NavBar title="Flapfx" links={links} />}
      <main data-testid="page-body">
        <p>본문</p>
        <button type="button" onClick={() => setShown(false)} data-testid="drop-nav">
          메뉴 치우기
        </button>
      </main>
    </div>
  );
}

const meta = { title: "범용/layout/NavBar 휴대폰 메뉴", parameters: { layout: "fullscreen" }, render: () => <Page /> } satisfies Meta;
export default meta;

type Story = StoryObj;

const toggle = () => document.querySelector<HTMLButtonElement>("header button")!;
const menu = () => document.getElementById(toggle().getAttribute("aria-controls")!)!;
const body = () => document.querySelector<HTMLElement>('[data-testid="page-body"]')!;
/** 메뉴 판 아래의 빈 자리 맨 위에 놓인 요소 */
const under = () => document.elementFromPoint(window.innerWidth / 2, window.innerHeight - 40) as HTMLElement;

async function open() {
  await userEvent.click(toggle());
  await waitFor(() => expect(toggle()).toHaveAttribute("aria-expanded", "true"));
  await expect(menu()).toBeVisible();
}
async function closed() {
  await waitFor(() => expect(toggle()).toHaveAttribute("aria-expanded", "false"));
  await expect(menu()).not.toBeVisible();
}

/** 뒤 화면을 굴리기 · 끌기 · 키로 움직이는 길이 막혔는지 (overflow 로 막는 방식도 인정) */
const blocked = () => {
  const events = [
    new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true }),
    new Event("touchmove", { bubbles: true, cancelable: true }),
    new KeyboardEvent("keydown", { key: "PageDown", bubbles: true, cancelable: true }),
  ];
  for (const e of events) document.body.dispatchEvent(e);
  const hidden = [document.documentElement, document.body].some((el) => /hidden|clip/.test(getComputedStyle(el).overflowY));
  return hidden || events.every((e) => e.defaultPrevented);
};

export const Outside: Story = {
  name: "270 · 뒤를 덮고 바깥을 누르면 닫힘 · 초점은 메뉴 버튼",
  ...fold,
  play: async () => {
    const top = () => body().getBoundingClientRect().top;
    const before = top();
    await open();
    await expect(top()).toBe(before);
    const cover = under();
    await expect(body().contains(cover)).toBe(false);
    await expect(menu().contains(cover)).toBe(false);
    await userEvent.click(cover);
    await closed();
    await waitFor(() => expect(toggle()).toHaveFocus());
    await expect(top()).toBe(before);
  },
};

export const Escape: Story = {
  name: "270 · Esc 로 닫힘 · 초점은 메뉴 버튼",
  ...fold,
  play: async () => {
    await open();
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(toggle()).toHaveFocus());
  },
};

export const Lock: Story = {
  name: "270 · 열린 동안 뒤 화면 잠금 · 닫으면 풀림 · 메뉴가 치워져도 풀림",
  ...fold,
  play: async () => {
    await expect(blocked()).toBe(false);
    await open();
    await waitFor(() => expect(blocked()).toBe(true));
    await userEvent.click(toggle());
    await closed();
    await waitFor(() => expect(blocked()).toBe(false));
    await expect(toggle()).toHaveFocus();
    await open();
    await waitFor(() => expect(blocked()).toBe(true));
    // 페이지 이동처럼 메뉴가 통째로 사라지는 경우 — 덮개에 가리지 않게 요소를 직접 누름
    document.querySelector<HTMLButtonElement>('[data-testid="drop-nav"]')!.click();
    await waitFor(() => expect(document.querySelector("header")).toBeNull());
    await waitFor(() => expect(blocked()).toBe(false));
  },
};

export const TabOut: Story = {
  name: "270 · 키보드 초점이 메뉴 밖으로 나가면 닫힘 · 잠금 풀림",
  ...fold,
  play: async () => {
    await open();
    const last = [...menu().querySelectorAll("a")].at(-1)!;
    last.focus();
    await userEvent.tab();
    await closed();
    await expect(document.activeElement).toBe(document.querySelector('[data-testid="drop-nav"]'));
    await waitFor(() => expect(blocked()).toBe(false));
  },
};

// 스토리 안에서 화면 폭을 바꿀 수 없어, 넓은 화면 조건(matchMedia)만 가짜로 바꿔 change 를 알림
export const Widened: Story = {
  name: "270 · 넓은 화면이 되면 닫힘 · 잠금 풀림",
  ...fold,
  play: async () => {
    const real = window.matchMedia;
    const wide = Object.assign(new EventTarget(), { matches: false });
    window.matchMedia = ((query: string) => (query.includes("min-width: 40rem") ? wide : real.call(window, query))) as typeof window.matchMedia;
    try {
      await open();
      await waitFor(() => expect(blocked()).toBe(true));
      wide.matches = true;
      wide.dispatchEvent(new Event("change"));
      await closed();
      await waitFor(() => expect(blocked()).toBe(false));
    } finally {
      window.matchMedia = real;
    }
  },
};

export const Shape: Story = {
  name: "270 · 메뉴 판 아래 모서리 둥글게 · 그림자 · 뒤 화면 어둡게 @design",
  ...fold,
  play: async () => {
    await open();
    const style = getComputedStyle(menu());
    await expect(parseFloat(style.borderBottomLeftRadius)).toBeGreaterThan(0);
    await expect(parseFloat(style.borderBottomRightRadius)).toBeGreaterThan(0);
    await expect(style.boxShadow).not.toBe("none");
    // 바탕을 칠하지 않은 본문 요소의 값(투명)과 달라야 덮개
    await expect(getComputedStyle(under()).backgroundColor).not.toBe(getComputedStyle(body()).backgroundColor);
  },
};

export const Wide: Story = {
  name: "1280 · 메뉴 버튼 없이 한 줄 · 뒤를 덮지 않음",
  ...view(1280),
  play: async () => {
    await expect(toggle()).not.toBeVisible();
    const tops = [...menu().querySelectorAll("a")].map((a) => a.getBoundingClientRect().top);
    await expect(new Set(tops).size).toBe(1);
    await expect(body().contains(under()) || under() === body().parentElement).toBe(true);
    await expect(blocked()).toBe(false);
  },
};
