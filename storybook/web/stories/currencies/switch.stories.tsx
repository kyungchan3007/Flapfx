// 통화 바꾸기 전환 (작업 0231) — e2e currency-switch 에서 옮김 (작업 0510)
//   화면 이동은 스토리가 대신함: router.push 를 받아 주소를 바꾸고 상세를 새로 올림(Next 의 페이지 교체와 같게)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { clearSwitch } from "@/features/currencies/switch/switch-memory";
import { setPathname, useRouter } from "../../mocks/next-navigation";
import { withClock } from "../../../ui/stories/_play/clock";
import { changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { fullMotion } from "../_play/motion";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { onPath } from "./page";

const SHOW = "story:switch";
/** 통화 고르기가 저장 · 이동 전에 연타를 모으는 시간 (use-currency-pick.ts) */
const PICK_WAIT = 120;
/** fresh = 주소로 새로 들어온 것처럼(전환 기억 없음 · 화면 전체를 새로 올림) */
type Show = { code: string; fresh?: boolean };
function Pages() {
  const [{ code, key }, set] = useState({ code: "JPY", key: 0 });
  useEffect(() => {
    const on = (e: Event) => {
      const next = (e as CustomEvent<Show>).detail;
      setPathname(`/currencies/${next.code}`);
      set((s) => ({ code: next.code, key: next.fresh ? s.key + 1 : s.key }));
    };
    window.addEventListener(SHOW, on);
    return () => window.removeEventListener(SHOW, on);
  }, []);
  return (
    <BrowseLayout key={key} latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
      <CurrencyDetail key={code} {...detailOf(code)} />
    </BrowseLayout>
  );
}
const show = (code: string, fresh = false) => window.dispatchEvent(new CustomEvent<Show>(SHOW, { detail: { code, fresh } }));

/** 처음 올라올 때부터 날아가는 국기 · 굴러가는 칸이 한 번이라도 생겼는지 */
const seen = { fly: 0, moving: 0 };
function watch() {
  seen.fly = seen.moving = 0;
  const observer = new MutationObserver(() => {
    seen.fly += document.querySelectorAll('[data-testid="flag-fly"]').length;
    seen.moving += document.querySelectorAll('[data-testid="converter"] [data-moving="true"]').length;
  });
  observer.observe(document.body, { subtree: true, childList: true, attributes: true });
  return () => observer.disconnect();
}

/** 주소 · 저장 · 전환 기억을 비우고 router.push 를 스토리 이동으로 바꿈 — 끝나면 되돌림 */
function pages() {
  clearSwitch();
  const router = useRouter();
  const push = router.push;
  router.push = ((href: string) => void show(href.split("/").pop()!)) as unknown as typeof router.push;
  const pathBack = onPath("/currencies/JPY")();
  const watchBack = watch();
  return () => {
    watchBack();
    router.push = push;
    clearSwitch();
    pathBack();
  };
}

const meta = {
  title: "운영/currencies/통화 바꾸기",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: pages,
  render: () => <Pages />,
} satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const one = (sel: string) => document.querySelector<HTMLElement>(sel);
const chip = (code: string) => one(`[data-testid="chip"][data-code="${code}"]`)!;
const countUp = (name: string) => id(name).querySelector<HTMLElement>('[data-testid="count-up"]')!;
const num = (s: string | null | undefined) => Number((s ?? "").replace(/[^\d.]/g, ""));
const text = (sel: string) => (one(sel)?.textContent ?? "").replace(/\s+/g, " ").trim();
const center = (el: Element) => ({ x: rect(el).x + rect(el).width / 2, y: rect(el).y + rect(el).height / 2 });
const movingCells = () => document.querySelectorAll('[data-testid="converter"] [data-moving="true"]').length;
const withMotion = () => {
  const motionBack = fullMotion();
  const pagesBack = pages();
  return () => {
    pagesBack();
    motionBack();
  };
};

/** 그 통화 화면의 끝 상태 한 장 */
const snap = () => ({
  kicker: text('[data-testid="currency-kicker"]'),
  title: text('[data-testid="big-rate"] > span'),
  big: countUp("big-rate").getAttribute("data-final"),
  shown: countUp("big-rate").textContent,
  min: countUp("route-min").textContent,
  max: countUp("route-max").textContent,
  avg: text('[data-testid="route-avg"]'),
  pos: id("route-plane").getAttribute("data-position"),
  amount: one('[data-testid="converter"] input') && (one('[data-testid="converter"] input') as HTMLInputElement).value,
  board: one('[data-testid="converter-board"] [data-testid="flap-board"]')?.getAttribute("aria-label"),
  presets: [...document.querySelectorAll('[data-testid="converter"] [role="group"] button')].map((b) => b.textContent),
  note: text("#converter-note"),
  priceLink: [...document.querySelectorAll("a")].find((a) => /물가 보기/.test(a.textContent ?? ""))?.getAttribute("href"),
});
/** 평균 · 최저 · 최고는 화면에 들어올 때 셈 — 보이게 한 뒤 세는 시간(1초 + 0.22초 기다림)보다 길게 두고, 최종 값에 닿으면 끝 상태를 읽음 */
async function settled() {
  await withClock(async (clock) => {
    id("route-avg").scrollIntoView({ block: "center" });
    await clock.paint();
    await clock.advance(2000);
  });
  await waitFor(
    async () => {
      await expect(movingCells()).toBe(0);
      for (const name of ["big-rate", "route-min", "route-max"]) await expect(countUp(name).textContent).toBe(countUp(name).dataset.final);
    },
    { timeout: 6000 },
  );
  return snap();
}
/** 같은 통화를 주소로 새로 들어왔을 때의 끝 상태 */
async function freshSnap(code: string) {
  clearSwitch();
  show(code, true);
  await waitFor(() => expect(text('[data-testid="currency-kicker"]')).toContain(code));
  return settled();
}

export const FromChip: Story = {
  name: "칩에서 고르면 — 스크롤 없이 국기가 포물선으로 날아가고 큰 환율이 직전 값에서 셈",
  beforeEach: withMotion,
  play: async () => {
    await waitFor(() => expect(countUp("big-rate").textContent).toBeTruthy());
    await waitFor(() => expect(num(countUp("big-rate").textContent)).toBe(num(countUp("big-rate").dataset.final)), { timeout: 5000 });
    const prev = num(countUp("big-rate").dataset.final);
    const from = center(chip("USD").querySelector("svg")!);
    await withClock(async (clock) => {
      chip("USD").click();
      await clock.tick(0); // 고르기 흐름이 모으기 타이머를 걸 때까지
      await clock.tick(PICK_WAIT); // 저장 · 이동 전 연타 모으기 창 (작업 0589)
      await expect(window.scrollY).toBe(0);
      const fly = id("flag-fly");
      const [anim] = fly.getAnimations();
      anim.pause();
      const duration = Number(anim.effect!.getComputedTiming().duration);
      await expect(duration).toBeGreaterThanOrEqual(350);
      await expect(duration).toBeLessThanOrEqual(1500);
      const path = Array.from({ length: 13 }, (_, i) => {
        anim.currentTime = (duration * i) / 12 - (i === 12 ? 1 : 0);
        return center(fly);
      });
      const [s, e] = [path[0], path.at(-1)!];
      await expect(Math.hypot(s.x - from.x, s.y - from.y)).toBeLessThanOrEqual(40);
      const to = center(id("currency-kicker").querySelector("svg")!);
      await expect(Math.hypot(e.x - to.x, e.y - to.y)).toBeLessThanOrEqual(40);
      const length = Math.hypot(e.x - s.x, e.y - s.y) || 1;
      await expect(Math.max(...path.map((p) => Math.abs((p.x - s.x) * (e.y - s.y) - (p.y - s.y) * (e.x - s.x)) / length))).toBeGreaterThanOrEqual(12);
      // 큰 환율: 날기 시작할 때는 직전 값 → 새 값까지 한 방향으로
      const next = num(countUp("big-rate").dataset.final);
      await expect(next).not.toBe(prev);
      const values = [num(countUp("big-rate").textContent)];
      await expect(Math.abs(values[0] - prev) / prev).toBeLessThan(0.01);
      await clock.paint();
      await clock.advance(2400, () => values.push(num(countUp("big-rate").textContent)));
      const dir = Math.sign(next - prev);
      for (let i = 1; i < values.length; i++) await expect((values[i] - values[i - 1]) * dir).toBeGreaterThanOrEqual(-next * 0.0005);
      await expect(values.some((v) => Math.abs(v - prev) > next * 0.001 && Math.abs(v - next) > next * 0.001)).toBe(true);
      await expect(values.at(-1)).toBe(next);
      anim.finish();
    });
    await waitFor(() => expect(one('[data-testid="flag-fly"]')).toBeNull());
    await expect(text('[data-testid="currency-kicker"]')).toContain("USD");
    await expect(window.scrollY).toBe(0);
  },
};

export const BoardRolls: Story = {
  name: "글자판이 굴러가고 — 끝 상태는 그 통화를 새로 들어온 것과 같음",
  beforeEach: withMotion,
  play: async () => {
    await expect(id("converter-board")).toBeVisible();
    await userEvent.click(chip("USD"));
    await waitFor(() => expect(seen.moving).toBeGreaterThan(0), { timeout: 4000 });
    const got = await settled();
    await expect(got.priceLink).toBe("/prices/currency/USD");
    await expect(got).toEqual(await freshSnap("USD"));
  },
};

export const FirstVisit: Story = {
  name: "처음 들어옴은 전환이 아님 — 날아가는 국기 · 굴러감 · 스크롤 이동 없음",
  beforeEach: withMotion,
  play: async () => {
    // 가짜 시계 안에서 새로 올려, 첫 화면의 기다림 · 셈이 모두 앞당긴 시간 안에 일어나게 함
    await withClock(async (clock) => {
      for (const code of ["JPY", "USD"]) {
        clearSwitch();
        show(code, true);
        await clock.paint();
        await clock.advance(1200);
        await expect(seen).toEqual({ fly: 0, moving: 0 });
        await expect(window.scrollY).toBe(0);
      }
    });
  },
};

export const SideReduced: Story = {
  name: "움직임 줄이기 — 사이드바에서 고르면 국기 · 굴러감 없이 바로 최종",
  play: async () => {
    const link = (code: string) => one(`[data-testid="currency-side-list"] a[href="/currencies/${code}"]`)!;
    await userEvent.click(id("currency-more"));
    await waitFor(() => expect(id("currency-sidebar")).toBeVisible());
    await userEvent.click(link("USD"));
    await waitFor(() => expect(text('[data-testid="currency-kicker"]')).toContain("USD"));
    await expect(num(countUp("big-rate").textContent)).toBe(num(countUp("big-rate").dataset.final));
    await waitFor(() => expect(one('[data-testid="currency-sidebar"]')?.getClientRects().length ?? 0).toBe(0), { timeout: 4000 });
    const got = await settled();
    await expect(seen).toEqual({ fly: 0, moving: 0 });
    await expect(link("USD")).toHaveAttribute("aria-current", "page");
    await expect(link("JPY")).not.toHaveAttribute("aria-current", "page");
    await expect(document.querySelector('[data-testid="chip"]')).toHaveAttribute("data-code", "USD");
    await expect(got).toEqual(await freshSnap("USD"));
  },
};

// 작업 0540 (#745) — 통화를 바꿔도 둘러보기 표의 높이 · 위치 그대로 · 지금 통화 줄만 옮겨감
const tableStays = (name: string, width: 390 | 1280): Story => ({
  name,
  globals: at(width),
  play: async () => {
    await document.fonts.ready;
    const table = () => byId(document.body, "currency-list");
    const now = () => [...table().querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute("href"));
    const box = () => ({ top: Math.round(rect(table()).top + window.scrollY), height: Math.round(rect(table()).height) });
    await waitFor(() => expect(now()).toEqual(["/currencies/JPY"]));
    let before = box();
    await waitFor(async () => {
      const next = box();
      const same = JSON.stringify(next) === JSON.stringify(before);
      before = next;
      await expect(same).toBe(true);
    });
    for (const code of ["EUR", "CNH", "JPY"]) {
      show(code);
      await waitFor(() => expect(now()).toEqual([`/currencies/${code}`]));
      await waitFor(() => expect(box(), code).toEqual(before), { timeout: 3000 });
    }
  },
});
export const TableStays = tableStays("둘러보기 표 — 통화를 바꿔도 높이 · 위치 그대로", 1280);
export const TableStaysPhone = tableStays("둘러보기 표 — 통화를 바꿔도 높이 · 위치 그대로 · 390", 390);

// 작업 0589 — 칩 연타: 진행 중에는 aria-busy 로만 알리고 (disabled 없음 · 높이 그대로) 마지막 통화로 감
export const Busy: Story = {
  name: "칩 연타 · aria-busy · 높이 그대로",
  beforeEach: withMotion,
  play: async () => {
    const nav = await waitFor(() => id("currency-chips"));
    await waitFor(() => expect(chip("THB")).toBeVisible());
    await expect(nav).not.toHaveAttribute("aria-busy", "true");
    window.scrollTo(0, 600); // 환율 자리가 위로 벗어남 → 올라가는 동안이 진행 중
    await waitFor(() => expect(window.scrollY).toBeGreaterThan(300));
    const height = () => [rect(nav).height, document.documentElement.scrollHeight].map(Math.round);
    const before = height();
    chip("EUR").click();
    chip("THB").click();
    await waitFor(() => expect(nav).toHaveAttribute("aria-busy", "true"), { interval: 10 });
    await expect(height()).toEqual(before);
    for (const code of ["EUR", "THB"]) {
      await expect(chip(code)).not.toHaveAttribute("aria-disabled");
      await expect(chip(code)).not.toHaveAttribute("disabled");
    }
    await waitFor(() => expect(chip("THB")).toHaveAttribute("aria-current", "page"), { timeout: 6000 });
    await waitFor(() => expect(id("currency-chips")).not.toHaveAttribute("aria-busy", "true"), { timeout: 6000 });
  },
};

export const ListBusy: Story = {
  name: "목록에서 고름 · 목록 aria-busy",
  beforeEach: withMotion,
  play: async () => {
    const list = () => one('nav[aria-label="통화 목록"]')!;
    const row = () => list().querySelector<HTMLAnchorElement>('a[href="/currencies/THB"]')!;
    await waitFor(() => expect(row()).toBeVisible());
    await expect(list()).not.toHaveAttribute("aria-busy", "true");
    row().scrollIntoView({ block: "center" });
    row().click();
    await waitFor(() => expect(list()).toHaveAttribute("aria-busy", "true"), { interval: 10 });
    await expect(row()).not.toHaveAttribute("aria-disabled");
    await waitFor(() => expect(row()).toHaveAttribute("aria-current", "page"), { timeout: 6000 });
    await waitFor(() => expect(list()).not.toHaveAttribute("aria-busy", "true"), { timeout: 6000 });
  },
};
