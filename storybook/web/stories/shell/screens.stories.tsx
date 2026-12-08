// 404 · 화면 오류 · 소개 머리 · 인트로 덮개 — e2e error-screens · no-photos · intro · site-name 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import CrashScreen from "@/app/error";
import NotFound from "@/app/not-found";
import { AboutPage } from "@/features/about/about-page";
import { Intro } from "@/features/intro/intro";
import { introDataOf } from "@/features/intro/state/intro-data";
import { latestAll, signalList } from "../_fixtures/currencies";
import { travel } from "../_fixtures/flights";
import { levels } from "../_fixtures/prices";
import { byId, rect } from "../_play/page";
import { at, pixel } from "../_play/viewport";

const meta = {
  title: "운영/공통/오류 · 소개 · 인트로",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: () => {
    localStorage.clear();
    sessionStorage.clear();
    return () => {
      localStorage.clear();
      sessionStorage.clear();
    };
  },
} satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;
const doc = () => document.body;
const id = (name: string) => byId(doc(), name);

export const NotFoundNames: Story = {
  name: "404 · 안내판은 읽는 도구에서 숨김",
  render: () => <NotFound />,
  play: async () => {
    await expect(within(doc()).getByRole("heading", { level: 1, name: /찾는 페이지가\s*없습니다/ })).toBeVisible();
    const text = [...document.querySelectorAll<HTMLElement>("main :is(h1, p, a)")].map((e) => e.innerText).join(" ");
    await expect(text).not.toMatch(/\b404\b|4\s0\s4/);
    await expect(document.querySelectorAll('main [aria-hidden="true"] [data-testid="error-board-cell"]')).toHaveLength(3);
  },
};

const retry: Play = async () => {
  const button = within(doc()).getByRole("button", { name: "다시 불러오기" });
  await expect(rect(button).height).toBeGreaterThanOrEqual(44);
  await expect(rect(button).width).toBeGreaterThanOrEqual(44);
  // 키보드 초점의 둘레 선을 봄
  for (let i = 0; i < 20 && document.activeElement !== button; i++) await userEvent.tab();
  await expect(button).toHaveFocus();
  const style = getComputedStyle(button);
  await expect((parseFloat(style.outlineWidth) > 0 && style.outlineStyle !== "none") || style.boxShadow !== "none").toBe(true);
};
export const Crash: Story = { name: "화면 오류 · 단추 44 · 초점 둘레", render: () => <CrashScreen error={new Error("흉내 낸 화면 오류")} />, play: retry };
export const CrashPhone: Story = { ...Crash, name: "휴대폰 · 화면 오류 단추", ...pixel };

const head: Play = async () => {
  await waitFor(() => expect(id("about-head")).toBeVisible());
  await expect(rect(id("about-head")).height).toBeLessThanOrEqual(innerHeight * 0.5);
};
export const AboutHead: Story = {
  name: "소개 머리 높이 · 화면 절반 이하",
  render: () => <AboutPage signals={{ ok: true, data: signalList }} duty={{ usList: 200, other: 150, source: "관세청" } as never} />,
  play: head,
};
export const AboutHeadPhone: Story = { ...AboutHead, name: "휴대폰 · 소개 머리 높이", ...pixel };

const introData = introDataOf({
  latest: { ok: true, data: latestAll },
  signals: { ok: true, data: signalList },
  airFare: { ok: true, data: { points: travel[0].points } },
  levels: { ok: true, data: levels },
});

export const IntroNames: Story = {
  name: "인트로 · dialog 이름 · 말풍선 · 칩 · 없는 곳",
  render: () => <Intro data={introData} />,
  play: async () => {
    const intro = id("intro");
    await expect(intro).toHaveAttribute("role", "dialog");
    await expect(intro).toHaveAttribute("aria-label", "Flapfx 공항 인트로");
    await waitFor(() => expect(intro.querySelector('[data-testid="intro-loading"]')).toBeNull(), { timeout: 30_000 });
    await waitFor(() => expect(id("intro-step")).toHaveTextContent("1 / 5 · 터미널 입구"), { timeout: 30_000 });
    await waitFor(() => expect(intro).toHaveTextContent("안녕하세요, Flapfx입니다!"), { timeout: 30_000 });
    await expect(intro.innerText).not.toContain("플랩");
    await expect(within(doc()).getByRole("button", { name: "건너뛰기" })).toBeVisible();
    await waitFor(() => expect(within(doc()).getByRole("textbox", { name: "나라나 도시" })).toBeVisible(), { timeout: 10_000 });
    const chips = () => within(doc()).queryAllByTestId("intro-chip");
    await waitFor(() => expect(chips()).toHaveLength(3), { timeout: 10_000 });
    for (const [i, name] of ["일본", "태국", "미국"].entries()) await expect(chips()[i]).toHaveTextContent(name);
    const card = () => document.querySelector("[data-intro-bubble]")!;
    const measure = () => ({ h: rect(card()).height, rel: rect(id("intro-search")).top - rect(card()).top });
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 1500));
    const before = measure();
    await userEvent.type(id("intro-search"), "zzzz아무데도없음");
    await waitFor(() => expect(within(doc()).getAllByTestId("intro-frow")[1]).toHaveAttribute("data-text", "없는 곳입니다"));
    await expect(chips()).toHaveLength(0);
    await expect(Math.abs(measure().h - before.h)).toBeLessThanOrEqual(1);
    await expect(Math.abs(measure().rel - before.rel)).toBeLessThanOrEqual(1);
  },
};
