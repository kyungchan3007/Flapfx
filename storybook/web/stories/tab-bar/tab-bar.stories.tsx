// 작업 0641 (#932) — 휴대폰 하단 탭 바 (구현 전에는 FAIL 이 정상)
//   sdd "1. 하단 탭 바": features/tab-bar/tab-bar.tsx 의 TabBar() · nav[data-testid=tab-bar](data-small 은 작을 때만) + div[data-testid=tab-spacer]
//   639 이하에서만 보임 · 높이 66 · 양옆 12 · 아래 10 · z 46 · 내리면 0.9배(360 미만 0.95배) · 움직임 줄이기 · 초점이 안에 있으면 그대로
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { TabBar } from "@/features/tab-bar/tab-bar";
import { DetailSheet, SheetButton } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import { setPathname } from "../../mocks/next-navigation";
import { colorIn, contrast } from "../_play/color";
import { fullMotion } from "../_play/motion";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const Page = () => (
  <>
    <main>
      <h1>탭 바 확인용 화면</h1>
      <div data-testid="story-body" style={{ height: 2400 }}>
        본문
      </div>
    </main>
    <footer data-testid="story-footer">바닥 글</footer>
    <TabBar />
  </>
);

const on = (path: string) => () => {
  window.scrollTo(0, 0);
  setPathname(path);
  return () => {
    setPathname("/currencies");
    window.scrollTo(0, 0);
  };
};

const meta = {
  title: "운영/tab-bar/TabBar",
  parameters: { layout: "fullscreen" },
  beforeEach: on("/flights"),
  render: () => <Page />,
} satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const bar = () => byId(document.body, "tab-bar");
const links = () => [...bar().querySelectorAll<HTMLAnchorElement>("a")];
const small = () => bar().hasAttribute("data-small");
const current = () => links().filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.textContent!.trim());
const moveTo = async (y: number) => {
  window.scrollTo(0, y);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};
const TABS = [
  ["홈", "/"],
  ["환율", "/currencies/USD"],
  ["여행", "/flights"],
  ["물가", "/prices"],
  ["직구", "/calc"],
];

const phone: Play = async () => {
  await waitFor(() => expect(bar()).toBeVisible());
  await expect(bar().tagName).toBe("NAV");
  await expect(bar()).toHaveAccessibleName("주요 페이지");
  await expect(links().map((a) => [a.textContent!.trim(), a.getAttribute("href")])).toEqual(TABS);
  await expect(current()).toEqual(["여행"]);
  for (const a of links()) {
    await expect(a.querySelector("svg")!.closest("[aria-hidden]"), "그림은 낭독에서 빠짐").not.toBeNull();
    await expect(lines(a), a.textContent!).toBe(1);
    await expect(a.scrollWidth, a.textContent!).toBeLessThanOrEqual(a.clientWidth);
    await expect(rect(a).width).toBeGreaterThanOrEqual(44);
    await expect(rect(a).height).toBeGreaterThanOrEqual(52);
  }
  await expect(new Set(links().map((a) => Math.round(rect(a).top))).size, "한 줄").toBe(1);
  const widths = links().map((a) => rect(a).width);
  await expect(Math.max(...widths) - Math.min(...widths), "5등분").toBeLessThanOrEqual(1);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  const b = rect(bar());
  const cs = getComputedStyle(bar());
  await expect([cs.position, cs.zIndex]).toEqual(["fixed", "46"]);
  await expect([Math.round(b.left), Math.round(window.innerWidth - b.right), Math.round(window.innerHeight - b.bottom), Math.round(b.height)]).toEqual([12, 12, 10, 66]);
};
export const Phone270: Story = { name: "270 · 다섯 칸 한 줄", globals: at(270), play: phone };
export const Phone390: Story = { name: "390 · 다섯 칸 한 줄", globals: at(390), play: phone };
export const Phone639: Story = { name: "639 · 다섯 칸 한 줄", ...custom(639), play: phone };

const lit = (path: string, label: string | null): Story => ({
  name: `390 · ${path} → ${label ?? "켜진 탭 없음"}`,
  globals: at(390),
  beforeEach: on(path),
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    await expect(current()).toEqual(label ? [label] : []);
  },
});
export const OnBudget = lit("/budget", "여행");
export const OnCurrency = lit("/currencies/JPY", "환율");
export const OnAbout = lit("/about", null);

export const Spacer: Story = {
  name: "390 · 첫 그림부터 탭 바 자리만큼 아래 여백 · 바닥 글을 가리지 않음",
  globals: at(390),
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    const spacer = byId(document.body, "tab-spacer");
    await expect(spacer.getAttribute("aria-hidden")).toBe("true");
    await expect(Math.round(rect(spacer).height)).toBe(86);
    await expect(getComputedStyle(document.documentElement).scrollPaddingBottom).toBe("86px");
    await moveTo(document.documentElement.scrollHeight);
    await expect(rect(byId(document.body, "story-footer")).bottom).toBeLessThanOrEqual(rect(bar()).top);
  },
};

const shrink = (scale: number): Play => async () => {
  await waitFor(() => expect(bar()).toBeVisible());
  const full = rect(bar()).width;
  const doc = () => [document.documentElement.scrollHeight, Math.round(rect(byId(document.body, "story-body")).top + window.scrollY), Math.round(rect(byId(document.body, "tab-spacer")).height)];
  const before = doc();
  await expect(small()).toBe(false);
  await moveTo(600);
  await waitFor(() => expect(small()).toBe(true));
  await waitFor(() => expect(Math.abs(rect(bar()).width - full * scale)).toBeLessThanOrEqual(1));
  for (const a of links()) {
    await expect(rect(a).width, a.textContent!).toBeGreaterThanOrEqual(44);
    await expect(rect(a).height, a.textContent!).toBeGreaterThanOrEqual(44);
  }
  await expect(Math.round(window.innerHeight - rect(bar()).bottom), "아래 가운데 기준").toBe(10);
  await expect(Math.abs(rect(bar()).left + rect(bar()).right - window.innerWidth)).toBeLessThanOrEqual(1);
  await expect(doc(), "문서 높이 · 본문 위치 그대로").toEqual(before);
  await expect(getComputedStyle(bar()).transitionProperty).toBe("transform");
  await moveTo(300);
  await waitFor(() => expect(small()).toBe(false));
  await waitFor(() => expect(Math.abs(rect(bar()).width - full)).toBeLessThanOrEqual(1));
};
const moving = () => {
  const still = fullMotion();
  const back = on("/flights")();
  return () => {
    back();
    still();
  };
};
export const Shrink270: Story = { name: "270 · 내리면 0.95배 · 올리면 원래 · 칸 44 이상", globals: at(270), beforeEach: moving, play: shrink(0.95) };
export const Shrink390: Story = { ...Shrink270, name: "390 · 내리면 0.9배 · 올리면 원래 · 칸 44 이상", globals: at(390), play: shrink(0.9) };

export const Reduced: Story = {
  name: "390 · 움직임을 줄이면 크기가 바뀌지 않고 전환도 없음",
  globals: at(390),
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    const full = rect(bar()).width;
    await moveTo(600);
    await waitFor(() => expect(small()).toBe(true));
    await expect(Math.abs(rect(bar()).width - full)).toBeLessThanOrEqual(1);
    await expect(parseFloat(getComputedStyle(bar()).transitionDuration)).toBeLessThanOrEqual(0.001);
  },
};

export const Focus: Story = {
  name: "390 · 키보드 초점이 안에 있으면 줄이지 않음",
  globals: at(390),
  beforeEach: moving,
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    const full = rect(bar()).width;
    await moveTo(600);
    await waitFor(() => expect(rect(bar()).width).toBeLessThan(full - 5));
    await userEvent.keyboard("{Shift}");
    links()[0]!.focus({ preventScroll: true });
    await waitFor(() => expect(Math.abs(rect(bar()).width - full)).toBeLessThanOrEqual(1));
  },
};

/** 겹쳐 칠한 결과 색 — 반투명 유리 뒤의 바탕까지 계산 */
const painted = (...layers: string[]) => {
  const g = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d")!;
  for (const layer of layers) {
    g.fillStyle = layer;
    g.fillRect(0, 0, 1, 1);
  }
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${gr}, ${b})`;
};
export const Contrast: Story = {
  name: "390 · 뒤가 파랑 · 남색 · 흰색이어도 글자 대비 4.5 이상",
  globals: at(390),
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    for (const token of ["--hav-figure", "--hav-pin-ink", "--hav-card"]) {
      const behind = colorIn(document.body, `var(${token})`);
      for (const a of links()) {
        const layers = [behind, getComputedStyle(bar()).backgroundColor, getComputedStyle(a).backgroundColor];
        await expect(contrast(painted(...layers, getComputedStyle(a).color), painted(...layers)), `${token} · ${a.textContent}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    const active = links().find((a) => a.getAttribute("aria-current") === "page")!;
    await expect(getComputedStyle(active).color).toBe(colorIn(active, "var(--hav-figure)"));
    await expect(getComputedStyle(links()[0]!).color).toBe(colorIn(active, "var(--hav-fg-2)"));
  },
};

const wide = (view: object, name: string): Story => ({
  name,
  ...view,
  play: async () => {
    await waitFor(() => expect(byId(document.body, "tab-bar")).toBeInTheDocument());
    await expect(bar()).not.toBeVisible();
    await expect(rect(byId(document.body, "tab-spacer")).height).toBe(0);
  },
});
export const Wide640 = wide(custom(640), "640 · 탭 바 · 여백 없음");
export const Wide1280 = wide({ globals: at(1280) }, "1280 · 탭 바 · 여백 없음");

function SheetOverBar() {
  const sheet = useChipSheet();
  return (
    <>
      <main>
        <SheetButton sheet={sheet} testId="open-sheet">
          열기
        </SheetButton>
        <DetailSheet sheet={sheet} id="over" title="시트">
          <p>내용</p>
        </DetailSheet>
      </main>
      <TabBar />
    </>
  );
}
export const UnderSheet: Story = {
  name: "390 · 시트가 탭 바를 덮고 Tab 을 눌러도 탭 바에 초점이 가지 않음",
  globals: at(390),
  render: () => <SheetOverBar />,
  play: async () => {
    await waitFor(() => expect(bar()).toBeVisible());
    const b = rect(bar());
    await userEvent.click(byId(document.body, "open-sheet"));
    await waitFor(() => expect(byId(document.body, "over")).toBeVisible());
    await waitFor(() => expect(bar().contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))).toBe(false));
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      await expect(bar().contains(document.activeElement)).toBe(false);
    }
  },
};
