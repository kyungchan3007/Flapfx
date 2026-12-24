// 기간 뒤 기본 hero(탑승권 · 칩 · 검색) — e2e home-design · home-fix-0217 · home-guide · home-pick · home-placeholder · rate-ticker 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { byId, overflowX, rect } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { HomePage, onDefaultHero } from "./page";

const meta = {
  title: "운영/home/기본 hero",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onDefaultHero,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
// 작업 0553: 큰 제목은 슬라이드 제목(h2) — 페이지 제목(h1)은 캐러셀 위 한 줄
const h1 = () => [...document.querySelectorAll<HTMLElement>("#main h2#timing-title")].find((e) => e.checkVisibility({ checkVisibilityCSS: true }))!;
const front = () => document.querySelector<HTMLElement>('[data-testid="hero-pass"][data-s="0"]');
const chip = (city: string) => all("hero-chip").find((e) => e.textContent!.includes(city))!;
const settle = async () => {
  await waitFor(() => expect(front()).not.toBeNull(), { timeout: 5000 });
  await waitFor(() => expect(document.querySelectorAll('[data-testid="hero-pass"][data-s="out"]')).toHaveLength(0), { timeout: 5000 });
};
const ready = async () => {
  await waitFor(() => expect(id("home-hero")).toBeVisible());
  await document.fonts.ready;
};
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

const firstScreen = (height: number): Play => async () => {
  await ready();
  await pause(500);
  window.scrollTo(0, 0);
  for (const el of [id("hero-lede"), id("hero-search"), id("hero-sub"), all("hero-chip").at(-1)!]) await expect(rect(el).bottom).toBeLessThanOrEqual(height);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(h1()).toBeVisible();
  await expect(parseFloat(getComputedStyle(h1()).fontSize)).toBeGreaterThanOrEqual(40);
  await expect(rect(h1()).bottom).toBeLessThanOrEqual(height);
};
export const Screen720: Story = { name: "1280×720 첫 화면 안", ...custom(1280, 720), play: firstScreen(720) };
export const Screen800: Story = { name: "1280×800 첫 화면 안 · 큰 제목", ...custom(1280, 800), play: firstScreen(800) };
export const Screen900: Story = { name: "1440×900 첫 화면 안", ...custom(1440, 900), play: firstScreen(900) };
export const Screen1440: Story = { name: "2560×1440 첫 화면 안", ...custom(2560, 1440), play: firstScreen(1440) };

const order: Play = async () => {
  await ready();
  const [title, lede, input, sub, first] = [h1(), id("hero-lede"), id("hero-search"), id("hero-sub"), all("hero-chip")[0]].map(rect);
  await expect(lede.top).toBeGreaterThanOrEqual(title.bottom - 2);
  await expect(input.top).toBeGreaterThanOrEqual(lede.bottom - 1);
  await expect(sub.top).toBeGreaterThanOrEqual(input.bottom - 1);
  await expect(first.top).toBeGreaterThanOrEqual(sub.bottom - 1);
  for (const r of [lede, input, sub, first]) await expect(r.right).toBeLessThanOrEqual(window.innerWidth + 1);
};
export const Order: Story = { name: "차례 · 큰 제목 → 칩 · 화면 안", play: order };
export const OrderPhone: Story = { name: "휴대폰 · 차례 · 화면 안", ...pixel, play: order };

export const Chips: Story = {
  name: "칩을 누르면 저장 · 눌림 표시 · 빈 구역 없음",
  play: async () => {
    await ready();
    await settle();
    const empty = () =>
      [...id("hero-passes").querySelectorAll('article, section, aside, [role="article"], [role="region"]')]
        .filter((el) => !el.closest('[aria-hidden="true"]'))
        .filter((el) => {
          const copy = el.cloneNode(true) as Element;
          copy.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
          return (copy.textContent ?? "").trim() === "";
        })
        .map((el) => el.tagName);
    await expect(empty()).toEqual([]);
    for (const [city, country] of [["방콕", "THA"], ["다낭", "VNM"], ["도쿄", "JPN"]] as const) {
      await userEvent.click(chip(city));
      await waitFor(() => expect(chip(city)).toHaveAttribute("aria-pressed", "true"));
      await expect(JSON.parse(localStorage.getItem("flapfx:picked") ?? "null")).toMatchObject({ country, city });
    }
    await waitFor(() => expect(id("hero-pass-go")).toHaveTextContent("도쿄 항공권 날짜 보기 ›"), { timeout: 5000 });
    await settle();
    await expect(empty()).toEqual([]);
    await expect(id("hero-pass-go").closest('[aria-hidden="true"]')).toBeNull();
  },
};

const uncovered = (width: number, height: number): Story => ({
  name: `${width}×${height} · 입력창 · 버튼 · 칩이 장식에 안 가림`,
  ...custom(width, height),
  play: async () => {
    await ready();
    await pause(500);
    const covered = [id("hero-search"), id("hero-go"), ...all("hero-chip")].flatMap((el) => {
      el.scrollIntoView({ block: "nearest" });
      const r = rect(el);
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return top && (top === el || el.contains(top)) ? [] : [`${el.dataset.testid} ${el.textContent?.trim().slice(-3) ?? ""}`];
    });
    await expect(covered).toEqual([]);
  },
});
export const Uncovered270: Story = uncovered(270, 780);
export const Uncovered390: Story = uncovered(390, 844);
export const Uncovered600: Story = uncovered(600, 900);
export const Uncovered820: Story = uncovered(820, 1100);
export const Uncovered1440: Story = uncovered(1440, 900);

const suggest: Play = async () => {
  await ready();
  await settle();
  const input = id("hero-search");
  await userEvent.type(input, "인도");
  const list = () => within(doc()).getByRole("listbox", { name: "도시 · 나라 제안" });
  await waitFor(() => expect(list()).toBeVisible());
  const form = document.querySelector('[data-testid="home-hero"] form.hp-ask')!;
  await pause(300);
  list().scrollIntoView({ block: "nearest" });
  const [f, l] = [rect(form), rect(list())];
  await expect(l.top).toBeGreaterThanOrEqual(f.bottom + 4);
  await expect(l.top - f.bottom).toBeLessThanOrEqual(14);
  const hits = [0.1, 0.5, 0.9].flatMap((fx) => [0.15, 0.5, 0.85].map((fy) => !!document.elementFromPoint(l.left + l.width * fx, l.top + l.height * fy)?.closest('[role="listbox"]')));
  await expect(hits.every(Boolean)).toBe(true);
  await expect(getComputedStyle(list()).backgroundColor).toMatch(/^rgb\(/);
  await userEvent.clear(input);
  await userEvent.type(input, "도쿄");
  const option = () => within(doc()).getAllByRole("option", { name: /도쿄/ })[0];
  await waitFor(() => expect(option()).toBeVisible());
  const code = byId(option(), "hero-suggest-code");
  await expect(code.textContent!.trim()).toMatch(/^[A-Z]{3}$/);
  await expect(rect(code).right).toBeGreaterThan(rect(option()).left + rect(option()).width * 0.7);
};
export const Suggest: Story = { name: "제안 목록 자리 · 맨 위 · 공항 코드", play: suggest };
export const SuggestPhone: Story = { name: "휴대폰 · 제안 목록", ...pixel, play: suggest };

const title = (want: string) => waitFor(() => expect(id("hero-facts-title")).toHaveTextContent(want), { timeout: 5000 });
const still: Play = async () => {
  await ready();
  await settle();
  await userEvent.click(chip("도쿄"));
  await waitFor(() => expect(front()?.dataset.city).toBe("도쿄"), { timeout: 4000 });
  await settle();
  await pause(500);
  const layout = () => {
    const r = (sel: string) => rect(document.querySelector(sel)!);
    const car = r('[data-testid="hero-carousel"]');
    const hero = r('[data-testid="home-hero"]');
    const ask = r('[data-testid="home-hero"] form.hp-ask');
    const top = car.top;
    return [car.height, hero.height, r('[data-testid="home-hero"] ul.hp-chips').top - top, r('[data-testid="hero-facts"]').top - top, ask.top - top, ask.height, r('[data-testid="hero-facts"]').height];
  };
  const base = layout();
  const same = async (why: string) => {
    for (const [i, v] of layout().entries()) await expect(Math.abs(v - base[i]), `${why} ${i}`).toBeLessThanOrEqual(0.5);
  };
  const input = id("hero-search");
  await userEvent.type(input, "zzz");
  await waitFor(() => expect(within(doc()).getByText("찾는 여행지가 없습니다")).toBeVisible());
  await same("못 찾음");
  await userEvent.clear(input);
  await userEvent.type(input, "도");
  await waitFor(() => expect(within(doc()).getByRole("listbox", { name: "도시 · 나라 제안" })).toBeVisible());
  await same("목록 열림");
  await userEvent.keyboard("{Escape}");
  await userEvent.clear(input);
  await waitFor(() => expect(within(doc()).queryByRole("listbox", { name: "도시 · 나라 제안" })).toBeNull());
  await expect(within(doc()).queryByText("찾는 여행지가 없습니다")).toBeNull();
  await same("지움");
  await userEvent.click(chip("방콕"));
  await title("태국 방콕");
  await settle();
  await same("방콕");
  await userEvent.click(chip("다낭"));
  await title("베트남 다낭");
  await settle();
  await same("다낭");
  await userEvent.clear(input);
  await userEvent.type(input, "뉴델리{Enter}");
  await title("인도 뉴델리");
  await settle();
  await same("뉴델리");
};
export const Still: Story = { name: "입력 · 목록 · 고르기로 높이 · 자리 그대로", play: still };
export const StillPhone: Story = { name: "휴대폰 · 고르기로 높이 · 자리 그대로", ...pixel, play: still };

/** 안내 글 폭 − 입력칸 안쪽 폭 (양수 = 잘림) */
const over = (el: HTMLInputElement) => {
  const st = getComputedStyle(el);
  const span = document.body.appendChild(document.createElement("span"));
  span.textContent = el.placeholder;
  Object.assign(span.style, { position: "absolute", visibility: "hidden", whiteSpace: "pre", font: st.font, letterSpacing: st.letterSpacing });
  const w = rect(span).width;
  span.remove();
  return w - (el.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight));
};
const placeholder = (width: number): Story => ({
  name: `${width} · 검색 안내 글이 한 줄에 다 보임`,
  ...custom(width),
  play: async () => {
    await ready();
    const input = id("hero-search") as HTMLInputElement;
    await expect(input).toHaveAttribute("placeholder", "도시 · 나라 검색");
    await expect(input).toHaveAttribute("aria-label", "도시 · 나라 검색");
    await pause(300);
    await expect(over(input)).toBeLessThanOrEqual(0);
    await expect(parseFloat(getComputedStyle(input).fontSize)).toBeGreaterThanOrEqual(12);
  },
});
export const Placeholder270: Story = placeholder(270);
export const Placeholder375: Story = placeholder(375);
export const Placeholder400: Story = placeholder(400);
export const Placeholder640: Story = placeholder(640);
export const Placeholder900: Story = placeholder(900);
export const Placeholder1440: Story = placeholder(1440);

const ticker = (height: number): Play => async () => {
  await ready();
  await expect(all("rate-ticker")).toHaveLength(1);
  const t = id("rate-ticker");
  await expect(t).toHaveAttribute("data-variant", "hero");
  await expect(id("hero-carousel").contains(t)).toBe(true);
  await expect(Math.abs(rect(t).height - height)).toBeLessThanOrEqual(1);
  const active = document.querySelector('[data-testid="hero-slide"][data-active="true"]')!;
  await waitFor(() => expect(rect(t).top).toBeGreaterThanOrEqual(rect(active).bottom - 1));
  await expect(getComputedStyle(t).position).not.toBe("fixed");
};
export const Ticker: Story = { name: "기본 장 아래 환율 띠 52", play: ticker(52) };
export const TickerPhone: Story = { name: "휴대폰 · 기본 장 아래 환율 띠 44", ...pixel, play: ticker(44) };

// 작업 0549 (#763) — 파리 자리에 타이베이: 첫 장 · 칩 · "1대만 달러"(유로보다 긴 글)가 칸 안 · 골라도 높이 · 위치 그대로
const taipei: Play = async () => {
  await ready();
  await settle();
  await expect(front()?.dataset.city).toBe("타이베이");
  await expect(all("hero-chip").map((e) => e.textContent!.trim())).toEqual([expect.stringContaining("도쿄"), expect.stringContaining("방콕"), expect.stringContaining("다낭"), expect.stringContaining("타이베이")]);
  await expect(id("home-hero").textContent).not.toContain("파리"); // 아래 구역의 항공권 예시 자료는 제외
  const card = (city: string) => all("hero-pass").find((e) => e.dataset.city === city)!;
  const part = (city: string, sel: string) => card(city).querySelector<HTMLElement>(sel)!;
  await expect(part("타이베이", ".hp-fx").textContent).toContain("/ 1대만 달러");
  await expect(card("타이베이").querySelector(".hp-right .hp-code")!.textContent).toBe("TPE");
  // 회전한 장이라 화면 좌표 대신 칸 자체의 폭 · 높이로 확인
  for (const sel of [".hp-fx", ".hp-rt", ".hp-m"]) {
    await expect(part("타이베이", sel).scrollWidth, sel).toBeLessThanOrEqual(part("타이베이", sel).clientWidth + 1);
    await expect(part("타이베이", sel).offsetHeight, sel).toBe(part("도쿄", sel).offsetHeight);
  }
  await expect(overflowX()).toBeLessThanOrEqual(0);
  const box = () => [id("hero-passes"), id("hero-search")].map((e) => [Math.round(rect(e).top + window.scrollY), (e as HTMLElement).offsetHeight]);
  const before = box();
  for (const city of ["도쿄", "타이베이"]) {
    await userEvent.click(chip(city));
    await waitFor(() => expect(front()?.dataset.city).toBe(city), { timeout: 5000 });
    await settle();
    await expect(chip(city)).toHaveAccessibleName(new RegExp(city));
    await expect(chip(city)).toHaveAttribute("aria-pressed", "true");
    await expect(box(), city).toEqual(before);
  }
};
export const Taipei: Story = { name: "타이베이 첫 장 · 칩 · 넘침 없음 · 높이 그대로", play: taipei };
export const TaipeiPhone: Story = { name: "타이베이 · 390", globals: at(390), play: taipei };
export const TaipeiFold: Story = { name: "타이베이 · 270", globals: at(270), play: taipei };

// 작업 0644 (#938) — 12-31 뒤 기본 장만: 내용 아래 ~ 환율 띠 위 빈칸이 16 ~ 32px
export const GapPhone: Story = {
  name: "390 · 기본 장 내용 아래 빈칸 16 ~ 32px",
  ...custom(390, 844),
  play: async () => {
    await ready();
    await settle();
    await pause(900);
    const nav = ["hero-tabs", "hero-play", "rate-ticker"].flatMap((name) => all(name)).filter((e) => e.checkVisibility());
    const top = Math.min(...nav.map((e) => rect(e).top));
    let bottom = 0;
    for (const e of id("home-hero").querySelectorAll<HTMLElement>("*")) {
      if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('[aria-hidden="true"], .sr-only')) continue;
      const r = rect(e);
      const drawn = parseFloat(getComputedStyle(e).borderBottomWidth) > 0 || /^(INPUT|BUTTON|IMG)$/.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (drawn && r.width > 1 && r.height > 1) bottom = Math.max(bottom, r.bottom);
    }
    await expect(top - bottom, "빈칸").toBeGreaterThanOrEqual(16);
    await expect(top - bottom, "빈칸").toBeLessThanOrEqual(32);
  },
};
