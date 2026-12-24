// 작업 0553 — 홈 첫 화면 제목 한 줄(h1) · 슬라이드 제목은 h2 · 설명 문구 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   계약: 캐러셀 위 <h1 data-testid="home-title"> 하나 · 안에 넓은 문장 · 짧은 문장 두 벌(640 미만은 짧은 쪽만 보임 · 화면 읽기도 보이는 쪽만) · "낮은 편" 은 <b>/<strong> 조각
//   기능 테스트(표시 없음): h1 하나 · h2 세 곳 · 문장 값 · 270~1600 한 줄 · 잘림 · 가로 넘침 없음 · hero 높이 처음부터 고정 · 신호 없으면 "오늘 환전 타이밍" 만
//   디자인 테스트(@design): 글자 크기 · 굵기 · 색 · 강조 색 · h1 자리 · hero 높이 시안 값
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { byId, overflowX, rect } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { latestAll, signalList } from "../_fixtures/currencies";
import { HomePage, onHome } from "./page";

const meta = {
  title: "운영/home/첫 화면 제목 한 줄",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const shown = (e: Element) => e.checkVisibility({ checkVisibilityCSS: true });
const carouselReady = async () => {
  await waitFor(() => expect(id("hero-carousel")).toBeVisible());
  await document.fonts.ready;
};
const ready = async () => {
  await carouselReady();
  await waitFor(() => expect(id("home-title")).toBeInTheDocument());
};
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const title = () => id("home-title") as HTMLElement;
/** 눈에 보이는 글 (display:none 인 벌은 빠짐) */
const seen = () => norm(title().innerText);

// 고정 자료: 통화 25개 · 3개마다 하나가 낮음 → 9개 · 날짜 12.04
const N = signalList.signals.length;
const LOW = signalList.signals.filter((s) => s.signal === "cheap").length;
const MD = latestAll.date!.slice(5).replace("-", ".");
const WIDE_SOME = `오늘 환전 타이밍 · ${MD} 기준 통화 ${N}개 중 ${LOW}개가 90일 중 낮은 편`;
const SHORT_SOME = `환전 타이밍 · 통화 ${LOW}/${N}개 낮은 편`;
const allLow = { ...signalList, signals: signalList.signals.map((s) => ({ ...s, signal: "cheap" as const })) };
const none = { ...signalList, signals: [] };
const WIDE_ALL = `오늘 환전 타이밍 · ${MD} 기준 통화 ${N}개 모두 90일 중 낮은 편`;
const SHORT_ALL = `환전 타이밍 · 통화 ${N}개 모두 낮은 편`;

// ───────── 기능 테스트 ─────────

const onlyOne: Play = async () => {
  await ready();
  await expect(document.querySelectorAll("#main h1")).toHaveLength(1);
  await expect(document.querySelectorAll("#main h1")[0]).toBe(title());
  await expect(shown(title())).toBe(true);
  // 화면 읽기 첫 제목 — main 안 제목 중 맨 앞
  await expect(document.querySelector("#main h1, #main h2, #main h3")).toBe(title());
};
export const OneH1: Story = { name: "홈 h1 은 하나 · 본문 첫 제목", play: onlyOne };
export const OneH1Phone: Story = { name: "휴대폰 · 홈 h1 은 하나 · 본문 첫 제목", ...pixel, play: onlyOne };

export const SlideTitlesH2: Story = {
  name: "슬라이드 제목 세 곳은 h2 · 글은 그대로",
  play: async () => {
    await carouselReady();
    for (const name of ["sea-card-title", "sea-board-title", "timing-title"]) {
      const list = [...document.querySelectorAll(`[id="${name}"]`)];
      await expect(list.length).toBeGreaterThan(0);
      for (const el of list) await expect(el.tagName).toBe("H2");
    }
    await expect(document.querySelectorAll("#main h1")).toHaveLength(1);
    await expect(byId(doc(), "sea-card").querySelector("h2")!.textContent).toContain("12월엔 동남아로.");
    for (const section of document.querySelectorAll("[aria-labelledby]")) {
      const target = document.getElementById(section.getAttribute("aria-labelledby")!);
      if (section.tagName === "SECTION") await expect(target?.tagName).toMatch(/^H[1-6]$/);
    }
  },
};

export const Lede: Story = {
  name: "첫 장 설명 문구 · 도시별 환율 · 물가 · 항공권 비교",
  play: async () => {
    await carouselReady();
    const card = byId(doc(), "sea-card");
    await expect(norm(card.textContent!)).toContain("도시별 환율 · 물가 · 항공권 비교");
    await expect(card.textContent).not.toContain("엽서가 바뀝니다");
  },
};

const wideText: Play = async () => {
  await ready();
  await expect(seen()).toBe(WIDE_SOME);
  await expect(norm(title().querySelector("b, strong")!.textContent!)).toBe("낮은 편");
  await expect(title().querySelectorAll("b, strong")).toHaveLength(2); // 넓은 · 짧은 벌에 하나씩 (한쪽은 숨김)
};
const shortText: Play = async () => {
  await ready();
  await expect(seen()).toBe(SHORT_SOME);
};
export const TextWide: Story = { name: "1280 · 넓은 문장 · 일부만 낮음", play: wideText };
export const TextShort: Story = { name: "390 · 짧은 문장 · 일부만 낮음", ...custom(390, 844), play: shortText };
export const TextAllLow: Story = {
  name: "통화 모두 낮음 · 넓은 문장 · 짧은 문장",
  render: () => <HomePage signals={allLow} />,
  play: async () => {
    await ready();
    await expect(seen()).toBe(WIDE_ALL);
    await expect(norm(title().textContent!)).toContain(SHORT_ALL); // 짧은 벌도 DOM 에 있음 (640 미만에서만 보임)
  },
};
export const TextAllLowPhone: Story = {
  name: "휴대폰 · 통화 모두 낮음 · 짧은 문장",
  ...custom(390, 844),
  render: () => <HomePage signals={allLow} />,
  play: async () => {
    await ready();
    await expect(seen()).toBe(SHORT_ALL);
  },
};
const noSignal = (): Play => async () => {
  await ready();
  await expect(seen()).toBe("오늘 환전 타이밍");
  await expect(title().textContent).not.toMatch(/\d|낮은 편/);
  await expect(title().querySelectorAll("b, strong")).toHaveLength(0);
};
export const NoSignal: Story = { name: "신호를 못 받으면 '오늘 환전 타이밍' 만 · 숫자 없음", render: () => <HomePage signals={none} />, play: noSignal() };
export const NoSignalPhone: Story = { name: "휴대폰 · 신호를 못 받으면 '오늘 환전 타이밍' 만", ...custom(390, 844), render: () => <HomePage signals={none} />, play: noSignal() };

/** 한 줄 · 잘림 없음 · 가로 넘침 없음 — 눈에 보이는 문장 기준 */
const oneLine = (): Play => async () => {
  await ready();
  await pause(400);
  const h = title();
  const lh = parseFloat(getComputedStyle(h).lineHeight);
  await expect(rect(h).height).toBeLessThanOrEqual(lh * 1.5);
  await expect(h.scrollWidth - h.clientWidth).toBeLessThanOrEqual(1); // 말줄임 · 잘림 없음
  await expect(rect(h).left).toBeGreaterThanOrEqual(0);
  await expect(rect(h).right).toBeLessThanOrEqual(window.innerWidth);
  const range = document.createRange();
  range.selectNodeContents(h);
  const tops = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 4)));
  await expect(tops.size).toBe(1);
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
const allLowPage = { render: () => <HomePage signals={allLow} /> };
export const Line270: Story = { name: "270 · 제목 한 줄 · 잘림 없음", ...custom(270, 900), play: oneLine() };
export const Line270Low: Story = { name: "270 · 모두 낮음 · 제목 한 줄 · 잘림 없음", ...custom(270, 900), ...allLowPage, play: oneLine() };
export const Line320: Story = { name: "320 · 제목 한 줄 · 잘림 없음", ...custom(320, 900), play: oneLine() };
export const Line390: Story = { name: "390 · 제목 한 줄 · 잘림 없음", ...custom(390, 844), play: oneLine() };
export const Line390Low: Story = { name: "390 · 모두 낮음 · 제목 한 줄 · 잘림 없음", ...custom(390, 844), ...allLowPage, play: oneLine() };
export const Line639: Story = { name: "639 · 제목 한 줄 · 잘림 없음", ...custom(639, 900), play: oneLine() };
export const Line639Low: Story = { name: "639 · 모두 낮음 · 제목 한 줄 · 잘림 없음", ...custom(639, 900), ...allLowPage, play: oneLine() };
export const Line640: Story = { name: "640 · 제목 한 줄 · 잘림 없음", ...custom(640, 900), play: oneLine() };
export const Line768: Story = { name: "768 · 제목 한 줄 · 잘림 없음", ...custom(768, 900), play: oneLine() };
export const Line1280: Story = { name: "1280 · 제목 한 줄 · 잘림 없음", play: oneLine() };
export const Line1600: Story = { name: "1600 · 제목 한 줄 · 잘림 없음", ...custom(1600, 900), play: oneLine() };

/** hero(제목 한 줄 + 캐러셀) 높이 — 처음부터 고정: 처음 그린 값 = 나중 값 = 장을 넘겨도 같음 */
const heroBox = () => {
  const top = Math.min(rect(title()).top, rect(id("hero-carousel")).top);
  return { top, height: rect(id("hero-carousel")).bottom - top };
};
const stable = (): Play => async () => {
  await waitFor(() => expect(id("home-title")).toBeInTheDocument());
  const first = heroBox();
  await document.fonts.ready;
  await pause(1500);
  const later = heroBox();
  await expect(Math.abs(later.height - first.height)).toBeLessThanOrEqual(1);
  await expect(Math.abs(later.top - first.top)).toBeLessThanOrEqual(1);
  for (const key of ["board", "sea", "card"]) {
    document.querySelector<HTMLElement>(`[data-testid="hero-tab"][data-slide="${key}"]`)!.click();
    await pause(700);
    await expect(Math.abs(heroBox().height - first.height)).toBeLessThanOrEqual(1);
  }
};
export const HeightStable: Story = { name: "hero 높이는 처음부터 고정 · 장을 넘겨도 같음 · 1280", play: stable() };
export const HeightStablePhone: Story = { name: "휴대폰 · hero 높이는 처음부터 고정 · 장을 넘겨도 같음", ...custom(390, 844), play: stable() };
export const HeightStable270: Story = { name: "270 · hero 높이는 처음부터 고정 · 장을 넘겨도 같음", ...custom(270, 900), play: stable() };

// ───────── 디자인 테스트 (@design) ─────────

const look: Play = async () => {
  await ready();
  const cs = getComputedStyle(title());
  await expect(cs.fontSize).toBe("15px");
  await expect(cs.fontWeight).toBe("600");
  await expect(cs.color).toMatch(/^rgba\(255, 255, 255, 0\.82\)$|^color\(srgb 1 1 1 \/ 0\.82\)$/);
  const sun = getComputedStyle(byId(doc(), "sea-card").querySelector(".text-sun")!).color; // 기존 "12월" 강조 노랑 토큰
  for (const em of title().querySelectorAll("b, strong")) await expect(getComputedStyle(em).color).toBe(sun);
};
export const Look: Story = { name: "제목 한 줄 · 15px 600 · 흰색 82% · '낮은 편' 은 12월 노랑 토큰 @design", play: look };
export const LookPhone: Story = { name: "휴대폰 · 제목 한 줄 · 15px 600 · '낮은 편' 노랑 @design", ...custom(390, 844), play: look };

export const Place: Story = {
  name: "제목 한 줄 자리 · 상단 바 아래 · 캐러셀 장 위 @design",
  play: async () => {
    await ready();
    const stack = id("hero-live");
    await expect(rect(title()).top).toBeGreaterThanOrEqual((document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) - 1);
    await expect(rect(title()).bottom).toBeLessThanOrEqual(rect(stack).top + 1);
  },
};

/** 시안 기준: 제목 한 줄이 더해진 만큼 hero 가 커짐 — 넓은 +17px · 휴대폰 +31px (전 높이는 같은 고정 자료 · 같은 폭의 이전 구현 값) · 작업 0592: 넓은 화면은 카드의 고시 기준 한 줄 20px 를 더함 */
const grew = (before: number, plus: number): Play => async () => {
  await ready();
  await pause(800);
  await expect(Math.abs(heroBox().height - (before + plus))).toBeLessThanOrEqual(2);
};
export const HeroGrows1280: Story = { name: "1280 · hero 높이 = 전 + 37px @design", play: grew(772.6, 37) };
// 0642: 휴대폰은 탑승권 · 엽서 묶음을 숨겨 낮아짐 · 0644: 안내판 장을 줄여 더 낮아짐 — 새 기준 높이
export const HeroGrows390: Story = { name: "390 · hero 높이 830px @design", ...custom(390, 844), play: grew(829.6, 0) };
