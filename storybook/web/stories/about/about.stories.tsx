// 소개(/about) 개편 (작업 0609 · 이슈 #871) — 270 · 360 · 390 · 1280 넘침 없음 · 휴대폰 설명 글 한 줄 · 제목 순서 · 링크 카드 초점 · 막대 aria-hidden + 화면 읽기 글 · 접근성 검사
//   기준: .agents/specs/0609-about-redesign/prd.md "지킬 것" · sdd "검증 계획" · 시안과 같은 값은 따로 재지 않음
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { expect, userEvent, waitFor } from "storybook/test";
import { AboutPage } from "@/features/about/about-page";
import { setPathname } from "../../mocks/next-navigation";
import { signalList } from "../_fixtures/currencies";
import { finishAnimations, frames } from "../../../ui/stories/_play/clock";
import { byId, lines, overflowX, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";

const meta = { title: "운영/소개/개편", parameters: { layout: "fullscreen" }, globals: at(1280) } satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const duty = { usList: 200, other: 150, source: { name: "관세청", url: "https://unipass.customs.go.kr", checked: "2026-12-17" } };
const withSignal = () => <AboutPage signals={{ ok: true, data: signalList }} duty={duty} />;
const noSignal = () => <AboutPage signals={{ ok: false, reason: "신호 API 실패" }} duty={duty} />;
const setup = () => {
  localStorage.clear();
  window.scrollTo(0, 0);
  setPathname("/about");
  return () => setPathname("/currencies");
};

const ready = async () => {
  await waitFor(() => expect(byId(document.body, "about-head")).toBeVisible());
  await document.fonts.ready;
  await finishAnimations();
  await frames(2);
};
const main = () => document.querySelector<HTMLElement>("main")!;
/** 화면에 보이는 글 줄 — 화면 읽기 전용(sr-only) 글은 제외 */
const visibleParagraphs = () => [...main().querySelectorAll<HTMLElement>("p")].filter((p) => p.checkVisibility() && p.getBoundingClientRect().width > 1);

// 넘침 · 제목 순서 · 구역 제목 연결
const structure: Play = async () => {
  await ready();
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(main())).toEqual([]);
  const levels = [...document.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6")].filter((h) => h.checkVisibility()).map((h) => Number(h.tagName[1]));
  await expect(levels.filter((l) => l === 1)).toHaveLength(1);
  await expect(levels[0]).toBe(1);
  await expect(levels.filter((l, i) => l - (levels[i - 1] ?? 0) > 1)).toEqual([]);
  await expect(main().querySelectorAll("h2")).toHaveLength(5);
  for (const s of main().querySelectorAll("section[aria-labelledby]")) {
    const heading = document.getElementById(s.getAttribute("aria-labelledby")!);
    await expect([s.getAttribute("aria-labelledby"), /^H[1-6]$/.test(heading?.tagName ?? "")]).toEqual([s.getAttribute("aria-labelledby"), true]);
  }
};

// 휴대폰: 설명 글(문단)은 모두 한 줄
const oneLine: Play = async (context) => {
  await structure(context);
  const wrapped = visibleParagraphs().filter((p) => lines(p) > 1).map((p) => `${lines(p)}줄: ${p.textContent?.slice(0, 40)}`);
  await expect(wrapped).toEqual([]);
};

export const Desktop: Story = { name: "1280 · 넘침 없음 · 제목 순서", render: withSignal, beforeEach: setup, play: structure };
export const Phone390: Story = { ...Desktop, name: "390 · 넘침 없음 · 설명 글 한 줄", globals: at(390), play: oneLine };
export const Phone360: Story = { ...Desktop, name: "360 · 넘침 없음 · 설명 글 한 줄", ...custom(360), play: oneLine };
export const Phone270: Story = { ...Desktop, name: "270 · 넘침 없음", globals: at(270) };
export const NoSignalPhone: Story = { ...Phone390, name: "390 · 신호 규칙을 못 받아도 넘침 없음 · 설명 글 한 줄", render: noSignal };

// 판정 카드: 막대는 aria-hidden · 같은 뜻 글은 화면 읽기 전용으로 따로
export const SignalCard: Story = {
  name: "판정 카드 · 막대 aria-hidden + 화면 읽기 글",
  render: withSignal,
  beforeEach: setup,
  play: async () => {
    await ready();
    const card = byId(document.body, "about-signal");
    const bars = [...card.querySelectorAll<HTMLElement>("div[aria-hidden]")];
    await expect(bars.length).toBeGreaterThanOrEqual(1);
    const reading = card.querySelector<HTMLElement>("p.sr-only");
    await expect(reading).not.toBeNull();
    const text = reading!.textContent ?? "";
    for (const w of ["낮음", "보통", "높음", `${signalList.rule.windowDays}일`, `${Math.round(signalList.rule.cheapAt * 100)}%`]) await expect(text, w).toContain(w);
    await expect(reading!.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

// 신호 규칙을 못 받으면 막대 없음 · 판정 카드 글에 숫자 없음 (지어내지 않음)
export const SignalMissing: Story = {
  name: "신호 규칙을 못 받음 · 막대 없음 · 판정 카드에 기간 · 퍼센트 숫자 없음",
  render: noSignal,
  beforeEach: setup,
  play: async () => {
    await ready();
    const card = byId(document.body, "about-signal");
    await expect(card.querySelectorAll("div[aria-hidden] > div.h-3")).toHaveLength(0);
    await expect(card.textContent ?? "").not.toMatch(/\d+\s*일|\d+\s*%/);
    for (const w of ["낮음", "보통", "높음"]) await expect(card.textContent, w).toContain(w);
  },
};

// 링크 카드: 셋 · 주소 · 키보드 초점 테두리
export const UseLinks: Story = {
  name: "할 수 있는 일 · 링크 카드 셋 · 키보드 초점에 테두리 색이 바뀜",
  render: withSignal,
  beforeEach: setup,
  play: async () => {
    await ready();
    const links = [...document.querySelectorAll<HTMLAnchorElement>('section[aria-labelledby="about-use"] a')];
    await expect(links.map((a) => a.getAttribute("href"))).toEqual(["/#today", "/budget", "/calc"]);
    const before = links.map((a) => getComputedStyle(a).borderTopColor);
    for (const [i, a] of links.entries()) {
      for (let n = 0; n < 40 && document.activeElement !== a; n++) await userEvent.tab();
      await expect(document.activeElement, a.textContent ?? "").toBe(a);
      await expect(a.matches(":focus-visible")).toBe(true);
      await finishAnimations(); // 테두리 색은 transition 으로 바뀜 — 끝난 뒤 읽음
      await frames(2);
      await expect(getComputedStyle(a).borderTopColor, `${i}번째 초점 테두리`).not.toBe(before[i]);
    }
  },
};

// 접근성 검사 (대비 4.5:1 포함)
const a11y: Play = async () => {
  await ready();
  const result = await axe.run(main(), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } });
  await expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 80)).join(" | ")}`)).toEqual([]);
};
export const Accessibility: Story = { name: "접근성 검사 (대비 포함)", render: withSignal, beforeEach: setup, play: a11y };
export const AccessibilityPhone: Story = { ...Accessibility, name: "휴대폰 · 접근성 검사", globals: at(390) };
