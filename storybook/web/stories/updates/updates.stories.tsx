// 업데이트 내역 페이지(/updates) — 배치 · 문장 시작 위치 · 푸터 없음 · 넘침 · 대비 (작업 0575 · 이슈 #812)
//   builder 가 맞출 data-testid: updates-page(본문 전체) · updates-day(날짜 묶음) · updates-date(날짜 글) · updates-item(줄) · updates-kind(꼬리표) · updates-text(문장)
//   페이지는 features/updates/updates-page.tsx 의 UpdatesPage (props 없음 · 목록은 UPDATES 를 읽어 그리기만)
//   기능 테스트: 제목 · 날짜순 · 배치(두 칸 / 한 칸) · 선 · 문장 시작 위치 같음 · 푸터 없음 · 넘침 · 대비
//   디자인 테스트(@design): 꼬리표 색 · 선 색
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { UpdatesPage } from "@/features/updates/updates-page";
import { UPDATES } from "@/features/updates/updates";
import { UPDATES_LABEL, dayLabel, kindTone } from "@/features/updates/updates-view";
import { colorIn, contrast } from "../_play/color";
import { overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const meta = { title: "운영/updates/업데이트 내역", parameters: { layout: "fullscreen" }, globals: at(1280), render: () => <UpdatesPage /> } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const all = (id: string, root: ParentNode = document.body) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)];
const frames = () => new Promise((r) => setTimeout(r, 300));

/** 글자가 올라앉은 바탕색 — 투명(알파 0)이면 위로 올라가며 찾고 끝까지 없으면 페이지 바탕 토큰 */
const backdrop = (el: Element): string => {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    const alpha = /^rgba\(.*,\s*([\d.]+)\)$/.exec(c)?.[1];
    if (c && c !== "transparent" && !(alpha !== undefined && Number(alpha) === 0)) return c;
  }
  return colorIn(document.body, "var(--hav-surface)");
};

const content: Play = async () => {
  await frames();
  const h1s = all("updates-page").flatMap((p) => [...p.querySelectorAll("h1")]); // 메뉴 안의 사이트 이름 제목은 뺌
  await expect(h1s).toHaveLength(1);
  await expect(h1s[0].textContent?.trim()).toBe(UPDATES_LABEL);
  await expect(all("updates-day")).toHaveLength(UPDATES.length);
  await expect(all("updates-item")).toHaveLength(UPDATES.flatMap((d) => d.items).length);
  // 날짜순(최근이 위) · 인계서 날짜 그대로
  await expect(all("updates-date").map((e) => e.textContent?.trim())).toEqual(UPDATES.map((d) => dayLabel(d.date)));
  await expect(all("updates-kind").map((e) => e.textContent?.trim())).toEqual(UPDATES.flatMap((d) => d.items.map((i) => i.kind)));
  await expect(all("updates-text").map((e) => e.textContent?.trim())).toEqual(UPDATES.flatMap((d) => d.items.map((i) => i.text)));
  // 제목 아래 안내 문구 없음 — 제목 끝 ~ 첫 날짜 사이에 글이 없음
  const range = document.createRange();
  range.setStartAfter(h1s[0]);
  range.setEndBefore(all("updates-day")[0]);
  await expect(range.toString().trim()).toBe("");
  // 페이지 아래 푸터 없음
  await expect(document.querySelectorAll("footer")).toHaveLength(0);
};
export const Content: Story = { name: "제목 · 날짜순 · 목록 그대로 · 제목 아래 안내 없음 · 푸터 없음", play: content };
export const ContentPhone: Story = { name: "휴대폰 · 제목 · 날짜순 · 푸터 없음", ...custom(390), play: content };

// 날짜마다 가는 선으로 나눔 (날짜 묶음 사이에 선 하나 · 2px 이하)
const dividers: Play = async () => {
  await frames();
  const days = all("updates-day");
  for (let i = 1; i < days.length; i++) {
    const top = parseFloat(getComputedStyle(days[i]).borderTopWidth) || 0;
    const prevBottom = parseFloat(getComputedStyle(days[i - 1]).borderBottomWidth) || 0;
    await expect(Math.max(top, prevBottom), `${i}번째 날짜 위 선`).toBeGreaterThan(0);
    await expect(Math.max(top, prevBottom)).toBeLessThanOrEqual(2);
  }
};
export const Dividers: Story = { name: "날짜마다 가는 선으로 나눔", play: dividers };

// 데스크톱: 왼쪽 날짜 칸 · 오른쪽 내용 / 휴대폰: 날짜 아래 줄
export const DesktopTwoColumns: Story = {
  name: "데스크톱 · 왼쪽 날짜 칸 · 오른쪽 내용",
  play: async () => {
    await frames();
    for (const day of all("updates-day")) {
      const date = rect(all("updates-date", day)[0]);
      const first = rect(all("updates-item", day)[0]);
      await expect(date.right, "날짜 오른쪽 ≤ 내용 왼쪽").toBeLessThanOrEqual(first.left + 1);
      await expect(Math.abs(date.top - first.top), "날짜와 첫 줄 위쪽 맞춤").toBeLessThanOrEqual(12);
    }
  },
};
const stacked: Play = async () => {
  await frames();
  for (const day of all("updates-day")) {
    const date = rect(all("updates-date", day)[0]);
    const first = rect(all("updates-item", day)[0]);
    await expect(date.bottom, `날짜(${all("updates-date", day)[0].textContent}) 아래 줄에 내용 · 날짜 ${Math.round(date.top)}~${Math.round(date.bottom)} · 첫 줄 ${Math.round(first.top)} · 폭 ${window.innerWidth}`).toBeLessThanOrEqual(first.top + 1);
  }
};
export const PhoneStacked: Story = { name: "휴대폰 390 · 날짜 아래 줄에 내용", ...custom(390), play: stacked };
export const PhoneStacked270: Story = { name: "휴대폰 270 · 날짜 아래 줄에 내용", globals: at(270), play: stacked };

// 꼬리표 폭이 달라도(새 페이지 ↔ 수정) 문장 시작 위치 같음 — 모든 줄
const sameStart: Play = async () => {
  await frames();
  const kinds = all("updates-kind").map((e) => rect(e).width);
  await expect(Math.max(...kinds) - Math.min(...kinds), "꼬리표 폭이 서로 다름(검사가 의미 있음)").toBeGreaterThan(4);
  const lefts = all("updates-text").map((e) => rect(e).left);
  await expect(lefts).toHaveLength(UPDATES.flatMap((d) => d.items).length);
  await expect(Math.max(...lefts) - Math.min(...lefts)).toBeLessThanOrEqual(0.5);
  // 꼬리표가 문장보다 왼쪽
  for (const item of all("updates-item")) await expect(rect(all("updates-kind", item)[0]).right).toBeLessThanOrEqual(rect(all("updates-text", item)[0]).left + 1);
};
export const SameStart1280: Story = { name: "1280 · 문장 시작 위치 같음", play: sameStart };
export const SameStart768: Story = { name: "768 · 문장 시작 위치 같음", ...custom(768), play: sameStart };
export const SameStart390: Story = { name: "390 · 문장 시작 위치 같음", ...custom(390), play: sameStart };
export const SameStart270: Story = { name: "270 · 문장 시작 위치 같음", globals: at(270), play: sameStart };

// 가로로 넘치지 않음 (270 · 390 · 1280) · 줄이 화면 밖으로 안 나감
const noOverflow: Play = async () => {
  await frames();
  await expect(overflowX()).toBeLessThanOrEqual(0);
  for (const e of [...all("updates-date"), ...all("updates-text"), ...all("updates-kind")]) {
    await expect(rect(e).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
    await expect(rect(e).left).toBeGreaterThanOrEqual(-0.5);
  }
};
export const NoOverflow270: Story = { name: "270 · 가로 넘침 없음", globals: at(270), play: noOverflow };
export const NoOverflow390: Story = { name: "390 · 가로 넘침 없음", ...custom(390), play: noOverflow };
export const NoOverflow1280: Story = { name: "1280 · 가로 넘침 없음", play: noOverflow };

// 대비 4.5:1 — 꼬리표 · 날짜 · 문장
const readable: Play = async () => {
  await frames();
  for (const e of [...all("updates-kind"), ...all("updates-date"), ...all("updates-text")]) {
    await expect(contrast(getComputedStyle(e).color, backdrop(e)), `"${e.textContent}" 대비`).toBeGreaterThanOrEqual(4.5);
  }
};
export const Contrast1280: Story = { name: "대비 4.5:1 · 꼬리표 · 날짜 · 문장", play: readable };
export const Contrast390: Story = { name: "휴대폰 · 대비 4.5:1", ...custom(390), play: readable };

// 접근성: 제목 하나 · 날짜가 읽는 순서에서 내용보다 앞
export const ReadingOrder: Story = {
  name: "읽는 순서 · 날짜가 내용보다 앞",
  play: async () => {
    await frames();
    for (const day of all("updates-day")) {
      const [date, first] = [all("updates-date", day)[0], all("updates-item", day)[0]];
      await expect(Boolean(date.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    }
  },
};

// ───────── 디자인 테스트 (@design) ─────────
export const KindColors: Story = {
  name: "꼬리표 색 · 새 페이지 · 새 기능은 강조색 글자 · 나머지는 보조 글자색 (토큰) @design",
  play: async () => {
    await frames();
    const page = document.body;
    const accent = colorIn(page, "var(--hav-accent)");
    const muted = colorIn(page, "var(--hav-fg-2)");
    const kinds = all("updates-kind");
    await expect(kinds).toHaveLength(UPDATES.flatMap((d) => d.items).length);
    for (const e of kinds) {
      const kind = e.textContent!.trim() as Parameters<typeof kindTone>[0];
      await expect(getComputedStyle(e).color, kind).toBe(kindTone(kind) === "accent" ? accent : muted);
    }
  },
};
export const DividerColor: Story = {
  name: "날짜 사이 선 색 · 선 토큰(line) @design",
  play: async () => {
    await frames();
    const line = colorIn(document.body, "var(--hav-line)");
    const days = all("updates-day");
    for (let i = 1; i < days.length; i++) {
      const top = getComputedStyle(days[i]);
      const prev = getComputedStyle(days[i - 1]);
      const color = parseFloat(top.borderTopWidth) > 0 ? top.borderTopColor : prev.borderBottomColor;
      await expect(color).toBe(line);
    }
  },
};
